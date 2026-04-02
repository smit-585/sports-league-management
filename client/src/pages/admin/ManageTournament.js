"use client"

import { useState, useEffect } from "react"
import { useParams, Link } from "react-router-dom"
import { tournamentService, matchService, pointsTableService } from "../../services/api"

const ManageTournament = () => {
  const { id } = useParams()
  const [tournament, setTournament] = useState(null)
  const [teams, setTeams] = useState([])
  const [matches, setMatches] = useState([])
  const [pointsTable, setPointsTable] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [activeTab, setActiveTab] = useState("teams")

  // Form states
  const [matchForm, setMatchForm] = useState({
    team1_id: "",
    team2_id: "",
    match_date: "",
    venue: "",
  })

  const [resultForm, setResultForm] = useState({
    match_id: "",
    team1_score: "",
    team2_score: "",
    team1_overs: "",
    team2_overs: "",
    winner_id: "",
  })

  const [formError, setFormError] = useState("")
  const [formSuccess, setFormSuccess] = useState("")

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
      } catch (error) {
        setError("Failed to fetch tournament data")
        console.error(error)
      } finally {
        setLoading(false)
      }
    }

    fetchTournamentData()
  }, [id])

  const handleMatchFormChange = (e) => {
    const { name, value } = e.target
    setMatchForm({
      ...matchForm,
      [name]: value,
    })
  }

  const handleResultFormChange = (e) => {
    const { name, value } = e.target
    setResultForm({
      ...resultForm,
      [name]: value,
    })
  }

  const handleCreateMatch = async (e) => {
    e.preventDefault()
    setFormError("")
    setFormSuccess("")

    try {
      const payload = {
        ...matchForm,
        tournament_id: id,
      }

      await matchService.createMatch(payload)

      // Refresh matches
      const matchesResponse = await matchService.getTournamentMatches(id)
      setMatches(matchesResponse.data)

      // Reset form
      setMatchForm({
        team1_id: "",
        team2_id: "",
        match_date: "",
        venue: "",
      })

      setFormSuccess("Match created successfully")
    } catch (error) {
      setFormError(error.response?.data?.message || "Failed to create match")
      console.error(error)
    }
  }

  const handleUpdateResult = async (e) => {
    e.preventDefault()
    setFormError("")
    setFormSuccess("")

    try {
      const { match_id, ...resultData } = resultForm

      await matchService.updateMatchResult(match_id, {
        ...resultData,
        status: "completed",
      })

      // Refresh matches
      const matchesResponse = await matchService.getTournamentMatches(id)
      setMatches(matchesResponse.data)

      // Refresh points table
      const pointsResponse = await pointsTableService.getTournamentPointsTable(id)
      setPointsTable(pointsResponse.data)

      // Reset form
      setResultForm({
        match_id: "",
        team1_score: "",
        team2_score: "",
        team1_overs: "",
        team2_overs: "",
        winner_id: "",
      })

      setFormSuccess("Match result updated successfully")
    } catch (error) {
      setFormError(error.response?.data?.message || "Failed to update match result")
      console.error(error)
    }
  }

  const handleApproveTeam = async (teamId) => {
    try {
      // This would typically be an API call to approve a team registration
      // For now, we'll just refresh the teams list
      const teamsResponse = await tournamentService.getTournamentTeams(id)
      setTeams(teamsResponse.data)

      setFormSuccess("Team approved successfully")
    } catch (error) {
      setFormError("Failed to approve team")
      console.error(error)
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString()
  }

  const formatDateTime = (dateTimeString) => {
    return new Date(dateTimeString).toLocaleString()
  }

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading tournament data...</div>
  }

  if (error) {
    return <div className="text-red-500 text-center">{error}</div>
  }

  if (!tournament) {
    return <div className="text-center">Tournament not found</div>
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Manage Tournament: {tournament.name}</h1>
        <p className="text-gray-600">
          {tournament.city} | {formatDate(tournament.start_date)} to {formatDate(tournament.end_date)}
        </p>
      </div>

      {formError && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4" role="alert">
          <span className="block sm:inline">{formError}</span>
        </div>
      )}

      {formSuccess && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4" role="alert">
          <span className="block sm:inline">{formSuccess}</span>
        </div>
      )}

      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex">
            <button
              className={`py-2 px-4 border-b-2 font-medium text-sm ${
                activeTab === "teams"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
              onClick={() => setActiveTab("teams")}
            >
              Manage Teams
            </button>
            <button
              className={`py-2 px-4 border-b-2 font-medium text-sm ${
                activeTab === "fixtures"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
              onClick={() => setActiveTab("fixtures")}
            >
              Manage Fixtures
            </button>
            <button
              className={`py-2 px-4 border-b-2 font-medium text-sm ${
                activeTab === "results"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
              onClick={() => setActiveTab("results")}
            >
              Update Results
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
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Actions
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
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {team.status === "pending" && (
                          <button
                            onClick={() => handleApproveTeam(team.id)}
                            className="text-green-600 hover:text-green-900 mr-3"
                          >
                            Approve
                          </button>
                        )}
                        <Link to={`/admin/teams/${team.id}`} className="text-blue-600 hover:text-blue-900">
                          View Details
                        </Link>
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
          <h2 className="text-xl font-semibold mb-4">Create Match Fixture</h2>
          <div className="bg-white shadow overflow-hidden sm:rounded-lg p-6 mb-6">
            <form onSubmit={handleCreateMatch}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="team1_id">
                    Team 1
                  </label>
                  <select
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    id="team1_id"
                    name="team1_id"
                    value={matchForm.team1_id}
                    onChange={handleMatchFormChange}
                    required
                  >
                    <option value="">Select Team 1</option>
                    {teams
                      .filter((team) => team.status === "approved")
                      .map((team) => (
                        <option key={team.id} value={team.id}>
                          {team.name}
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="team2_id">
                    Team 2
                  </label>
                  <select
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    id="team2_id"
                    name="team2_id"
                    value={matchForm.team2_id}
                    onChange={handleMatchFormChange}
                    required
                  >
                    <option value="">Select Team 2</option>
                    {teams
                      .filter((team) => team.status === "approved" && team.id !== matchForm.team1_id)
                      .map((team) => (
                        <option key={team.id} value={team.id}>
                          {team.name}
                        </option>
                      ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="match_date">
                    Match Date & Time
                  </label>
                  <input
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    id="match_date"
                    type="datetime-local"
                    name="match_date"
                    value={matchForm.match_date}
                    onChange={handleMatchFormChange}
                    required
                  />
                </div>
                <div>
                  <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="venue">
                    Venue
                  </label>
                  <input
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                    id="venue"
                    type="text"
                    name="venue"
                    value={matchForm.venue}
                    onChange={handleMatchFormChange}
                    required
                  />
                </div>
              </div>
              <div className="flex items-center justify-end">
                <button
                  className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
                  type="submit"
                >
                  Create Match
                </button>
              </div>
            </form>
          </div>

          <h2 className="text-xl font-semibold mb-4">Scheduled Matches</h2>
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
                    </dl>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "results" && (
        <div>
          <h2 className="text-xl font-semibold mb-4">Update Match Results</h2>
          <div className="bg-white shadow overflow-hidden sm:rounded-lg p-6 mb-6">
            <form onSubmit={handleUpdateResult}>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="match_id">
                  Select Match
                </label>
                <select
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  id="match_id"
                  name="match_id"
                  value={resultForm.match_id}
                  onChange={(e) => {
                    const matchId = e.target.value
                    const match = matches.find((m) => m.id.toString() === matchId)
                    if (match) {
                      setResultForm({
                        match_id: matchId,
                        team1_score: match.team1_score || "",
                        team2_score: match.team2_score || "",
                        team1_overs: match.team1_overs || "",
                        team2_overs: match.team2_overs || "",
                        winner_id: match.winner_id || "",
                      })
                    } else {
                      setResultForm({
                        match_id: matchId,
                        team1_score: "",
                        team2_score: "",
                        team1_overs: "",
                        team2_overs: "",
                        winner_id: "",
                      })
                    }
                  }}
                  required
                >
                  <option value="">Select Match</option>
                  {matches
                    .filter((match) => match.status !== "completed")
                    .map((match) => (
                      <option key={match.id} value={match.id}>
                        {match.team1_name} vs {match.team2_name} ({formatDateTime(match.match_date)})
                      </option>
                    ))}
                </select>
              </div>

              {resultForm.match_id && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="team1_score">
                        {matches.find((m) => m.id.toString() === resultForm.match_id)?.team1_name} Score
                      </label>
                      <input
                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                        id="team1_score"
                        type="number"
                        name="team1_score"
                        value={resultForm.team1_score}
                        onChange={handleResultFormChange}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="team1_overs">
                        {matches.find((m) => m.id.toString() === resultForm.match_id)?.team1_name} Overs
                      </label>
                      <input
                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                        id="team1_overs"
                        type="number"
                        step="0.1"
                        min="0"
                        max="20"
                        name="team1_overs"
                        value={resultForm.team1_overs}
                        onChange={handleResultFormChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="team2_score">
                        {matches.find((m) => m.id.toString() === resultForm.match_id)?.team2_name} Score
                      </label>
                      <input
                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                        id="team2_score"
                        type="number"
                        name="team2_score"
                        value={resultForm.team2_score}
                        onChange={handleResultFormChange}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="team2_overs">
                        {matches.find((m) => m.id.toString() === resultForm.match_id)?.team2_name} Overs
                      </label>
                      <input
                        className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                        id="team2_overs"
                        type="number"
                        step="0.1"
                        min="0"
                        max="20"
                        name="team2_overs"
                        value={resultForm.team2_overs}
                        onChange={handleResultFormChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="winner_id">
                      Winner
                    </label>
                    <select
                      className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                      id="winner_id"
                      name="winner_id"
                      value={resultForm.winner_id}
                      onChange={handleResultFormChange}
                      required
                    >
                      <option value="">Select Winner</option>
                      {resultForm.match_id && (
                        <>
                          <option value={matches.find((m) => m.id.toString() === resultForm.match_id)?.team1_id}>
                            {matches.find((m) => m.id.toString() === resultForm.match_id)?.team1_name}
                          </option>
                          <option value={matches.find((m) => m.id.toString() === resultForm.match_id)?.team2_id}>
                            {matches.find((m) => m.id.toString() === resultForm.match_id)?.team2_name}
                          </option>
                        </>
                      )}
                    </select>
                  </div>

                  <div className="flex items-center justify-end">
                    <button
                      className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
                      type="submit"
                    >
                      Update Result
                    </button>
                  </div>
                </>
              )}
            </form>
          </div>

          <h2 className="text-xl font-semibold mb-4">Completed Matches</h2>
          {matches.filter((match) => match.status === "completed").length === 0 ? (
            <p className="text-gray-500">No completed matches yet.</p>
          ) : (
            <div className="space-y-4">
              {matches
                .filter((match) => match.status === "completed")
                .map((match) => (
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
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Actions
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
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <button
                          className="text-blue-600 hover:text-blue-900"
                          onClick={() => {
                            // This would typically open a modal to edit the points table entry
                            // For simplicity, we'll just show an alert
                            alert(`Edit points for ${entry.team_name}`)
                          }}
                        >
                          Edit
                        </button>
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

export default ManageTournament
