import React, { useState, useEffect } from "react";
import { FaBars, FaTimes, FaUser, FaSignOutAlt } from "react-icons/fa";

const Header = ({ onNavigate, isLoggedIn, onLoginClick, onLogout }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [userName, setUserName] = useState("");

  // Get logged-in user name from localStorage
  useEffect(() => {
    const name = localStorage.getItem("userName");
    if (isLoggedIn && name) setUserName(name);
  }, [isLoggedIn]);

  return (
    <header className="header">
      {/* Logo / Title */}
      <h1
        onClick={() => {
          onNavigate("/");
          setMenuOpen(false);
        }}
      >
        PortoGeny
      </h1>

      <nav className={`header-nav ${menuOpen ? "active" : ""}`}>
        {isLoggedIn ? (
          <div className="user-section">
            {/* User Icon + Name (clickable) */}
            <span
              className="user-icon"
              onClick={() => {
                onNavigate("/account");
                setMenuOpen(false);
              }}
              style={{ cursor: "pointer" }}
            >
              <FaUser /> {userName}
            </span>

            {/* Logout button */}
            <button
              className="btn logout-btn"
              onClick={() => {
                localStorage.removeItem("isLoggedIn");
                localStorage.removeItem("userEmail");
                localStorage.removeItem("userName");
                onLogout();
                setMenuOpen(false);
              }}
            >
              <FaSignOutAlt /> Logout
            </button>
          </div>
        ) : (
          <button
            className="btn"
            onClick={() => {
              onLoginClick("/templates");
              setMenuOpen(false);
            }}
          >
            Get Started
          </button>
        )}
      </nav>

      {/* Hamburger for mobile */}
      <div className="hamburger" onClick={() => setMenuOpen(!menuOpen)}>
        {menuOpen ? <FaTimes size={22} /> : <FaBars size={22} />}
      </div>
    </header>
  );
};

export default Header;
