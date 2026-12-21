const liveModules = import.meta.glob("../data/services-live.json", {
  eager: true,
});

const liveData =
  liveModules["../data/services-live.json"]?.default ??
  liveModules["../data/services-live.json"] ??
  { projects: [] };

const Services_Data = (Array.isArray(liveData?.projects) ? liveData.projects : []).map(
  (p, idx) => ({
    s_no: p.s_no || String(idx + 1).padStart(2, "0"),
    repo_name: p.repo_name || p.s_name || "",
    s_name: p.s_name || p.repo_name || "Untitled Project",
    s_desc: p.s_desc || "",
    repo_url: p.repo_url || "",
    live_url: p.live_url || null,
    stars: p.stars ?? 0,
    forks: p.forks ?? 0,
    watchers: p.watchers ?? 0,
    open_issues: p.open_issues ?? 0,
    pushed_at: p.pushed_at || "",
    updated_at: p.updated_at || "",
    languages: Array.isArray(p.languages) ? p.languages : [],
    topics: Array.isArray(p.topics) ? p.topics : [],
    stack: Array.isArray(p.stack)
      ? p.stack
      : [...new Set([...(p.languages || []), ...(p.topics || [])])],
  })
);

const DEFAULT_YEARS = [2023, 2024, 2025, 2026].map((year) => ({
  year,
  contributions: 0,
}));

const rawYears =
  Array.isArray(liveData?.profile?.contributions_by_year) &&
  liveData.profile.contributions_by_year.length > 0
    ? liveData.profile.contributions_by_year
    : DEFAULT_YEARS;

const activeYearsList = rawYears
  .filter((entry) => (entry?.contributions ?? 0) > 0)
  .map((entry) => entry.year);

const computedYearsCount = Math.max(
  4,
  activeYearsList.length || liveData?.profile?.years_learning_building || 4
);

export const Profile_Stats = {
  login: "Ameen-K-Nejeeb",
  started_year: 2023,
  years_learning_building: computedYearsCount,
  years_label: `${computedYearsCount}+`,
  active_years: activeYearsList.length > 0 ? activeYearsList : [2023, 2024, 2025, 2026],
  total_contributions: rawYears.reduce(
    (sum, entry) => sum + (entry?.contributions ?? 0),
    0
  ),
  contribution_source: liveData?.profile?.contribution_source || "fallback",
  total_public_repos: liveData?.profile?.total_public_repos ?? Services_Data.length,
  contributions_by_year: rawYears,
};

export default Services_Data;