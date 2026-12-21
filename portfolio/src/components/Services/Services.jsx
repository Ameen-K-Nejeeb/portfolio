import React, { useState } from 'react';
import './Services.css';
import theme from '../../assets/theme_pattern.svg';
import Services_Data from '../../assets/services_data';
import arrow_icon from '../../assets/arrow_icon.svg';

const Services = () => {
  const [showAll, setShowAll] = useState(false);
  const displayedServices = showAll ? Services_Data : Services_Data.slice(0, 6);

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
        {displayedServices.map((service, index) => (
          <article
            key={service.s_no || index}
            className="services-format"
            style={{ animationDelay: `${index * 0.07}s` }}
            onMouseMove={handleMouseMove}
          >
            <span className="bg-number">{service.s_no}</span>

            <div className="service-body">
              <h2>{service.s_name}</h2>
              <p>{service.s_desc}</p>
            </div>

            <div className="services-actions">
              <a
                href={service.repo_url || '#'}
                target="_blank"
                rel="noreferrer"
                className="project-link"
              >
                <span>Repository</span>
                <span className="arrow-circle">
                  <img src={arrow_icon} alt="" />
                </span>
              </a>

              {service.live_url && (
                <a
                  href={service.live_url}
                  target="_blank"
                  rel="noreferrer"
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
        ))}
      </div>

      {Services_Data.length > 6 && (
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
          />
        </button>
      )}
    </section>
  );
};

export default Services;