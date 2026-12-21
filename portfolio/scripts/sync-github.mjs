import fs from "node:fs";
import path from "node:path";

const OWNER = process.env.GITHUB_LOGIN || "Ameen-K-Nejeeb";
const TOKEN = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || "";

const CURATED_PROJECTS = [
  {
    s_no: "01",
    s_name: "FR Website",
    repo: "FR-Website",
    s_desc:
      "A full-stack travel and hospitality management platform designed to manage travel packages, hotel bookings, customer experiences, and role-based dashboards for users, staff, hotel staff, and administrators.",
    live_url: "https://fridayretreats.com",
  },
  {
    s_no: "02",
    s_name: "OLX Marketplace",
    repo: "OLX-Project-2",
    s_desc:
      "An OLX-inspired marketplace application built with React.js and Firebase. Enables users to list products, browse available items, and manage buying and selling activities.",
    live_url: "https://olx-project-2-one.vercel.app/",
  },
  {
    s_no: "03",
    s_name: "Blog App",
    repo: "Blog-React-App",
    s_desc:
      "A blog application built with React.js and Firebase, allowing users to create, read, update, and delete blog posts with authentication and a user-friendly interface.",
    live_url: "https://blog-app-a70ab.web.app/",
  },
  {
    s_no: "04",
    s_name: "LearnLoop",
    repo: "LearnLoop",
    s_desc:
      "A social learning platform built with Python, Django, HTML, CSS, and JavaScript. Enables users to ask questions, communicate, and participate in collaborative learning.",
    live_url: "",
  },
  {
    s_no: "05",
    s_name: "Gym Management API",
    repo: "Gym_management_DRF",
    s_desc:
      "A backend-focused gym management system built with Python, Django, and Django REST Framework. Provides REST APIs for membership management, user authentication, payment tracking, and subscription management.",
    live_url: "",
  },
  {
    s_no: "06",
    s_name: "Django ToDo App",
    repo: "django-todo",
    s_desc:
      "A full-stack Django task management application featuring user authentication, personalized task management, and a custom admin dashboard with user search and pagination.",
    live_url: "",
  },
  {
    s_no: "07",
    s_name: "FlipZone",
    repo: "flipzone",
    s_desc:
      "An e-commerce shopping cart application developed using Python, JavaScript, HTML, and CSS. Allows users to browse products, add items to their cart, and manage purchases.",
    live_url: "",
  },
  {
    s_no: "08",
    s_name: "Shopping Cart Application",
    repo: "shoping_cart",
    s_desc:
      "A shopping cart application developed using Python, JavaScript, HTML, and CSS. Allows users to browse products, add items to their cart, and manage their shopping experience.",
    live_url: "",
  },
  {
    s_no: "09",
    s_name: "ClipFution",
    repo: "ClipFusion",
    s_desc:
      "A Netflix-inspired movie browsing application built with JavaScript, HTML, and CSS. Features movie posters, trailer previews, and an interactive user interface.",
    live_url: "",
  },
  {
    s_no: "10",
    s_name: "Quiz Application",
    repo: "quiz-application",
    s_desc:
      "An interactive quiz application built with Python, JavaScript, HTML, and CSS. Enables users to answer questions, track their performance, and view their final scores.",
    live_url: "",
  },
  {
    s_no: "11",
    s_name: "Personal Portfolio Website",
    repo: "portfolio",
    s_desc:
      "A responsive portfolio website built with React.js to showcase technical skills, projects, achievements, and experience in web development and machine learning.",
    live_url: "https://ameenknejeeb.in",
  },
  {
    s_no: "12",
    s_name: "ToDo App",
    repo: "ToDoApp",
    s_desc:
      "A simple Todo App built with python. This application allows users to easily manage their tasks by adding, editing, and deleting them. It features task completion toggles and a clean, user-friendly interface for better task organization.",
    live_url: "",
  },
  {
    s_no: "13",
    s_name: "Java Swing Calculator",
    repo: "JAVA-Calculator",
    s_desc:
      "A simple GUI-based calculator built using Java Swing. This calculator supports basic arithmetic operations such as addition, subtraction, multiplication, and division.",
    live_url: "",
  },
];

const cwd = process.cwd();
const outPath = cwd.endsWith(`${path.sep}portfolio`)
  ? path.resolve("src/data/services-live.json")
  : path.resolve("portfolio/src/data/services-live.json");

async function fetchRepoGraphQL(repoName) {
  const query = `
    query($owner: String!, $name: String!) {
      repository(owner: $owner, name: $name) {
        name
        description
        url
        homepageUrl
        stargazerCount
        forkCount
        pushedAt
        defaultBranchRef {
          target {
            ... on Commit {
              history { totalCount }
            }
          }
        }
        languages(first: 5, orderBy: { field: SIZE, direction: DESC }) {
          edges {
            size
            node { name color }
          }
        }
        repositoryTopics(first: 8) {
          nodes { topic { name } }
        }
      }
    }
  `;

  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      "Content-Type": "application/json",
      "User-Agent": `${OWNER}-portfolio-sync`,
    },
    body: JSON.stringify({ query, variables: { owner: OWNER, name: repoName } }),
  });

  const json = await res.json().catch(() => null);
  if (!res.ok || json?.errors || !json?.data?.repository) {
    throw new Error(json?.errors?.[0]?.message || `HTTP ${res.status}`);
  }

  const r = json.data.repository;
  return {
    repo_url: r.url,
    github_desc: r.description || "",
    github_homepage: r.homepageUrl || "",
    stars: r.stargazerCount ?? 0,
    forks: r.forkCount ?? 0,
    commits: r.defaultBranchRef?.target?.history?.totalCount ?? 0,
    pushed_at: r.pushedAt || "",
    topics: (r.repositoryTopics?.nodes || []).map((n) => n.topic.name),
    languages: (r.languages?.edges || []).map((e) => ({
      name: e.node.name,
      color: e.node.color || "#8b5cf6",
      size: e.size || 0,
    })),
  };
}

async function fetchRepoRest(repoName) {
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": `${OWNER}-portfolio-sync`,
  };
  const res = await fetch(
    `https://api.github.com/repos/${encodeURIComponent(OWNER)}/${encodeURIComponent(repoName)}`,
    { headers }
  );
  if (!res.ok) {
    throw new Error(`REST HTTP ${res.status}`);
  }
  const r = await res.json();

  let languages = [];
  if (r.languages_url) {
    const langRes = await fetch(r.languages_url, { headers }).catch(() => null);
    if (langRes?.ok) {
      const map = await langRes.json();
      languages = Object.entries(map).map(([name, size]) => ({
        name,
        color: "#da7c25",
        size,
      }));
    }
  }

  return {
    repo_url: r.html_url,
    github_desc: r.description || "",
    github_homepage: r.homepage || "",
    stars: r.stargazers_count ?? 0,
    forks: r.forks_count ?? 0,
    commits: 0,
    pushed_at: r.pushed_at || "",
    topics: Array.isArray(r.topics) ? r.topics : [],
    languages,
  };
}

async function main() {
  const useGraphQL = Boolean(TOKEN);
  const results = [];

  for (const item of CURATED_PROJECTS) {
    const fallbackUrl = `https://github.com/${OWNER}/${item.repo}`;
    let meta = {
      repo_url: fallbackUrl,
      github_desc: "",
      github_homepage: "",
      stars: 0,
      forks: 0,
      commits: 0,
      pushed_at: "",
      topics: [],
      languages: [],
    };

    try {
      meta = useGraphQL
        ? await fetchRepoGraphQL(item.repo)
        : await fetchRepoRest(item.repo);
    } catch (err) {
      if (useGraphQL) {
        try {
          meta = await fetchRepoRest(item.repo);
        } catch {
          console.warn(`[sync-services] Skipped live fetch for ${item.repo}: ${err.message}`);
        }
      } else {
        console.warn(`[sync-services] Skipped live fetch for ${item.repo}: ${err.message}`);
      }
    }

    const liveUrl = item.live_url || meta.github_homepage || "";
    results.push({
      s_no: item.s_no,
      s_name: item.s_name,
      // Keep your curated description by default; use USE_GITHUB_DESC=true to overwrite
      s_desc:
        process.env.USE_GITHUB_DESC === "true" && meta.github_desc
          ? meta.github_desc
          : item.s_desc,
      repo_url: meta.repo_url || fallbackUrl,
      live_url: liveUrl,
      stars: meta.stars,
      forks: meta.forks,
      commits: meta.commits,
      pushed_at: meta.pushed_at,
      topics: meta.topics,
      languages: meta.languages,
    });
  }

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(
    outPath,
    `${JSON.stringify({ updatedAt: new Date().toISOString(), projects: results }, null, 2)}\n`,
    "utf8"
  );
  console.log(`[sync-services] Wrote ${results.length} projects to ${outPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});