const express = require("express")
const router = express.Router()
const teamController = require("../controllers/teamController")
const { authenticateToken, isTeamManagerOrAdmin } = require("../middlewares/auth")

// Protected routes
router.get("/", authenticateToken, teamController.getAllTeams)
router.get("/user", authenticateToken, teamController.getUserTeams)
router.get("/:id", authenticateToken, teamController.getTeamById)
router.post("/", authenticateToken, teamController.createTeam)
router.put("/:id", authenticateToken, isTeamManagerOrAdmin, teamController.updateTeam)
router.delete("/:id", authenticateToken, isTeamManagerOrAdmin, teamController.deleteTeam)
router.post("/register", authenticateToken, teamController.registerTeamForTournament)

module.exports = router
