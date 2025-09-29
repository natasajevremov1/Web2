import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { styles } from "../styles/styles";
import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL || "https://localhost:7287";

const ResultDetail = () => {
  const { resultId } = useParams();
  const navigate = useNavigate();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchResultDetail = async () => {
      try {
        const token = localStorage.getItem("token");
        const { data } = await axios.get(`${API_URL}/api/results/my-results/${resultId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setResult(data);
      } catch (err) {
        console.error(err);
        if (err.response) {
          if (err.response.status === 401) {
            setError("Niste autorizovani. Prijavite se ponovo.");
            navigate("/login");
          } else {
            setError(`Greška servera: ${err.response.data}`);
          }
        } else {
          setError(err.message);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchResultDetail();
  }, [resultId, navigate]);

  if (loading) return <div style={styles.page}>Učitavanje detalja...</div>;
  if (error) return <div style={styles.page}>{error}</div>;
  if (!result) return <div style={styles.page}>Rezultat nije pronađen.</div>;

  const formatDuration = (ms) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  return (
    <div style={styles.page}>
      <div style={{ ...styles.card, maxWidth: "900px", padding: "2rem" }}>
        <h2 style={styles.title}>
          {result.quizTitle} - Detalji rezultata
        </h2>
        <p style={styles.subtitle}>
          Datum rešavanja: {new Date(result.dateTaken).toLocaleString()} | Procenat: {result.scorePercent}% | Trajanje: {formatDuration(result.duration)}
        </p>

        <h3 style={{ marginTop: "1rem" }}>Pitanja i odgovori</h3>

        <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "0.5rem" }}>
          <thead>
            <tr style={{ backgroundColor: "#f5f5f5", textAlign: "left" }}>
              <th style={styles.tableHeader}>Pitanje</th>
              <th style={styles.tableHeader}>Vaš odgovor</th>
              <th style={styles.tableHeader}>Tačan odgovor</th>
            </tr>
          </thead>
          <tbody>
            {result.questions.map((q, idx) => {
              const userAnswer = q.userAnswerText || (q.selectedOptionIds?.length ? q.selectedOptionIds.join(", ") : "Nije odgovoreno");
              const correctAnswer = q.correctAnswersText.join(", ");
              return (
                <tr key={idx} style={{ backgroundColor: idx % 2 === 0 ? "#ffffff" : "#fafafa" }}>
                  <td style={{ ...styles.tableCell, wordBreak: "break-word" }}>{q.questionText}</td>
                  <td style={{ ...styles.tableCell, wordBreak: "break-word" }}>{userAnswer}</td>
                  <td style={{ ...styles.tableCell, wordBreak: "break-word" }}>{correctAnswer}</td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <button
          style={{ ...styles.button, marginTop: "1rem" }}
          onClick={() => navigate("/my-results")}
        >
          Nazad
        </button>
      </div>
    </div>
  );
};

export default ResultDetail;
