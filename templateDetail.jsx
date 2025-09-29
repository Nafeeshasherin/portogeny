import React, { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FaDesktop, FaMobileAlt } from "react-icons/fa";

const TEMPLATE_FEATURES = [
  "Fully responsive and customizable design",
  "Simple drag-and-drop content editing",
  "Performance optimized and SEO-ready",
  "Cross-browser compatible"
];

const RECOMMENDED_TEMPLATES = [
  {
    id: "1",
    title: "Modern Resume",
    description: "A sleek resume template designed for professionals.",
    image: "/img/temp1-thumbnail.png",
  },
  {
    id: "2",
    title: "Creative Portfolio",
    description: "Showcase your projects with this bold portfolio layout.",
    image: "/img/temp3-thumbnail.png",
  },
  {
    id: "3",
    title: "Minimalist CV",
    description: "Clean and minimalist CV for easy reading.",
    image: "/img/temp5-thumbnail.png",
  }
];

const DUMMY_FAQ = [
  {
    question: "Can I customize colors and fonts?",
    answer: "Yes, you can easily change colors, fonts, and layout settings without coding."
  },
  {
    question: "Are the templates mobile-friendly?",
    answer: "All templates are fully responsive and optimized for mobile devices."
  },
  {
    question: "How do I publish my portfolio?",
    answer: "After customization, you can export your portfolio or publish it directly using our platform."
  }
];

const DEVICE_VIEWS = {
  desktop: { width: 1100, icon: <FaDesktop />, label: "Desktop" },
  mobile: { width: 400, icon: <FaMobileAlt />, label: "Mobile" },
};

export default function TemplateDetail() {
  const location = useLocation();
  const navigate = useNavigate();
  const template = location.state?.template || {};

  const defaultColors = ["#2867B2", "#00B3C6", "#FF6B6B"];
  const defaultImages = ["/placeholder1.jpg", "/placeholder2.jpg"];
  const colorThemes =
    template.colorThemes?.length ? template.colorThemes : defaultColors;
  const images = template.images?.length ? template.images : defaultImages;

  useEffect(() => {
    if (!location.state?.template) navigate("/templates", { replace: true });
  }, [location.state?.template, navigate]);

  const [device, setDevice] = useState("desktop");
  const [activeColor, setActiveColor] = useState(colorThemes[0]);
  const previewWrapperRef = useRef(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const handleResize = () => {
      if (previewWrapperRef.current) {
        const containerWidth = previewWrapperRef.current.offsetWidth;
        const scaleValue = containerWidth / DEVICE_VIEWS[device].width;
        setScale(scaleValue > 1 ? 1 : scaleValue);
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [device]);

  const [openFaq, setOpenFaq] = useState(null);

  // Recommended Templates
  const currentId = template.id;
  const filteredTemplates = RECOMMENDED_TEMPLATES.filter(tpl => tpl.id !== currentId);
  const randomTemplates = filteredTemplates
    .sort(() => Math.random() - 0.5)
    .slice(0, 3);

  // Navigate to DesigningPage
  const handleCustomizeClick = () => {
    navigate("/designingPage", { state: { template, selectedColor: activeColor, hideFooter: true} });
  };

  return (
    <div style={{ background: "#f5f8fa" }}>
      <div className="pageWrap">
        {/* Left Panel (Preview) */}
        <div className="leftPanel">
          <div className="topBar">
            <button
              className="backBtn"
              onClick={() => navigate(-1)}
              aria-label="Go back"
            >
              <span className="backIcon" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 22 22">
                  <path
                    d="M14.5 4l-6 7 6 7"
                    fill="none"
                    stroke="#203466"
                    strokeWidth="2.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </button>
            <div className="deviceSwitch">
              {Object.keys(DEVICE_VIEWS).map((key) => (
                <button
                  key={key}
                  type="button"
                  className={`iconBtn${device === key ? " active" : ""}`}
                  onClick={() => setDevice(key)}
                  aria-label={DEVICE_VIEWS[key].label}
                >
                  {DEVICE_VIEWS[key].icon}
                </button>
              ))}
            </div>
          </div>

          {/* Auto-Scaled Preview */}
          <div
            ref={previewWrapperRef}
            style={{
              width: "100%",
              overflow: "hidden",
              display: "flex",
              justifyContent: "center",
              maxHeight: "420px",
            }}
          >
            {template.demoUrl ? (
              <div
                style={{
                  transform: `scale(${scale})`,
                  transformOrigin: "top center",
                  width: DEVICE_VIEWS[device].width,
                  height: "100%",
                }}
              >
                <iframe
                  title="Live Preview"
                  src={template.demoUrl}
                  style={{
                    width: DEVICE_VIEWS[device].width,
                    height: "600px",
                    border: "none",
                    borderRadius: "20px",
                  }}
                />
              </div>
            ) : images && images.length > 0 ? (
              <div
                className="imageList"
                style={{
                  display: "flex",
                  gap: "16px",
                  overflowX: "auto",
                  padding: "16px",
                }}
              >
                {images.map((src, idx) => (
                  <img
                    src={src}
                    alt={`Preview ${idx + 1}`}
                    key={idx}
                    className="previewImg"
                    style={{ width: "220px", borderRadius: "12px" }}
                  />
                ))}
              </div>
            ) : (
              <p
                style={{
                  padding: "20px",
                  textAlign: "center",
                  color: "#888",
                }}
              >
                No live preview available
              </p>
            )}
          </div>
        </div>

        {/* Right Panel (Actions) */}
        <aside className="rightPanel">
          <div className="infoCard">
            <div className="title">{template.title || "Untitled Template"}</div>
            <div className="subtitle">
              Start customizing your template in just a few clicks.
            </div>
          </div>

          <div className="actionsCard">
            <button className="primaryBtn" onClick={handleCustomizeClick}>
              Customize This Template
            </button>
          </div>

          <div className="colorPalette">
            <div className="paletteLabel">Theme Colors:</div>
            <div className="paletteSwatchList">
              {colorThemes.map((color) => (
                <button
                  key={color}
                  className={`swatch${activeColor === color ? " swatchActive" : ""}`}
                  style={{ background: color }}
                  aria-label={`Set theme color ${color}`}
                  onClick={() => setActiveColor(color)}
                />
              ))}
            </div>
          </div>

          <button
            className="fullScreenBtn"
            onClick={() =>
              window.open(template.demoUrl || images[0], "_blank", "noopener,noreferrer")
            }
          >
            <span className="expandIcon">⛶</span>
            Full Screen Preview
          </button>
        </aside>
      </div>

      {/* Recommended Templates */}
      <section className="recommended-templates-section">
        <h2 className="section-title">Recommended Templates</h2>
        <div className="recommended-grid">
          {randomTemplates.map((tpl) => (
            <div key={tpl.id} className="recommended-template-card">
              <div className="recommended-template-thumb">
                <img
                  src={tpl.image}
                  alt={tpl.title}
                  className="recommended-template-img"
                />
              </div>
              <div className="recommended-template-title">{tpl.title}</div>
              <div className="recommended-template-desc">{tpl.description}</div>
              <button
                className="recommended-template-btn"
                onClick={() =>
                  navigate(`/templates/${tpl.id}`, { state: { template: tpl } })
                }
                aria-label={`View details for ${tpl.title}`}
              >
                View Template
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Section */}
      <section className="faq-section">
        <h2 className="section-title">Frequently Asked Questions</h2>
        <div>
          {DUMMY_FAQ.map((f, i) => (
            <div key={i} className="faq-item">
              <button
                className="faq-question"
                aria-expanded={openFaq === i}
                aria-controls={`faq-answer-${i}`}
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
              >
                {f.question}
                <span
                  className={`faq-arrow${openFaq === i ? " faq-arrow-open" : ""}`}
                >
                  ▸
                </span>
              </button>
              <div
                id={`faq-answer-${i}`}
                className={`faq-answer${openFaq === i ? " faq-answer-open" : ""}`}
              >
                {openFaq === i ? f.answer : null}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
