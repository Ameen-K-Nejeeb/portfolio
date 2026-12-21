import React, { useRef } from "react";
import { motion, useInView } from "framer-motion";
import stats from "../../data/github-stats.json";
import "./ProjectsLive.css";

const STACK_LOGOS = {
  Python: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg",
  JavaScript: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg",
  TypeScript: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg",
  HTML: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg",
  CSS: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg",
  Shell: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/bash/bash-original.svg",
};

const easeLuxury = [0.22, 1, 0.36, 1];

function SpotlightCard({ repo, index }) {
  const cardRef = useRef(null);

  const handleMouseMove = (e) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    cardRef.current.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    cardRef.current.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <motion.article
      ref={cardRef}
      onMouseMove={handleMouseMove}
      className="project-card"
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.65, delay: index * 0.08, ease: easeLuxury }}
    >
      <div className="project-top">
        <h3>{repo.name}</h3>
        <div className="project-metrics">
          <span>{repo.commits} commits</span>
          <span>★ {repo.stars}</span>
        </div>
      </div>

      <p className="project-desc">{repo.description || "Full-stack repository synced from GitHub."}</p>

      <div className="project-stack">
        {repo.languages.slice(0, 4).map((lang) => (
          <span key={lang.name} className="stack-chip">
            {STACK_LOGOS[lang.name] && (
              <img src={STACK_LOGOS[lang.name]} alt={lang.name} className="stack-logo" />
            )}
            {lang.name}
          </span>
        ))}
      </div>

      <div className="project-links">
        <a href={repo.url} target="_blank" rel="noreferrer">Code ↗</a>
        {repo.homepage && (
          <a href={repo.homepage} target="_blank" rel="noreferrer">Live ↗</a>
        )}
      </div>
    </motion.article>
  );
}

export default function ProjectsLive() {
  const barsRef = useRef(null);
  const inView = useInView(barsRef, { once: true, amount: 0.25 });

  return (
    <section id="services" className="projects-section">
      <div className="projects-header">
        <h2>Selected Builds</h2>
        <p>
          {stats.totalCommitContributions} commits this year · Synced{" "}
          {new Date(stats.updatedAt).toLocaleDateString()}
        </p>
      </div>

      <div className="projects-grid">
        {stats.repos.map((repo, i) => (
          <SpotlightCard key={repo.name} repo={repo} index={i} />
        ))}
      </div>

      <div ref={barsRef} className="live-skills-panel">
        <h3>Live Stack Weight (From Pinned Repos)</h3>
        {stats.skills.map((skill) => (
          <div key={skill.name} className="live-skill-row">
            <span>{skill.name}</span>
            <div className="live-track">
              <motion.div
                className="live-fill"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: inView ? skill.percent / 100 : 0 }}
                transition={{ duration: 1.1, ease: easeLuxury }}
              />
            </div>
            <span>{skill.percent}%</span>
          </div>
        ))}
      </div>
    </section>
  );
}