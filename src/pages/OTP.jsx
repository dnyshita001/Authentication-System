import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";

function OTP() {
  const navigate = useNavigate();
  const location = useLocation();
  const [otp, setOtp] = useState("");
  const [message, setMessage] = useState({ type: "", text: "" });
  const [email, setEmail] = useState("");

  useEffect(() => {
    const storedEmail = (location.state?.email || localStorage.getItem("loginEmail") || "").toLowerCase();
    if (!storedEmail) {
      navigate("/");
      return;
    }
    setEmail(storedEmail);
  }, [location.state, navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!otp.trim()) {
      setMessage({ type: "danger", text: "Please enter the OTP sent to your email." });
      return;
    }

    try {
      const response = await axios.post(`${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/auth/verify-otp`, {
        email: email.trim().toLowerCase(),
        otp: otp.trim(),
      });

      if (response.data.success) {
        setMessage({ type: "success", text: "OTP verified successfully. Redirecting to dashboard..." });
        localStorage.removeItem("loginEmail");
        window.setTimeout(() => navigate("/dashboard"), 1000);
      } else {
        setMessage({ type: "danger", text: response.data.message || "OTP verification failed." });
      }
    } catch (error) {
      setMessage({ type: "danger", text: error.response?.data?.message || "OTP verification failed. Please try again." });
    }
  };

  return (
    <div className="container-fluid min-vh-100 d-flex align-items-center justify-content-center bg-light px-3">
      <div className="card shadow-sm border-0 p-4 p-md-5" style={{ maxWidth: "420px", width: "100%" }}>
        <h2 className="text-center text-primary mb-3">OTP Verification</h2>
        <p className="text-muted text-center mb-4">Enter the one-time code sent to your email.</p>

        {message.text ? (
          <div className={`alert alert-${message.type}`} role="alert">
            {message.text}
          </div>
        ) : null}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label fw-semibold">OTP Code</label>
            <input
              type="text"
              className="form-control"
              value={otp}
              onChange={(event) => setOtp(event.target.value)}
              placeholder="Enter 6-digit OTP"
            />
          </div>

          <button className="btn btn-success w-100" type="submit">
            Verify OTP
          </button>
        </form>
      </div>
    </div>
  );
}

export default OTP;