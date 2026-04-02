const jwt = require("jsonwebtoken")
const { jwtSecret } = require("../config/config")

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"]
  const token = authHeader && authHeader.split(" ")[1]

  if (!token) {
    return res.status(401).json({ message: "Access denied. No token provided." })
  }

  try {
    const decoded = jwt.verify(token, jwtSecret)
    req.user = decoded
    next()
  } catch (error) {
    return res.status(403).json({ message: "Invalid token." })
  }
}

// Middleware to check if user is admin
const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    next()
  } else {
    return res.status(403).json({ message: "Access denied. Admin role required." })
  }
}

// Middleware to check if user is the team manager or admin
const isTeamManagerOrAdmin = async (req, res, next) => {
  if (req.user.role === "admin") {
    return next()
  }

  const teamId = Number.parseInt(req.params.teamId || req.body.teamId)

  try {
    const db = require("../config/db")
    const result = await db.query("SELECT * FROM teams WHERE id = $1 AND manager_id = $2", [teamId, req.user.id])

    if (result.rows.length > 0) {
      next()
    } else {
      return res.status(403).json({ message: "Access denied. You are not the manager of this team." })
    }
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message })
  }
}

module.exports = {
  authenticateToken,
  isAdmin,
  isTeamManagerOrAdmin,
}
