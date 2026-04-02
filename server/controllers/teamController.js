const db = require("../config/db")

// Get all teams
exports.getAllTeams = async (req, res) => {
  try {
    const result = await db.query("SELECT * FROM teams ORDER BY name")
    res.json(result.rows)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error", error: error.message })
  }
}






// Get team by ID
exports.getTeamById = async (req, res) => {
  const { id } = req.params

  try {
    const teamResult = await db.query("SELECT * FROM teams WHERE id = $1", [id])

    if (teamResult.rows.length === 0) {
      return res.status(404).json({ message: "Team not found" })
    }

    // Get players for the team
    const playersResult = await db.query("SELECT * FROM players WHERE team_id = $1", [id])

    res.json({
      ...teamResult.rows[0],
      players: playersResult.rows,
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error", error: error.message })
  }
}

// Create a new team
exports.createTeam = async (req, res) => {
  const { name, players } = req.body
  const manager_id = req.user.id

  try {
    // Start a transaction
    await db.query("BEGIN")

    // Create the team
    const teamResult = await db.query("INSERT INTO teams (name, manager_id) VALUES ($1, $2) RETURNING *", [
      name,
      manager_id,
    ])

    const team_id = teamResult.rows[0].id

    // Add players to the team
    if (players && players.length > 0) {
      const playerValues = players
        .map((player) => {
          return `('${player}', ${team_id})`
        })
        .join(", ")

      await db.query(`INSERT INTO players (name, team_id) VALUES ${playerValues}`)
    }

    // Commit the transaction
    await db.query("COMMIT")

    // Get the complete team with players
    const completeTeamResult = await db.query("SELECT * FROM teams WHERE id = $1", [team_id])

    const playersResult = await db.query("SELECT * FROM players WHERE team_id = $1", [team_id])

    res.status(201).json({
      message: "Team created successfully",
      team: {
        ...completeTeamResult.rows[0],
        players: playersResult.rows,
      },
    })
  } catch (error) {
    // Rollback in case of error
    await db.query("ROLLBACK")
    console.error(error)
    res.status(500).json({ message: "Server error", error: error.message })
  }
}

// Update team
exports.updateTeam = async (req, res) => {
  const { id } = req.params
  const { name, players } = req.body

  try {
    // Check if team exists and user is the manager
    const teamCheck = await db.query("SELECT * FROM teams WHERE id = $1 AND manager_id = $2", [id, req.user.id])

    if (teamCheck.rows.length === 0 && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized to update this team" })
    }

    // Start a transaction
    await db.query("BEGIN")

    // Update team name
    await db.query("UPDATE teams SET name = $1 WHERE id = $2", [name, id])

    // If players are provided, update them
    if (players && players.length > 0) {
      // Delete existing players
      await db.query("DELETE FROM players WHERE team_id = $1", [id])

      // Add new players
      const playerValues = players
        .map((player) => {
          return `('${player}', ${id})`
        })
        .join(", ")

      await db.query(`INSERT INTO players (name, team_id) VALUES ${playerValues}`)
    }

    // Commit the transaction
    await db.query("COMMIT")

    // Get the updated team with players
    const teamResult = await db.query("SELECT * FROM teams WHERE id = $1", [id])

    const playersResult = await db.query("SELECT * FROM players WHERE team_id = $1", [id])

    res.json({
      message: "Team updated successfully",
      team: {
        ...teamResult.rows[0],
        players: playersResult.rows,
      },
    })
  } catch (error) {
    // Rollback in case of error
    await db.query("ROLLBACK")
    console.error(error)
    res.status(500).json({ message: "Server error", error: error.message })
  }
}

// Delete team
exports.deleteTeam = async (req, res) => {
  const { id } = req.params

  try {
    // Check if team exists and user is the manager
    const teamCheck = await db.query("SELECT * FROM teams WHERE id = $1 AND manager_id = $2", [id, req.user.id])

    if (teamCheck.rows.length === 0 && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized to delete this team" })
    }

    // Start a transaction
    await db.query("BEGIN")

    // Delete players
    await db.query("DELETE FROM players WHERE team_id = $1", [id])

    // Delete team registrations
    await db.query("DELETE FROM tournament_registrations WHERE team_id = $1", [id])

    // Delete from points table
    await db.query("DELETE FROM points_table WHERE team_id = $1", [id])

    // Delete team
    await db.query("DELETE FROM teams WHERE id = $1", [id])

    // Commit the transaction
    await db.query("COMMIT")

    res.json({ message: "Team deleted successfully" })
  } catch (error) {
    // Rollback in case of error
    await db.query("ROLLBACK")
    console.error(error)
    res.status(500).json({ message: "Server error", error: error.message })
  }
}

// Register team for a tournament
exports.registerTeamForTournament = async (req, res) => {
  const { tournament_id, team_id } = req.body

  try {
    // Check if team exists and user is the manager
    const teamCheck = await db.query("SELECT * FROM teams WHERE id = $1 AND manager_id = $2", [team_id, req.user.id])

    if (teamCheck.rows.length === 0 && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized to register this team" })
    }

    // Check if tournament exists and is open for registration
    const tournamentCheck = await db.query(
      "SELECT * FROM tournaments WHERE id = $1 AND registration_deadline >= CURRENT_DATE",
      [tournament_id],
    )

    if (tournamentCheck.rows.length === 0) {
      return res.status(400).json({ message: "Tournament not found or registration closed" })
    }

    // Check if team is already registered
    const registrationCheck = await db.query(
      "SELECT * FROM tournament_registrations WHERE tournament_id = $1 AND team_id = $2",
      [tournament_id, team_id],
    )

    if (registrationCheck.rows.length > 0) {
      return res.status(400).json({ message: "Team already registered for this tournament" })
    }

    // Register the team
    const result = await db.query(
      "INSERT INTO tournament_registrations (tournament_id, team_id, status) VALUES ($1, $2, $3) RETURNING *",
      [tournament_id, team_id, "pending"],
    )

    res.status(201).json({
      message: "Team registered successfully",
      registration: result.rows[0],
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error", error: error.message })
  }
}

// Get teams managed by current user
exports.getUserTeams = async (req, res) => {
  try {
    const result = await db.query("SELECT * FROM teams WHERE manager_id = $1", [req.user.id])

    res.json(result.rows)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error", error: error.message })
  }
}
