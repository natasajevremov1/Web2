import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { styles } from "../styles/styles";
import { getAllQuizzes, deleteQuiz } from "../services/api"; // ✅ dodali deleteQuiz

export default function AllQuizzes() {
  const navigate = useNavigate();
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quizToDelete, setQuizToDelete] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => {
    const fetchQuizzes = async () => {
      try {
        const data = await getAllQuizzes();
        setQuizzes(data);
      } catch (err) {
        console.error("Greška pri učitavanju kvizova:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchQuizzes();
  }, []);

  const handleDeleteClick = (quiz) => {
    setQuizToDelete(quiz);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!quizToDelete) return;

    try {
      await deleteQuiz(quizToDelete.id || quizToDelete.Id); // ✅ sad radi jer je importovan
      setQuizzes(quizzes.filter(q => (q.id || q.Id) !== (quizToDelete.id || quizToDelete.Id)));
      setQuizToDelete(null);
      setShowDeleteModal(false);
    } catch (err) {
      console.error("Greška pri brisanju kviza:", err);
      alert("Neuspešno brisanje kviza.");
    }
  };

  const cancelDelete = () => {
    setQuizToDelete(null);
    setShowDeleteModal(false);
  };

  if (loading) return <div>Učitavanje kvizova...</div>;

  return (
    <div style={{ ...styles.page, display: "flex", justifyContent: "center", padding: "40px 20px" }}>
      <div style={{ width: "100%", maxWidth: "900px", background: "#fff", padding: "30px", borderRadius: "12px", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}>
        <h2 style={{ fontSize: "32px", marginBottom: "25px", textAlign: "center" }}>Svi kvizovi</h2>

        {quizzes.length === 0 && <p>Nema kvizova za prikaz.</p>}

        <ul style={{ listStyle: "none", padding: 0 }}>
          {quizzes.map((quiz, i) => (
            <li
              key={quiz.id || quiz.Id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "15px",
                borderBottom: "1px solid #ccc",
              }}
            >
              <span>{i + 1}. {quiz.title} ({quiz.category || "Bez kategorije"})</span>
              <div style={{ display: "flex", gap: "10px" }}>
                <button
                  onClick={() => navigate(`/edit-quiz/${quiz.id || quiz.Id}`)}
                  style={{ ...styles.button, background: "#007bff", color: "#fff" }}
                >
                  Izmeni
                </button>
                <button
                  onClick={() => handleDeleteClick(quiz)}
                  style={{ ...styles.button, background: "red", color: "#fff" }}
                >
                  Obriši
                </button>
              </div>
            </li>
          ))}
        </ul>

        {/* Modal za potvrdu brisanja */}
        {showDeleteModal && (
          <div style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1000,
          }}>
            <div style={{
              background: "#fff",
              padding: "30px",
              borderRadius: "12px",
              textAlign: "center",
              boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
              width: "400px",
            }}>
              <h3 style={{ marginBottom: "15px" }}>⚠️ Da li ste sigurni?</h3>
              <p>Ovaj kviz će biti obrisan.</p>
              <div style={{ display: "flex", justifyContent: "space-around", marginTop: "20px" }}>
                <button
                  onClick={confirmDelete}
                  style={{ ...styles.button, background: "red" }}
                >
                  Da, obriši
                </button>
                <button
                  onClick={cancelDelete}
                  style={{ ...styles.button, background: "gray" }}
                >
                  Otkaži
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
