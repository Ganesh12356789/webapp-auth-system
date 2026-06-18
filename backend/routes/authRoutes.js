const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/db");
const crypto = require("crypto");
const passport = require("passport");

const router = express.Router();

// REGISTER
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    const sql =
      "INSERT INTO users (name, email, password) VALUES (?, ?, ?)";

    db.query(
      sql,
      [name, email, hashedPassword],
      (err, result) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }

        res.status(201).json({
          message: "User Registered Successfully",
        });
      }
    );
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// LOGIN
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  const sql = "SELECT * FROM users WHERE email = ?";

  db.query(sql, [email], async (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (results.length === 0) {
      return res.status(400).json({
        message: "User not found",
      });
    }

    const user = results[0];

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid password",
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
      },
      "mysecretkey",
      {
        expiresIn: "1h",
      }
    );

    res.json({
      message: "Login Successful",
      token,
    });
  });
});

// FORGOT PASSWORD
router.post("/forgot-password", (req, res) => {
  const { email } = req.body;

  const token = crypto.randomBytes(32).toString("hex");

  const expiry = new Date(
    Date.now() + 60 * 60 * 1000
  );

  const sql = `
    UPDATE users
    SET reset_token = ?,
        reset_token_expiry = ?
    WHERE email = ?
  `;

  db.query(
    sql,
    [token, expiry, email],
    (err, result) => {
      if (err) {
        return res.status(500).json({
          error: err.message,
        });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({
          message: "User not found",
        });
      }

      res.json({
        message: "Reset token generated",
        token,
      });
    }
  );
});

// RESET PASSWORD
router.post("/reset-password", async (req, res) => {
  const { token, password } = req.body;

  const sql =
    "SELECT * FROM users WHERE reset_token = ?";

  db.query(sql, [token], async (err, results) => {
    if (err) {
      return res.status(500).json({
        error: err.message,
      });
    }

    if (results.length === 0) {
      return res.status(400).json({
        message: "Invalid token",
      });
    }

    const user = results[0];

    if (
      new Date(user.reset_token_expiry) <
      new Date()
    ) {
      return res.status(400).json({
        message: "Token expired",
      });
    }

    const hashedPassword =
      await bcrypt.hash(password, 10);

    const updateSql = `
      UPDATE users
      SET password = ?,
          reset_token = NULL,
          reset_token_expiry = NULL
      WHERE id = ?
    `;

    db.query(
      updateSql,
      [hashedPassword, user.id],
      (err) => {
        if (err) {
          return res.status(500).json({
            error: err.message,
          });
        }

        res.json({
          message:
            "Password Reset Successfully",
        });
      }
    );
  });
});

// GOOGLE LOGIN
router.get(
  "/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
  })
);
// GOOGLE CALLBACK
router.get(
  "/google/callback",
  passport.authenticate("google", {
    failureRedirect: "/",
    session: false,
  }),
  (req, res) => {
    const token = jwt.sign(
      {
        id: req.user.id,
        email: req.user.email,
      },
      "mysecretkey",
      {
        expiresIn: "1h",
      }
    );

    res.redirect(
      `http://localhost:5173/google-success?token=${token}`
    );
  }
);

module.exports = router;