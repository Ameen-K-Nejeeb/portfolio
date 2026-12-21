import fs from "node:fs";
import path from "node:path";

const LOGIN = process.env.GITHUB_LOGIN || "Ameen-K-Nejeeb";
const TOKEN = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || "";

// Resolve output path reliably whether run from repo root or portfolio/
const cwd = process.cwd();
const outPath = cwd.endsWith(`${path.sep}portfolio`)
  ? path.resolve("src/data/github-stats.json")
  : path.resolve("portfolio/src/data/github-stats.json");

const GRAPHQL_QUERY = `
  query($login: String!) {
    user(login: $login) {
      contributionsCollection {
        totalCommitContributions
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              date
              contributionCount
            }
          }
        }
      }
      pinnedItems(first: 6, types: REPOSITORY) {
        nodes {
          ... on Repository {
            name
            description
            url
            homepageUrl
            stargazerCount
            pushedAt
            defaultBranchRef {
              target {
                ... on Commit {
                  history {
                    totalCount
                  }
                }
              }
            }
            languages(first: 6, orderBy: { field: SIZE, direction: DESC }) {
              edges {
                size
                node {
                  name
                  color
                }
              }
            }
            repositoryTopics(first: 8) {
              nodes {
                topic {
                  name
                }
              }
            }
          }
        }
      }
    }
  }
`;

function normalizeSkills(repos) {
  const totals = new Map();
  for (const repo of repos) {
    for (const lang of repo.languages || []) {
      totals.set(lang.name, (totals.get(lang.name) || 0) + (lang.size || 0));
    }
  }
  const maxBytes = Math.max(...totals.values(), 1);
  return [...totals.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, bytes]) => ({
      name,
      bytes,
      percent: Math.max(25, Math.round((bytes / maxBytes) * 95)),
    }));
}

async function fetchGraphQL() {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      "Content-Type": "application/json",
      "User-Agent": `${LOGIN}-portfolio-sync`,
    },
    body: JSON.stringify({
      query: GRAPHQL_QUERY,
      variables: { login: LOGIN },
    }),
  });

  const payload = await res.json().catch(() => null);

  if (!res.ok || !payload || Array.isArray(payload.errors) || !payload.data?.user) {
    const detail = payload?.errors
      ? payload.errors.map((e) => e.message).join("; ")
      : payload?.message || `HTTP ${res.status}`;
    throw new Error(`GraphQL sync failed: ${detail}`);
  }

  const user = payload.data.user;
  const repos = (user.pinnedItems?.nodes || []).map((repo) => ({
    name: repo.name,
    description: repo.description || "",
    url: repo.url,
    homepage: repo.homepageUrl || "",
    stars: repo.stargazerCount ?? 0,
    pushedAt: repo.pushedAt,
    commits: repo.defaultBranchRef?.target?.history?.totalCount ?? 0,
    topics: (repo.repositoryTopics?.nodes || []).map((t) => t.topic.name),
    languages: (repo.languages?.edges || []).map((e) => ({
      name: e.node.name,
      color: e.node.color || "#8b5cf6",
      size: e.size || 0,
    })),
  }));

  const calendar = user.contributionsCollection?.contributionCalendar;

  return {
    source: "graphql-pinned",
    updatedAt: new Date().toISOString(),
    totalCommitContributions:
      user.contributionsCollection?.totalCommitContributions ?? 0,
    totalContributions: calendar?.totalContributions ?? 0,
    calendar: calendar?.weeks ?? [],
    repos,
    skills: normalizeSkills(repos),
  };
}

async function fetchRestFallback() {
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": `${LOGIN}-portfolio-sync`,
    ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
  };

  const res = await fetch(
    `https://api.github.com/users/${encodeURIComponent(LOGIN)}/repos?sort=pushed&per_page=6`,
    { headers }
  );

  if (!res.ok) {
    throw new Error(`REST fallback failed: HTTP ${res.status}`);
  }

  const rawRepos = await res.json();
  const repos = await Promise.all(
    (Array.isArray(rawRepos) ? rawRepos : [])
      .filter((r) => !r.fork)
      .slice(0, 6)
      .map(async (r) => {
        let languages = [];
        try {
          const langRes = await fetch(r.languages_url, { headers });
          if (langRes.ok) {
            const langMap = await langRes.json();
            languages = Object.entries(langMap).map(([name, size]) => ({
              name,
              color: "#da7c25",
              size,
            }));
          }
        } catch {
          // Ignore per-repo language errors in fallback mode
        }

        return {
          name: r.name,
          description: r.description || "",
          url: r.html_url,
          homepage: r.homepage || "",
          stars: r.stargazers_count ?? 0,
          pushedAt: r.pushed_at,
          commits: 0,
          topics: Array.isArray(r.topics) ? r.topics : [],
          languages,
        };
      })
  );

  return {
    source: "rest-fallback",
    updatedAt: new Date().toISOString(),
    totalCommitContributions: 0,
    totalContributions: 0,
    calendar: [],
    repos,
    skills: normalizeSkills(repos),
  };
}

async function main() {
  let data;

  if (TOKEN) {
    try {
      data = await fetchGraphQL();
    } catch (err) {
      console.warn(`[sync-github] ${err.message}`);
      console.warn("[sync-github] Falling back to public REST repos...");
      data = await fetchRestFallback();
    }
  } else {
    console.warn("[sync-github] No GH_TOKEN found; using public REST fallback.");
    data = await fetchRestFallback();
  }

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
  console.log(
    `[sync-github] Wrote ${outPath} (${data.source}, ${data.repos.length} repos)`
  );
}

main().catch((err) => {
  console.error("[sync-github] Fatal error:", err);
  process.exit(1);
});