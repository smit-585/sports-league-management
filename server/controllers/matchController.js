const db = require("../config/db")

// Get all matches for a tournament
exports.getTournamentMatches = async (req, res) => {
  const { tournament_id } = req.params

  try {
    const result = await db.query(
      `SELECT m.*, t1.name as team1_name, t2.name as team2_name, 
              CASE WHEN m.winner_id IS NOT NULL THEN (SELECT name FROM teams WHERE id = m.winner_id) ELSE NULL END as winner_name
       FROM matches m
       JOIN teams t1 ON m.team1_id = t1.id
       JOIN teams t2 ON m.team2_id = t2.id
       WHERE m.tournament_id = $1
       ORDER BY m.match_date`,
      [tournament_id],
    )

    res.json(result.rows)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error", error: error.message })
  }
}

// Create a match (admin only)
exports.createMatch = async (req, res) => {
  const { tournament_id, team1_id, team2_id, match_date, venue } = req.body

  try {
    // Check if teams are registered for the tournament
    const team1Check = await db.query(
      "SELECT * FROM tournament_registrations WHERE tournament_id = $1 AND team_id = $2",
      [tournament_id, team1_id],
    )

    const team2Check = await db.query(
      "SELECT * FROM tournament_registrations WHERE tournament_id = $1 AND team_id = $2",
      [tournament_id, team2_id],
    )

    if (team1Check.rows.length === 0 || team2Check.rows.length === 0) {
      return res.status(400).json({ message: "One or both teams are not registered for this tournament" })
    }

    // Create the match
    const result = await db.query(
      `INSERT INTO matches 
       (tournament_id, team1_id, team2_id, match_date, venue, status) 
       VALUES ($1, $2, $3, $4, $5, $6) 
       RETURNING *`,
      [tournament_id, team1_id, team2_id, match_date, venue, "scheduled"],
    )

    // Get team names for response
    const team1Result = await db.query("SELECT name FROM teams WHERE id = $1", [team1_id])
    const team2Result = await db.query("SELECT name FROM teams WHERE id = $1", [team2_id])

    res.status(201).json({
      message: "Match created successfully",
      match: {
        ...result.rows[0],
        team1_name: team1Result.rows[0].name,
        team2_name: team2Result.rows[0].name,
      },
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error", error: error.message })
  }
}

// Update match result (admin only)
exports.updateMatchResult = async (req, res) => {
  const { id } = req.params
  const { team1_score, team2_score, team1_overs, team2_overs, winner_id, status } = req.body

  try {
    // Check if match exists
    const matchCheck = await db.query("SELECT * FROM matches WHERE id = $1", [id])

    if (matchCheck.rows.length === 0) {
      return res.status(404).json({ message: "Match not found" })
    }

    const match = matchCheck.rows[0]

    // Update match result
    const result = await db.query(
      `UPDATE matches 
       SET team1_score = $1, team2_score = $2, team1_overs = $3, team2_overs = $4, 
           winner_id = $5, status = $6
       WHERE id = $7 
       RETURNING *`,
      [team1_score, team2_score, team1_overs, team2_overs, winner_id, status || "completed", id],
    )

    // If match is completed and has a winner, update points table
    if (status === "completed" && winner_id) {
      // Start a transaction
      await db.query("BEGIN")

      // Get the tournament and teams
      const tournament_id = match.tournament_id
      const team1_id = match.team1_id
      const team2_id = match.team2_id

      // Update points for team 1
      await updateTeamPoints(tournament_id, team1_id, winner_id === team1_id)

      // Update points for team 2
      await updateTeamPoints(tournament_id, team2_id, winner_id === team2_id)

      // Update net run rate
      await updateNetRunRate(tournament_id)

      // Commit the transaction
      await db.query("COMMIT")
    }

    // Get team names for response
    const team1Result = await db.query("SELECT name FROM teams WHERE id = $1", [match.team1_id])
    const team2Result = await db.query("SELECT name FROM teams WHERE id = $1", [match.team2_id])
    const winnerResult = winner_id ? await db.query("SELECT name FROM teams WHERE id = $1", [winner_id]) : null

    res.json({
      message: "Match result updated successfully",
      match: {
        ...result.rows[0],
        team1_name: team1Result.rows[0].name,
        team2_name: team2Result.rows[0].name,
        winner_name: winnerResult ? winnerResult.rows[0].name : null,
      },
    })
  } catch (error) {
    // Rollback in case of error
    await db.query("ROLLBACK")
    console.error(error)
    res.status(500).json({ message: "Server error", error: error.message })
  }
}

// Helper function to update team points
async function updateTeamPoints(tournament_id, team_id, isWinner) {
  // Check if team exists in points table
  const pointsCheck = await db.query("SELECT * FROM points_table WHERE tournament_id = $1 AND team_id = $2", [
    tournament_id,
    team_id,
  ])

  if (pointsCheck.rows.length === 0) {
    // Create new entry in points table
    await db.query(
      `INSERT INTO points_table 
       (tournament_id, team_id, matches_played, wins, losses, points) 
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [tournament_id, team_id, 1, isWinner ? 1 : 0, isWinner ? 0 : 1, isWinner ? 2 : 0],
    )
  } else {
    // Update existing entry
    await db.query(
      `UPDATE points_table 
       SET matches_played = matches_played + 1, 
           wins = wins + $1, 
           losses = losses + $2, 
           points = points + $3 
       WHERE tournament_id = $4 AND team_id = $5`,
      [isWinner ? 1 : 0, isWinner ? 0 : 1, isWinner ? 2 : 0, tournament_id, team_id],
    )
  }
}

// Helper function to update net run rate
async function updateNetRunRate(tournament_id) {
  // Get all matches for the tournament
  const matchesResult = await db.query("SELECT * FROM matches WHERE tournament_id = $1 AND status = $2", [
    tournament_id,
    "completed",
  ])

  // Calculate net run rate for each team
  const teams = {}

  for (const match of matchesResult.rows) {
    // Process team1
    if (!teams[match.team1_id]) {
      teams[match.team1_id] = { runs_scored: 0, runs_conceded: 0, overs_faced: 0, overs_bowled: 0 }
    }
    teams[match.team1_id].runs_scored += match.team1_score || 0
    teams[match.team1_id].runs_conceded += match.team2_score || 0
    teams[match.team1_id].overs_faced += match.team1_overs || 0
    teams[match.team1_id].overs_bowled += match.team2_overs || 0

    // Process team2
    if (!teams[match.team2_id]) {
      teams[match.team2_id] = { runs_scored: 0, runs_conceded: 0, overs_faced: 0, overs_bowled: 0 }
    }
    teams[match.team2_id].runs_scored += match.team2_score || 0
    teams[match.team2_id].runs_conceded += match.team1_score || 0
    teams[match.team2_id].overs_faced += match.team2_overs || 0
    teams[match.team2_id].overs_bowled += match.team1_overs || 0
  }

  // Update net run rate for each team
  for (const [team_id, data] of Object.entries(teams)) {
    const runRate = data.overs_faced > 0 ? data.runs_scored / data.overs_faced : 0
    const oppositionRunRate = data.overs_bowled > 0 ? data.runs_conceded / data.overs_bowled : 0
    const netRunRate = Number.parseFloat((runRate - oppositionRunRate).toFixed(3))

    await db.query("UPDATE points_table SET net_run_rate = $1 WHERE tournament_id = $2 AND team_id = $3", [
      netRunRate,
      tournament_id,
      team_id,
    ])
  }
}
