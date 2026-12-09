require("dotenv").config();
const express = require('express');
const mysql = require('mysql2/promise');

const app = express();
app.use(express.json());

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10
});

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const validate = (req, res, next) => {
  const { name, email } = req.body;
  if (!name || !email) {
    return res.status(400).json({ error: 'name and email are required.' })
  }
  next();
}

app.post('/api/users', validate, wrap(async (req, res) => {
  const { name, email } = req.body;
  const [result] = await pool.execute(
    'INSERT INTO tbl_users (name, email) VALUES(?, ?)',
    [name, email]
  );
  res.status(201).json({ id: result.insertId, name, email });
}));

app.get("/api/users", wrap(async (req, res) => {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 100);
  const offset = (page - 1) * limit;

  const [rows] = await pool.query(
    'SELECT * FROM tbl_users ORDER BY id DESC LIMIT ? OFFSET ?',
    [limit, offset]
  );
  res.json({ page, limit, data: rows });
}));

app.get("/api/users/:id", wrap(async (req, res) => {
  const [rows] = await pool.execute(
    'SELECT * FROM tbl_users WHERE id = ?',
    [req.params.id]
  );
  if (!rows.length) return res.status(404).json({ error: 'User not found' });
  res.json(rows[0])
}));

app.put("/api/users/:id", validate, wrap(async (req, res) => {
  const { name, email } = req.body;
  const [result] = await pool.execute(
    'UPDATE tbl_users SET name = ?, email = ? WHERE id = ?',
    [name, email, req.params.id]
  );
  if (!result.affectedRows) return res.status(404).json({ error: "User not found" });
  res.json({ id: Number(req.params.id), name, email });
}));

app.delete("/api/users/:id", wrap(async (req, res) => {
  const [result] = await pool.execute(
    'DELETE FROM tbl_users WHERE id = ?',
    [req.params.id]
  );
  if (!result.affectedRows) return res.status(404).json({ error: "User not found" });
  return res.status(204).send();
}));

app.use((err, req, res, next) => {
  if (err.code == 'ER_DUP_ENTRY') {
    return res.status(409).json({ error: 'Email already existed' });
  }
  console.log(err);
  res.status(500).json({ error: 'Internal server error' });
})

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));