import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL || "https://localhost:7287";

// =======================
// Auth funkcije
// =======================
// =======================
// Auth funkcije
// =======================
export const loginUser = async (credentials) => {
  const response = await axios.post(`${API_URL}/api/auth/login`, credentials);

  // Snimamo sve u localStorage
  localStorage.setItem("token", response.data.token);
  localStorage.setItem("role", response.data.role);     // 👈 dodato
  localStorage.setItem("userId", response.data.id);     // 👈 dodato

  return response.data;
};

export const registerUser = async (formData) => {
  const response = await axios.post(`${API_URL}/api/auth/register`, formData);
  return response.data;
};

// =======================
// Kvizovi - korisnik
// =======================
export const getQuizzes = async (category, difficulty, search) => {
  const token = localStorage.getItem("token");
  const params = {};
  if (category) params.category = category;
  if (difficulty) params.difficulty = difficulty;
  if (search) params.search = search;

  const response = await axios.get(`${API_URL}/api/quizzes`, {
    headers: { Authorization: `Bearer ${token}` },
    params
  });
  return response.data;
};

export const getQuizById = async (id) => {
  const token = localStorage.getItem("token");
  const response = await axios.get(`${API_URL}/api/quizzes/${id}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};

export const submitQuiz = async (id, payload) => {
  const token = localStorage.getItem("token");
  const response = await axios.post(
    `${API_URL}/api/quizzes/${id}/submit`,
    payload, // 👈 sada payload može da sadrži answers i startTime
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return response.data;
};

export const getMyResults = async () => {
  const token = localStorage.getItem("token");
  const response = await axios.get(`${API_URL}/api/results/my-results`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};export const getResultDetail = async (resultId) => {
  const token = localStorage.getItem("token");
  try {
    const response = await axios.get(`${API_URL}/api/results/my-results/${resultId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  } catch (err) {
    if (err.response && err.response.status === 401) {
      throw new Error("Niste autorizovani. Prijavite se ponovo.");
    }
    throw new Error(err.response?.data || err.message);
  }
};
// =======================
// Leaderboard funkcije
// =======================
export const getGlobalLeaderboard = async (quizId, period) => {
  const token = localStorage.getItem("token");
  const params = {};
  if (quizId) params.quizId = quizId;
  if (period) params.period = period;

  const response = await axios.get(`${API_URL}/api/results/global-leaderboard`, {
    headers: { Authorization: `Bearer ${token}` },
    params
  });

  return response.data;
};

// =======================
// Admin funkcije
// =======================
export const createQuiz = async (quizDto) => {
  const token = localStorage.getItem("token");
  const response = await axios.post(`${API_URL}/api/admin/AdminQuizzes`, quizDto, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};

export const addQuestionsToQuiz = async (quizId, questions) => {
  const token = localStorage.getItem("token");

  // FILTER: ukloni pitanja koja nemaju tekst ili opcije
  const validQuestions = questions
    .filter(q => q.text && q.options && q.options.length > 0)
    .map(q => ({
      text: q.text,
      type: q.type,
      difficulty: q.difficulty, // <-- obavezno
    
      options: q.options
        .filter(o => o.text) // ukloni opcije bez teksta
        .map(o => ({
          text: o.text,
          isCorrect: !!o.isCorrect
        }))
    }));

  if (validQuestions.length === 0) {
    throw new Error("Nema validnih pitanja za slanje.");
  }

  console.log("Slanje pitanja na backend:", JSON.stringify(validQuestions, null, 2));

  const response = await axios.post(
    `${API_URL}/api/admin/AdminQuizzes/${quizId}/questions`,
    validQuestions,
    { headers: { Authorization: `Bearer ${token}` } }
  );

  return response.data;
};
// =======================
// Admin funkcije
// =======================
export const getAllQuizzes = async () => {
  const token = localStorage.getItem("token");
  const response = await axios.get(`${API_URL}/api/admin/AdminQuizzes`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};
export const deleteQuiz = async (id) => {
  const token = localStorage.getItem("token");
  await axios.delete(`${API_URL}/api/admin/AdminQuizzes/${id}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
};export const updateQuiz = async (id, quizData) => {
  const token = localStorage.getItem("token");
  return await axios.put(`${API_URL}/api/admin/AdminQuizzes/${id}`, quizData, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

export const getUserResults = async () => {
  const token = localStorage.getItem("token");
  const response = await axios.get(`${API_URL}/api/results/my`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};
export const getAdminResults = async () => {
  const token = localStorage.getItem("token");
  const response = await axios.get(`${API_URL}/api/admin/AdminQuizzes/results`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};
