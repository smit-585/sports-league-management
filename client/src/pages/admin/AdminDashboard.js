"use client"

import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import { tournamentService, teamService } from "../../services/api"

const AdminDashboard = () => {
  const [tournaments, setTournaments] = useState([])
  const [teams, setTeams] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)

        // Fetch tournaments
        const tournamentsResponse = await tournamentService.getAllTournaments()
        setTournaments(tournamentsResponse.data)

        // Fetch teams
        const teamsResponse = await teamService.getAllTeams()
        setTeams(teamsResponse.data)
      } catch (error) {
        setError("Failed to fetch data")
        console.error(error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading dashboard data...</div>
  }

  if (error) {
    return <div className="text-red-500 text-center">{error}</div>
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Tournaments</h2>
            <Link
              to="/admin/tournaments/create"
              className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm"
            >
              Create New
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Name
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Status
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {tournaments.slice(0, 5).map((tournament) => (
                  <tr key={tournament.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{tournament.name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          tournament.status === "upcoming"
                            ? "bg-blue-100 text-blue-800"
                            : tournament.status === "ongoing"
                              ? "bg-green-100 text-green-800"
                              : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {tournament.status.charAt(0).toUpperCase() + tournament.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <Link
                        to={`/admin/tournaments/${tournament.id}/edit`}
                        className="text-blue-600 hover:text-blue-900 mr-3"
                      >
                        Edit
                      </Link>
                      <Link
                        to={`/admin/tournaments/${tournament.id}/manage`}
                        className="text-green-600 hover:text-green-900"
                      >
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))}
                {tournaments.length === 0 && (
                  <tr>
                    <td colSpan="3" className="px-6 py-4 text-center text-sm text-gray-500">
                      No tournaments available
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {tournaments.length > 5 && (
            <div className="mt-4 text-right">
              <Link to="/admin/tournaments" className="text-blue-600 hover:text-blue-800 text-sm">
                View All Tournaments
              </Link>
            </div>
          )}
        </div>

        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Teams</h2>
            <Link to="/admin/teams" className="text-blue-600 hover:text-blue-800 text-sm">
              View All
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Team Name
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Manager
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {teams.slice(0, 5).map((team) => (
                  <tr key={team.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{team.name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500">Manager ID: {team.manager_id}</div>
                    </td>
                  </tr>
                ))}
                {teams.length === 0 && (
                  <tr>
                    <td colSpan="2" className="px-6 py-4 text-center text-sm text-gray-500">
                      No teams available
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-800 mb-2">Quick Actions</h3>
          <ul className="space-y-2">
            <li>
              <Link to="/admin/tournaments/create" className="text-blue-600 hover:text-blue-800">
                Create New Tournament
              </Link>
            </li>
            <li>
              <Link to="/admin/matches/create" className="text-blue-600 hover:text-blue-800">
                Schedule a Match
              </Link>
            </li>
            <li>
              <Link to="/admin/points" className="text-blue-600 hover:text-blue-800">
                Update Points Table
              </Link>
            </li>
          </ul>
        </div>

        <div className="bg-green-50 border border-green-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-green-800 mb-2">Ongoing Tournaments</h3>
          {tournaments.filter((t) => t.status === "ongoing").length > 0 ? (
            <ul className="space-y-2">
              {tournaments
                .filter((t) => t.status === "ongoing")
                .slice(0, 3)
                .map((tournament) => (
                  <li key={tournament.id}>
                    <Link to={`/tournaments/${tournament.id}`} className="text-green-600 hover:text-green-800">
                      {tournament.name}
                    </Link>
                  </li>
                ))}
            </ul>
          ) : (
            <p className="text-gray-500 text-sm">No ongoing tournaments</p>
          )}
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-yellow-800 mb-2">Upcoming Tournaments</h3>
          {tournaments.filter((t) => t.status === "upcoming").length > 0 ? (
            <ul className="space-y-2">
              {tournaments
                .filter((t) => t.status === "upcoming")
                .slice(0, 3)
                .map((tournament) => (
                  <li key={tournament.id}>
                    <Link to={`/tournaments/${tournament.id}`} className="text-yellow-600 hover:text-yellow-800">
                      {tournament.name} - Starts {new Date(tournament.start_date).toLocaleDateString()}
                    </Link>
                  </li>
                ))}
            </ul>
          ) : (
            <p className="text-gray-500 text-sm">No upcoming tournaments</p>
          )}
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard
