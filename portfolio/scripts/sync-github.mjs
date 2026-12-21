import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outPath = path.resolve(__dirname, "../src/data/services-live.json");

const owner = process.env.GITHUB_LOGIN || "Ameen-K-Nejeeb";
const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || "";

// Exact GitHub repository names (in display order)
const REPO_NAMES = [
  "FR-Website",
  "OrnaStyle",
  "e-commerce",
  "Friday_Retreats",
  "OLX-Project-2",
  "The-Mist-Point",
  "Gym_management_DRF",
  "Blog-React-App",
  "LearnLoop",
  "portfolio",
  "OLX-Project",
];

// Optional metadata for private repos so cards still render without a clickable repo link
const PRIVATE_REPO_OVERRIDES = {
  // "Friday_Retreats": {
  //   s_name: "Friday Retreats",
  //   s_desc: "Role-based hospitality and retreat booking platform.",
  //   live_url: "https://fridayretreats.com",
  //   stack: ["Django", "DRF", "React", "PostgreSQL"],
  // },
};

// Optional custom Live Demo URLs keyed by exact GitHub repo name
const LIVE_URL_OVERRIDES = {
  "FR-Website": "https://fridayretreats.com",
  "portfolio": "https://ameenknejeeb.in",
  "The-Mist-Point": "https://the-mist-point.vercel.app",
};

const CONTRIBUTION_YEARS = [2023, 2024, 2025, 2026];

const headers = {
  Accept: "application/vnd.github+json",
  "User-Agent": "ameen-portfolio-sync",
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
};

async function ghJson(url) {
  const res = await fetch(url, { headers });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    const err = new Error(`GitHub API ${res.status} for ${url}: ${body.slice(0, 200)}`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

function formatTitle(repoName) {
  return repoName
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function normalizeUrl(raw) {
  const trimmed = String(raw || "").trim();
  if (!trimmed) return null;
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

async function fetchContributionYears(login, repos, ghToken) {
  const nowYear = new Date().getUTCFullYear();
  const yearsToCheck = [...new Set([...CONTRIBUTION_YEARS, nowYear])].sort(
    (a, b) => a - b
  );

  const byYear = {};
  let graphqlWorked = false;

  if (ghToken) {
    for (const year of yearsToCheck) {
      const from = `${year}-01-01T00:00:00Z`;
      const to =
        year === nowYear
          ? new Date().toISOString()
          : `${year}-12-31T23:59:59Z`;

      try {
        const res = await fetch("https://api.github.com/graphql", {
          method: "POST",
          headers: {
            ...headers,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            query: `
              query($login: String!, $from: DateTime!, $to: DateTime!) {
                user(login: $login) {
                  contributionsCollection(from: $from, to: $to) {
                    contributionCalendar {
                      totalContributions
                    }
                  }
                }
              }
            `,
            variables: { login, from, to },
          }),
        });

        if (!res.ok) break;
        const payload = await res.json();
        const total =
          payload?.data?.user?.contributionsCollection?.contributionCalendar
            ?.totalContributions;

        if (typeof total !== "number") break;
        byYear[year] = total;
        graphqlWorked = true;
      } catch {
        break;
      }
    }
  }

  // Fallback when GraphQL isn't available: count repos created in each year
  if (!graphqlWorked) {
    for (const year of yearsToCheck) {
      byYear[year] = 0;
    }
    for (const repo of repos) {
      const y = repo?.created_at
        ? new Date(repo.created_at).getUTCFullYear()
        : null;
      if (y && Object.prototype.hasOwnProperty.call(byYear, y)) {
        byYear[y] += 1;
      }
    }
  }

  const contributionYears = yearsToCheck.map((year) => ({
    year,
    contributions: byYear[year] ?? 0,
  }));

  const activeYears = contributionYears
    .filter((entry) => entry.contributions > 0)
    .map((entry) => entry.year);

  const startedYear =
    activeYears.length > 0
      ? Math.min(...activeYears)
      : yearsToCheck[0] ?? nowYear;

  const yearsCount = Math.max(
    4,
    activeYears.length || nowYear - startedYear + 1
  );
  const totalContributions = contributionYears.reduce(
    (sum, entry) => sum + entry.contributions,
    0
  );

  return {
    started_year: startedYear,
    years_learning_building: yearsCount,
    years_label: `${yearsCount}+`,
    active_years: activeYears,
    total_contributions: totalContributions,
    contribution_source: graphqlWorked ? "github-graphql" : "repo-fallback",
    contributions_by_year: contributionYears,
  };
}

async function sync() {
  const projects = [];
  const allNames = [...new Set([...REPO_NAMES, ...Object.keys(PRIVATE_REPO_OVERRIDES)])];

  for (const raw of allNames) {
    const rawName = String(raw || "").trim();
    if (!rawName) continue;

    const privateOverride = PRIVATE_REPO_OVERRIDES[rawName] || null;
    let repo;

    try {
      repo = await ghJson(
        `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(rawName)}`
      );
    } catch (err) {
      if (privateOverride) {
        const stack = Array.isArray(privateOverride.stack)
          ? privateOverride.stack
          : [];
        const liveUrl = normalizeUrl(
          LIVE_URL_OVERRIDES[rawName] || privateOverride.live_url
        );

        projects.push({
          s_no: String(projects.length + 1).padStart(2, "0"),
          repo_name: rawName,
          s_name: privateOverride.s_name || formatTitle(rawName),
          s_desc: privateOverride.s_desc || "",
          repo_url: null,
          live_url: liveUrl,
          is_private: true,
          stars: 0,
          forks: 0,
          watchers: 0,
          open_issues: 0,
          default_branch: "main",
          pushed_at: "",
          updated_at: "",
          created_at: "",
          languages: stack,
          topics: [],
          stack,
        });
        continue;
      }

      console.warn(`[sync-github] Skipping "${rawName}": ${err.message}`);
      continue;
    }

    const isPrivate = Boolean(repo.private || privateOverride);

    let languages = [];
    if (!isPrivate && repo.languages_url) {
      try {
        const langMap = await ghJson(repo.languages_url);
        languages = Object.keys(langMap || {});
      } catch {
        languages = repo.language ? [repo.language] : [];
      }
    } else if (repo.language) {
      languages = [repo.language];
    }

    const topics = Array.isArray(repo.topics) ? repo.topics : [];
    const stack = [
      ...new Set([
        ...(privateOverride?.stack || []),
        ...languages,
        ...topics,
      ]),
    ];

    const overrideUrl = LIVE_URL_OVERRIDES[repo.name] ?? LIVE_URL_OVERRIDES[rawName];
    const liveUrl = normalizeUrl(overrideUrl || repo.homepage);

    projects.push({
      s_no: String(projects.length + 1).padStart(2, "0"),
      repo_name: repo.name,
      s_name: privateOverride?.s_name || formatTitle(repo.name),
      s_desc: repo.description || privateOverride?.s_desc || "",
      repo_url: isPrivate ? null : repo.html_url,
      live_url: liveUrl,
      is_private: isPrivate,
      stars: repo.stargazers_count ?? 0,
      forks: repo.forks_count ?? 0,
      watchers: repo.subscribers_count ?? repo.watchers_count ?? 0,
      open_issues: repo.open_issues_count ?? 0,
      default_branch: repo.default_branch || "main",
      pushed_at: repo.pushed_at || "",
      updated_at: repo.updated_at || "",
      created_at: repo.created_at || "",
      languages,
      topics,
      stack,
    });
  }

  if (projects.length === 0) {
    console.warn("[sync-github] 0 projects fetched; keeping existing services-live.json");
    return;
  }

  let allOwnerRepos = [];
  try {
    for (let page = 1; page <= 5; page++) {
      const batch = await ghJson(
        `https://api.github.com/users/${encodeURIComponent(owner)}/repos?per_page=100&sort=created&direction=asc&page=${page}`
      );
      if (!Array.isArray(batch) || batch.length === 0) break;
      allOwnerRepos.push(...batch);
      if (batch.length < 100) break;
    }
  } catch {
    allOwnerRepos = [];
  }

  const contributionStats = await fetchContributionYears(owner, allOwnerRepos, token);

  const profile = {
    login: owner,
    total_public_repos: allOwnerRepos.length || projects.length,
    ...contributionStats,
  };

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(
    outPath,
    JSON.stringify(
      {
        owner,
        synced_at: new Date().toISOString(),
        count: projects.length,
        profile,
        projects,
      },
      null,
      2
    ) + "\n",
    "utf8"
  );

  console.log(
    `[sync-github] Wrote ${projects.length} projects | active years: ${profile.active_years.join(", ")} (${profile.years_label}) -> ${outPath}`
  );
}

sync().catch((err) => {
  console.error("[sync-github] Failed:", err);
  process.exit(1);
});