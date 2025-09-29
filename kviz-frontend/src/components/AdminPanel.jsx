import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { styles } from "../styles/styles";
import { createQuiz } from "../services/api";

export default function AdminPanel() {
  const navigate = useNavigate();

  // Stanje kviza koje popunjavamo u formi
  const [quizData, setQuizData] = useState({
    title: "",
    description: "",
    category: "",
    difficulty: "Easy",
    timeLimit: 10
  });

  const [loading, setLoading] = useState(false); // stanje učitavanja
  const [error, setError] = useState(""); // greške

  // Ažuriranje vrednosti input polja
  const handleChange = (e) => {
    setQuizData({ ...quizData, [e.target.name]: e.target.value });
  };

 const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);
  setError("");

  try {
    const response = await createQuiz(quizData); // API vraća response.data
    const createdQuiz = response; // ili response.data, u zavisnosti od servisa

    // Uveri se da ID postoji
 const quizId = createdQuiz.id || createdQuiz.Id;
   console.log("Vraćeni kviz:", createdQuiz); // ovde
    console.log("Id kviza:", quizId);          
    if (!quizId) throw new Error("Nije vraćen ID kviza");

    // Preusmeravanje na stranicu za dodavanje pitanja
    navigate(`/add-questions/${quizId}`);
  } catch (err) {
    console.error(err);
    setError("Greška pri kreiranju kviza.");
  } finally {
    setLoading(false);
  }
};


  return (
    <div style={{ ...styles.page, display: "flex", justifyContent: "center", alignItems: "center" }}>
      <div style={{ width: "100%", maxWidth: "600px", padding: "30px", background: "#fff", borderRadius: "12px", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}>
        <h2 style={{ fontSize: "28px", marginBottom: "20px", textAlign: "center" }}>Kreiraj novi kviz</h2>

        {/* Prikaz greške ako postoji */}
        {error && <div style={{ ...styles.errorBox }}>{error}</div>}

        {/* Forma za kreiranje kviza */}
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
          <input
            name="title"
            placeholder="Naziv kviza"
            value={quizData.title}
            onChange={handleChange}
            style={styles.input}
            required
          />
          <input
            name="description"
            placeholder="Opis"
            value={quizData.description}
            onChange={handleChange}
            style={styles.input}
          />
          <input
            name="category"
            placeholder="Kategorija"
            value={quizData.category}
            onChange={handleChange}
            style={styles.input}
          />
          <select
            name="difficulty"
            value={quizData.difficulty}
            onChange={handleChange}
            style={styles.input}
          >
            <option value="Easy">Lako</option>
            <option value="Medium">Srednje</option>
            <option value="Hard">Teško</option>
          </select>
          <input
            name="timeLimit"
            type="number"
            placeholder="Vreme (min)"
            value={quizData.timeLimit}
            onChange={handleChange}
            style={styles.input}
          />

          {/* Dugme za kreiranje kviza i redirect */}
          <button
            type="submit"
            style={loading ? { ...styles.buttonDisabled } : { ...styles.button }}
            disabled={loading}
          >
            {loading ? "Kreiranje..." : "Postavi pitanja"}
          </button>
        </form>
      </div>
    </div>
  );
}
