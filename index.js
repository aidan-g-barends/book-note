import express from "express";
import axios from "axios";
import dotenv from "dotenv";
import db from "./db.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// ─── Middleware ───────────────────────────────────────────────
// Serve static files (CSS, JS) from the public folder
app.use(express.static("public"));

// Parse form data from POST requests (req.body)
app.use(express.urlencoded({ extended: true }));

// Tell Express to use EJS as the templating engine
app.set("view engine", "ejs");

// ─── Helper: Build cover URL from ISBN ───────────────────────
// Open Library Covers API: https://covers.openlibrary.org/b/isbn/{isbn}-M.jpg
// If no ISBN, we return a placeholder image
function getCoverUrl(isbn) {
  if (isbn && isbn.trim() !== "") {
    return `https://covers.openlibrary.org/b/isbn/${isbn}-M.jpg`;
  }
  return "https://placehold.co/128x193?text=No+Cover";
}

// ─── ROUTES ──────────────────────────────────────────────────

// GET / — Home page: display all books
app.get("/", async (req, res) => {
  try {
    // Get sort option from query string e.g. /?sort=rating
    const sort = req.query.sort || "date_read";

    // Whitelist allowed sort columns to prevent SQL injection
    const allowedSorts = ["rating", "date_read", "title"];
    const sortColumn = allowedSorts.includes(sort) ? sort : "date_read";

    const result = await db.query(
      `SELECT * FROM book ORDER BY ${sortColumn} DESC`
    );

    // Add cover URL to each book object before sending to the view
    const books = result.rows.map((book) => ({
      ...book,
      coverUrl: getCoverUrl(book.isbn),
    }));

    res.render("index", { books, currentSort: sort });
  } catch (err) {
    console.error("Error fetching books:", err);
    res.status(500).send("Something went wrong.");
  }
});

// GET /add — Show the form to add a new book
app.get("/add", (req, res) => {
  res.render("add");
});

// POST /add — Save new book to database
app.post("/add", async (req, res) => {
  try {
    const { title, author, isbn, rating, notes, date_read } = req.body;

    await db.query(
      `INSERT INTO book (title, author, isbn, rating, notes, date_read)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [title, author, isbn, rating, notes, date_read]
    );

    res.redirect("/");
  } catch (err) {
    console.error("Error adding book:", err);
    res.status(500).send("Could not add book.");
  }
});

// GET /edit/:id — Show the edit form for a specific book
app.get("/edit/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query("SELECT * FROM book WHERE id = $1", [id]);

    if (result.rows.length === 0) {
      return res.status(404).send("Book not found.");
    }

    res.render("edit", { book: result.rows[0] });
  } catch (err) {
    console.error("Error fetching book:", err);
    res.status(500).send("Could not load book.");
  }
});

// POST /edit/:id — Update book in database
app.post("/edit/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { title, author, isbn, rating, notes, date_read } = req.body;

    await db.query(
      `UPDATE book
       SET title=$1, author=$2, isbn=$3, rating=$4, notes=$5, date_read=$6
       WHERE id=$7`,
      [title, author, isbn, rating, notes, date_read, id]
    );

    res.redirect("/");
  } catch (err) {
    console.error("Error updating book:", err);
    res.status(500).send("Could not update book.");
  }
});

// POST /delete/:id — Delete a book from database
app.post("/delete/:id", async (req, res) => {
  try {
    const { id } = req.params;

    await db.query("DELETE FROM book WHERE id = $1", [id]);

    res.redirect("/");
  } catch (err) {
    console.error("Error deleting book:", err);
    res.status(500).send("Could not delete book.");
  }
});

// ─── Start Server ─────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
