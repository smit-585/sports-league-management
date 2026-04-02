const express = require("express")
const router = express.Router()
const matchController = require("../controllers/matchController")
const { authenticateToken, isAdmin } = require("../middlewares/auth")

// Protected routes
router.get("/tournament/:tournament_id", authenticateToken, matchController.getTournamentMatches)
router.post("/", authenticateToken, isAdmin, matchController.createMatch)
router.put("/:id", authenticateToken, isAdmin, matchController.updateMatchResult)

module.exports = router
