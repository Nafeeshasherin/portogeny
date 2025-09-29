import React, { useEffect, useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  FaDesktop,
  FaMobileAlt,
  FaHome,
  FaUser,
  FaTools,
  FaCertificate,
  FaProjectDiagram,
  FaEnvelope,
} from "react-icons/fa";
import "./designingPage.css";
import html2canvas from "html2canvas";
import API from "@/api/axios";

const sectionsMeta = [
  { id: "home", icon: <FaHome />, label: "Home" },
  { id: "about", icon: <FaUser />, label: "About" },
  { id: "skills", icon: <FaTools />, label: "Skills" },
  { id: "certificates", icon: <FaCertificate />, label: "Certificates" },
  { id: "projects", icon: <FaProjectDiagram />, label: "Projects" },
  { id: "contact", icon: <FaEnvelope />, label: "Contact" },
];

function DesigningPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const template = location.state?.template || {};
  const selectedColor = location.state?.selectedColor || "#2977f6";

  const iframeRef = useRef(null);
  const [themeColor, setThemeColor] = useState(selectedColor);
  const [textColor, setTextColor] = useState("#111827");

  const [previewMode, setPreviewMode] = useState("desktop");
  const [isLivePreviewOpen, setIsLivePreviewOpen] = useState(false);
  const [livePreviewContent, setLivePreviewContent] = useState("");

  const [activeSectionId, setActiveSectionId] = useState(sectionsMeta[0].id);
  const [hoveredSectionId, setHoveredSectionId] = useState(null);

  // Selected element editing logic
  const [selectedElementInfo, setSelectedElementInfo] = useState(null);
  const hoveredIFrameElementRef = useRef(null);

  const [currentPortfolio, setCurrentPortfolio] = useState(template || {});

  // Form data for editable sections
  const [formData, setFormData] = useState({
    about: "",
    home: "",
    skills: "",
    certificates: "",
    projects: "",
    contact: "",
  });

  // Portfolio name modal state
  const [showExportModal, setShowExportModal] = useState(false);
  const [portfolioName, setPortfolioName] = useState("");

  // Inject hover/selected styles for iframe editing ui
  const injectHoverStyles = (doc) => {
    if (!doc) return;
    if (doc.getElementById("react-editing-styles")) return;
    const styleTag = doc.createElement("style");
    styleTag.id = "react-editing-styles";
    styleTag.textContent = `
      .react-editing-hovered {
        outline: 2px solid ${selectedColor} !important;
        transition: outline 0.3s ease;
        cursor: pointer !important;
      }
      .react-editing-selected {
        outline: 3px solid #ff7a45 !important;
        box-shadow: 0 0 10px #ff7a45;
        cursor: pointer !important;
      }
    `;
    doc.head.appendChild(styleTag);
  };

  const injectBaseTag = (html, baseUrl) => {
    if (!html) return "";
    // Insert <base> right after <head> tag
    return html.replace(
      /<head([^>]*)>/i,
      `<head$1><base href="${baseUrl}">`
    );
  };


  useEffect(() => {
    if (isLivePreviewOpen && iframeRef.current?.contentDocument) {
      let currentHtml = iframeRef.current.contentDocument.documentElement.outerHTML;

      // Dynamically inject base depending on selected template
      const baseUrl = template.demoUrl?.replace(/\/[^/]*$/, "/") || "";
      currentHtml = injectBaseTag(currentHtml, baseUrl);

      // ❌ Remove editor-only styles before preview
      currentHtml = currentHtml.replace(/\.react-editing-[^{]*{[^}]*}/g, "");

      setLivePreviewContent(currentHtml);
    }
  }, [isLivePreviewOpen, template]);



  // Update iframe body theme/text color
  useEffect(() => {
    const iframeDoc = iframeRef.current?.contentDocument;
    if (iframeDoc) {
      iframeDoc.body.style.setProperty("--theme-color", themeColor);
      iframeDoc.body.style.color = textColor;
    }
  }, [themeColor, textColor]);

  const iframeStyle =
    previewMode === "desktop"
      ? { width: "100%", height: "calc(100% - 40px)" }
      : {
        width: "375px",
        height: "calc(100% - 40px)",
        boxShadow: "0 6px 18px rgba(0,0,0,0.15)",
        borderRadius: "14px",
        margin: "0 auto",
        display: "block",
      };

  const handlePreviewModeChange = (mode) => {
    setPreviewMode(mode);
  };

  const handleChangeTemplate = () => {
    navigate("/templates");
  };

  // Export handler (shows modal if needed, else saves)
  const handleExportClick = () => {
    if (!portfolioName) {
      setShowExportModal(true);
      return;
    }
    handleExport(template);
  };

  // Actual export logic

  const handleExport = async (portfolio) => {
    if (!portfolio) {
      alert("Portfolio data missing");
      return;
    }

    const isExisting = !!portfolio._id;

    try {
      let thumbnailUrl = "";
      if (iframeRef.current?.contentDocument?.body) {
        const canvas = await html2canvas(iframeRef.current.contentDocument.body);
        thumbnailUrl = canvas.toDataURL("image/png");
      }

      const doc = iframeRef.current?.contentDocument;
      if (!doc) {
        alert("Preview document not loaded.");
        return;
      }

      const headContent = doc.head.innerHTML;
      const bodyContent = doc.body.innerHTML;

      let baseTag = "";
      if (portfolio?.demoUrl || portfolio?.template?.demoUrl) {
        const baseUrl = (portfolio.demoUrl || portfolio.template.demoUrl).replace(/\/[^\/]*$/, "/");
        baseTag = `<base href="${baseUrl}" />`;
      }

      const cleanedHead = headContent.replace(/\.react-editing-[^{]*{[^}]*}/g, "");
      const cleanedBody = bodyContent.replace(/react-editing-selected/g, "").replace(/react-editing-hovered/g, "");

      const fullHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          ${baseTag}
          ${cleanedHead}
        </head>
        <body>
          ${cleanedBody}
        </body>
      </html>
    `;

      const portfolioData = {
        name: portfolioName || portfolio.title || portfolio.name || "Unnamed Portfolio",
        template: portfolio?.title || portfolio?.template?.name || "Unnamed Template",
        content: formData,
        iframeHtml: fullHtml,
        thumbnail: thumbnailUrl,
      };

      if (isExisting) {
        await API.put(`/portfolios/${portfolio._id}`, portfolioData);
        alert("✅ Portfolio updated!");
      } else {
        const response = await API.post(`/portfolios`, portfolioData);
        alert("✅ Portfolio created!");
        // Optionally update state with response.data for new portfolio including _id
      }

      setShowExportModal(false);
      setPortfolioName("");
      navigate("/account", { state: { refresh: true } });
    } catch (err) {
      console.error("Error saving portfolio:", err.response?.data || err.message);
      alert("❌ Error saving portfolio: " + (err.response?.data?.error || err.message));
    }
  };



  // Update theme colors on iframe body
  const updateIframeColors = () => {
    const iframeDoc = iframeRef.current?.contentDocument;
    if (iframeDoc) {
      iframeDoc.body.style.setProperty("--theme-color", themeColor);
      iframeDoc.body.style.color = textColor;
    }
  };

  // Update editable sections content inside iframe from formData
  const updateIframeContent = () => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    const doc = iframe.contentDocument || iframe.contentWindow.document;
    if (!doc) return;

    // Apply theme colors
    doc.body.style.setProperty("--theme-color", themeColor);
    doc.body.style.color = textColor;

    // Update each section's text content from formData
    Object.entries(formData).forEach(([sectionId, content]) => {
      const sectionEl = doc.getElementById(sectionId);
      if (sectionEl) {
        sectionEl.innerHTML = content;
      }
    });

  };


  // Add logic for populating formData as user edits elements
  const handleFieldChange = (field, value) => {
    if (!selectedElementInfo) return;
    const el = selectedElementInfo.element;
    if (!el) return;

    let updatedInfo = { ...selectedElementInfo };

    // Use element id for formData key, fallback to activeSectionId if missing
    const sectionId = el.id || activeSectionId;

    switch (field) {
      case "text":
        if (
          ["h1", "h2", "h3", "p", "span", "button", "section", "div"].includes(selectedElementInfo.tagName)
        ) {
          el.innerText = value;
          updatedInfo.text = value;

          // Update using correct sectionId key
          setFormData((prev) => ({
            ...prev,
            [sectionId]: value,
          }));
        }
        break;
      case "color":
        el.style.color = value;
        updatedInfo.color = value;
        break;
      case "backgroundColor":
        if (["button", "section", "div"].includes(selectedElementInfo.tagName)) {
          el.style.backgroundColor = value;
          updatedInfo.backgroundColor = value;
        }
        break;
      case "placeholder":
        if (selectedElementInfo.tagName === "input") {
          el.setAttribute("placeholder", value);
          updatedInfo.placeholder = value;
        }
        break;
      case "src":
        if (selectedElementInfo.tagName === "img") {
          el.setAttribute("src", value);
          updatedInfo.src = value;
        }
        break;
      case "upload":
        const file = value;
        if (file && selectedElementInfo.tagName === "img") {
          const reader = new FileReader();
          reader.onload = (e) => {
            el.setAttribute("src", e.target.result);
            updatedInfo.src = e.target.result;
            setSelectedElementInfo(updatedInfo);
          };
          reader.readAsDataURL(file);
          return;
        }
        break;
      default:
        break;
    }

    setSelectedElementInfo(updatedInfo);
  };


  // Setup editing listeners inside iframe
  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    function clearHighlights() {
      const doc = iframeRef.current?.contentDocument;
      if (!doc) return;
      doc.querySelectorAll(".react-editing-selected").forEach((el) => {
        el.classList.remove("react-editing-selected");
        el.contentEditable = "false";
      });
      if (hoveredIFrameElementRef.current) {
        hoveredIFrameElementRef.current.classList.remove("react-editing-hovered");
        hoveredIFrameElementRef.current = null;
      }
    }

    // Helper to convert "rgb(r, g, b)" to "#rrggbb"
    const rgbToHex = (rgb) => {
      const result = rgb.match(/\d+/g); // extract numbers
      if (!result || result.length < 3) return "#000000";
      return (
        "#" +
        result
          .slice(0, 3)
          .map((x) => parseInt(x).toString(16).padStart(2, "0"))
          .join("")
      );
    };

    function clickHandler(event) {
      event.preventDefault();
      event.stopPropagation();
      clearHighlights();

      let el = event.target;
      const editableTags = [
        "H1", "H2", "H3", "P", "SPAN",
        "BUTTON", "INPUT", "IMG", "SECTION", "DIV",
      ];
      while (el && !editableTags.includes(el.tagName)) {
        el = el.parentElement;
      }
      if (!el) return;

      // Highlight selected element
      el.classList.add("react-editing-selected");

      // Make editable if it's a text/container element
      const editableTextTags = ["H1", "H2", "H3", "P", "SPAN", "BUTTON", "DIV", "SECTION"];
      if (editableTextTags.includes(el.tagName)) {
        el.contentEditable = "true";
      }

      const tagName = el.tagName.toLowerCase();
      let info = { tagName, element: el };

      // Preserve inline HTML for colored text, etc.
      info.text = el.innerText || "";

      // Compute colors as HEX for color input
      const style = window.getComputedStyle(el);
      info.color = rgbToHex(style.color || "#000000");
      info.backgroundColor = rgbToHex(style.backgroundColor || "#ffffff");

      info.placeholder = el.getAttribute("placeholder") || "";
      info.src = el.getAttribute("src") || "";

      setSelectedElementInfo(info);
    }



    function mouseOverHandler(event) {
      let el = event.target;
      const editableTags = [
        "H1", "H2", "H3", "P", "SPAN",
        "BUTTON", "INPUT", "IMG", "SECTION", "DIV",
      ];
      while (el && !editableTags.includes(el.tagName)) {
        el = el.parentElement;
      }
      if (!el) return;
      if (
        hoveredIFrameElementRef.current &&
        hoveredIFrameElementRef.current !== el
      ) {
        hoveredIFrameElementRef.current.classList.remove(
          "react-editing-hovered"
        );
      }
      hoveredIFrameElementRef.current = el;
      el.classList.add("react-editing-hovered");
    }

    function mouseOutHandler(event) {
      if (hoveredIFrameElementRef.current) {
        hoveredIFrameElementRef.current.classList.remove(
          "react-editing-hovered"
        );
        hoveredIFrameElementRef.current = null;
      }
    }

    function onLoad() {
      const doc = iframe.contentDocument;
      if (!doc) return;
      injectHoverStyles(doc);
      clearHighlights();
      doc.body.addEventListener("click", clickHandler, true);
      doc.body.addEventListener("mouseover", mouseOverHandler, true);
      doc.body.addEventListener("mouseout", mouseOutHandler, true);
      setSelectedElementInfo(null);
    }

    iframe.addEventListener("load", onLoad);
    if (iframe.contentDocument?.readyState === "complete") {
      onLoad();
    }

    return () => {
      const doc = iframe?.contentDocument;
      if (doc) {
        doc.body.removeEventListener("click", clickHandler, true);
        doc.body.removeEventListener("mouseover", mouseOverHandler, true);
        doc.body.removeEventListener("mouseout", mouseOutHandler, true);
      }
    };
  }, [template, selectedColor, activeSectionId]);

  // Render right panel editing UI
  const renderRightPanel = () => {
    if (!selectedElementInfo) {
      return (
        <div className="no-selection">
          Click an element in the template to edit it.
        </div>
      );
    }
    const {
      tagName,
      text,
      color,
      backgroundColor,
      placeholder,
      src,
    } = selectedElementInfo;
    return (
      <form className="edit-form" onSubmit={(e) => e.preventDefault()}>
        {(tagName === "h1" ||
          tagName === "h2" ||
          tagName === "h3" ||
          tagName === "p" ||
          tagName === "span") && (
            <>
              <div className="form-group">
                <label htmlFor="text-input">Text</label>
                <input
                  id="text-input"
                  type="text"
                  value={text}
                  onChange={(e) => handleFieldChange("text", e.target.value)}
                  className="text-input"
                />
              </div>
              <div className="form-group">
                <label htmlFor="color-input">Text Color</label>
                <div className="color-input-row">
                  <input
                    id="color-input"
                    type="color"
                    value={color}
                    onChange={(e) => handleFieldChange("color", e.target.value)}
                  />
                  <input
                    type="text"
                    value={color}
                    onChange={(e) => handleFieldChange("color", e.target.value)}
                    className="text-input"
                  />
                </div>
              </div>
            </>
          )}
        {tagName === "button" && (
          <>
            <div className="form-group">
              <label htmlFor="text-input">Text</label>
              <input
                id="text-input"
                type="text"
                value={text}
                onChange={(e) => handleFieldChange("text", e.target.value)}
                className="text-input"
              />
            </div>
            <div className="form-group">
              <label htmlFor="color-input">Text Color</label>
              <div className="color-input-row">
                <input
                  id="color-input"
                  type="color"
                  value={color}
                  onChange={(e) => handleFieldChange("color", e.target.value)}
                />
                <input
                  type="text"
                  value={color}
                  onChange={(e) => handleFieldChange("color", e.target.value)}
                  className="text-input"
                />
              </div>
            </div>
            <div className="form-group">
              <label htmlFor="bgcolor-input">Background Color</label>
              <div className="color-input-row">
                <input
                  id="bgcolor-input"
                  type="color"
                  value={backgroundColor}
                  onChange={(e) => handleFieldChange("backgroundColor", e.target.value)}
                />
                <input
                  type="text"
                  value={backgroundColor}
                  onChange={(e) => handleFieldChange("backgroundColor", e.target.value)}
                  className="text-input"
                />
              </div>
            </div>
          </>
        )}
        {tagName === "input" && (
          <div className="form-group">
            <label htmlFor="placeholder-input">Placeholder</label>
            <input
              id="placeholder-input"
              type="text"
              value={placeholder}
              onChange={(e) => handleFieldChange("placeholder", e.target.value)}
              className="text-input"
            />
          </div>
        )}
        {tagName === "img" && (
          <>
            <div className="form-group">
              <label htmlFor="img-src-input">Image URL</label>
              <input
                id="img-src-input"
                type="text"
                value={src}
                onChange={(e) => handleFieldChange("src", e.target.value)}
                className="text-input"
              />
            </div>
            <div className="form-group">
              <label htmlFor="img-upload-input">Upload Image</label>
              <input
                id="img-upload-input"
                type="file"
                accept="image/*"
                onChange={(e) =>
                  handleFieldChange("upload", e.target.files[0] || null)
                }
              />
            </div>
          </>
        )}
        {(tagName === "section" || tagName === "div") && (
          <div className="form-group">
            <label htmlFor="section-bgcolor-input">Background Color</label>
            <div className="color-input-row">
              <input
                id="section-bgcolor-input"
                type="color"
                value={backgroundColor}
                onChange={(e) => handleFieldChange("backgroundColor", e.target.value)}
              />
              <input
                type="text"
                value={backgroundColor}
                onChange={(e) => handleFieldChange("backgroundColor", e.target.value)}
                className="text-input"
              />
            </div>
          </div>
        )}
      </form>
    );
  };

  return (
    <div className="designing-wrapper">
      <div className="designing-container">
        {/* Left Sidebar */}
        <nav className="left-panel" aria-label="Portfolio Sections">
          <ul className="icon-list">
            {sectionsMeta.map(({ id, icon, label }) => {
              const isActive = activeSectionId === id;
              const isHovered = hoveredSectionId === id;
              return (
                <li
                  key={id}
                  className={`icon-item${isActive ? " active" : ""}${isHovered ? " hovered" : ""}`}
                  onClick={() => setActiveSectionId(id)}
                  onMouseEnter={() => setHoveredSectionId(id)}
                  onMouseLeave={() => setHoveredSectionId(null)}
                  tabIndex={0}
                  role="button"
                  aria-pressed={isActive}
                  aria-label={label}
                >
                  <span className="icon">{icon}</span>
                  <span
                    className="label"
                    aria-hidden={!isHovered}
                    style={{ pointerEvents: "none" }}
                  >
                    {label}
                  </span>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Center Preview with Header */}
        <main className="preview-wrapper">
          <header className="preview-header">
            <div
              className="preview-toggle"
              role="toolbar"
              aria-label="Toggle Preview Mode"
            >
              <button
                className={`icon-btn ${previewMode === "desktop" ? "active" : ""}`}
                aria-pressed={previewMode === "desktop"}
                aria-label="Desktop View"
                onClick={() => handlePreviewModeChange("desktop")}
                type="button"
              >
                <FaDesktop />
              </button>
              <button
                className={`icon-btn ${previewMode === "mobile" ? "active" : ""}`}
                aria-pressed={previewMode === "mobile"}
                aria-label="Mobile View"
                onClick={() => handlePreviewModeChange("mobile")}
                type="button"
              >
                <FaMobileAlt />
              </button>
            </div>
            <button
              className="btn primary-btn change-template-btn"
              onClick={handleChangeTemplate}
              type="button"
            >
              Change Template
            </button>
          </header>
          <iframe
            ref={iframeRef}
            src={template.demoUrl}
            title="Template Preview"
            frameBorder="0"
            className="preview-iframe"
            style={iframeStyle}
            sandbox="allow-scripts allow-same-origin"
          />
        </main>

        {/* Right Sidebar */}
        <aside className="right-panel" aria-label="Edit Element Panel">
          {renderRightPanel()}
        </aside>
      </div>

      {/* Footer */}
      <footer className="designing-footer">
        <button
          className="btn primary-btn"
          type="button"
          onClick={() => setIsLivePreviewOpen(true)}
        >
          Live Preview
        </button>
        <button className="btn" onClick={handleExportClick}>Export</button>
      </footer>

      {/* Portfolio Name Modal */}
      {showExportModal && (
        <div
          className="popup-overlay"
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 2000
          }}
          onClick={() => setShowExportModal(false)}
        >
          <div
            className="popup-modal"
            style={{
              background: "#fff",
              padding: "32px 24px",
              borderRadius: "12px",
              minWidth: "350px",
              boxShadow: "0 4px 24px rgba(0,0,0,.10)",
              position: "relative"
            }}
            onClick={e => e.stopPropagation()}
          >
            <button
              onClick={() => setShowExportModal(false)}
              style={{
                position: "absolute",
                top: 16,
                right: 16,
                fontSize: 22,
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "#888"
              }}
              aria-label="Close"
            >
              &times;
            </button>
            <h3 style={{ marginBottom: 16 }}>Name your portfolio</h3>
            <input
              type="text"
              value={portfolioName}
              onChange={(e) => setPortfolioName(e.target.value)}
              placeholder="Portfolio Name"
              autoFocus
              style={{
                width: "100%",
                padding: "10px",
                marginBottom: "18px",
                borderRadius: "5px",
                border: "1px solid #ddd",
                fontSize: "1rem"
              }}
            />
            <button
              className="primary-btn"
              style={{
                width: "100%",
                padding: "10px",
                background: "#2977f6",
                color: "#fff",
                border: "none",
                borderRadius: "5px",
                fontSize: "1rem",
                cursor: "pointer"
              }}
              onClick={() => {
                if (portfolioName.trim()) {
                  handleExport(currentPortfolio);
                }
              }}
            >
              Save
            </button>
          </div>
        </div>
      )}


      {/* Live Preview Overlay */}
      {isLivePreviewOpen && (
        <div
          className="live-preview-overlay"
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(0,0,0,0.8)",
            zIndex: 9999,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <div style={{ position: "relative", width: "90%", height: "90%" }}>
            <button
              onClick={() => setIsLivePreviewOpen(false)}
              style={{
                position: "absolute",
                top: "-20px",
                right: "-30px",
                zIndex: 10000,
                background: "transparent",
                color: "#fff",
                border: "none",
                fontSize: "24px",
                cursor: "pointer",
              }}
            >
              x
            </button>
            <iframe
              title="Live Preview"
              style={{ width: "100%", height: "100%", border: "none" }}
              sandbox="allow-scripts allow-same-origin"
              srcDoc={livePreviewContent || "<html><body>Loading...</body></html>"}
            />


          </div>
        </div>
      )}
    </div>
  );
}

export default DesigningPage;
