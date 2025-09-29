import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../services/api";
import { styles } from "../styles/styles";

export default function Login({ onLoginSuccess }) {
  const [usernameOrEmail, setUsernameOrEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Poziv API-ja za login
      const data = await loginUser({ usernameOrEmail, password });

      // Sačuvaj token, username i role
      localStorage.setItem("token", data.token);
      localStorage.setItem("role", data.role);
      localStorage.setItem("username", data.username);

      // Prosledi pravo korisničko ime i ulogu App-u
      if (onLoginSuccess) onLoginSuccess({ username: data.username, role: data.role });

      // Ako je admin → vodi na admin panel, ako je user → vodi na kvizove
      if (data.role === "Admin") {
        navigate("/admin");
      } else {
        navigate("/quizzes");
      }
    } catch (err) {
      setError(err.message || "Neuspešna prijava");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={styles.title}>Dobrodošli nazad!</h2>
        <p style={styles.subtitle}>Prijavite se na svoj nalog</p>

        {error && <div style={styles.errorBox}>{error}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          <input
            type="text"
            placeholder="Korisničko ime ili e-mail"
            value={usernameOrEmail}
            onChange={(e) => setUsernameOrEmail(e.target.value)}
            required
            style={styles.input}
            disabled={loading}
          />
          <input
            type="password"
            placeholder="Lozinka"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={styles.input}
            disabled={loading}
          />

          <button
            type="submit"
            style={loading ? styles.buttonDisabled : styles.button}
            disabled={loading}
          >
            {loading ? "Učitavanje..." : "Prijavi se"}
          </button>
        </form>

        <p style={styles.registerText}>
          Nemaš nalog?{" "}
          <Link to="/register" style={styles.registerLink}>
            Registruj se
          </Link>
        </p>
      </div>
    </div>
  );
}
