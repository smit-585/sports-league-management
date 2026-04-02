"use client"

import { useState, useEffect } from "react"
import { useParams } from "react-router-dom"
import { tournamentService, teamService, matchService, pointsTableService } from "../services/api"
import { useAuth } from "../context/AuthContext"

const TournamentDetail = () => {
  const { id } = useParams()
  const [tournament, setTournament] = useState(null)
  const [teams, setTeams] = useState([])
  const [matches, setMatches] = useState([])
  const [pointsTable, setPointsTable] = useState([])
  const [userTeams, setUserTeams] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [activeTab, setActiveTab] = useState("overview")
  const [registering, setRegistering] = useState(false)
  const [selectedTeam, setSelectedTeam] = useState("")
  const [registrationMessage, setRegistrationMessage] = useState("")
  const { currentUser } = useAuth()

  useEffect(() => {
    const fetchTournamentData = async () => {
      try {
        setLoading(true)

        // Fetch tournament details
        const tournamentResponse = await tournamentService.getTournamentById(id)
        setTournament(tournamentResponse.data)

        // Fetch registered teams
        const teamsResponse = await tournamentService.getTournamentTeams(id)
        setTeams(teamsResponse.data)

        // Fetch matches
        const matchesResponse = await matchService.getTournamentMatches(id)
        setMatches(matchesResponse.data)

        // Fetch points table
        const pointsResponse = await pointsTableService.getTournamentPointsTable(id)
        setPointsTable(pointsResponse.data)

        // If user is logged in and is a team manager, fetch their teams
        if (currentUser && currentUser.role === "user") {
          const userTeamsResponse = await teamService.getUserTeams()
          setUserTeams(userTeamsResponse.data)
        }
      } catch (error) {
        setError("Failed to fetch tournament data")
        console.error(error)
      } finally {
        setLoading(false)
      }
    }

    fetchTournamentData()
  }, [id, currentUser])

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString()
  }

  const formatDateTime = (dateTimeString) => {
    return new Date(dateTimeString).toLocaleString()
  }

  const handleRegisterTeam = async (e) => {
    e.preventDefault()

    if (!selectedTeam) {
      setRegistrationMessage("Please select a team")
      return
    }

    try {
      setRegistering(true)
      await teamService.registerTeamForTournament({
        tournament_id: id,
        team_id: selectedTeam,
      })

      // Refresh teams list
      const teamsResponse = await tournamentService.getTournamentTeams(id)
      setTeams(teamsResponse.data)

      setRegistrationMessage("Team registered successfully!")
      setSelectedTeam("")
    } catch (error) {
      setRegistrationMessage(error.response?.data?.message || "Failed to register team")
    } finally {
      setRegistering(false)
    }
  }

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading tournament details...</div>
  }

  if (error) {
    return <div className="text-red-500 text-center">{error}</div>
  }

  if (!tournament) {
    return <div className="text-center">Tournament not found</div>
  }

  // Check if user's team is already registered
  const userTeamIds = userTeams.map((team) => team.id)
  const registeredTeamIds = teams.map((team) => team.id)
  const canRegister =
    userTeamIds.some((id) => !registeredTeamIds.includes(id)) &&
    new Date(tournament.registration_deadline) >= new Date() &&
    tournament.status !== "completed"

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">{tournament.name}</h1>
        <div className="flex flex-wrap gap-2 mb-4">
          <span
            className={`px-3 py-1 rounded-full text-sm text-white ${
              tournament.status === "upcoming"
                ? "bg-blue-600"
                : tournament.status === "ongoing"
                  ? "bg-green-600"
                  : "bg-gray-600"
            }`}
          >
            {tournament.status.charAt(0).toUpperCase() + tournament.status.slice(1)}
          </span>
          <span className="px-3 py-1 rounded-full text-sm bg-gray-200">{tournament.city}</span>
        </div>
      </div>

      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex">
            <button
              className={`py-2 px-4 border-b-2 font-medium text-sm ${
                activeTab === "overview"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
              onClick={() => setActiveTab("overview")}
            >
              Overview
            </button>
            <button
              className={`py-2 px-4 border-b-2 font-medium text-sm ${
                activeTab === "teams"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
              onClick={() => setActiveTab("teams")}
            >
              Teams
            </button>
            <button
              className={`py-2 px-4 border-b-2 font-medium text-sm ${
                activeTab === "fixtures"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
              onClick={() => setActiveTab("fixtures")}
            >
              Fixtures
            </button>
            <button
              className={`py-2 px-4 border-b-2 font-medium text-sm ${
                activeTab === "points"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
              onClick={() => setActiveTab("points")}
            >
              Points Table
            </button>
          </nav>
        </div>
      </div>

      {activeTab === "overview" && (
        <div>
          <div className="bg-white shadow overflow-hidden sm:rounded-lg mb-6">
            <div className="px-4 py-5 sm:px-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900">Tournament Details</h3>
            </div>
            <div className="border-t border-gray-200">
              <dl>
                <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                  <dt className="text-sm font-medium text-gray-500">Tournament Name</dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{tournament.name}</dd>
                </div>
                <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                  <dt className="text-sm font-medium text-gray-500">City</dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{tournament.city}</dd>
                </div>
                <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                  <dt className="text-sm font-medium text-gray-500">Start Date</dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                    {formatDate(tournament.start_date)}
                  </dd>
                </div>
                <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                  <dt className="text-sm font-medium text-gray-500">End Date</dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                    {formatDate(tournament.end_date)}
                  </dd>
                </div>
                <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                  <dt className="text-sm font-medium text-gray-500">Registration Deadline</dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                    {formatDate(tournament.registration_deadline)}
                  </dd>
                </div>
                <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                  <dt className="text-sm font-medium text-gray-500">Maximum Teams</dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{tournament.max_teams}</dd>
                </div>
                <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                  <dt className="text-sm font-medium text-gray-500">Description</dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                    {tournament.description || "No description available"}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {currentUser && currentUser.role === "user" && canRegister && (
            <div className="bg-white shadow overflow-hidden sm:rounded-lg mb-6">
              <div className="px-4 py-5 sm:px-6">
                <h3 className="text-lg leading-6 font-medium text-gray-900">Register Your Team</h3>
              </div>
              <div className="border-t border-gray-200 px-4 py-5">
                {registrationMessage && (
                  <div
                    className={`mb-4 p-3 rounded ${registrationMessage.includes("success") ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}
                  >
                    {registrationMessage}
                  </div>
                )}
                <form onSubmit={handleRegisterTeam} className="space-y-4">
                  <div>
                    <label htmlFor="team" className="block text-sm font-medium text-gray-700">
                      Select Team
                    </label>
                    <select
                      id="team"
                      name="team"
                      value={selectedTeam}
                      onChange={(e) => setSelectedTeam(e.target.value)}
                      className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                    >
                      <option value="">Select a team</option>
                      {userTeams
                        .filter((team) => !registeredTeamIds.includes(team.id))
                        .map((team) => (
                          <option key={team.id} value={team.id}>
                            {team.name}
                          </option>
                        ))}
                    </select>
                  </div>
                  <div>
                    <button
                      type="submit"
                      disabled={registering || !selectedTeam}
                      className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                    >
                      {registering ? "Registering..." : "Register Team"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === "teams" && (
        <div>
          <h2 className="text-xl font-semibold mb-4">Registered Teams</h2>
          {teams.length === 0 ? (
            <p className="text-gray-500">No teams registered yet.</p>
          ) : (
            <div className="bg-white shadow overflow-hidden sm:rounded-lg">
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
                      Registration Date
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {teams.map((team) => (
                    <tr key={team.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{team.name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">{formatDate(team.registration_date)}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            team.status === "approved"
                              ? "bg-green-100 text-green-800"
                              : team.status === "rejected"
                                ? "bg-red-100 text-red-800"
                                : "bg-yellow-100 text-yellow-800"
                          }`}
                        >
                          {team.status.charAt(0).toUpperCase() + team.status.slice(1)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === "fixtures" && (
        <div>
          <h2 className="text-xl font-semibold mb-4">Match Fixtures</h2>
          {matches.length === 0 ? (
            <p className="text-gray-500">No matches scheduled yet.</p>
          ) : (
            <div className="space-y-4">
              {matches.map((match) => (
                <div key={match.id} className="bg-white shadow overflow-hidden sm:rounded-lg">
                  <div className="px-4 py-5 sm:px-6">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">
                      {match.team1_name} vs {match.team2_name}
                    </h3>
                    <p className="mt-1 max-w-2xl text-sm text-gray-500">
                      {formatDateTime(match.match_date)} at {match.venue}
                    </p>
                  </div>
                  <div className="border-t border-gray-200 px-4 py-5 sm:p-0">
                    <dl className="sm:divide-y sm:divide-gray-200">
                      <div className="py-3 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                        <dt className="text-sm font-medium text-gray-500">Status</dt>
                        <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                          <span
                            className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              match.status === "completed"
                                ? "bg-green-100 text-green-800"
                                : match.status === "cancelled"
                                  ? "bg-red-100 text-red-800"
                                  : "bg-yellow-100 text-yellow-800"
                            }`}
                          >
                            {match.status.charAt(0).toUpperCase() + match.status.slice(1)}
                          </span>
                        </dd>
                      </div>
                      {match.status === "completed" && (
                        <>
                          <div className="py-3 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                            <dt className="text-sm font-medium text-gray-500">Score</dt>
                            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                              {match.team1_name}: {match.team1_score}/{match.team1_overs} overs
                              <br />
                              {match.team2_name}: {match.team2_score}/{match.team2_overs} overs
                            </dd>
                          </div>
                          <div className="py-3 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                            <dt className="text-sm font-medium text-gray-500">Winner</dt>
                            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{match.winner_name}</dd>
                          </div>
                        </>
                      )}
                    </dl>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "points" && (
        <div>
          <h2 className="text-xl font-semibold mb-4">Points Table</h2>
          {pointsTable.length === 0 ? (
            <p className="text-gray-500">Points table not available yet.</p>
          ) : (
            <div className="bg-white shadow overflow-hidden sm:rounded-lg">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Team
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Matches
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Won
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Lost
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Points
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      NRR
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {pointsTable.map((entry) => (
                    <tr key={entry.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{entry.team_name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{entry.matches_played}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{entry.wins}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{entry.losses}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{entry.points}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{entry.net_run_rate.toFixed(3)}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default TournamentDetail
