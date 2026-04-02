"use client"

import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import { tournamentService, teamService } from "../../services/api"
import { useAuth } from "../../context/AuthContext"

const UserDashboard = () => {
  const [userTeams, setUserTeams] = useState([])
  const [tournaments, setTournaments] = useState([])
  const [registeredTournaments, setRegisteredTournaments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const { currentUser } = useAuth()

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)

        // Fetch user's teams
        const teamsResponse = await teamService.getUserTeams()
        setUserTeams(teamsResponse.data)

        // Fetch all tournaments
        const tournamentsResponse = await tournamentService.getAllTournaments()
        setTournaments(tournamentsResponse.data)

        // For each team, fetch registered tournaments
        const teamIds = teamsResponse.data.map((team) => team.id)
        const registeredTournamentsMap = {}

        for (const tournament of tournamentsResponse.data) {
          const teamsResponse = await tournamentService.getTournamentTeams(tournament.id)
          const registeredTeams = teamsResponse.data

          for (const team of registeredTeams) {
            if (teamIds.includes(team.id)) {
              if (!registeredTournamentsMap[tournament.id]) {
                registeredTournamentsMap[tournament.id] = {
                  ...tournament,
                  teams: [],
                }
              }

              registeredTournamentsMap[tournament.id].teams.push(team)
            }
          }
        }

        setRegisteredTournaments(Object.values(registeredTournamentsMap))
      } catch (error) {
        setError("Failed to fetch data")
        console.error(error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString()
  }

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading dashboard data...</div>
  }

  if (error) {
    return <div className="text-red-500 text-center">{error}</div>
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Team Manager Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">My Teams</h2>
            <Link
              to="/user/teams/create"
              className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm"
            >
              Create New Team
            </Link>
          </div>

          {userTeams.length === 0 ? (
            <p className="text-gray-500">You haven't created any teams yet.</p>
          ) : (
            <div className="space-y-4">
              {userTeams.map((team) => (
                <div key={team.id} className="border rounded-lg p-4 hover:bg-gray-50">
                  <h3 className="text-lg font-medium">{team.name}</h3>
                  <div className="mt-2 flex justify-between">
                    <Link to={`/user/teams/${team.id}`} className="text-blue-600 hover:text-blue-800 text-sm">
                      View Details
                    </Link>
                    <Link to={`/user/teams/${team.id}/edit`} className="text-gray-600 hover:text-gray-800 text-sm">
                      Edit Team
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Registered Tournaments</h2>

          {registeredTournaments.length === 0 ? (
            <p className="text-gray-500">You haven't registered for any tournaments yet.</p>
          ) : (
            <div className="space-y-4">
              {registeredTournaments.map((tournament) => (
                <div key={tournament.id} className="border rounded-lg p-4 hover:bg-gray-50">
                  <h3 className="text-lg font-medium">{tournament.name}</h3>
                  <p className="text-sm text-gray-600">
                    {tournament.city} | {formatDate(tournament.start_date)} to {formatDate(tournament.end_date)}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    <span className="font-semibold">Status:</span>{" "}
                    {tournament.status.charAt(0).toUpperCase() + tournament.status.slice(1)}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    <span className="font-semibold">Registered Teams:</span>{" "}
                    {tournament.teams.map((team) => team.name).join(", ")}
                  </p>
                  <div className="mt-2">
                    <Link to={`/tournaments/${tournament.id}`} className="text-blue-600 hover:text-blue-800 text-sm">
                      View Tournament Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4">Available Tournaments</h2>

        {tournaments.filter((t) => t.status !== "completed").length === 0 ? (
          <p className="text-gray-500">No tournaments available for registration.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tournaments
              .filter((t) => t.status !== "completed")
              .map((tournament) => (
                <div
                  key={tournament.id}
                  className="border rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow"
                >
                  <div
                    className={`p-4 text-white ${tournament.status === "upcoming" ? "bg-blue-600" : "bg-green-600"}`}
                  >
                    <h3 className="text-lg font-semibold">{tournament.name}</h3>
                    <p className="text-sm">{tournament.city}</p>
                  </div>
                  <div className="p-4">
                    <p className="text-sm text-gray-600">
                      <span className="font-semibold">Dates:</span> {formatDate(tournament.start_date)} -{" "}
                      {formatDate(tournament.end_date)}
                    </p>
                    <p className="text-sm text-gray-600">
                      <span className="font-semibold">Registration Deadline:</span>{" "}
                      {formatDate(tournament.registration_deadline)}
                    </p>
                    <div className="mt-4">
                      <Link to={`/tournaments/${tournament.id}`} className="text-blue-600 hover:text-blue-800">
                        View Details
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default UserDashboard
