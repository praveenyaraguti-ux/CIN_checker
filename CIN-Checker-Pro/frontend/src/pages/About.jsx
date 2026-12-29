import React from 'react';
import './About.css';
import praveenPhoto from '../assets/praveen.png';
import {
  TargetIcon, CodeIcon, SparklesIcon, UserIcon, ServerIcon,
  LayoutIcon, PaletteIcon, PlugIcon, RocketIcon,
} from '../components/Icons';

function About() {
  return (
    <div className="about-wrapper">
    <div className="about">
      <h1>About CIN Checker Pro</h1>

      <section className="about-card glass-card">
        <h2 className="section-title"><span className="title-icon"><TargetIcon size={22} /></span>Project Overview</h2>
        <p>CIN Checker Pro is a modern, full-stack web application built with microservices architecture. It provides instant validation and information extraction for Indian Corporate Identity Numbers (CINs) and Limited Liability Partnership Identification Numbers (LLPINs).</p>
      </section>

      <section className="about-card glass-card">
        <h2 className="section-title"><span className="title-icon"><CodeIcon size={22} /></span>Tech Stack</h2>
        <div className="tech-grid">
          <div className="tech-item">
            <span className="tech-icon"><ServerIcon size={26} /></span>
            <h3>Backend</h3>
            <p>Python + Flask microservices</p>
          </div>
          <div className="tech-item">
            <span className="tech-icon"><LayoutIcon size={26} /></span>
            <h3>Frontend</h3>
            <p>React with modern styling</p>
          </div>
          <div className="tech-item">
            <span className="tech-icon"><PaletteIcon size={26} /></span>
            <h3>Design</h3>
            <p>Neon Blue + Glassmorphism</p>
          </div>
          <div className="tech-item">
            <span className="tech-icon"><PlugIcon size={26} /></span>
            <h3>API</h3>
            <p>REST APIs with CORS</p>
          </div>
        </div>
      </section>

      <section className="about-card glass-card">
        <h2 className="section-title"><span className="title-icon"><SparklesIcon size={22} /></span>Features</h2>
        <ul className="features-list">
          <li>Instant CIN/LLPIN validation</li>
          <li>Batch processing capabilities</li>
          <li>Detailed company information extraction</li>
          <li>Fully responsive design</li>
          <li>Microservices architecture</li>
          <li>Validation history with CSV export</li>
        </ul>
      </section>

      <section className="about-card glass-card developer-section">
        <div className="developer-content">
          <div className="developer-photo">
            <img src={praveenPhoto} alt="Yaraguti Praveen Reddy" />
          </div>
          <div className="developer-info">
            <h2 className="section-title"><span className="title-icon"><UserIcon size={22} /></span>Developer</h2>
            <h3 className="dev-name">Yaraguti Praveen Reddy</h3>
            <p className="dev-title">Full Stack Developer | AI/ML Enthusiast</p>

            <div className="dev-bio">
              <p>Computer Science and Engineering undergraduate at Sathyabama Institute of Science and Technology, passionate about building real-world software and AI-driven applications.</p>

              <p><strong>Core Focus:</strong> Full Stack Development & Backend Engineering with hands-on experience in modern technologies and frameworks.</p>

              <p><strong>Expertise:</strong> Python • Django • FastAPI • React • REST APIs • SQL • AI/ML • GenAI • LangChain • RAG</p>

              <p><strong>Experience:</strong> AI & Machine Learning internship • 150+ LeetCode problems solved • Built AI-powered Document Q&A system • AI Resume Analyzer</p>

              <p className="dev-cta"><RocketIcon size={18} /> Exploring opportunities in Software Development, Full Stack Development, and Backend Engineering to build impactful products.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
    </div>
  );
}

export default About;
