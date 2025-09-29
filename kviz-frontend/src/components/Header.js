import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { styles } from "../styles/styles";

export default function Header({ username, onLogout }) {
  const navigate = useNavigate();
  const role = localStorage.getItem("role"); // uzimamo role iz localStorage

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    if (onLogout) onLogout();
    navigate("/login");
  };

  return (
    <header style={{ 
      display: "flex", 
      justifyContent: "space-between", 
      alignItems: "center", 
      padding: "10px 20px", 
      backgroundColor: "#f5f5f5", 
      borderBottom: "1px solid #ddd" 
    }}>
   <nav>
  {role === "Admin" ? (
    <>
      <Link to="/admin" style={{ marginRight: "15px" }}>Admin panel</Link>
      <Link to="/all-quizzes" style={{ marginRight: "15px" }}>Svi kvizovi</Link>
      <Link to="/admin/results" style={{ marginRight: "15px" }}>Pregled rezultata</Link> {/* 👈 Dodato */}
        
    </>
  ) : (
    <>
      <Link to="/quizzes" style={{ marginRight: "15px" }}>Kvizovi</Link>
      <Link to="/my-results" style={{ marginRight: "15px" }}>Moji rezultati</Link> {/* 👈 Dodato */}
       <Link to="/global-leaderboard" style={{ marginRight: "15px" }}>Globalna lista</Link> {/* 👈 Dodato */}
           
      
     </>
  )}
</nav>
   <div>
        {username && <span style={{ marginRight: "15px" }}>Prijavljen: {username}</span>}
        <button onClick={handleLogout} style={styles.button}>Odjava</button>
      </div>
    </header>
  );
}
