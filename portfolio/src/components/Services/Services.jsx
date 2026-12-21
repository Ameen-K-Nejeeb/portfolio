import React, { useEffect, useState } from 'react';
import './Services.css';
import theme from '../../assets/theme_pattern.svg';
import Services_Data from '../../assets/services_data';
import arrow_icon from '../../assets/arrow_icon.svg';

const GITHUB_OWNER = 'Ameen-K-Nejeeb';
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

function normalizeUrl(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return null;
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

function readCachedRepo(repoName) {
  try {
    const raw = sessionStorage.getItem(`gh_repo_${GITHUB_OWNER}_${repoName}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Date.now() - parsed.ts > CACHE_TTL_MS) return null;
    return parsed.data;
  } catch {
    return null;
  }
}

function writeCachedRepo(repoName, data) {
  try {
    sessionStorage.setItem(
      `gh_repo_${GITHUB_OWNER}_${repoName}`,
      JSON.stringify({ ts: Date.now(), data })
    );
  } catch {
    // ignore storage quota / privacy mode errors
  }
}

const Services = () => {
  const [showAll, setShowAll] = useState(false);
  const [liveOverrides, setLiveOverrides] = useState({});

  useEffect(() => {
    let cancelled = false;

    const reposToCheck = Services_Data.filter((item) => item.repo_name);
    if (reposToCheck.length === 0) return;

    async function fetchLiveDescriptions() {
      const updates = {};

      await Promise.all(
        reposToCheck.map(async (item) => {
          const repoName = item.repo_name;
          const cached = readCachedRepo(repoName);
          if (cached) {
            updates[repoName] = cached;
            return;
          }

          try {
            const res = await fetch(
              `https://api.github.com/repos/${encodeURIComponent(GITHUB_OWNER)}/${encodeURIComponent(repoName)}`,
              { headers: { Accept: 'application/vnd.github+json' } }
            );
            if (!res.ok) return;
            const json = await res.json();
            const payload = {
              description: typeof json.description === 'string' ? json.description : '',
              stars: typeof json.stargazers_count === 'number' ? json.stargazers_count : item.stars,
              homepage: typeof json.homepage === 'string' ? json.homepage : '',
            };
            writeCachedRepo(repoName, payload);
            updates[repoName] = payload;
          } catch {
            // keep static JSON fallback on network/rate-limit errors
          }
        })
      );

      if (!cancelled && Object.keys(updates).length > 0) {
        setLiveOverrides((prev) => ({ ...prev, ...updates }));
      }
    }

    fetchLiveDescriptions();
    return () => {
      cancelled = true;
    };
  }, []);

  const mergedServices = Services_Data.map((service) => {
    const live = service.repo_name ? liveOverrides[service.repo_name] : null;
    const mergedDesc =
      live && live.description.trim()
        ? live.description.trim()
        : (service.s_desc || '').trim();

    const rawLiveUrl = service.live_url || (live?.homepage ? normalizeUrl(live.homepage) : null);

    return {
      ...service,
      s_desc: mergedDesc,
      stars: live?.stars ?? service.stars ?? 0,
      live_url: rawLiveUrl,
    };
  });

  const displayedServices = showAll
    ? mergedServices
    : mergedServices.slice(0, 6);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <section id="services" className="services">
      <div className="section-heading">
        <h1>My Projects</h1>
        <img src={theme} alt="" />
      </div>

      <div className="services-container">
        {displayedServices.map((service, index) => {
          const stackItems =
            Array.isArray(service.stack) && service.stack.length > 0
              ? service.stack
              : service.languages || [];

          const normalizedStack = stackItems
            .map((entry) => (typeof entry === 'string' ? entry : entry?.name))
            .filter(Boolean)
            .slice(0, 4);

          const safeLiveUrl = normalizeUrl(service.live_url);

          return (
            <article
              key={service.repo_name || service.s_no || index}
              className="services-format"
              style={{ animationDelay: `${index * 0.07}s` }}
              onMouseMove={handleMouseMove}
            >
              <span className="bg-number">{service.s_no}</span>

              <div className="service-body">
                <h2>{service.s_name}</h2>
                {service.s_desc ? (
                  <p>{service.s_desc}</p>
                ) : (
                  <p className="service-desc-empty">
                    No GitHub description added yet.
                  </p>
                )}

                <div className="service-meta">
                  <span>★ {service.stars ?? 0}</span>
                  {(service.commits ?? 0) > 0 && (
                    <span>{service.commits} commits</span>
                  )}
                  {normalizedStack.map((label) => (
                    <span key={label} className="lang-pill">
                      {label}
                    </span>
                  ))}
                </div>
              </div>

              <div className="services-actions">
                <a
                  href={service.repo_url || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="project-link"
                >
                  <span>Repository</span>
                  <span className="arrow-circle">
                    <img src={arrow_icon} alt="" />
                  </span>
                </a>

                {safeLiveUrl && (
                  <a
                    href={safeLiveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="project-link live-link"
                  >
                    <span>Live Demo</span>
                    <span className="arrow-circle">
                      <img src={arrow_icon} alt="" />
                    </span>
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {mergedServices.length > 6 && (
        <button
          type="button"
          className="myproject-showmore"
          onClick={() => setShowAll((prev) => !prev)}
        >
          <span>{showAll ? 'Show Less' : 'Show More'}</span>
          <img
            src={arrow_icon}
            alt=""
            className={showAll ? 'rotate-up' : 'rotate-down'}
            style={{ height: '15px', width: 'auto' }}
          />
        </button>
      )}
    </section>
  );
};

export default Services;