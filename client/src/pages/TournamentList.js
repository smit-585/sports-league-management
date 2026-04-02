"use client"

import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import { tournamentService } from "../services/api"
import { useAuth } from "../context/AuthContext"

const TournamentList = () => {
  const [tournaments, setTournaments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const { currentUser } = useAuth()

  useEffect(() => {
    const fetchTournaments = async () => {
      try {
        const response = await tournamentService.getAllTournaments()
        setTournaments(response.data)
      } catch (error) {
        setError("Failed to fetch tournaments")
        console.error(error)
      } finally {
        setLoading(false)
      }
    }

    fetchTournaments()
  }, [])

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString()
  }

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading tournaments...</div>
  }

  if (error) {
    return <div className="text-red-500 text-center">{error}</div>
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Tournaments</h1>
        {currentUser && currentUser.role === "admin" && (
          <Link to="/admin/tournaments/create" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded">
            Create Tournament
          </Link>
        )}
      </div>

      {tournaments.length === 0 ? (
        <p className="text-center text-gray-500">No tournaments available.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tournaments.map((tournament) => (
            <div
              key={tournament.id}
              className="border rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow"
            >
              <div
                className={`p-4 text-white ${
                  tournament.status === "upcoming"
                    ? "bg-blue-600"
                    : tournament.status === "ongoing"
                      ? "bg-green-600"
                      : "bg-gray-600"
                }`}
              >
                <h2 className="text-xl font-semibold">{tournament.name}</h2>
                <p className="text-sm">{tournament.city}</p>
              </div>
              <div className="p-4">
                <div className="mb-4">
                  <p className="text-sm text-gray-600">
                    <span className="font-semibold">Dates:</span> {formatDate(tournament.start_date)} -{" "}
                    {formatDate(tournament.end_date)}
                  </p>
                  <p className="text-sm text-gray-600">
                    <span className="font-semibold">Registration Deadline:</span>{" "}
                    {formatDate(tournament.registration_deadline)}
                  </p>
                  <p className="text-sm text-gray-600">
                    <span className="font-semibold">Max Teams:</span> {tournament.max_teams}
                  </p>
                  <p className="text-sm text-gray-600">
                    <span className="font-semibold">Status:</span>{" "}
                    {tournament.status.charAt(0).toUpperCase() + tournament.status.slice(1)}
                  </p>
                </div>
                <div className="flex justify-between">
                  <Link to={`/tournaments/${tournament.id}`} className="text-blue-600 hover:text-blue-800">
                    View Details
                  </Link>
                  {currentUser && currentUser.role === "admin" && (
                    <Link to={`/admin/tournaments/${tournament.id}/edit`} className="text-gray-600 hover:text-gray-800">
                      Edit
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default TournamentList
