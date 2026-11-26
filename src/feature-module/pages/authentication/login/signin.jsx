import React, { useState } from "react";
import img from "./../../../../assets/img/logo.png";
import "./auth.css";
import { useNavigate } from "react-router";
import { all_routes } from "../../../../routes/all_routes";

const Signin = () => {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [terminalId, setTerminalId] = useState("POS-01");
  const [shift, setShift] = useState("Morning Rush (08:00 - 16:00)");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();
    setError("");

    if (!username.trim() || !password) {
      setError("Enter operator username and passcode to continue.");
      return;
    }

    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      navigate(all_routes.newdashboard);
    }, 600);
  };

  return (
    <div className="pos-auth-wrapper">
      {/* LEFT BRANDING PANEL */}
      <section className="pos-auth-left">
        <div className="pos-brand">
          <div className="pos-logo-box">
            <img src={img} alt="Technyk POS Logo" />
          </div>
          <div className="pos-brand-meta">
            <h2>Technyk POS</h2>
            <span>Enterprise Counter & Retail Suite</span>
          </div>
        </div>

        <div className="pos-left-body">
          <span className="pos-badge">LIVE TERMINAL ENGINE</span>

          <h1>
            Faster Checkouts. <br />
            <span>Smarter Store Operations.</span>
          </h1>

          <p>
            Secure unified terminal for quick billing, table orders, inventory
            sync, and automated day-end register reconciliation.
          </p>

          <div className="pos-highlights">
            <div className="pos-highlight-item">
              <span className="pos-icon-pill">⚡</span>
              <div>
                <h4>Sub-Second Express Billing</h4>
                <p>Offline-ready receipt printing and instant barcode lookups.</p>
              </div>
            </div>

            <div className="pos-highlight-item">
              <span className="pos-icon-pill">📦</span>
              <div>
                <h4>Live Stock & Recipe Buffers</h4>
                <p>Instant deductions on kitchen raw items and inventory ledger.</p>
              </div>
            </div>

            <div className="pos-highlight-item">
              <span className="pos-icon-pill">🛡️</span>
              <div>
                <h4>Role & Cash Drawer Security</h4>
                <p>Strict role audits, discount approvals, and float tracking.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="pos-left-footer">
          <div className="pos-system-status">
            <span className="status-ping" />
            <span>Cloud Sync: Connected (Terminal Active)</span>
          </div>
          <span className="version-pill">v2.4.2</span>
        </div>
      </section>

      {/* RIGHT SIGNIN PANEL */}
      <section className="pos-auth-right">
        <form className="pos-auth-card" onSubmit={handleLogin}>
          <div className="pos-mobile-brand">
            <img src={img} alt="Technyk Logo" />
            <div>
              <h3>Technyk POS</h3>
              <p>Store Terminal Login</p>
            </div>
          </div>

          <div className="pos-card-header">
            <span className="pos-subtitle">TERMINAL AUTHENTICATION</span>
            <h3>Operator Sign In</h3>
            <p>Select your assigned counter register and credentials.</p>
          </div>

          {error && <div className="pos-error-banner">{error}</div>}

          {/* TERMINAL & SHIFT SELECTORS */}
          {/* <div className="pos-selector-row">
            <div className="pos-form-group half-width">
              <label htmlFor="terminalId">Register / Terminal</label>
              <select
                id="terminalId"
                value={terminalId}
                onChange={(e) => setTerminalId(e.target.value)}
                disabled={loading}
              >
                <option value="POS-01">Terminal #POS-01 (Kiosk)</option>
                <option value="POS-02">Terminal #POS-02 (Counter)</option>
                <option value="POS-03">Terminal #POS-03 (Express Takeaway)</option>
              </select>
            </div>

            <div className="pos-form-group half-width">
              <label htmlFor="shift">Shift</label>
              <select
                id="shift"
                value={shift}
                onChange={(e) => setShift(e.target.value)}
                disabled={loading}
              >
                <option value="Morning Rush (08:00 - 16:00)">Morning Rush</option>
                <option value="Evening Rush (16:00 - 23:00)">Evening Rush</option>
                <option value="Night Audit (23:00 - 08:00)">Night Audit</option>
              </select>
            </div>
          </div> */}

          {/* USERNAME */}
          <div className="pos-form-group">
            <label htmlFor="username">Cashier / Staff ID</label>
            <div className="pos-input-container">
              <input
                id="username"
                type="text"
                placeholder="e.g. cashier_01 or admin"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                required
                disabled={loading}
              />
              <span className="input-affix-icon">👤</span>
            </div>
          </div>

          {/* PASSWORD */}
          <div className="pos-form-group">
            <div className="label-with-link">
              <label htmlFor="password">Passcode / PIN</label>
              <button
                type="button"
                className="btn-forgot-pin"
                onClick={() =>
                  alert("Manager override required to reset terminal PIN.")
                }
              >
                Forgot PIN?
              </button>
            </div>

            <div className="pos-input-container">
              <input
                id="password"
                type={show ? "text" : "password"}
                placeholder="Enter 4-6 digit POS security PIN"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
                disabled={loading}
              />
              <button
                type="button"
                className="btn-show-pass"
                onClick={() => setShow((prev) => !prev)}
                tabIndex="-1"
              >
                {show ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <div className="pos-options">
            <label className="pos-remember-checkbox">
              <input type="checkbox" defaultChecked />
              <span>Lock to this terminal machine</span>
            </label>
          </div>

          {/* SUBMIT BUTTON */}
          <button type="submit" className="btn-pos-submit" disabled={loading}>
            {loading ? (
              <span className="pos-loading-state">
                <span className="pos-spinner" /> Opening Drawer & Register...
              </span>
            ) : (
              <>
                <span>Sign In</span>
                <span className="btn-arrow">→</span>
              </>
            )}
          </button>

          <div className="pos-security-footer">
            <span className="shield-icon">🛡️</span>
            <span>256-Bit Encrypted Register Session</span>
          </div>

          <div className="pos-copyright">
            © {new Date().getFullYear()} Technyk POS. All rights reserved.
          </div>
        </form>
      </section>
    </div>
  );
};

export default Signin;