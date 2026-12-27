
import { useState } from "react";
import { Users, Lock, Mail, User, AtSign } from "lucide-react";
import API from "./api";
import "./Auth.css";

function Auth({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({
    username: "",
    full_name: "",
    email: "",
    password: ""
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      if (isRegister) {
        const response = await API.post("/auth/register", form);
        setSuccess(response.data.message || "Account created successfully!");
        setIsRegister(false);
        setForm({
          username: "",
          full_name: "",
          email: form.email,
          password: ""
        });
      } else {
        const response = await API.post("/auth/login", {
          email: form.email,
          password: form.password
        });

        localStorage.setItem("connectly_token", response.data.token);
        localStorage.setItem("connectly_user", JSON.stringify(response.data.user));

        onLogin(response.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-brand">
          <div className="auth-logo">C</div>
          <span>connectly</span>
        </div>

        <div className="auth-message">
          <h1>Connect with people who matter.</h1>
          <p>Share your moments, discover new perspectives, and build meaningful connections.</p>
          <div className="auth-decoration">
            <div className="decoration-circle circle-one"></div>
            <div className="decoration-circle circle-two"></div>
            <Users size={100} strokeWidth={1} />
          </div>
        </div>

        <p className="auth-copyright">© 2026 Connectly. All rights reserved.</p>
      </div>

      <div className="auth-right">
        <div className="auth-form-container">
          <div className="auth-heading">
            <span className="auth-label">
              {isRegister ? "GET STARTED" : "WELCOME BACK"}
            </span>
            <h2>{isRegister ? "Create your account" : "Login to Connectly"}</h2>
            <p>
              {isRegister
                ? "Join our community and start connecting."
                : "Enter your details to continue your journey."}
            </p>
          </div>

          {error && <div className="auth-error">{error}</div>}
          {success && <div className="auth-success">{success}</div>}

          <form onSubmit={handleSubmit}>
            {isRegister && (
              <>
                <div className="auth-input-group">
                  <label>Username</label>
                  <div className="auth-input">
                    <AtSign size={18} />
                    <input
                      name="username"
                      value={form.username}
                      onChange={handleChange}
                      placeholder="Choose a username"
                      required
                    />
                  </div>
                </div>

                <div className="auth-input-group">
                  <label>Full Name</label>
                  <div className="auth-input">
                    <User size={18} />
                    <input
                      name="full_name"
                      value={form.full_name}
                      onChange={handleChange}
                      placeholder="Enter your full name"
                      required
                    />
                  </div>
                </div>
              </>
            )}

            <div className="auth-input-group">
              <label>Email Address</label>
              <div className="auth-input">
                <Mail size={18} />
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  required
                />
              </div>
            </div>

            <div className="auth-input-group">
              <label>Password</label>
              <div className="auth-input">
                <Lock size={18} />
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  required
                />
              </div>
            </div>

            <button className="auth-submit" type="submit" disabled={loading}>
              {loading
                ? "Please wait..."
                : isRegister
                  ? "Create Account"
                  : "Login to Account"}
            </button>
          </form>

          <div className="auth-switch">
            {isRegister ? "Already have an account?" : "Don't have an account?"}
            <button
              onClick={() => {
                setIsRegister(!isRegister);
                setError("");
                setSuccess("");
              }}
            >
              {isRegister ? "Login" : "Sign Up"}
            </button>
          </div>

          <div className="auth-divider">
            <span>CONNECT · SHARE · DISCOVER</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Auth;
