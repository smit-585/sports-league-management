import { Routes, Route, Navigate } from "react-router-dom"
import { AuthProvider } from "./context/AuthContext"
import Navbar from "./components/Navbar"
import PrivateRoute from "./components/PrivateRoute"
import Login from "./pages/Login"
import Register from "./pages/Register"
import TournamentList from "./pages/TournamentList"
import TournamentDetail from "./pages/TournamentDetail"
import AdminDashboard from "./pages/admin/AdminDashboard"
import TournamentForm from "./pages/admin/TournamentForm"
import ManageTournament from "./pages/admin/ManageTournament"
import UserDashboard from "./pages/user/UserDashboard"
import TeamForm from "./pages/user/TeamForm"

function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-grow">
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Navigate to="/tournaments" />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/tournaments" element={<TournamentList />} />
            <Route path="/tournaments/:id" element={<TournamentDetail />} />

            {/* Admin Routes */}
            <Route element={<PrivateRoute requiredRole="admin" />}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/tournaments/create" element={<TournamentForm />} />
              <Route path="/admin/tournaments/:id/edit" element={<TournamentForm />} />
              <Route path="/admin/tournaments/:id/manage" element={<ManageTournament />} />
            </Route>

            {/* User Routes */}
            <Route element={<PrivateRoute />}>
              <Route path="/dashboard" element={<UserDashboard />} />
              <Route path="/user/dashboard" element={<UserDashboard />} />
              <Route path="/user/teams/create" element={<TeamForm />} />
              <Route path="/user/teams/:id/edit" element={<TeamForm />} />
            </Route>

            {/* Catch-all route */}
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
      </div>
    </AuthProvider>
  )
}

export default App
