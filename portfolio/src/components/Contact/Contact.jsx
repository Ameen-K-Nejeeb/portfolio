import React, { useState } from 'react';
import './Contact.css';
import theme from '../../assets/theme_pattern.svg';
import mail from '../../assets/mail_icon.svg';
import location from '../../assets/location_icon.svg';
import call from '../../assets/call_icon.svg';
import insta from '../../assets/instagram-svgrepo-com.svg';
import facebook from '../../assets/facebook-svgrepo-com (2).svg';
import Github from '../../assets/github-logo-svgrepo-com.svg';
import Linkdin from '../../assets/linkedin-svgrepo-com (1).svg';

const WEB3FORMS_KEY =
  import.meta.env.VITE_WEB3FORMS_KEY || '557597b3-1796-48b1-800f-008495ed990c';

const Contact = () => {
  const [status, setStatus] = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(false);

  const onSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setStatus({ type: '', message: '' });

    const formData = new FormData(event.target);
    formData.append('access_key', WEB3FORMS_KEY);

    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(Object.fromEntries(formData)),
      }).then((r) => r.json());

      if (res.success) {
        setStatus({ type: 'success', message: 'Message sent — I will get back to you soon.' });
        event.target.reset();
      } else {
        setStatus({ type: 'error', message: 'Could not send message. Please try again.' });
      }
    } catch {
      setStatus({ type: 'error', message: 'Network error. Please check your connection.' });
    }
    setLoading(false);
  };

  return (
    <section id="contact" className="contact">
      <div className="section-heading">
        <h1>Contact Me</h1>
        <img src={theme} alt="" />
      </div>

      <div className="contact-section">
        <div className="contact-left">
          <h2>Let's build something great.</h2>
          <p>
            Open to full-stack engineering roles, freelance builds, and technical
            collaborations.
          </p>

          <div className="contact-details">
            <div className="contact-detail">
              <img src={mail} alt="" />
              <span>ameenknejeeb8701@gmail.com</span>
            </div>
            <div className="contact-detail">
              <img src={call} alt="" />
              <span>Reach Me Online</span>
            </div>
            <div className="contact-detail">
              <img src={location} alt="" />
              <span>Kerala, India</span>
            </div>
          </div>

          <div className="social-media">
            <a href="https://github.com/Ameen-K-Nejeeb" target="_blank" rel="noreferrer" className="social-icon">
              <img src={Github} alt="GitHub" />
            </a>
            <a href="https://www.linkedin.com/in/ameen-k-nejeeb-002167284/" target="_blank" rel="noreferrer" className="social-icon">
              <img src={Linkdin} alt="LinkedIn" />
            </a>
            <a href="https://www.instagram.com/its._me._ameen/" target="_blank" rel="noreferrer" className="social-icon">
              <img src={insta} alt="Instagram" />
            </a>
            <a href="https://www.facebook.com/ameen.amee.5851" target="_blank" rel="noreferrer" className="social-icon">
              <img src={facebook} alt="Facebook" />
            </a>
          </div>
        </div>

        <form onSubmit={onSubmit} className="contact-right">
          <div className="form-group">
            <label htmlFor="contact-name">Your Name</label>
            <input id="contact-name" type="text" name="name" placeholder="Enter your name" required />
          </div>

          <div className="form-group">
            <label htmlFor="contact-email">Your Email</label>
            <input id="contact-email" type="email" name="email" placeholder="you@example.com" required />
          </div>

          <div className="form-group">
            <label htmlFor="contact-msg">Your Message</label>
            <textarea id="contact-msg" name="message" rows="5" placeholder="Tell me about your project or role..." required />
          </div>

          <button type="submit" className="contact-submit" disabled={loading}>
            {loading ? 'Sending...' : 'Send Message'}
          </button>

          {status.message && (
            <p className={`form-status ${status.type}`}>{status.message}</p>
          )}
        </form>
      </div>
    </section>
  );
};

export default Contact;