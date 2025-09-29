import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { getQuizzes } from "../services/api";
import { styles } from "../styles/styles";

export default function QuizList() {
  const difficultyMap = {
    Easy: "Lako",
    Medium: "Srednje",
    Hard: "Teško"
  };
  const [quizzes, setQuizzes] = useState([]);
  const [category, setCategory] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // fetchQuizzes sada memorisana funkcija
  const fetchQuizzes = useCallback(async () => {
    try {
      const data = await getQuizzes(category, difficulty, search);
      setQuizzes(data);
    } catch (err) {
      setError(err.message);
    }
  }, [category, difficulty, search]); // zavisnosti funkcije

  // useEffect poziva fetchQuizzes samo kada se fetchQuizzes promeni
  useEffect(() => {
    fetchQuizzes();
  }, [fetchQuizzes]);

  const handleFilter = (e) => {
    e.preventDefault();
    fetchQuizzes();
  };

  const startQuiz = (quizId) => {
    navigate(`/quiz/${quizId}`);
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={styles.title}>Dostupni kvizovi</h2>
        <p style={styles.subtitle}>Izaberi kviz i započni testiranje znanja!</p>

        {/* Filter forma */}
        <form onSubmit={handleFilter} style={styles.form}>
          <input
            type="text"
            placeholder="Pretraga po nazivu..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={styles.input}
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            style={styles.input}
          >
            <option value="">Sve kategorije</option>
            <option value="Programiranje">Programiranje</option>
            <option value="Istorija">Istorija</option>
            <option value="Matematika">Matematika</option>
          </select>

          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            style={styles.input}
          >
            <option value="">Sve težine</option>
            <option value="Easy">Lako</option>
            <option value="Medium">Srednje</option>
            <option value="Hard">Teško</option>
          </select>

          <button type="submit" style={styles.button}>
            Primeni filter
          </button>
        </form>

        {/* Prikaz kvizova */}
        {error && <div style={styles.errorBox}>{error}</div>}

        {quizzes.length === 0 ? (
          <p style={styles.subtitle}>Nema dostupnih kvizova.</p>
        ) : (
          <ul style={{ listStyle: "none", padding: 0 }}>
            {quizzes.map((quiz) => (
              <li
                key={quiz.id}
                style={{
                  marginBottom: "15px",
                  padding: "15px",
                  border: "1px solid #ddd",
                  borderRadius: "8px",
                  textAlign: "left"
                }}
              >
                <h3>{quiz.title}</h3>
                <p>{quiz.description}</p>
                <p><strong>Kategorija:</strong> {quiz.category}</p>
                <p><strong>Težina:</strong> {difficultyMap[quiz.difficulty] || quiz.difficulty}</p>
                <p><strong>Vreme:</strong> {quiz.timeLimit} min</p>
                <button
                  style={styles.button}
                  onClick={() => startQuiz(quiz.id)}
                >
                  Započni kviz
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
