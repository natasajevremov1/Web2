import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { styles } from "../styles/styles";
import { addQuestionsToQuiz, getQuizById } from "../services/api";

export default function AddQuestions() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [currentQuestionType, setCurrentQuestionType] = useState("");
  const [questionText, setQuestionText] = useState("");
  const [options, setOptions] = useState([""]);
  const [correctAnswers, setCorrectAnswers] = useState([]);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [questionToDelete, setQuestionToDelete] = useState(null);
  const [questionDifficulty, setQuestionDifficulty] = useState("Easy");

  useEffect(() => {
    const fetchQuiz = async () => {
      if (!id) return;
      try {
        const data = await getQuizById(id);
        setQuiz(data);
      } catch (err) {
        console.error("Greška pri učitavanju kviza:", err);
      }
    };
    fetchQuiz();
  }, [id]);

  if (!quiz) return <div>Učitavanje kviza...</div>;

  const handleAddQuestionClick = () => {
    setShowForm(true);
    setCurrentQuestionType("");
    setQuestionText("");
    setOptions([""]);
    setCorrectAnswers([]);
    setQuestionDifficulty("Easy");
  };

  const handleSaveQuestion = () => {
    if (!questionText || !currentQuestionType) return;


    if (
    (currentQuestionType === "SingleChoice" || currentQuestionType === "MultipleChoice") &&
    correctAnswers.length === 0
  ) {
    alert("Morate označiti bar jedan tačan odgovor za ovo pitanje!");
    return;
  }

  // ✅ Validacija za FillInBlank: mora postojati bar jedan odgovor
  if (currentQuestionType === "FillInBlank" && (!options[0] || options[0].trim() === "")) {
    alert("Morate uneti tačan odgovor za pitanje tipa 'Popuni prazno'.");
    return;
  }

    let newQuestion;

    if (currentQuestionType === "TrueFalse") {
      newQuestion = {
        text: questionText,
        type: "TrueFalse",
        difficulty: questionDifficulty,
        options: [
          { text: "True", isCorrect: options[0] === "True" },
          { text: "False", isCorrect: options[0] === "False" },
        ],
      };
    } else {
      newQuestion = {
        text: questionText,
        type: currentQuestionType,
        difficulty: questionDifficulty,
        options:
          currentQuestionType === "FillInBlank"
            ? options.map((opt) => ({ text: opt, isCorrect: true }))
            : options.map((opt, i) => ({
                text: opt,
                isCorrect: correctAnswers.includes(i),
              })),
      };
    }

    setQuiz({ ...quiz, questions: [...(quiz.questions || []), newQuestion] });

    setShowForm(false);
    setCurrentQuestionType("");
    setQuestionText("");
    setOptions([""]);
    setCorrectAnswers([]);
    setQuestionDifficulty("Easy");
  };

  const handleDeleteQuestion = (index) => {
    setQuestionToDelete(index);
    setShowDeleteModal(true);
  };

  const confirmDeleteQuestion = () => {
    if (questionToDelete === null) return;

    const updatedQuestions = [...quiz.questions];
    updatedQuestions.splice(questionToDelete, 1);
    setQuiz({ ...quiz, questions: updatedQuestions });

    setQuestionToDelete(null);
    setShowDeleteModal(false);
  };

  const cancelDelete = () => {
    setQuestionToDelete(null);
    setShowDeleteModal(false);
  };

  const handleSaveQuiz = async () => {
    if (!quiz.questions || quiz.questions.length === 0) {
      alert("Dodajte bar jedno pitanje pre čuvanja kviza.");
      return;
    }

    const validQuestions = quiz.questions
      .filter((q) => q.text && q.options && q.options.length > 0)
      .map((q) => ({
        text: q.text,
        type: q.type,
        difficulty: q.difficulty,
        options: q.options
          .filter((o) => o.text)
          .map((o) => ({ text: o.text, isCorrect: !!o.isCorrect })),
      }));

    if (validQuestions.length === 0) {
      alert("Nema validnih pitanja za slanje.");
      return;
    }

    try {
      await addQuestionsToQuiz(quiz.id || quiz.Id, validQuestions);
      setShowSuccessModal(true);

      setTimeout(() => {
        navigate("/all-quizzes");
      }, 2000);
    } catch (err) {
      console.error("Greška pri dodavanju pitanja:", err);
      alert("Greška pri dodavanju pitanja");
    }
  };

  return (
    <div
      style={{
        ...styles.page,
        display: "flex",
        justifyContent: "center",
        padding: "40px 20px",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "700px",
          background: "#fff",
          padding: "30px",
          borderRadius: "12px",
          boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
          position: "relative",
        }}
      >
        <h2
          style={{
            fontSize: "32px",
            marginBottom: "25px",
            textAlign: "center",
          }}
        >
          Dodaj pitanja u kviz: {quiz.title}
        </h2>

        {!showForm && (
          <button
            onClick={handleAddQuestionClick}
            style={{ ...styles.button, marginBottom: "25px", width: "100%" }}
          >
            + Dodaj pitanje
          </button>
        )}

        {showForm && (
          <div
            style={{
              marginBottom: "25px",
              border: "1px solid #ccc",
              padding: "20px",
              borderRadius: "12px",
            }}
          >
            <select
              value={currentQuestionType}
              onChange={(e) => setCurrentQuestionType(e.target.value)}
              style={{ ...styles.input, width: "100%" }}
            >
              <option value="">Izaberi tip pitanja</option>
              <option value="SingleChoice">Pitanje sa jednim tačnim</option>
              <option value="MultipleChoice">Pitanje sa više tačnih</option>
              <option value="TrueFalse">Tačno/Netačno</option>
              <option value="FillInBlank">Popuni prazno</option>
            </select>

            {currentQuestionType && (
              <div
                style={{
                  marginTop: "20px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "15px",
                }}
              >
                <input
                  placeholder="Unesi tekst pitanja"
                  value={questionText}
                  onChange={(e) => setQuestionText(e.target.value)}
                  style={styles.input}
                />

                {/* Select težine pitanja */}
                <select
                  value={questionDifficulty}
                  onChange={(e) => setQuestionDifficulty(e.target.value)}
                  style={styles.input}
                >
                  <option value="Easy">Lako</option>
                  <option value="Medium">Srednje</option>
                  <option value="Hard">Teško</option>
                </select>

                {(currentQuestionType === "SingleChoice" ||
                  currentQuestionType === "MultipleChoice") && (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "10px",
                    }}
                  >
                    {options.map((opt, i) => (
                      <div
                        key={i}
                        style={{ display: "flex", alignItems: "center", gap: "10px" }}
                      >
                        <input
                          placeholder={`Opcija ${i + 1}`}
                          value={opt}
                          onChange={(e) => {
                            const newOptions = [...options];
                            newOptions[i] = e.target.value;
                            setOptions(newOptions);
                          }}
                          style={{ ...styles.input, flex: 1 }}
                        />
                        {currentQuestionType === "MultipleChoice" ? (
                          <>
                            <input
                              type="checkbox"
                              checked={correctAnswers.includes(i)}
                              onChange={(e) => {
                                if (e.target.checked)
                                  setCorrectAnswers([...correctAnswers, i]);
                                else
                                  setCorrectAnswers(
                                    correctAnswers.filter((x) => x !== i)
                                  );
                              }}
                            />
                            <label>Tačan</label>
                          </>
                        ) : (
                          <>
                            <input
                              type="radio"
                              name="singleChoiceCorrect"
                              checked={correctAnswers[0] === i}
                              onChange={() => setCorrectAnswers([i])}
                            />
                            <label>Tačan</label>
                          </>
                        )}
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => setOptions([...options, ""])}
                      style={{ ...styles.button, width: "fit-content" }}
                    >
                      + Dodaj opciju
                    </button>
                  </div>
                )}

                {currentQuestionType === "TrueFalse" && (
                  <div style={{ display: "flex", gap: "30px" }}>
                    <label>
                      <input
                        type="radio"
                        name="truefalse"
                        checked={options[0] === "True"}
                        onChange={() => setOptions(["True"])}
                      />{" "}
                      Tačno
                    </label>
                    <label>
                      <input
                        type="radio"
                        name="truefalse"
                        checked={options[0] === "False"}
                        onChange={() => setOptions(["False"])}
                      />{" "}
                      Netačno
                    </label>
                  </div>
                )}

                {currentQuestionType === "FillInBlank" && (
                  <input
                    placeholder="Tačan odgovor"
                    value={options[0]}
                    onChange={(e) => setOptions([e.target.value])}
                    style={styles.input}
                  />
                )}

                <button
                  type="button"
                  onClick={handleSaveQuestion}
                  style={{ ...styles.button, marginTop: "15px" }}
                >
                  Sačuvaj pitanje
                </button>
              </div>
            )}
          </div>
        )}

        {quiz.questions.length > 0 && (
          <div style={{ marginTop: "20px" }}>
            <h3 style={{ marginBottom: "15px" }}>Dodana pitanja:</h3>
            <ul style={{ paddingLeft: "20px" }}>
              {quiz.questions.map((q, i) => (
                <li
                  key={i}
                  style={{
                    marginBottom: "8px",
                    display: "flex",
                    justifyContent: "space-between",
                  }}
                >
                  <span>
                    {i + 1}. {q.text} ({q.type}) - Težina: {q.difficulty}
                  </span>
                  <button
                    onClick={() => handleDeleteQuestion(i)}
                    style={{
                      background: "red",
                      color: "#fff",
                      border: "none",
                      borderRadius: "5px",
                      padding: "5px 10px",
                      cursor: "pointer",
                    }}
                  >
                    Obriši
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {quiz.questions.length > 0 && (
          <button
            onClick={handleSaveQuiz}
            style={{ ...styles.button, marginTop: "20px", width: "100%" }}
          >
            Sačuvaj pitanja u kvizu
          </button>
        )}

        {/* Success modal */}
        {showSuccessModal && (
          <div
            style={{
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
              animation: "fadeIn 0.3s",
            }}
          >
            <div
              style={{
                background: "#fff",
                padding: "30px",
                borderRadius: "12px",
                textAlign: "center",
                boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
              }}
            >
              <h3 style={{ marginBottom: "15px" }}>
                ✅ Pitanja uspešno dodata!
              </h3>
              <p>Bićete preusmereni na admin panel...</p>
              <button
                onClick={() => navigate("/all-quizzes")}
                style={{ ...styles.button, marginTop: "15px" }}
              >
                Idi odmah
              </button>
            </div>
          </div>
        )}

        {/* Delete confirmation modal */}
        {showDeleteModal && (
          <div
            style={{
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
              animation: "fadeIn 0.3s",
            }}
          >
            <div
              style={{
                background: "#fff",
                padding: "30px",
                borderRadius: "12px",
                textAlign: "center",
                boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
                width: "400px",
              }}
            >
              <h3 style={{ marginBottom: "15px" }}>⚠️ Da li ste sigurni?</h3>
              <p>Ovo pitanje će biti obrisano.</p>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-around",
                  marginTop: "20px",
                }}
              >
                <button
                  onClick={confirmDeleteQuestion}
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

        {/* Fade-in animation */}
        <style>
          {`
            @keyframes fadeIn {
              from { opacity: 0; }
              to { opacity: 1; }
            }
          `}
        </style>
      </div>
    </div>
  );
}
