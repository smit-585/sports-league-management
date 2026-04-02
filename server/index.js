const express = require("express")
const cors = require("cors")
const morgan = require("morgan")
require("dotenv").config()

// Import routes
const authRoutes = require("./routes/authRoutes")
const tournamentRoutes = require("./routes/tournamentRoutes")
const teamRoutes = require("./routes/teamRoutes")
const matchRoutes = require("./routes/matchRoutes")
const pointsTableRoutes = require("./routes/pointsTableRoutes")

// Initialize express app
const app = express()
const PORT = process.env.PORT || 5000

// Middleware
app.use(cors())
app.use(express.json())
app.use(morgan("dev"))

// Routes
app.use("/api/auth", authRoutes)
app.use("/api/tournaments", tournamentRoutes)
app.use("/api/teams", teamRoutes)
app.use("/api/matches", matchRoutes)
app.use("/api/points", pointsTableRoutes)

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({ message: "Something went wrong!", error: err.message })
})

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
