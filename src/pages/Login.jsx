import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../styles/Login.css";

function Login() {
  const navigate = useNavigate();
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [captcha, setCaptcha] = useState("");
  const [captchaInput, setCaptchaInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const generateCaptcha = async () => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/auth/captcha`);
      setCaptcha(response.data.captcha || "");
      setCaptchaInput("");
    } catch (error) {
      setMessage({ type: "danger", text: "Unable to load captcha right now. Please refresh the page." });
    }
  };

  useEffect(() => {
    generateCaptcha();
  }, []);

  const handleLogin = async (event) => {
    event.preventDefault();
    setMessage({ type: "", text: "" });

    if (!userId.trim()) {
      setMessage({ type: "danger", text: "Please enter your user ID." });
      return;
    }

    if (!password.trim()) {
      setMessage({ type: "danger", text: "Please enter your password." });
      return;
    }

    if (password.length < 6) {
      setMessage({ type: "danger", text: "Password must be at least 6 characters long." });
      return;
    }

    if (!email.trim()) {
      setMessage({ type: "danger", text: "Please enter your email address." });
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setMessage({ type: "danger", text: "Please enter a valid email address." });
      return;
    }

    if (!captchaInput.trim()) {
      setMessage({ type: "danger", text: "Please enter the captcha code." });
      return;
    }

    if (captchaInput.trim().toUpperCase() !== captcha.toUpperCase()) {
      setMessage({ type: "danger", text: "Captcha verification failed. Please try again." });
      generateCaptcha();
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(`${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/auth/login`, {
        userId: userId.trim(),
        password,
        captcha: captchaInput.trim(),
        email: email.trim(),
      });

      setMessage({ type: "success", text: response.data.message });
      setUserId("");
      setPassword("");
      setEmail("");
      setCaptchaInput("");
      generateCaptcha();

      if (response.data.success) {
        const submittedEmail = email.trim().toLowerCase();
        window.setTimeout(() => {
          localStorage.setItem("loginEmail", submittedEmail);
          navigate("/otp", { state: { email: submittedEmail } });
        }, 1200);
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Unable to log in right now. Please try again.";
      setMessage({ type: "danger", text: errorMessage });
      generateCaptcha();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-fluid login-page">
      <div className="row justify-content-center align-items-center min-vh-100 px-3">
        <div className="col-12 col-sm-10 col-md-8 col-lg-5">
          <div className="card login-card shadow-lg border-0 p-4 p-md-5">
            <div className="text-center mb-4">
              <div className="login-icon mb-3">
                <i className="bi bi-shield-lock-fill" />
              </div>
              <h2 className="fw-bold text-primary">Secure Login</h2>
              <p className="text-muted mb-0">Complete captcha verification before signing in securely.</p>
            </div>

            {message.text ? (
              <div className={`alert alert-${message.type}`} role="alert">
                {message.text}
              </div>
            ) : null}

            <form onSubmit={handleLogin} noValidate>
              <div className="mb-3">
                <label className="form-label fw-semibold">User ID</label>
                <input
                  type="text"
                  className="form-control"
                  value={userId}
                  onChange={(event) => setUserId(event.target.value)}
                  placeholder="Enter your user ID"
                />
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold">Password</label>
                <input
                  type="password"
                  className="form-control"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                />
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold">Email</label>
                <input
                  type="email"
                  className="form-control"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="name@example.com"
                />
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold">Captcha</label>
                <div className="captcha-box d-flex align-items-center justify-content-between p-3 rounded-3 mb-2">
                  <span className="captcha-code fw-bold fs-4 tracking-wide">{captcha}</span>
                  <button type="button" className="btn btn-outline-secondary btn-sm" onClick={generateCaptcha}>
                    <i className="bi bi-arrow-repeat me-1" /> Refresh
                  </button>
                </div>
                <input
                  type="text"
                  className="form-control"
                  value={captchaInput}
                  onChange={(event) => setCaptchaInput(event.target.value)}
                  placeholder="Enter captcha"
                />
              </div>

              <button className="btn btn-success btn-login w-100" type="submit" disabled={loading}>
                {loading ? "Authenticating..." : "Sign In"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;