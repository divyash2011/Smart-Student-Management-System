// ============================================================
// AUTH CONTROLLER
// Handles login for all roles (Admin, Faculty, Student)
// ============================================================
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const pool    = require('../config/db');

/**
 * POST /api/auth/login
 * Body: { email, password }
 */
async function login(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  try {
    // Find user by email
    const userRes = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [email.toLowerCase().trim()]
    );

    const user = userRes.rows[0];
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    // Verify password
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    // Create JWT
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    // Get extended profile based on role
    let profile = null;
    if (user.role === 'student') {
      const r = await pool.query(
        `SELECT s.*, d.name as department_name
         FROM students s
         LEFT JOIN departments d ON s.department_id = d.id
         WHERE s.user_id = $1`,
        [user.id]
      );
      profile = r.rows[0];
    } else if (user.role === 'faculty') {
      const r = await pool.query(
        `SELECT f.*, d.name as department_name
         FROM faculty f
         LEFT JOIN departments d ON f.department_id = d.id
         WHERE f.user_id = $1`,
        [user.id]
      );
      profile = r.rows[0];
    }

    return res.json({
      message: 'Login successful',
      token,
      user: {
        id:    user.id,
        name:  user.name,
        email: user.email,
        role:  user.role,
        profile,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ message: 'Server error during login.' });
  }
}

/**
 * GET /api/auth/me
 * Returns current logged-in user info
 */
async function me(req, res) {
  try {
    const r = await pool.query('SELECT id, name, email, role FROM users WHERE id = $1', [req.user.id]);
    return res.json(r.rows[0]);
  } catch (err) {
    return res.status(500).json({ message: 'Server error.' });
  }
}

/**
 * POST /api/auth/register  (Admin only)
 * Creates a new user account
 */
async function register(req, res) {
  const { name, email, password, role, register_number, department_id, year, semester, designation } = req.body;

  if (!name || !email || !password || !role) {
    return res.status(400).json({ message: 'Name, email, password, role are required.' });
  }

  try {
    const hash = await bcrypt.hash(password, 10);

    const userRes = await pool.query(
      'INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING *',
      [name, email.toLowerCase(), hash, role]
    );
    const user = userRes.rows[0];

    // Create role-specific record
    if (role === 'student') {
      await pool.query(
        'INSERT INTO students (user_id, register_number, department_id, year, semester) VALUES ($1, $2, $3, $4, $5)',
        [user.id, register_number, department_id, year || 1, semester || 1]
      );
    } else if (role === 'faculty') {
      await pool.query(
        'INSERT INTO faculty (user_id, department_id, designation) VALUES ($1, $2, $3)',
        [user.id, department_id, designation || 'Lecturer']
      );
    }

    return res.status(201).json({ message: `${role} account created successfully.`, userId: user.id });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(400).json({ message: 'Email or register number already exists.' });
    }
    console.error('Register error:', err);
    return res.status(500).json({ message: 'Server error.' });
  }
}

module.exports = { login, me, register };
