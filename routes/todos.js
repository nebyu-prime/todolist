const express = require("express");
const db = require("../db/db");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.get("/", requireAuth, async (req, res) => {
  const rows = await db.all(
    "SELECT id, title, completed, created_at FROM todos WHERE user_id = ? ORDER BY created_at DESC",
    [req.session.user.id]
  );
  const todos = rows.map((row) => ({
    _id: row.id,
    title: row.title,
    completed: !!row.completed,
    createdAt: row.created_at,
  }));
  res.render("todos/index", { title: "Your Todos", todos });
});

router.post("/", requireAuth, async (req, res) => {
  const { title } = req.body;
  if (!title) {
    req.session.flash = {
      type: "error",
      message: "Todo title cannot be empty.",
    };
    return res.redirect("/todos");
  }

  await db.run("INSERT INTO todos (user_id, title) VALUES (?, ?)", [
    req.session.user.id,
    title.trim(),
  ]);

  return res.redirect("/todos");
});

router.get("/:id/edit", requireAuth, async (req, res) => {
  const todo = await db.get(
    "SELECT id, title, completed FROM todos WHERE id = ? AND user_id = ?",
    [req.params.id, req.session.user.id]
  );
  if (!todo) {
    req.session.flash = {
      type: "error",
      message: "Todo not found.",
    };
    return res.redirect("/todos");
  }

  return res.render("todos/edit", {
    title: "Edit Todo",
    todo: {
      _id: todo.id,
      title: todo.title,
      completed: !!todo.completed,
    },
  });
});

router.put("/:id", requireAuth, async (req, res) => {
  const { title, completed } = req.body;
  const todo = await db.get(
    "SELECT id, title FROM todos WHERE id = ? AND user_id = ?",
    [req.params.id, req.session.user.id]
  );
  if (!todo) {
    req.session.flash = {
      type: "error",
      message: "Todo not found.",
    };
    return res.redirect("/todos");
  }
  await db.run("UPDATE todos SET title = ?, completed = ? WHERE id = ?", [
    title ? title.trim() : todo.title,
    completed === "on" ? 1 : 0,
    todo.id,
  ]);

  return res.redirect("/todos");
});

router.put("/:id/toggle", requireAuth, async (req, res) => {
  const todo = await db.get(
    "SELECT id, completed FROM todos WHERE id = ? AND user_id = ?",
    [req.params.id, req.session.user.id]
  );
  if (!todo) {
    req.session.flash = {
      type: "error",
      message: "Todo not found.",
    };
    return res.redirect("/todos");
  }
  await db.run("UPDATE todos SET completed = ? WHERE id = ?", [
    todo.completed ? 0 : 1,
    todo.id,
  ]);

  return res.redirect("/todos");
});

router.delete("/:id", requireAuth, async (req, res) => {
  await db.run("DELETE FROM todos WHERE id = ? AND user_id = ?", [
    req.params.id,
    req.session.user.id,
  ]);
  return res.redirect("/todos");
});

module.exports = router;
