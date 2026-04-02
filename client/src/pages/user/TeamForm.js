import React from "react";

import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { teamService } from "../../services/api"

const TeamForm = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEditMode = !!id

  const [formData, setFormData] = useState({
    name: "",
    players: ["", "", "", "", "", "", "", "", "", "", ""], // 11 players
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  useEffect(() => {
    if (isEditMode) {
      const fetchTeam = async () => {
        try {
          setLoading(true)
          const response = await teamService.getTeamById(id)

          const team = response.data
          const players = team.players.map((player) => player.name)

          // Fill the remaining slots with empty strings if less than 11 players
          while (players.length < 11) {
            players.push("")
          }

          setFormData({
            name: team.name,
            players,
          })
        } catch (error) {
          setError("Failed to fetch team details")
          console.error(error)
        } finally {
          setLoading(false)
        }
      }

      fetchTeam()
    }
  }, [id, isEditMode])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value,
    })
  }

  const handlePlayerChange = (index, value) => {
    const updatedPlayers = [...formData.players]
    updatedPlayers[index] = value
    setFormData({
      ...formData,
      players: updatedPlayers,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")
    setSuccess("")
    setLoading(true)

    // Filter out empty player names
    const filteredPlayers = formData.players.filter((player) => player.trim() !== "")

    // Validate at least 11 players
    if (filteredPlayers.length < 11) {
      setError("You must enter names for all 11 players")
      setLoading(false)
      return
    }

    try {
      const payload = {
        name: formData.name,
        players: filteredPlayers,
      }

      if (isEditMode) {
        await teamService.updateTeam(id, payload)
        setSuccess("Team updated successfully")
      } else {
        await teamService.createTeam(payload)
        setSuccess("Team created successfully")
        setFormData({
          name: "",
          players: ["", "", "", "", "", "", "", "", "", "", ""],
        })
      }

      // Redirect after a short delay
      setTimeout(() => {
        navigate("/user/dashboard")
      }, 2000)
    } catch (error) {
      setError(error.response?.data?.message || "Failed to save team")
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  if (loading && isEditMode) {
    return <div className="flex justify-center items-center h-64">Loading team details...</div>
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">{isEditMode ? "Edit Team" : "Create Team"}</h1>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4" role="alert">
          <span className="block sm:inline">{error}</span>
        </div>
      )}

      {success && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4" role="alert">
          <span className="block sm:inline">{success}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white shadow-md rounded px-8 pt-6 pb-8 mb-4">
        <div className="mb-6">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="name">
            Team Name
          </label>
          <input
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            id="name"
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="mb-6">
          <h2 className="text-lg font-semibold mb-4">Playing 11</h2>

          <div className="space-y-3">
            {formData.players.map((player, index) => (
              <div key={index} className="flex items-center">
                <span className="mr-2">{index + 1}.</span>
                <input
                  type="text"
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  placeholder={`Player ${index + 1} Name`}
                  value={player}
                  onChange={(e) => handlePlayerChange(index, e.target.value)}
                  required
                />
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <button
            className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
            type="submit"
            disabled={loading}
          >
            {loading ? "Saving..." : isEditMode ? "Update Team" : "Create Team"}
          </button>
          <button
            className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
            type="button"
            onClick={() => navigate("/user/dashboard")}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}

export default TeamForm
