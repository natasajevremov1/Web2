import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from './components/Login';
import Register from './components/Register';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './components/Home';
import QuizList from './components/QuizList';
import QuizDetail from './components/QuizDetail';
import Header from './components/Header';
import AdminPanel from './components/AdminPanel';
import AddQuestions from './components/AddQuestions';
import AllQuizzes from './components/AllQuizzes';
import EditQuiz from "./components/EditQuiz"; // importuj novu komponentu
import AdminResults from './components/AdminResults';
import MyResults from './components/MyResults';
import ResultDetail from "./components/ResultDetail"; // dodaj import na vrhu
import GlobalLeaderboard from "./components/GlobalLeaderboard";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState("");

  const handleLoginSuccess = (user) => {
    setIsLoggedIn(true);
    setUsername(user.username);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsLoggedIn(false);
    setUsername("");
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      setIsLoggedIn(true);
      setUsername("Korisnik");
    }
  }, []);

  return (
    <Router>
      {isLoggedIn && <Header username={username} onLogout={handleLogout} />}
      <Routes>
        {/* Public rute */}
        <Route path="/login" element={<Login onLoginSuccess={handleLoginSuccess} />} />
        <Route path="/register" element={<Register />} />

        {/* Zaštićene rute */}
        <Route
          path="/"
          element={
            <ProtectedRoute isLoggedIn={isLoggedIn}>
              <Home />
            </ProtectedRoute>
          }
        />
        <Route
          path="/quizzes"
          element={
            <ProtectedRoute isLoggedIn={isLoggedIn}>
              <QuizList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/quiz/:id"
          element={
            <ProtectedRoute isLoggedIn={isLoggedIn}>
              <QuizDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute isLoggedIn={isLoggedIn}>
              <AdminPanel />
            </ProtectedRoute>
          }
        />
        <Route
          path="/add-questions/:id"
          element={
            <ProtectedRoute isLoggedIn={isLoggedIn}>
              <AddQuestions />
            </ProtectedRoute>
          }
        />
        <Route
          path="/all-quizzes"
          element={
            <ProtectedRoute isLoggedIn={isLoggedIn}>
             <AllQuizzes />
           </ProtectedRoute>
          }
        />
        <Route
         path="/edit-quiz/:id"
         element={
           <ProtectedRoute isLoggedIn={isLoggedIn}>
             <EditQuiz />
            </ProtectedRoute>
          }
        />
      <Route
         path="/admin/results"
         element={
           <ProtectedRoute isLoggedIn={isLoggedIn}>
             <AdminResults />
           </ProtectedRoute>
         }
        />
      <Route
        path="/my-results"
         element={
             <ProtectedRoute isLoggedIn={isLoggedIn}>
               <MyResults />
             </ProtectedRoute>
           }
         />
             {/* Nova ruta za detalje rezultata */}
        <Route
          path="/results/:resultId"
          element={
            <ProtectedRoute isLoggedIn={isLoggedIn}>
              <ResultDetail />
            </ProtectedRoute>
          }
        />
        <Route
            path="/global-leaderboard"
            element={
              <ProtectedRoute isLoggedIn={isLoggedIn}>
                 <GlobalLeaderboard />
             </ProtectedRoute>
             }
          />

        {/* Default fallback */}
        <Route path="*" element={<Navigate to={isLoggedIn ? "/" : "/login"} />} />
      </Routes>
    </Router>
  );
}

export default App;
