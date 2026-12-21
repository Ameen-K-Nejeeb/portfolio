import React, { useEffect, useRef, useState } from 'react';
import './About.css';
import theme_pattern from '../../assets/theme_pattern.svg';
import profile from '../../assets/profilees.svg';
import Services_Data, { Profile_Stats } from '../../assets/services_data';

const SKILLS = [
  { name: 'Python, Django & DRF', percent: 88 },
  { name: 'React.js & Redux Toolkit', percent: 82 },
  { name: 'JavaScript (ES6+)', percent: 82 },
  { name: 'PostgreSQL & SQL', percent: 78 },
  { name: 'Firebase & Supabase', percent: 76 },
  { name: 'Git, GitHub & Linux', percent: 84 },
];

const About = () => {
  const sectionRef = useRef(null);
  const [inView, setInView] = useState(false);

  const contributionsByYear = Array.isArray(Profile_Stats?.contributions_by_year)
    ? Profile_Stats.contributions_by_year
    : [];

  const activeYearsCount = contributionsByYear.filter(
    (entry) => (entry?.contributions ?? 0) > 0
  ).length;

  const computedYears = Math.max(
    4,
    activeYearsCount || Profile_Stats?.years_learning_building || 4
  );

  const totalProjects = Services_Data.length;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          obs.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section id="about" className="about" ref={sectionRef}>
      <div className="section-heading">
        <h1>About Me</h1>
        <img src={theme_pattern} alt="" />
      </div>

      <div className={`about-section ${inView ? 'is-visible' : ''}`}>
        <div className="about-left">
          <div className="about-img-card">
            <img src={profile} alt="Ameen K Nejeeb" />
          </div>
        </div>

        <div className="about-right">
          <div className="about-para">
            <p>
              I am Ameen K Nejeeb, a Full-Stack Developer focused on building
              practical, scalable web applications with Python, Django, Django
              REST Framework, PostgreSQL, React.js, and modern JavaScript.
            </p>
            <p>
              From role-based hospitality platforms like <strong>Friday Retreats</strong>{' '}
              and multi-vendor commerce builds like <strong>OrnaStyle</strong> to{' '}
              <strong>OLX Market</strong> and RESTful backend APIs, I enjoy turning
              complex requirements into clean, fast products.
            </p>
          </div>

          <div className="about-skills">
            {SKILLS.map((skill, idx) => (
              <div className="about-skill" key={skill.name}>
                <div className="about-skill-meta">
                  <span>{skill.name}</span>
                  <span className="about-skill-pct">{skill.percent}%</span>
                </div>
                <div className="skill-bar">
                  <div
                    className="skill-fill"
                    style={{
                      transform: inView ? `scaleX(${skill.percent / 100})` : 'scaleX(0)',
                      transitionDelay: `${idx * 0.08}s`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="about-achievements">
        <div className="about-achievement">
          <h1>{computedYears}+</h1>
          <p>YEARS LEARNING &amp; BUILDING</p>

          {/* {contributionsByYear.length > 0 && (
            <div className="contribution-years">
              {contributionsByYear.map(({ year, contributions }) => (
                <span
                key={year}
                className={`year-chip ${contributions > 0 ? 'is-active' : ''}`}
                style={{ marginRight: '10px' }}
                >
                {year}
                </span>
              ))}
            </div>
          )} */}
        </div>

        <div className="achievement-divider" />

        <div className="about-achievement">
          <h1>{totalProjects}+</h1>
          <p>PROJECTS DEVELOPED</p>
        </div>

        <div className="achievement-divider" />

        <div className="about-achievement">
          <h1>100%</h1>
          <p>COMMITMENT TO CRAFT</p>
        </div>
      </div>
    </section>
  );
};

export default About;