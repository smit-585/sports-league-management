const express = require("express")
const router = express.Router()
const pointsTableController = require("../controllers/pointsTableController")
const { authenticateToken, isAdmin } = require("../middlewares/auth")

// Protected routes
router.get("/tournament/:tournament_id", authenticateToken, pointsTableController.getTournamentPointsTable)
router.put(
  "/tournament/:tournament_id/team/:team_id",
  authenticateToken,
  isAdmin,
  pointsTableController.updatePointsTable,
)

module.exports = router
