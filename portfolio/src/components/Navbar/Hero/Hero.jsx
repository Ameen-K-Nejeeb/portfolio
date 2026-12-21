import React from 'react';
import './Hero.css';
import profileimage from '../../../assets/profilee.svg';
import AnchorLink from 'react-anchor-link-smooth-scroll';

const Hero = () => {
  return (
    <section id="home" className="hero">
      <div className="hero-badge hero-anim">
        <span className="status-dot" />
        Available for Full-Stack Engineering Roles
      </div>

      <div className="hero-avatar-wrap hero-anim delay-1">
        <div className="hero-avatar-ring" />
        <img src={profileimage} alt="Ameen K Nejeeb" className="hero-avatar" />
      </div>

      <h1 className="hero-title hero-anim delay-2">
        I'm <span>Ameen K Nejeeb,</span>
        <br />
        Full-Stack Developer
      </h1>

      <p className="hero-subtitle hero-anim delay-3">
        Architecting reliable Python, Django &amp; React applications with clean APIs,
        scalable schemas, and refined user interfaces.
      </p>

      <div className="hero-action hero-anim delay-4">
        <AnchorLink className="hero-btn-primary anchor-link" offset={70} href="#contact">
          Connect with me
        </AnchorLink>

        <AnchorLink className="hero-btn-secondary anchor-link" offset={70} href="#services">
          Explore Projects
        </AnchorLink>
      </div>
    </section>
  );
};

export default Hero;