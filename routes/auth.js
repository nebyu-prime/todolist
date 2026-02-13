const express = require("express");
const bcrypt = require("bcryptjs");
const db = require("../db/db");

const router = express.Router();

router.get("/", (req, res) => {
  if (req.session.user) {
    return res.redirect("/todos");
  }
  return res.render("index", { title: "Welcome" });
});

router.get("/register", (req, res) => {
  res.render("auth/register", { title: "Create Account" });
});

router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      req.session.flash = {
        type: "error",
        message: "All fields are required.",
      };
      return res.redirect("/register");
    }

    const existingUser = await db.get(
      "SELECT id FROM users WHERE email = ?",
      [email.toLowerCase()]
    );
    if (existingUser) {
      req.session.flash = {
        type: "error",
        message: "Email is already registered.",
      };
      return res.redirect("/register");
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const result = await db.run(
      "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
      [name.trim(), email.toLowerCase(), passwordHash]
    );
    const user = {
      id: result.lastInsertRowid,
      name: name.trim(),
      email: email.toLowerCase(),
    };

    req.session.user = {
      id: user.id.toString(),
      name: user.name,
      email: user.email,
    };

    return res.redirect("/todos");
  } catch (error) {
    console.error("Registration error:", error);
    req.session.flash = {
      type: "error",
      message: "Registration failed. Please try again.",
    };
    return res.redirect("/register");
  }
});

router.get("/login", (req, res) => {
  res.render("auth/login", { title: "Log In" });
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      req.session.flash = {
        type: "error",
        message: "Email and password are required.",
      };
      return res.redirect("/login");
    }

    const user = await db.get(
      "SELECT id, name, email, password_hash FROM users WHERE email = ?",
      [email.toLowerCase()]
    );
    if (!user) {
      req.session.flash = {
        type: "error",
        message: "Invalid credentials.",
      };
      return res.redirect("/login");
    }

    const passwordMatch = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatch) {
      req.session.flash = {
        type: "error",
        message: "Invalid credentials.",
      };
      return res.redirect("/login");
    }

    req.session.user = {
      id: user.id.toString(),
      name: user.name,
      email: user.email,
    };

    return res.redirect("/todos");
  } catch (error) {
    console.error("Login error:", error);
    req.session.flash = {
      type: "error",
      message: "Login failed. Please try again.",
    };
    return res.redirect("/login");
  }
});

router.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/login");
  });
});

module.exports = router;
