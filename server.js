require("dotenv").config();
const app = require('./app');

app.use((err, req, res, next) => {
  if (err.code == 'ER_DUP_ENTRY') {
    return res.status(409).json({ error: 'Email already existed' });
  }
  console.log(err);
  res.status(500).json({ error: 'Internal server error' });
})

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));