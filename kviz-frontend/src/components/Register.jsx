import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../services/api";
import { styles } from "../styles/styles";

export default function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    profileImage: null // fajl
  });
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({ ...prev, profileImage: file }));
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = new FormData();
      data.append("username", formData.username);
      data.append("email", formData.email);
      data.append("password", formData.password);
      if (formData.profileImage) {
        data.append("profileImage", formData.profileImage);
      }

      await registerUser(data); // POST na backend
      navigate("/login"); // preusmerava korisnika na login
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={styles.title}>Kreiraj nalog</h2>
        <p style={styles.subtitle}>Registruj se da bi počeo/la kvizovati!</p>

        {error && <div style={styles.errorBox}>{error}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          <input
            type="text"
            name="username"
            placeholder="Korisničko ime"
            value={formData.username}
            onChange={handleChange}
            required
            style={styles.input}
            disabled={loading}
          />
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            required
            style={styles.input}
            disabled={loading}
          />
          <input
            type="password"
            name="password"
            placeholder="Lozinka"
            value={formData.password}
            onChange={handleChange}
            required
            style={styles.input}
            disabled={loading}
          />

          {/* Upload slike */}
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            style={styles.input}
            disabled={loading}
          />
          {preview && (
            <img
              src={preview}
              alt="Preview"
              style={{ width: "100px", height: "100px", marginBottom: "10px" }}
            />
          )}

          <button
            type="submit"
            style={loading ? styles.buttonDisabled : styles.button}
            disabled={loading}
          >
            {loading ? "Registracija u toku..." : "Registruj se"}
          </button>
        </form>

        <p style={styles.loginText}>
          Već imate nalog?{" "}
          <Link to="/login" style={styles.loginLink}>
            Prijavite se
          </Link>
        </p>
      </div>
    </div>
  );
}
