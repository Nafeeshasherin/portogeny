import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const LoginSignup = ({ onClose }) => {
  const [isSignup, setIsSignup] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  // Auto redirect if already logged in
  useEffect(() => {
    const isLoggedIn = localStorage.getItem("isLoggedIn");
    if (isLoggedIn) navigate("/templates");
  }, [navigate]);

  const validate = () => {
    let tempErrors = {};
    if (!email) tempErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(email)) tempErrors.email = "Enter a valid email";
    if (!password) tempErrors.password = "Password is required!";
    else if (password.length < 8) tempErrors.password = "Password must be at least 8 characters";
    if (isSignup && password !== confirmPassword) tempErrors.confirmPassword = "Passwords do not match";
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0; 
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      if (isSignup) {
        const res = await axios.post("http://localhost:5000/api/auth/register", {
          name: email.split('@')[0],
          email,
          password,
        });
        setMessage(res.data.message);
      } else {
        const res = await axios.post("http://localhost:5000/api/auth/login", {
          email,
          password,
        });
        setMessage(res.data.message);
        // Save login info in localStorage
        localStorage.setItem("isLoggedIn", "true");
        localStorage.setItem("userEmail", email);
        localStorage.setItem("userName", res.data.name);
        onClose();
        navigate("/templates");
      }
    } catch (err) {
      setMessage(err.response?.data?.error || "Something went wrong");
    }
  };

  return (
    <div className="login-signup-overlay">
      <div className="login-signup-box">
        <button className="close-btn" onClick={onClose}>
          <i className="fa fa-times"></i>
        </button>
        <h2>{isSignup ? 'Sign Up' : 'Login'}</h2>
        <form onSubmit={handleSubmit}>
          <div>
            <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
            {errors.email && <p className="error">{errors.email}</p>}
          </div>
          <div>
            <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} />
            {errors.password && <p className="error">{errors.password}</p>}
          </div>
          {isSignup && (
            <div>
              <input type="password" placeholder="Confirm Password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} />
              {errors.confirmPassword && <p className="error">{errors.confirmPassword}</p>}
            </div>
          )}
          <button className="loginSignup-btn" type="submit">{isSignup ? 'Sign Up' : 'Login'}</button>
        </form>
        {message && <p style={{ color: isSignup ? "green" : "blue" }}>{message}</p>}
        <p>
          {isSignup ? 'Already have an account?' : "Don't have an account?"}{" "}
          <span style={{ cursor: "pointer", color: "blue" }} onClick={() => { setIsSignup(!isSignup); setMessage(""); }}>
            {isSignup ? 'Login' : 'Sign Up'}
          </span>
        </p>
      </div>
    </div>
  );
};

export default LoginSignup;
