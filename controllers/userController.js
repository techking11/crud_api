const { pool } = require("../config/connect");
const wrap = require("../utils/wrap");

exports.validateUser = (req, res, next) => {
  const { name, email } = req.body;
  if (!name || !email) {
    return res.status(400).json({ error: 'name and email are required.' })
  }
  next();
}

exports.createUser = wrap(async (req, res) => {
  const { name, email } = req.body;
  const [result] = await pool.promise().execute(
    'INSERT INTO tbl_users (name, email) VALUES(?, ?)',
    [name, email]
  );
  res.status(201).json({ id: result.insertId, name, email });
});

exports.getAllUsers = wrap(async (req, res) => {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 100);
  const offset = (page - 1) * limit;

  const [rows] = await pool.promise().query(
    'SELECT * FROM tbl_users ORDER BY id DESC LIMIT ? OFFSET ?',
    [limit, offset]
  );
  res.json({ page, limit, data: rows });
});

exports.getUser = wrap(async (req, res, next) => {
  const [rows] = await pool.promise().execute(
    'SELECT * FROM tbl_users WHERE id = ?',
    [req.params.id]
  );
  if (!rows.length) return res.status(404).json({ error: 'User not found' });
  res.json(rows[0])
});

exports.updateUser = wrap(async (req, res) => {
  const { name, email } = req.body;
  const [result] = await pool.promise().execute(
    'UPDATE tbl_users SET name = ?, email = ? WHERE id = ?',
    [name, email, req.params.id]
  );
  if (!result.affectedRows) return res.status(404).json({ error: "User not found" });
  res.json({ id: Number(req.params.id), name, email });
});

exports.deleteUser = wrap(async (req, res) => {
  const [result] = await pool.promise().execute(
    'DELETE FROM tbl_users WHERE id = ?',
    [req.params.id]
  );
  if (!result.affectedRows) return res.status(404).json({ error: "User not found" });
  return res.status(204).send();
});