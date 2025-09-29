import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useNavigate,
  useLocation,
} from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

import Header from "./components/header";
import Home from "./components/home";
import Footer from "./components/Footer";
import LoginSignup from "./components/loginSignup";
import TemplatesPage from "./pages/templates";
import TemplateDetail from "./pages/templateDetail";
import DesigningPage from "./pages/designingPage/designingPage";
import AccountPage from "./pages/account/account";

const AnimatedRoutes = ({ onGetStarted, onSelectTemplate }) => {
  const location = useLocation();
  const pageVariants = {
    initial: { opacity: 0, x: 50 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -50 },
  };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        variants={pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        transition={{ duration: 0.4 }}
      >
        <Routes location={location}>
          <Route path="/" element={<Home onGetStarted={onGetStarted} />} />
          <Route
            path="/templates"
            element={<TemplatesPage onSelectTemplate={onSelectTemplate} />}
          />
          <Route path="/template-detail" element={<TemplateDetail />} />
          <Route path="/designingPage" element={<DesigningPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="*" element={<Home onGetStarted={onGetStarted} />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
};

const AppContent = () => {
  const [showLogin, setShowLogin] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [redirectPath, setRedirectPath] = useState("/templates");
  const navigate = useNavigate();
  const location = useLocation();

  // Check login state on load
  useEffect(() => {
    const storedLogin = localStorage.getItem("isLoggedIn") === "true";
    setIsLoggedIn(storedLogin);
  }, []);

  // Called after login/signup success
  const handleLogin = () => {
    setIsLoggedIn(true);
    localStorage.setItem("isLoggedIn", "true");
    setShowLogin(false);
    navigate(redirectPath);
  };

  const handleGetStarted = (path = "/templates") => {
    if (isLoggedIn) {
      navigate(path);
    } else {
      setRedirectPath(path);
      setShowLogin(true);
    }
  };

  const handleSelectTemplate = (path) => {
    handleGetStarted(path);
  };

  // Handle logout (called from Header)
  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userName");
    setIsLoggedIn(false);
    navigate("/");
  };

  return (
    <>
      <Header
        onNavigate={(path, hideFooter = false) =>
          navigate(path, { state: { hideFooter } })
        }
        isLoggedIn={isLoggedIn}
        onLoginClick={handleGetStarted}
        onLogout={handleLogout} // pass logout handler
      />

      <AnimatedRoutes
        onGetStarted={handleGetStarted}
        onSelectTemplate={handleSelectTemplate}
      />

      {!location.state?.hideFooter && <Footer />}

      {showLogin && !isLoggedIn && (
        <LoginSignup
          onLogin={handleLogin} // trigger login state update
          onClose={() => setShowLogin(false)}
        />
      )}
    </>
  );
};

const App = () => {
  return (
    <Router>
      <AppContent />
    </Router>
  );
};

export default App;
