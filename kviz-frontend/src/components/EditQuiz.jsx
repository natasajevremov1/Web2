import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { styles } from "../styles/styles";
import { getQuizById, updateQuiz } from "../services/api";

export default function EditQuiz() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState({
    id: 0,
    text: "",
    type: "",
    options: [],
    correctAnswers: [],
    difficulty: "Easy",
  });

  // Učitavanje kviza
  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const data = await getQuizById(id);
        console.log("📥 Učitani kviz:", data);

        setQuiz({
          id: data.id || 0,
          title: data.title || "",
          description: data.description || "",
          category: data.category || "",
          difficulty: data.difficulty || "Easy",
          timeLimit: data.timeLimit || 0,
          questions: Array.isArray(data.questions) ? data.questions : [],
        });
      } catch (err) {
        console.error("❌ Greška pri učitavanju kviza:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchQuiz();
  }, [id]);

  if (loading) return <div>⏳ Učitavanje kviza...</div>;
  if (!quiz) return <div>❌ Kviz nije pronađen.</div>;

  // --- Handleri ---
  const handleQuizChange = (e) => {
    const { name, value } = e.target;
    setQuiz({ ...quiz, [name]: value });
  };

  const handleAddQuestionClick = () => {
    setShowForm(true);
    setEditingIndex(null);
    setCurrentQuestion({
      id: 0,
      text: "",
      type: "",
      options: [],
      correctAnswers: [],
      difficulty: "Easy",
    });
  };

  // --- Edit pitanje ---
const handleEditQuestionClick = (index) => {
  const q = quiz.questions[index];
  console.log("✏️ Edit question clicked:", q);

  setEditingIndex(index);
  setShowForm(true);

  // Koristi postojeće ID opcija, ne generiši nove
  let optionsWithId = (q.options || []).map(opt => ({
    id: opt.id,          // koristi postojeći id
    text: opt.text,
    isCorrect: !!opt.isCorrect // privremeno, popunićemo posle
  }));

  // --- Popuni correctAnswers sa backend-a ---
  let correctAnswers = [];

  if (q.type === "SingleChoice") {
    correctAnswers = q.correctAnswer ? [q.correctAnswer] : [];
  } else if (q.type === "MultipleChoice") {
    correctAnswers = Array.isArray(q.correctAnswer) ? q.correctAnswer : [];
  } else if (q.type === "TrueFalse") {
    correctAnswers = q.correctAnswer ? [q.correctAnswer] : [];
    // Ako nema opcija, inicijalizuj True/False
    if (!optionsWithId.length) {
      optionsWithId = [
        { id: Date.now() + 1, text: "True", isCorrect: false },
        { id: Date.now() + 2, text: "False", isCorrect: false },
      ];
    }
  } else if (q.type === "FillInBlank") {
    correctAnswers = optionsWithId.map((o) => o.text);
  }

  // --- Mapiraj isCorrect polja prema correctAnswers ---
  optionsWithId = optionsWithId.map(o => ({
    ...o,
    isCorrect: correctAnswers.includes(o.id)
  }));

  console.log("✅ Mapped correctAnswers:", correctAnswers);

  setCurrentQuestion({
    id: q.id,
    text: q.text,
    type: q.type,
    options: optionsWithId,
    correctAnswers,
    difficulty: q.difficulty || "Easy",
  });
};
const handleSaveQuestion = () => {
  if (!currentQuestion.text || !currentQuestion.type) return;
  if (
    (currentQuestion.type === "SingleChoice" || currentQuestion.type === "MultipleChoice") &&
    currentQuestion.correctAnswers.length === 0
  ) {
    alert("Morate označiti bar jedan tačan odgovor za ovo pitanje!");
    return;
  }

  // ✅ Validacija za FillInBlank
  if (
    currentQuestion.type === "FillInBlank" &&
    (!currentQuestion.options[0]?.text || currentQuestion.options[0].text.trim() === "")
  ) {
    alert("Morate uneti tačan odgovor za pitanje tipa 'Popuni prazno'.");
    return;
  }
  if (currentQuestion.type === "TrueFalse" && currentQuestion.correctAnswers.length !== 1) {
  alert("Morate izabrati tačno jednu opciju za True/False pitanje!");
  return;
}

  let newQuestion;

  if (editingIndex !== null) {
    // ✏️ Update postojećeg pitanja – čuva id iz baze
    if (currentQuestion.type === "TrueFalse") {
      newQuestion = {
        id: currentQuestion.id,
        text: currentQuestion.text,
        type: "TrueFalse",
        difficulty: currentQuestion.difficulty || "Easy",
        options: currentQuestion.options.map(opt => ({
          id: opt.id || 0,
          text: opt.text,
          isCorrect: currentQuestion.correctAnswers.includes(opt.id),
        })),
      };
    } else if (currentQuestion.type === "FillInBlank") {
      newQuestion = {
        id: currentQuestion.id,
        text: currentQuestion.text,
        type: "FillInBlank",
        difficulty: currentQuestion.difficulty || "Easy",
        options: [
          {
            id: currentQuestion.options[0]?.id || 0,
            text: currentQuestion.options[0]?.text || "",
            isCorrect: true,
          },
        ],
      };
    } else {
      // SingleChoice / MultipleChoice
      newQuestion = {
        id: currentQuestion.id,
        text: currentQuestion.text,
        type: currentQuestion.type,
        difficulty: currentQuestion.difficulty || "Easy",
        options: currentQuestion.options.map(opt => ({
          id: opt.id || 0,
          text: opt.text,
          isCorrect: currentQuestion.correctAnswers.includes(opt.id),
        })),
      };
    }
  } else {
    // ➕ Novo pitanje – backendu šaljemo id=0
    if (currentQuestion.type === "TrueFalse") {
      newQuestion = {
        id: 0,
        text: currentQuestion.text,
        type: "TrueFalse",
        difficulty: currentQuestion.difficulty || "Easy",
        options: currentQuestion.options.map(opt => ({
          id: 0,
          text: opt.text,
          isCorrect: currentQuestion.correctAnswers.includes(opt.id),
        })),
      };
    } else if (currentQuestion.type === "FillInBlank") {
      newQuestion = {
        id: 0,
        text: currentQuestion.text,
        type: "FillInBlank",
        difficulty: currentQuestion.difficulty || "Easy",
        options: [
          {
            id: 0,
            text: currentQuestion.options[0]?.text || "",
            isCorrect: true,
          },
        ],
      };
    } else {
      // SingleChoice / MultipleChoice
      newQuestion = {
        id: 0,
        text: currentQuestion.text,
        type: currentQuestion.type,
        difficulty: currentQuestion.difficulty || "Easy",
        options: currentQuestion.options.map(opt => ({
          id: 0,
          text: opt.text,
          isCorrect: currentQuestion.correctAnswers.includes(opt.id),
        })),
      };
    }
  }

  console.log("💾 Sačuvano pitanje:", newQuestion);

  const updatedQuestions = [...quiz.questions];
  if (editingIndex !== null) {
    updatedQuestions[editingIndex] = newQuestion;
  } else {
    updatedQuestions.push(newQuestion);
  }

  setQuiz({ ...quiz, questions: updatedQuestions });
  setShowForm(false);
  setEditingIndex(null);
};

  const handleDeleteQuestion = (index) => {
    const updated = [...quiz.questions];
    updated.splice(index, 1);
    setQuiz({ ...quiz, questions: updated });
  };
const handleSaveQuiz = async () => {
  try {
    const payload = {
      id: quiz.id,
      title: quiz.title,
      description: quiz.description,
      category: quiz.category,
      difficulty: quiz.difficulty,
      timeLimit: quiz.timeLimit,
      questions: quiz.questions.map((q) => {
        // Uvek popuni correctAnswers
        let correctAnswers = [];

        if (q.type === "SingleChoice" || q.type === "TrueFalse") {
          correctAnswers = q.correctAnswer != null
            ? [q.correctAnswer]
            : q.options?.filter(o => o.isCorrect)?.map(o => o.id) || [];
        } else if (q.type === "MultipleChoice") {
          correctAnswers = Array.isArray(q.correctAnswer) && q.correctAnswer.length > 0
            ? q.correctAnswer
            : q.options?.filter(o => o.isCorrect)?.map(o => o.id) || [];
        } else if (q.type === "FillInBlank") {
          correctAnswers = q.options?.map(o => o.text) || [];
        }

        // Uvek mapiraj isCorrect, čak i za neizmenjene opcije
        const options = (q.options || []).map(o => ({
          id: o.id,
          text: o.text,
          isCorrect: correctAnswers.includes(o.id) || correctAnswers.includes(o.text)
        }));

        return {
          id: q.id,
          text: q.text,
          type: q.type,
          difficulty: q.difficulty || "Easy",
          options,
        };
      }),
    };

    console.log("📌 Slanje pitanja ka backendu:", payload);
    await updateQuiz(id, payload);
    alert("✅ Kviz uspešno ažuriran!");
    navigate("/all-quizzes");
  } catch (err) {
    console.error("❌ Greška pri ažuriranju kviza:", err);
    alert("Greška pri ažuriranju kviza.");
  }
};
console.log("🔹 quiz pre rendera:", quiz);

  // --- Render ---
  return (
    <div style={{ ...styles.page, display: "flex", justifyContent: "center", padding: "40px 20px" }}>
      <div style={{ width: "100%", maxWidth: "700px", background: "#fff", padding: "30px", borderRadius: "12px", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}>
        <h2 style={{ fontSize: "32px", marginBottom: "25px", textAlign: "center" }}>
          Izmeni kviz
        </h2>

        {/* Polja kviza */}
        <input name="title" value={quiz.title} onChange={handleQuizChange} placeholder="Naziv kviza" style={styles.input} />
        <input name="description" value={quiz.description} onChange={handleQuizChange} placeholder="Opis" style={styles.input} />
        <input name="category" value={quiz.category} onChange={handleQuizChange} placeholder="Kategorija" style={styles.input} />
        <select name="difficulty" value={quiz.difficulty} onChange={handleQuizChange} style={styles.input}>
          <option value="Easy">Lako</option>
          <option value="Medium">Srednje</option>
          <option value="Hard">Teško</option>
        </select>
        <input name="timeLimit" type="number" value={quiz.timeLimit} onChange={handleQuizChange} placeholder="Vreme (min)" style={styles.input} />

        {/* Dugme dodaj pitanje */}
        {!showForm && (
          <button onClick={handleAddQuestionClick} style={{ ...styles.button, margin: "20px 0", width: "100%" }}>
            + Dodaj pitanje
          </button>
        )}

        {/* Forma za pitanje */}
        {showForm && (
          <div style={{ marginBottom: "25px", border: "1px solid #ccc", padding: "20px", borderRadius: "12px" }}>
             <select
      value={currentQuestion.type}
      onChange={(e) => {
        const type = e.target.value;
        let options = currentQuestion.options;

        // Ako je TrueFalse i opcije još nisu inicijalizovane, dodaj True/False
        if (type === "TrueFalse" && (!currentQuestion.options || currentQuestion.options.length === 0)) {
          options = [
            { id: Date.now() + 1, text: "True", isCorrect: false },
            { id: Date.now() + 2, text: "False", isCorrect: false },
          ];
        }

        setCurrentQuestion({ ...currentQuestion, type, options });
      }}
      style={styles.input}
    >  <option value="">Izaberi tip pitanja</option>
              <option value="SingleChoice">Jedan tačan</option>
              <option value="MultipleChoice">Više tačnih</option>
              <option value="TrueFalse">Tačno/Netačno</option>
              <option value="FillInBlank">Popuni prazno</option>
            </select>

            <input value={currentQuestion.text} onChange={(e) => setCurrentQuestion({ ...currentQuestion, text: e.target.value })} placeholder="Tekst pitanja" style={styles.input} />

            {/* Opcije */}
            {(currentQuestion.type === "SingleChoice" || currentQuestion.type === "MultipleChoice") && (
              <div>
                {currentQuestion.options.map((opt, i) => (
                  <div key={opt.id || i} style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <input
                      value={opt.text}
                      onChange={(e) => {
                        const newOpts = [...currentQuestion.options];
                        newOpts[i] = { ...newOpts[i], text: e.target.value };
                        setCurrentQuestion({ ...currentQuestion, options: newOpts });
                      }}
                      placeholder={`Opcija ${i + 1}`}
                      style={{ flex: 1 }}
                    />
                    {currentQuestion.type === "MultipleChoice" ? (
                      <input
                        type="checkbox"
                        checked={currentQuestion.correctAnswers.includes(opt.id)}
                        onChange={(e) => {
                          const updated = e.target.checked
                            ? [...currentQuestion.correctAnswers, opt.id]
                            : currentQuestion.correctAnswers.filter((id) => id !== opt.id);
                          setCurrentQuestion({ ...currentQuestion, correctAnswers: updated });
                        }}
                      />
                    ) : (
                      <input
                        type="radio"
                        name="single"
                        checked={currentQuestion.correctAnswers[0] === opt.id}
                        onChange={() => setCurrentQuestion({ ...currentQuestion, correctAnswers: [opt.id] })}
                      />
                    )}

                     {/* Dugme za uklanjanje opcije */}
               <button
                type="button"
                onClick={() => {
                const newOpts = currentQuestion.options.filter((_, idx) => idx !== i);
                const newCorrectAnswers = currentQuestion.correctAnswers.filter(id => id !== opt.id);
                setCurrentQuestion({ ...currentQuestion, options: newOpts, correctAnswers: newCorrectAnswers });
               }}
               style={{ marginLeft: "5px" }}
                >
               Ukloni
              </button>
                  </div>
                ))}
                <button type="button" onClick={() => setCurrentQuestion({ ...currentQuestion, options: [...currentQuestion.options, { id: 0, text: "", isCorrect: false }] })}>
                  + Dodaj opciju
                </button>
              </div>
            )}
{currentQuestion.type === "TrueFalse" && (
 <div style={{ display: "flex", gap: "30px", marginTop: "10px" }}>
     {currentQuestion.options.map((opt) => (
      <label key={opt.id}>
        <input
          type="radio"
          name="tf"
          checked={currentQuestion.correctAnswers.includes(opt.id)}
          onChange={() => setCurrentQuestion({ ...currentQuestion, correctAnswers: [opt.id] })}
        />
        {opt.text}
      </label>
    ))}
  </div>
)}

            {currentQuestion.type === "FillInBlank" && (
              <input
                value={currentQuestion.options[0]?.text || ""}
                onChange={(e) => setCurrentQuestion({ ...currentQuestion, options: [{ id: Date.now(), text: e.target.value, isCorrect: true }] })}
                placeholder="Tačan odgovor"
                style={styles.input}
              />
            )}

            <button onClick={handleSaveQuestion} style={styles.button} type="button">
              {editingIndex !== null ? "Sačuvaj izmene" : "Dodaj pitanje"}
            </button>
          </div>
        )}

        {/* Lista pitanja */}
        {quiz.questions.map((q, i) => (
          <div key={i} style={{ marginBottom: "10px", display: "flex", justifyContent: "space-between" }}>
            <span>{i + 1}. {q.text} ({q.type})</span>
            <div>
              <button onClick={() => handleEditQuestionClick(i)}>Izmeni</button>
              <button onClick={() => handleDeleteQuestion(i)}>Obriši</button>
            </div>
          </div>
        ))}

        <button onClick={handleSaveQuiz} style={{ ...styles.button, width: "100%", marginTop: "20px" }}>
          Sačuvaj kviz
        </button>
      </div>
    </div>
  );
}
