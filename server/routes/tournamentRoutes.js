const express = require("express")
const router = express.Router()
const tournamentController = require("../controllers/tournamentController")
const { authenticateToken, isAdmin } = require("../middlewares/auth")

// Public routes
router.get("/", tournamentController.getAllTournaments)
router.get("/:id", tournamentController.getTournamentById)

// Protected routes
router.post("/", authenticateToken, isAdmin, tournamentController.createTournament)
router.put("/:id", authenticateToken, isAdmin, tournamentController.updateTournament)
router.delete("/:id", authenticateToken, isAdmin, tournamentController.deleteTournament)
router.get("/:id/teams", authenticateToken, tournamentController.getTournamentTeams)

module.exports = router
