const db = require("../config/db")

// Get points table for a tournament
exports.getTournamentPointsTable = async (req, res) => {
  const { tournament_id } = req.params

  try {
    const result = await db.query(
      `SELECT pt.*, t.name as team_name
       FROM points_table pt
       JOIN teams t ON pt.team_id = t.id
       WHERE pt.tournament_id = $1
       ORDER BY pt.points DESC, pt.net_run_rate DESC`,
      [tournament_id],
    )

    res.json(result.rows)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error", error: error.message })
  }
}

// Update points table manually (admin only)
exports.updatePointsTable = async (req, res) => {
  const { tournament_id, team_id } = req.params
  const { matches_played, wins, losses, draws, points, net_run_rate } = req.body

  try {
    // Check if entry exists
    const entryCheck = await db.query("SELECT * FROM points_table WHERE tournament_id = $1 AND team_id = $2", [
      tournament_id,
      team_id,
    ])

    if (entryCheck.rows.length === 0) {
      // Create new entry
      const result = await db.query(
        `INSERT INTO points_table 
         (tournament_id, team_id, matches_played, wins, losses, draws, points, net_run_rate) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) 
         RETURNING *`,
        [tournament_id, team_id, matches_played, wins, losses, draws || 0, points, net_run_rate],
      )

      // Get team name
      const teamResult = await db.query("SELECT name FROM teams WHERE id = $1", [team_id])

      res.status(201).json({
        message: "Points table entry created successfully",
        entry: {
          ...result.rows[0],
          team_name: teamResult.rows[0].name,
        },
      })
    } else {
      // Update existing entry
      const result = await db.query(
        `UPDATE points_table 
         SET matches_played = $1, wins = $2, losses = $3, draws = $4, points = $5, net_run_rate = $6 
         WHERE tournament_id = $7 AND team_id = $8 
         RETURNING *`,
        [matches_played, wins, losses, draws || 0, points, net_run_rate, tournament_id, team_id],
      )

      // Get team name
      const teamResult = await db.query("SELECT name FROM teams WHERE id = $1", [team_id])

      res.json({
        message: "Points table entry updated successfully",
        entry: {
          ...result.rows[0],
          team_name: teamResult.rows[0].name,
        },
      })
    }
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error", error: error.message })
  }
}
