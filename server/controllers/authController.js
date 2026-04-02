const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")
const db = require("../config/db")
const { jwtSecret, jwtExpiration } = require("../config/config")

// Register a new user
exports.register = async (req, res) => {
  const { username, email, password } = req.body

  try {
    // Check if user already exists
    const userCheck = await db.query("SELECT * FROM users WHERE username = $1 OR email = $2", [username, email])

    if (userCheck.rows.length > 0) {
      return res.status(400).json({ message: "Username or email already exists" })
    }

    // Hash password
    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(password, salt)

    // Create new user (default role is 'user')
    const result = await db.query(
      "INSERT INTO users (username, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id, username, email, role",
      [username, email, hashedPassword, "admin"],
    )

    // Generate JWT token
    const token = jwt.sign({ id: result.rows[0].id, username, role: "admin" }, jwtSecret, { expiresIn: jwtExpiration })

    res.status(201).json({
      message: "User registered successfully",
      user: {
        id: result.rows[0].id,
        username: result.rows[0].username,
        email: result.rows[0].email,
        role: result.rows[0].role,
      },
      token,
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error", error: error.message })
  }
}

// Login user
exports.login = async (req, res) => {
  const { email, password } = req.body

  try {
    // Check if user exists
    const result = await db.query("SELECT * FROM users WHERE email = $1", [email])

    if (result.rows.length === 0) {
      return res.status(401).json({ message: "Invalid credentials" })
    }

    const user = result.rows[0]

    // Check password
    console.log(password,user.password);
    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" })
    }

    // Generate JWT token
    const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, jwtSecret, {
      expiresIn: jwtExpiration,
    })

    res.json({
      message: "Login successful",
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
      token,
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error", error: error.message })
  }
}

// Get current user
exports.getCurrentUser = async (req, res) => {
  try {
    const result = await db.query("SELECT id, username, email, role FROM users WHERE id = $1", [req.user.id])

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "User not found" })
    }

    res.json({ user: result.rows[0] })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Server error", error: error.message })
  }
}
