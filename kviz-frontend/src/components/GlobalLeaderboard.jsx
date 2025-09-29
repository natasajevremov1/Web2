import React, { useEffect, useState } from "react";
import { getQuizzes, getGlobalLeaderboard } from "../services/api";
import { styles } from "../styles/styles"; // koristiš isti stil kao u Login

export default function GlobalLeaderboard() {
  const [leaderboard, setLeaderboard] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [period, setPeriod] = useState(""); // "" | "weekly" | "monthly"
  const [loading, setLoading] = useState(false);

  // Učitavanje liste kvizova za filter
  useEffect(() => {
    const fetchQuizzes = async () => {
      try {
        const data = await getQuizzes();
        setQuizzes(data);
      } catch (err) {
        console.error("Error fetching quizzes:", err);
      }
    };
    fetchQuizzes();
  }, []);

  // Učitavanje globalnog leaderboard-a
  useEffect(() => {
    const fetchLeaderboard = async () => {
      setLoading(true);
      try {
        const data = await getGlobalLeaderboard(selectedQuiz, period);
        setLeaderboard(data.topResults || []);
      } catch (err) {
        console.error("Error fetching leaderboard:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, [selectedQuiz, period]);

  return (
    <div style={styles.page}>
      <div style={styles.card} className="overflow-x-auto">
        <h2 style={styles.title}>Globalna lista rezultata</h2>

        {/* Filteri */}
        <div className="flex gap-4 mb-4">
          <select
            value={selectedQuiz || ""}
            onChange={(e) => setSelectedQuiz(e.target.value ? parseInt(e.target.value) : null)}
            className="border p-2 rounded"
          >
            <option value="">Svi kvizovi</option>
            {quizzes.map((q) => (
              <option key={q.id} value={q.id}>
                {q.title}
              </option>
            ))}
          </select>

          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="border p-2 rounded"
          >
            <option value="">Sve vreme</option>
            <option value="weekly">Nedeljno</option>
            <option value="monthly">Mesecno</option>
          </select>
        </div>

        {/* Tabela rang liste */}
        {loading ? (
          <p>Loading...</p>
        ) : (
          <table className="min-w-full border text-left">
            <thead>
              <tr>
                <th className="border px-2 py-1">Pozicija</th>
                <th className="border px-2 py-1">Korisnicko ime</th>
                <th className="border px-2 py-1">Procenat (%)</th>
                <th className="border px-2 py-1">Datum</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.length === 0 ? (
                <tr>
                  <td colSpan="4" className="text-center p-2">
                    No results found
                  </td>
                </tr>
              ) : (
                leaderboard.map((entry, index) => (
                  <tr key={`${entry.userId}-${index}`}>
                    <td className="border px-2 py-1">{entry.rank}</td>
                    <td className="border px-2 py-1">{entry.username}</td>
                    <td className="border px-2 py-1">
                      {typeof entry.scorePercent === "number"
                        ? entry.scorePercent.toFixed(2)
                        : 0}
                    </td>
                    <td className="border px-2 py-1">
                      {entry.dateTaken ? new Date(entry.dateTaken).toLocaleString() : "-"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
