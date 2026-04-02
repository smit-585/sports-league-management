import axios from "axios"

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api"

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
})

// Add request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token")
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  },
)

// Auth services
export const authService = {
  register: (userData) => api.post("/auth/register", userData),
  login: (credentials) => api.post("/auth/login", credentials),
  getCurrentUser: () => api.get("/auth/me"),
}

// Tournament services
export const tournamentService = {
  getAllTournaments: () => api.get("/tournaments"),
  getTournamentById: (id) => api.get(`/tournaments/${id}`),
  createTournament: (tournamentData) => api.post("/tournaments", tournamentData),
  updateTournament: (id, tournamentData) => api.put(`/tournaments/${id}`, tournamentData),
  deleteTournament: (id) => api.delete(`/tournaments/${id}`),
  getTournamentTeams: (id) => api.get(`/tournaments/${id}/teams`),
}

// Team services
export const teamService = {
  getAllTeams: () => api.get("/teams"),
  getUserTeams: () => api.get("/teams/user"),
  getTeamById: (id) => api.get(`/teams/${id}`),
  createTeam: (teamData) => api.post("/teams", teamData),
  updateTeam: (id, teamData) => api.put(`/teams/${id}`, teamData),
  deleteTeam: (id) => api.delete(`/teams/${id}`),
  registerTeamForTournament: (registrationData) => api.post("/teams/register", registrationData),
}

// Match services
export const matchService = {
  getTournamentMatches: (tournamentId) => api.get(`/matches/tournament/${tournamentId}`),
  createMatch: (matchData) => api.post("/matches", matchData),
  updateMatchResult: (id, resultData) => api.put(`/matches/${id}`, resultData),
}

// Points table services
export const pointsTableService = {
  getTournamentPointsTable: (tournamentId) => api.get(`/points/tournament/${tournamentId}`),
  updatePointsTable: (tournamentId, teamId, pointsData) =>
    api.put(`/points/tournament/${tournamentId}/team/${teamId}`, pointsData),
}

export default api
