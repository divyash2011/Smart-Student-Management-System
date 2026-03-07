// ============================================================
// SMART STUDENT MANAGEMENT SYSTEM - Express Server
// Entry point: src/server.js
// ============================================================
require('dotenv').config();

const express = require('express');
const cors    = require('cors');
const path    = require('path');
const fs      = require('fs');

const routes = require('./routes');

const app  = express();
const PORT = process.env.PORT || 5000;

// ---- Middleware ----
const clientOrigins = (process.env.CLIENT_URL || 'http://localhost:3000')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || clientOrigins.includes(origin)) return callback(null, true);
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ---- Serve uploaded files as static ----
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
app.use('/uploads', express.static(uploadDir));

// ---- API Routes ----
app.use('/api', routes);

// ---- 404 handler ----
app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.path} not found.` });
});

// ---- Error handler ----
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ message: 'Internal server error.' });
});

// ---- Start server ----
app.listen(PORT, () => {
  console.log(`\n🚀 SSMS Backend running on http://localhost:${PORT}`);
  console.log(`📚 API docs: http://localhost:${PORT}/api/health\n`);
});
