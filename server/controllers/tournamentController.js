const db = require("../config/db")

// Get all tournaments
exports.getAllTournaments = async (req, res) => {
  try {
    const result = await db.query("SELECT * FROM tournaments ORDER BY start_date DESC")
    res.json(result.rows)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error", error: error.message })
  }
}

// Get tournament by ID
exports.getTournamentById = async (req, res) => {
  const { id } = req.params

  try {
    const result = await db.query("SELECT * FROM tournaments WHERE id = $1", [id])

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Tournament not found" })
    }

    res.json(result.rows[0])
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error", error: error.message })
  }
}

// Create a new tournament (admin only)
exports.createTournament = async (req, res) => {
  const { name, city, start_date, end_date, registration_deadline, max_teams, description, status } = req.body

  try {
    const result = await db.query(
      `INSERT INTO tournaments 
       (name, city, start_date, end_date, registration_deadline, max_teams, description, status, created_by) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
       RETURNING *`,
      [
        name,
        city,
        start_date,
        end_date,
        registration_deadline,
        max_teams,
        description,
        status || "upcoming",
        req.user.id,
      ],
    )

    res.status(201).json({
      message: "Tournament created successfully",
      tournament: result.rows[0],
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error", error: error.message })
  }
}

// Update tournament (admin only)
exports.updateTournament = async (req, res) => {
  const { id } = req.params
  const { name, city, start_date, end_date, registration_deadline, max_teams, description, status } = req.body

  try {
    const result = await db.query(
      `UPDATE tournaments 
       SET name = $1, city = $2, start_date = $3, end_date = $4, 
           registration_deadline = $5, max_teams = $6, description = $7, status = $8
       WHERE id = $9 
       RETURNING *`,
      [name, city, start_date, end_date, registration_deadline, max_teams, description, status, id],
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Tournament not found" })
    }

    res.json({
      message: "Tournament updated successfully",
      tournament: result.rows[0],
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error", error: error.message })
  }
}

// Delete tournament (admin only)
exports.deleteTournament = async (req, res) => {
  const { id } = req.params

  try {
    // Check if tournament exists
    const checkResult = await db.query("SELECT * FROM tournaments WHERE id = $1", [id])

    if (checkResult.rows.length === 0) {
      return res.status(404).json({ message: "Tournament not found" })
    }

    // Delete tournament
    await db.query("DELETE FROM tournaments WHERE id = $1", [id])

    res.json({ message: "Tournament deleted successfully" })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error", error: error.message })
  }
}

// Get registered teams for a tournament
exports.getTournamentTeams = async (req, res) => {
  const { id } = req.params

  try {
    const result = await db.query(
      `SELECT t.id, t.name, tr.registration_date, tr.status
       FROM teams t
       JOIN tournament_registrations tr ON t.id = tr.team_id
       WHERE tr.tournament_id = $1`,
      [id],
    )

    res.json(result.rows)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error", error: error.message })
  }
}
