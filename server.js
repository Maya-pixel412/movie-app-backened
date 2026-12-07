require("dotenv").config();
const express = require("express");
const axios = require("axios");
const path = require("path");
const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.static(path.join(__dirname, "public")));
app.use(express.json());
const crypto = require("crypto");
const fs = require("fs");

const USERS_FILE = path.join(__dirname, "users.json");
function loadUsers() {
  try {
    return JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));
  } catch {
    return [];
  }
}
function saveUsers(u) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(u, null, 2));
}
function hashPassword(password, salt) {
  return crypto.scryptSync(password, salt, 64).toString("hex");
}

app.post("/api/auth/register", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ error: "Email + password required" });
  if (password.length < 6)
    return res.status(400).json({ error: "Password must be 6+ characters" });
  const users = loadUsers();
  if (users.find((u) => u.email === email))
    return res.status(400).json({ error: "User already exists, please Login" });
  const salt = crypto.randomBytes(16).toString("hex");
  users.push({
    email,
    salt,
    hash: hashPassword(password, salt),
    createdAt: new Date().toISOString(),
  });
  saveUsers(users);
  res.json({ message: "Account created! Now Login", email });
});
app.post("/api/reset-password", async (req, res) => {
  const { email, newPassword } = req.body;
  if (!email || !newPassword || newPassword.length < 6)
    return res.json({ error: "Email + new password (6+ chars) needed" });
  const user = await users.findOne({ email: email.toLowerCase().trim() });
  if (!user) return res.json({ error: "No account with that email" });
  const hash = await bcrypt.hash(newPassword, 10);
  await users.updateOne({ email: user.email }, { $set: { password: hash } });
  res.json({ ok: true });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  const users = loadUsers();
  const user = users.find((u) => u.email === email);
  if (!user)
    return res
      .status(400)
      .json({ error: "No account with this email, please Register" });
  const hash = hashPassword(password, user.salt);
  if (hash !== user.hash)
    return res.status(400).json({ error: "Wrong password" });
  const token = crypto.randomBytes(32).toString("hex");
  res.json({ message: "Logged in!", email, token });
});

app.get("/api/movies/popular", async (req, res) => {
  try {
    const response = await axios.get(
      "https://api.themoviedb.org/3/movie/popular",
      {
        params: {
          api_key: process.env.TMDB_API_KEY,
          language: "en-US",
          page: 1,
        },
      },
    );
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch popular movies" });
  }
});

app.get("/api/movies/search", async (req, res) => {
  try {
    const response = await axios.get(
      "https://api.themoviedb.org/3/search/movie",
      {
        params: { api_key: process.env.TMDB_API_KEY, query: req.query.q },
      },
    );
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: "Failed to search movies" });
  }
});

app.get("/api/movies/:id", async (req, res) => {
  try {
    const response = await axios.get(
      `https://api.themoviedb.org/3/movie/${req.params.id}`,
      {
        params: { api_key: process.env.TMDB_API_KEY, language: "en-US" },
      },
    );
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch movie details" });
  }
});

app.get("/", (req, res) => {
  res.send("Movie Explorer API is running!");
});

app.listen(PORT, () =>
  console.log(`Server running on http://localhost:${PORT}`),
);
