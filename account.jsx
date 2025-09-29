import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  FaUserCircle,
  FaSignOutAlt,
  FaPlus,
  FaCheck,
  FaTrashAlt,
  FaFolderOpen,
  FaCogs,
  FaUpload,
  FaEdit,
} from "react-icons/fa";
import API from "@/api/axios";
import "./account.css";

const SIDEBAR_SECTIONS = [
  { id: "portfolios", icon: <FaFolderOpen />, label: "My Portfolios" },
  { id: "settings", icon: <FaCogs />, label: "Account Settings" },
  { id: "logout", icon: <FaSignOutAlt />, label: "Logout" },
];

const PREVIEW_SCALE = 0.18;

export default function AccountPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const fileRef = useRef();

  const [activeSection, setActiveSection] = useState("portfolios");
  const [portfolios, setPortfolios] = useState([]);
  const [profile, setProfile] = useState({
    name: "John Doe",
    email: "john@email.com",
    phone: "+1-555-123-4567",
    password: "",
  });
  const [picture, setPicture] = useState(null);
  const [saving, setSaving] = useState(false);

  // Fetch portfolios
  const fetchPortfolios = async () => {
    try {
      const res = await API.get("/portfolios");
      setPortfolios(Array.isArray(res.data) ? res.data : res.data.portfolios || []);
    } catch (err) {
      console.error("Error fetching portfolios:", err);
    }
  };

  useEffect(() => {
    fetchPortfolios();
  }, [location.state?.refresh]);

  // ----------------------------
  // NEW PATCH: Update portfolio from designingPage
  // ----------------------------
  useEffect(() => {
    const updated = location.state?.updatedPortfolio;
    if (updated) {
      // update matching portfolio in state (use updated.iframeHtml so styles are kept)
      setPortfolios((prev) =>
        prev.map((p) =>
          p._id === updated._id ? { ...p, previewHtml: updated.iframeHtml || updated.previewHtml } : p
        )
      );

      // Clear the navigation state so this runs only once
      navigate("/account", { replace: true, state: {} });
    }
  }, [location.state, navigate]);

  const handleSidebarClick = (id) => {
    if (id === "logout") {
      localStorage.setItem("is-logged-in", "false");
      window.location.href = "/login";
      return;
    }
    setActiveSection(id);
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) setPicture(URL.createObjectURL(e.target.files[0]));
  };

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    setSaving(true);
    setTimeout(() => setSaving(false), 1000);
  };

  const handleDeleteAccount = () => {
    if (window.confirm("Are you sure you want to delete your account?")) {
      setProfile({ name: "", email: "", phone: "", password: "" });
      setPicture(null);
    }
  };

  const handleCreateNewPortfolio = () => navigate("/templates");
  const handleEditPortfolio = (portfolio) => navigate("/designing", { state: { template: portfolio } });
  const handleDeletePortfolio = async (portfolioId) => {
    if (!window.confirm("Are you sure you want to delete this portfolio?")) return;
    try {
      await API.delete(`/portfolios/${portfolioId}`);
      setPortfolios((prev) => prev.filter((p) => p._id !== portfolioId));
    } catch (err) {
      console.error("Error deleting portfolio:", err);
    }
  };

  // ----------------------------
  // Portfolio Thumbnail Component (fixed)
  // ----------------------------
  const PortfolioThumbnail = ({ portfolio }) => {
    const iframeRef = useRef(null);

    useEffect(() => {
      const iframe = iframeRef.current;
      if (!iframe) return;

      const doc = iframe.contentDocument || iframe.contentWindow.document;

      // compute a sensible base URL for relative assets:
      // prefer portfolio.demoUrl if provided, else use template name,
      // else fallback to /templates/Template-1/
      let baseUrl = `${window.location.origin}/templates/Template-1/`;
      if (portfolio?.demoUrl) {
        try {
          const u = new URL(portfolio.demoUrl);
          // keep folder path (strip filename)
          const path = u.pathname.replace(/\/[^/]*$/, "/");
          baseUrl = `${u.origin}${path}`;
        } catch (e) {
          // ignore malformed URL
        }
      } else if (portfolio?.template) {
        // portfolio.template may be "Template-1" or similar; build path
        const tpl = String(portfolio.template).replace(/^\/+|\/+$/g, "");
        baseUrl = `${window.location.origin}/templates/${tpl}/`;
      }

      // the HTML saved may be a full document or a fragment.
      let content = portfolio.iframeHtml || portfolio.previewHtml || "<div>No preview</div>";

      // If the saved content already contains <html>, insert base and scaling CSS into <head>.
      if (/<\s*html/i.test(content) || /<!doctype/i.test(content)) {
        // ensure <head> exists, add base and scaling styles after <head>
        if (/<\s*head[^>]*>/i.test(content)) {
          content = content.replace(
            /<\s*head([^>]*)>/i,
            `<head$1><base href="${baseUrl}"><style>html,body{margin:0;padding:0;width:100%;height:100%;overflow:hidden;background:transparent}body{transform-origin:top left;transform:scale(${PREVIEW_SCALE});width:${100 / PREVIEW_SCALE}%;height:${100 / PREVIEW_SCALE}%}</style>`
          );
        } else {
          // rare: no head tag — wrap with one
          content = content.replace(
            /<\s*html([^>]*)>/i,
            `<html$1><head><base href="${baseUrl}"><style>html,body{margin:0;padding:0;width:100%;height:100%;overflow:hidden;background:transparent}body{transform-origin:top left;transform:scale(${PREVIEW_SCALE});width:${100 / PREVIEW_SCALE}%;height:${100 / PREVIEW_SCALE}%}</style></head>`
          );
        }
        doc.open();
        doc.write(content);
        doc.close();
      } else {
        // content is a fragment — wrap into a full html doc and scale with a wrapper
        doc.open();
        doc.write(`
          <!doctype html>
          <html>
            <head>
              <base href="${baseUrl}">
              <meta charset="utf-8" />
              <style>
                html,body{margin:0;padding:0;width:100%;height:100%;overflow:hidden;background:transparent}
                .scale-wrapper{transform-origin:top left;transform:scale(${PREVIEW_SCALE});width:${100 / PREVIEW_SCALE}%;height:${100 / PREVIEW_SCALE}%;overflow:hidden}
              </style>
            </head>
            <body>
              <div class="scale-wrapper">
                ${content}
              </div>
            </body>
          </html>
        `);
        doc.close();
      }
    }, [portfolio]);

    return (
      <iframe
        ref={iframeRef}
        title={portfolio.name || "Portfolio Preview"}
        sandbox="allow-scripts allow-same-origin"
        loading="lazy"
        style={{
          width: "100%",
          height: "200px",
          border: "1px solid #ddd",
          borderRadius: 4,
          background: "#f9f9f9",
          display: "block",
        }}
      />
    );
  };

  return (
    <div className="accountpage-root">
      <aside className="account-sidebar">
        {SIDEBAR_SECTIONS.map((sec) => (
          <div
            key={sec.id}
            className={`sidebar-item${activeSection === sec.id ? " active" : ""}`}
            onClick={() => handleSidebarClick(sec.id)}
            tabIndex={0}
            role="button"
            aria-label={sec.label}
          >
            <span className="sidebar-icon">{sec.icon}</span>
            <span className="sidebar-label">{sec.label}</span>
          </div>
        ))}
      </aside>

      <main className="account-main">
        {activeSection === "portfolios" && (
          <section className="portfolio-section">
            <h2>My Portfolios</h2>
            <div className="portfolio-cards">
              <div
                className="portfolio-card create-new"
                onClick={handleCreateNewPortfolio}
                tabIndex={0}
                role="button"
                aria-label="Create New Portfolio"
              >
                <div className="create-new-icon">
                  <FaPlus />
                </div>
                <div className="create-new-text">Create New Portfolio</div>
              </div>

              {portfolios.map((portfolio) => (
                <div key={portfolio._id} className="portfolio-card">
                  <div className="portfolio-thumb-wrapper">
                    <PortfolioThumbnail portfolio={portfolio} />
                    <div className="portfolio-card-actions">
                      <button
                        className="icon-btn edit-btn"
                        type="button"
                        onClick={() => handleEditPortfolio(portfolio)}
                        aria-label={`Edit ${portfolio.name}`}
                      >
                        <FaEdit />
                      </button>
                      <button
                        className="icon-btn delete-btn"
                        type="button"
                        onClick={() => handleDeletePortfolio(portfolio._id)}
                        aria-label={`Delete ${portfolio.name}`}
                      >
                        <FaTrashAlt />
                      </button>
                    </div>
                  </div>
                  <div className="portfolio-title">{portfolio.name || "Untitled Portfolio"}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeSection === "settings" && (
          <section className="profile-section">
            <h2>Account Settings</h2>
            <div className="profile-picture-section">
              <div className="avatar-wrapper">
                {picture ? (
                  <img src={picture} alt="User avatar" className="avatar-img" />
                ) : (
                  <FaUserCircle className="avatar-img placeholder" />
                )}
                <label htmlFor="profile-upload" className="avatar-upload-btn" title="Upload">
                  <FaUpload />
                  <input
                    type="file"
                    id="profile-upload"
                    accept="image/*"
                    style={{ display: "none" }}
                    ref={fileRef}
                    onChange={handleFileChange}
                  />
                </label>
              </div>
              <div className="profile-upload-text">
                <span>Profile Picture</span>
              </div>
            </div>
            <form className="account-fields-form" onSubmit={handleSave}>
              <div className="account-fields-col">
                <div className="form-group">
                  <label htmlFor="name">Name</label>
                  <input name="name" id="name" type="text" value={profile.name} onChange={handleProfileChange} />
                </div>
                <div className="form-group">
                  <label htmlFor="email">Email</label>
                  <input name="email" id="email" type="email" value={profile.email} onChange={handleProfileChange} />
                </div>
              </div>
              <div className="account-fields-col">
                <div className="form-group">
                  <label htmlFor="phone">Phone</label>
                  <input name="phone" id="phone" type="tel" value={profile.phone} onChange={handleProfileChange} />
                </div>
                <div className="form-group">
                  <label htmlFor="password">Password</label>
                  <input
                    name="password"
                    id="password"
                    type="password"
                    value={profile.password}
                    placeholder="••••••••"
                    onChange={handleProfileChange}
                  />
                </div>
              </div>
              <div className="account-actions">
                <button className="save-btn" disabled={saving} type="submit">
                  <FaCheck /> {saving ? "Saving..." : "Save"}
                </button>
                <button className="delete-btn" type="button" onClick={handleDeleteAccount}>
                  <FaTrashAlt /> Delete
                </button>
              </div>
            </form>
          </section>
        )}
      </main>
    </div>
  );
}
