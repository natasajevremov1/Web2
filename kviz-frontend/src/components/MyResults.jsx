import React, { useEffect, useState } from "react";
import { getMyResults } from "../services/api";
import { styles } from "../styles/styles";
import { useNavigate } from "react-router-dom";

const MyResults = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const data = await getMyResults();

        // sortiranje po datumu silazno, unutar istog datuma po procentu
        const sortedData = data.sort((a, b) => {
          const dateA = new Date(a.dateTaken);
          const dateB = new Date(b.dateTaken);
          if (dateB - dateA !== 0) return dateB - dateA;
          return b.scorePercent - a.scorePercent;
        });

        setResults(sortedData);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, []);

  if (loading) return <div style={styles.page}>Učitavanje vaših rezultata...</div>;

  const formatDuration = (ms) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  return (
    <div style={styles.page}>
      <div style={{ ...styles.card, maxWidth: "1200px", padding: "2rem" }}>
        <h2 style={styles.title}>Moji rezultati</h2>
        <p style={styles.subtitle}>
          Ovde možeš videti sve kvizove koje si završio, sortirane po datumu i uspehu.
        </p>

        <div style={{ overflowX: "auto", marginTop: "1rem" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", tableLayout: "fixed" }}>
            <thead>
  <tr style={{ backgroundColor: "#f5f5f5", textAlign: "left" }}>
    <th style={{ ...styles.tableHeader, width: "25%" }}>Kviz</th>
    <th style={{ ...styles.tableHeader, width: "25%" }}>Datum</th>
    <th style={{ ...styles.tableHeader, width: "15%" }}>Tačni odgovori</th>
    <th style={{ ...styles.tableHeader, width: "15%" }}>Ukupno pitanja</th>
    <th style={{ ...styles.tableHeader, width: "10%" }}>Procenat</th>
    <th style={{ ...styles.tableHeader, width: "10%" }}>Trajanje</th>
    <th style={{ ...styles.tableHeader, width: "10%" }}>Akcija</th>
  </tr>
</thead>
      <tbody>
  {results.map((r, idx) => (
    <tr key={idx} style={{ backgroundColor: idx % 2 === 0 ? "#ffffff" : "#fafafa" }}>
      <td style={{ ...styles.tableCell, wordBreak: "break-word" }}>{r.quizTitle}</td>
      <td style={{ ...styles.tableCell }}>{new Date(r.dateTaken).toLocaleString()}</td>
      <td style={{ ...styles.tableCell }}>{r.correctAnswers}</td>
      <td style={{ ...styles.tableCell }}>{r.totalQuestions}</td>
      <td style={{ ...styles.tableCell }}>{r.scorePercent}%</td>
      <td style={{ ...styles.tableCell }}>{formatDuration(r.duration)}</td>
      <td style={{ ...styles.tableCell }}>
        <button style={styles.button} onClick={() => navigate(`/results/${r.id}`)}>
          Pogledaj detalje
        </button>
      </td>
    </tr>
  ))}
</tbody>
</table>
        </div>
      </div>
    </div>
  );
};

export default MyResults;
