const path = require("path");
const express = require("express");
const fs = require("fs");
const session = require("express-session");
const FileStore = require("session-file-store")(session);
const methodOverride = require("method-override");
require("dotenv").config();

require("./db/db");

const authRoutes = require("./routes/auth");
const todoRoutes = require("./routes/todos");

const app = express();

const sessionDir = path.join(__dirname, "data", "sessions");
fs.mkdirSync(sessionDir, { recursive: true });

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: false }));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));

app.use(
  session({
    secret: process.env.SESSION_SECRET || "dev-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      maxAge: 1000 * 60 * 60 * 24,
    },
    store: new FileStore({
      path: sessionDir,
    }),
  })
);

app.use((req, res, next) => {
  res.locals.currentUser = req.session.user || null;
  res.locals.flash = req.session.flash || null;
  delete req.session.flash;
  next();
});

app.use("/", authRoutes);
app.use("/todos", todoRoutes);

app.use((req, res) => {
  res.status(404).render("index", {
    title: "Not Found",
  });
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
