import React, { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getQuizById, submitQuiz } from "../services/api";
import { styles } from "../styles/styles";

export default function QuizDetail() {
  

  const { id } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [startTime, setStartTime] = useState(null);

  const fetchQuiz = useCallback(async () => {
    try {
      const data = await getQuizById(id);
      setQuiz(data);
      setTimeLeft(data.timeLimit * 60);
      setStartTime(new Date());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchQuiz(); }, [fetchQuiz]);

  useEffect(() => {
    if (!timeLeft || result) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          (async () => {
            setSubmitting(true);
            try {
              const payload = {
                answers,
                startTime: startTime ? startTime.toISOString() : new Date().toISOString()
              };
              const data = await submitQuiz(id, payload);
              setResult(data);
            } catch (err) { console.error(err); }
            finally { setSubmitting(false); }
          })();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft, result, id, answers, startTime]);

  const handleAnswerChange = (questionId, value, multiple = false) => {
    setAnswers(prev => {
      const prevAnswer = prev[questionId] || (multiple ? [] : null);
      if (multiple) {
        const updated = prevAnswer.includes(value)
          ? prevAnswer.filter(v => v !== value)
          : [...prevAnswer, value];
        return { ...prev, [questionId]: updated };
      } else {
        return { ...prev, [questionId]: value };
      }
    });
  };

  const handleSubmit = useCallback(async () => {
    if (!quiz) return;
    setSubmitting(true);

    try {
      const payload = {
        answers,
        startTime: startTime ? startTime.toISOString() : new Date().toISOString()
      };
      const data = await submitQuiz(id, payload);
      setResult(data);
    } catch (err) {
      console.error("Greška pri slanju kviza:", err);
    } finally {
      setSubmitting(false);
    }
  }, [quiz, id, answers, startTime]);

  if (loading) return <p>Učitavanje kviza...</p>;
  if (!quiz) return <p>Kviz nije pronađen.</p>;

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  const checkIsCorrect = (q, userAnswer, correctAnswer) => {
    if (q.type === "FillInBlank") {
      return (userAnswer?.toString().trim().toLowerCase() || "") ===
             (correctAnswer?.toString().trim().toLowerCase() || "");
    } else if (q.type === "MultipleChoice") {
      const ua = Array.isArray(userAnswer) ? userAnswer : [];
      const ca = Array.isArray(correctAnswer) ? correctAnswer : [];
      return ua.length === ca.length && ua.every(id => ca.includes(id));
    } else {
      return parseInt(userAnswer) === parseInt(correctAnswer);
    }
  };

  const getDisplayText = (q, answer) => {
    if (!answer) return "";
    if (q.type === "FillInBlank") return answer.toString();
    if (q.type === "MultipleChoice") {
      return q.options
        .filter(o => answer.includes(o.id))
        .map(o => o.text)
        .join(", ");
    }
    const id = parseInt(answer);
    return q.options.find(o => o.id === id)?.text || "";
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={styles.title}>{quiz.title}</h2>
        <p style={styles.subtitle}>{quiz.description}</p>
        <p style={{ marginBottom: "15px" }}>
          Preostalo vreme: <strong>{minutes}:{seconds < 10 ? `0${seconds}` : seconds}</strong>
        </p>

        {result ? (
          <div>
            <h3 style={styles.title}>Rezultat</h3>
            <p>Tačni odgovori: {result.correct}/{quiz.questions.length}</p>
            <p>Procenat: {result.percentage}%</p>

            <h4 style={{ marginTop: "20px" }}>Pregled pitanja:</h4>
            {quiz.questions.map(q => {
              const userAnswer = result.userAnswers[q.id];
              const correctAnswer = result.correctAnswers[q.id];
              const isCorrect = checkIsCorrect(q, userAnswer, correctAnswer);

              return (
                <div key={q.id} style={{ marginBottom: "15px" }}>
                  <p><strong>{q.text}</strong></p>
                  <p>Vaš odgovor: {getDisplayText(q, userAnswer)}</p>
                  <p>Status: <strong style={{ color: isCorrect ? "green" : "red" }}>
                    {isCorrect ? "Tačan odgovor" : "Netačan odgovor"}
                  </strong></p>
                  {!isCorrect && <p>Tačan odgovor: {getDisplayText(q, correctAnswer)}</p>}
                </div>
              );
            })}

            <button onClick={() => navigate("/quizzes")} style={styles.button}>
              Nazad na kvizove
            </button>
          </div>
        ) : (
          <form style={styles.form}>
            {quiz.questions.map(q => (
              <div key={q.id} style={{ marginBottom: "20px" }}>
                <p><strong>{q.text}</strong></p>

                {(q.type === "SingleChoice" || q.type === "TrueFalse") &&
                  q.options.map(opt => (
                    <label key={opt.id} style={{ display: "block", marginBottom: "5px" }}>
                      <input
                        type="radio"
                        name={q.id}
                        value={opt.id}
                        checked={answers[q.id] === opt.id}
                        onChange={() => handleAnswerChange(q.id, opt.id)}
                      /> {opt.text}
                    </label>
                  ))}

                {q.type === "MultipleChoice" &&
                  q.options.map(opt => (
                    <label key={opt.id} style={{ display: "block", marginBottom: "5px" }}>
                      <input
                        type="checkbox"
                        name={q.id}
                        value={opt.id}
                        checked={answers[q.id]?.includes(opt.id) || false}
                        onChange={() => handleAnswerChange(q.id, opt.id, true)}
                      /> {opt.text}
                    </label>
                  ))}

                {q.type === "FillInBlank" && (
                  <input
                    type="text"
                    value={answers[q.id] || ""}
                    onChange={e => handleAnswerChange(q.id, e.target.value)}
                    style={styles.input}
                  />
                )}
              </div>
            ))}

            <button
              type="button"
              onClick={handleSubmit}
              style={submitting ? styles.buttonDisabled : styles.button}
              disabled={submitting}
            >
              {submitting ? "Predavanje..." : "Završi kviz"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
