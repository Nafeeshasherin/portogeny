import animation from "../assets/animation/animation.mp4";
import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import LoginSignup from '../components/loginSignup.jsx';

function Home() {
    const handleSelect = (template) => {
        // Navigate to the TemplateDetail page and pass template info in state
        navigate("/template-detail", { state: { template } });
    };

    const [showLogin, setShowLogin] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(false);

    const handleLogin = () => {
        setIsLoggedIn(true);
        setShowLogin(false);
    };

    const templateScrollRef = useRef(null);
    const [translateX, setTranslateX] = useState(0);
    const [paused, setPaused] = useState(false);
    const pausedRef = useRef(false);

    const templates = [
        { src: "/img/temp1-thumbnail.png", preview: "Template-1" },
        { src: "/img/temp2-thumbnail.png", preview: "Template-2" },
        { src: "/img/temp3-thumbnail.png", preview: "Template-3" },
        { src: "/img/temp4-thumbnail.png", preview: "Template-4" },
        { src: "/img/temp5-thumbnail.png", preview: "Template-5" },
        { src: "/img/temp6-thumbnail.png", preview: "Template-6" },
    ];

    const navigate = useNavigate();  // React Router navigation

    useEffect(() => {
        const container = templateScrollRef.current;
        if (!container) return;

        const inner = container.querySelector(".templates-scroll-inner");
        const totalWidth = container.scrollWidth / 2;
        let current = 0;

        const step = () => {
            if (!pausedRef.current) {
                current += 1;

                if (current >= totalWidth) {
                    current = 0;
                }

                inner.style.transform = `translateX(${-current}px)`;
            }
            requestAnimationFrame(step);
        };

        step();
    }, []);

    useEffect(() => {
        const section = document.querySelector(".customize-section");

        function checkVisibility() {
            const rect = section.getBoundingClientRect();
            if (rect.top < window.innerHeight - 100) {
                section.classList.add("show");
            }
        }

        window.addEventListener("scroll", checkVisibility);
        checkVisibility();

        return () => window.removeEventListener("scroll", checkVisibility);
    }, []);

    return (
        <>
            <main>
                <section className="hero-section">
                    <div className="container">
                        <div className="hero-content">
                            <div className="sub-label">
                                <i className="fa-solid fa-graduation-cap"></i>
                                For Students & Freshers
                            </div>
                            <h1>
                                Build Your <span className="text-color">Stunning</span> &
                                <span className="text-color">Professional </span>Portfolios
                            </h1>
                            <p>
                                Create stunning digital portfolios to showcase your skills, projects, and achievements — no
                                coding needed.
                            </p>
                            <div className="btn-container">
                                <button className="btn main" onClick={() => setShowLogin(true)}>
                                    <span className="btn-text">Get Started</span>
                                    <i className="fa-solid fa-arrow-right-long"></i>
                                </button>
                                <button className="explore main" onClick={() => navigate("/templates")}>Explore Designs</button>
                            </div>
                        </div>
                        <div className="hero-img">
                            <img src="/img/undraw_portfolio-update_6bro.svg" alt="Portfolio-update" />
                        </div>
                    </div>
                </section>


                <section className="template-section">
                    <div className="template-content">
                        <h2>Get Started with a Professionally Designed Template</h2>
                        <p>Choose from stunning templates tailored for students and freshers — fully customizable and easy to
                            edit in minutes.</p>
                    </div>

                    <div className="templates-scroll" ref={templateScrollRef}>
                        <div
                            className="templates-scroll-inner"
                            style={{ display: "flex", transform: `translateX(${translateX}px)` }}
                        >
                            {templates.map((t, i) => (
                                <div className="template-card" key={i} onMouseEnter={() => (pausedRef.current = true)}
                                    onMouseLeave={() => (pausedRef.current = false)}
                                >
                                    <img src={t.src} alt={`Template ${i + 1}`} />
                                    <div className="template-hover">
                                        <a
                                            href={`template-preview.html?template=${t.preview}`}
                                            className="btn-preview"
                                            target="_blank"
                                        >
                                            Preview
                                        </a>
                                        <a href="#" className="btn-select">
                                            Select
                                        </a>
                                    </div>
                                </div>
                            ))}

                            {/* Duplicate for seamless scroll */}
                            {templates.map((t, i) => (
                                <div className="template-card" key={i + templates.length} onMouseEnter={() => (pausedRef.current = true)}
                                    onMouseLeave={() => (pausedRef.current = false)}
                                >
                                    <img src={t.src} alt={`Template ${i + 1}`} />
                                    <div className="template-hover">
                                        <a
                                            href={`template-preview.html?template=${t.preview}`}
                                            className="btn-preview"
                                            target="_blank"
                                        >
                                            Preview
                                        </a>
                                        <button className="btn-select" onClick={() => handleSelect(t)}>
                                            Select
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <button className="btn main" onClick={() => navigate("/templates")}>
                        <span className="btn-text">Explore All</span>
                        <i className="fa-solid fa-arrow-right-long"></i>
                    </button>
                </section>

                <section className="customize-section">
                    <div className="customize-content">
                        <h2>
                            Or <span className="highlight">Shape Your Portfolio</span> to
                            <span className="gradient-text">Match Your Vision</span>
                        </h2>
                        <p className="description">
                            Add your own photos, choose unique styles, and arrange sections exactly how you want.
                            Bring your skills and personality to life with design tools that give you full control.
                        </p>

                        <div className="badges">
                            <span className="badge">✔ Seamless section editing</span>
                            <span className="badge">✔ Flexible layout control</span>
                            <span className="badge">✔ Easy drag-and-drop arrangement</span>
                        </div>

                        <button className="primary-btn" onClick={() => setShowLogin(true)}>Get Started</button>
                    </div>

                    <div className="customize-mockup">
                        <div className="mockup-box">
                            <video autoPlay loop muted playsInline>
                                <source src={animation} type="video/mp4" />
                                Your browser does not support the video tag.
                            </video>
                        </div>
                    </div>

                </section>

                <section className="features-section">
                    <h2 className="features-heading"> Ready to turn your skills into opportunities?</h2>
                    <p className="features-subheading">Create a professional portfolio in minutes — no design skills needed.</p>
                    <div className="container">

                        <div className="features-cards">
                            <div className="feature-card">
                                <i className="fa-solid fa-palette"></i>
                                <h3>Professional & Modern Designs</h3>
                                <p>Choose from sleek, modern templates tailored to showcase your skills and projects with
                                    elegance.</p>
                            </div>
                            <div className="feature-card">
                                <i className="fa-solid fa-bolt"></i>
                                <h3>Quick & Easy Setup</h3>
                                <p>Create your portfolio in minutes without coding knowledge — just fill in your details and
                                    publish.</p>
                            </div>
                            <div className="feature-card">
                                <i className="fa-solid fa-mobile-screen-button"></i>
                                <h3>Fully Responsive</h3>
                                <p>Your portfolio will look perfect on all devices, from desktops to smartphones.</p>
                            </div>
                            <div className="feature-card">
                                <i className="fa-solid fa-share-nodes"></i>
                                <h3>Instant Sharing</h3>
                                <p>Share your unique portfolio link with recruiters, clients, or on social media instantly.</p>
                            </div>

                        </div>
                    </div>
                </section>

                {showLogin && !isLoggedIn && (
                    <LoginSignup
                        onLogin={handleLogin}
                        onClose={() => setShowLogin(false)}
                    />
                )}
            </main>

        </>
    );
}

export default Home;
