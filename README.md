#  Book Notes App

A full-stack web application to track books you've read, write personal notes,
rate them, and sort your reading list. Book covers are fetched automatically
using the Open Library Covers API.

Inspired by [Derek Sivers' book notes](https://sive.rs/book).

---

## Tech Stack

- **Backend:** Node.js, Express.js
- **Database:** PostgreSQL
- **Templating:** EJS
- **HTTP Requests:** Axios
- **Styling:** CSS
- **API:** [Open Library Covers API](https://openlibrary.org/dev/docs/api#covers)

---

## Getting Started

### 1. Clone the repository
git clone https://github.com/yourusername/book-note.git
cd book-note


### 2. Install dependencies
npm install


### 3. Set up your PostgreSQL database

Open pgAdmin or psql and run:

CREATE DATABASE book_note_dbs;

\c book_note_dbs

CREATE TABLE book (
  id        SERIAL PRIMARY KEY,
  title     VARCHAR(255) NOT NULL,
  author    VARCHAR(255) NOT NULL,
  isbn      VARCHAR(20),
  rating    INTEGER CHECK (rating >= 1 AND rating <= 5),
  notes     TEXT,
  date_read DATE DEFAULT CURRENT_DATE
);


### 4. Create your `.env` file

Create a `.env` file in the root folder:

DB_USER=postgres
DB_HOST=localhost
DB_NAME=book_note_dbs
DB_PASSWORD=yourpassword
DB_PORT=5432


### 5. Run the app
npm run dev


Visit: http://localhost:3000

---

## Features

- Add books with title, author, ISBN, rating, notes and date read
- Book covers auto-fetched from Open Library API using ISBN
- Edit and delete book entries
- Sort books by rating, date read, or title
- Responsive grid layout

---

## Project Structure

book-note/
├── public/
│   ├── styles.css
│   └── main.js
├── views/
│   ├── index.ejs
│   ├── add.ejs
│   └── edit.ejs
├── index.js
├── db.js
├── .env
└── README.md

---

## Notes

- Never commit your `.env` file — it contains your database credentials
- `.env` is listed in `.gitignore` for safety