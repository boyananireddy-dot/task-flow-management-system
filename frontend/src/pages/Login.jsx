
import { useState } from "react";

function Login({ onLogin, onShowRegister }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("http://127.0.0.1:8000/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Login failed");
      }

      localStorage.setItem("taskflow_token", data.access_token);
      onLogin(data.access_token);

    } catch (err) {
      setError(err.message || "Unable to connect to server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.glowOne}></div>
      <div style={styles.glowTwo}></div>

      <div style={styles.card}>
        <div style={styles.topLine}></div>

        <div style={styles.logo}>TF</div>

        <p style={styles.brand}>TASK FLOW</p>
        <p style={styles.brandSubtitle}>PREMIUM TASK MANAGEMENT</p>

        <div style={styles.divider}>
          <span></span>
          <div>✦</div>
          <span></span>
        </div>

        <h1 style={styles.heading}>Welcome Back</h1>

        <p style={styles.subtitle}>
          Sign in to manage your tasks and achieve more.
        </p>

        <form onSubmit={handleLogin}>
          <label style={styles.label}>EMAIL ADDRESS</label>

          <div style={styles.inputWrapper}>
            <span style={styles.inputIcon}>✉</span>
            <input
              style={styles.input}
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <label style={styles.label}>PASSWORD</label>

          <div style={styles.inputWrapper}>
            <span style={styles.inputIcon}>◆</span>
            <input
              style={styles.input}
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              style={styles.showPassword}
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "HIDE" : "SHOW"}
            </button>
          </div>

          {error && <p style={styles.error}>⚠ {error}</p>}

          <button
            style={{
              ...styles.button,
              opacity: loading ? 0.7 : 1,
            }}
            type="submit"
            disabled={loading}
          >
            {loading ? "SIGNING IN..." : "SIGN IN  →"}
          </button>
        </form>

        <p style={styles.footer}>
          Don't have an account?{" "}
          <button style={styles.link} onClick={onShowRegister}>
            Create Account
          </button>
        </p>

        <div style={styles.bottomLine}></div>

        <p style={styles.copyright}>
          ✦ &nbsp; ORGANIZE YOUR WORK. ELEVATE YOUR LIFE. &nbsp; ✦
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    padding: "25px 15px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    overflow: "hidden",
    background: "#10100f",
    fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
  },

  glowOne: {
    position: "absolute",
    width: "350px",
    height: "350px",
    top: "-150px",
    left: "-100px",
    borderRadius: "50%",
    background: "rgba(183, 137, 58, 0.13)",
    filter: "blur(100px)",
  },

  glowTwo: {
    position: "absolute",
    width: "350px",
    height: "350px",
    bottom: "-160px",
    right: "-100px",
    borderRadius: "50%",
    background: "rgba(183, 137, 58, 0.12)",
    filter: "blur(100px)",
  },

  card: {
    width: "100%",
    maxWidth: "445px",
    padding: "38px 38px 30px",
    position: "relative",
    zIndex: 1,
    overflow: "hidden",
    border: "1px solid rgba(216, 174, 98, 0.32)",
    borderRadius: "19px",
    background: "linear-gradient(145deg, #24211c, #171615 65%)",
    boxShadow: "0 25px 90px rgba(0,0,0,0.55), 0 0 35px rgba(216,174,98,0.06)",
    boxSizing: "border-box",
  },

  topLine: {
    position: "absolute",
    top: 0,
    left: "15%",
    width: "70%",
    height: "2px",
    background: "linear-gradient(90deg, transparent, #f0d28e, transparent)",
  },

  logo: {
    width: "68px",
    height: "68px",
    margin: "0 auto 14px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "19px",
    background: "linear-gradient(135deg, #f1d89e, #a87932)",
    color: "#24190a",
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: "27px",
    fontWeight: "800",
    letterSpacing: "-2px",
    boxShadow: "0 7px 30px rgba(216,174,98,0.2)",
  },

  brand: {
    textAlign: "center",
    color: "#f0d28e",
    fontSize: "17px",
    fontWeight: "800",
    letterSpacing: "4px",
  },

  brandSubtitle: {
    marginTop: "6px",
    textAlign: "center",
    color: "#928675",
    fontSize: "9px",
    letterSpacing: "2px",
  },

  divider: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "13px",
    margin: "25px 0",
    color: "#d8ae62",
  },

  heading: {
    textAlign: "center",
    color: "#f6ead2",
    fontFamily: "'Playfair Display', Georgia, serif",
    fontSize: "31px",
    marginBottom: "9px",
  },

  subtitle: {
    textAlign: "center",
    color: "#a59b8d",
    fontSize: "12px",
    lineHeight: 1.7,
    marginBottom: "30px",
  },

  label: {
    display: "block",
    marginBottom: "9px",
    marginTop: "20px",
    color: "#d8bd89",
    fontSize: "10px",
    fontWeight: "700",
    letterSpacing: "1.5px",
  },

  inputWrapper: {
    minHeight: "49px",
    display: "flex",
    alignItems: "center",
    gap: "11px",
    padding: "0 13px",
    border: "1px solid rgba(216,174,98,0.22)",
    borderRadius: "9px",
    background: "#131211",
  },

  inputIcon: {
    color: "#c49a52",
    fontSize: "15px",
  },

  input: {
    flex: 1,
    width: "100%",
    minWidth: 0,
    padding: "14px 0",
    border: "none",
    outline: "none",
    background: "transparent",
    color: "#f6ead2",
    fontSize: "13px",
  },

  showPassword: {
    padding: "5px",
    border: "none",
    background: "transparent",
    color: "#d8ae62",
    fontSize: "9px",
    letterSpacing: "1px",
  },

  error: {
    marginTop: "14px",
    padding: "10px",
    borderRadius: "7px",
    background: "rgba(220,70,60,0.1)",
    color: "#f19b90",
    fontSize: "12px",
  },

  button: {
    width: "100%",
    minHeight: "49px",
    marginTop: "28px",
    border: "1px solid #e4c17d",
    borderRadius: "9px",
    background: "linear-gradient(110deg, #f0d28e, #b78a42)",
    color: "#211708",
    fontSize: "12px",
    fontWeight: "800",
    letterSpacing: "1.5px",
    boxShadow: "0 6px 22px rgba(216,174,98,0.15)",
    cursor: "pointer",
  },

  footer: {
    marginTop: "25px",
    textAlign: "center",
    color: "#a69b8c",
    fontSize: "12px",
  },

  link: {
    padding: 0,
    border: "none",
    background: "transparent",
    color: "#edca82",
    fontWeight: "700",
    fontSize: "12px",
    cursor: "pointer",
  },

  bottomLine: {
    height: "1px",
    margin: "27px 0 17px",
    background: "linear-gradient(90deg, transparent, rgba(216,174,98,0.4), transparent)",
  },

  copyright: {
    textAlign: "center",
    color: "#8d7957",
    fontSize: "8px",
    letterSpacing: "1px",
  },
};

export default Login;
