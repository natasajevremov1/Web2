import React, { useEffect, useState } from "react";
import { getQuizzes } from "../services/api";

export default function Home() {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.reload(); // ili preusmeri na login koristeći router
  };

  useEffect(() => {
    const fetchQuizzes = async () => {
      try {
        const data = await getQuizzes();
        setQuizzes(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchQuizzes();
  }, []);

  return (
    <div style={{ padding: "20px" }}>
      <button onClick={handleLogout} style={{ float: "right", margin: "10px" }}>
        Odjavi se
      </button>
      <h1>Lista kvizova</h1>

      {loading && <p>Učitavanje kvizova...</p>}
      {error && <p style={{ color: "red" }}>Greška: {error}</p>}

      {!loading && !error && quizzes.length === 0 && <p>Nema dostupnih kvizova.</p>}

      <ul>
        {quizzes.map((q) => (
          <li key={q.id}>
            <strong>{q.title}</strong> - {q.description} <br />
            Broj pitanja: {q.questionCount || "N/A"}, Težina: {q.difficulty || "N/A"}
          </li>
        ))}
      </ul>
    </div>
  );
}
