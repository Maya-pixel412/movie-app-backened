require("dotenv").config();
const express = require("express");
const axios = require("axios");
const path = require("path");
const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.static(path.join(__dirname, "public")));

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
