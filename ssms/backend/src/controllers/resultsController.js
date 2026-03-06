// ============================================================
// RESULTS CONTROLLER
// Semester marks, GPA, Pass/Fail
// ============================================================
const pool       = require('../config/db');
const mathEngine = require('../utils/mathEngine');

/**
 * GET /api/results/my
 * Student: Get own results
 */
async function getMyResults(req, res) {
  try {
    const stRes = await pool.query('SELECT id FROM students WHERE user_id = $1', [req.user.id]);
    if (!stRes.rows[0]) return res.status(404).json({ message: 'Student not found.' });

    const rows = await pool.query(`
      SELECT r.*, s.code, s.name AS subject_name, s.credits
      FROM results r
      JOIN subjects s ON s.id = r.subject_id
      WHERE r.student_id = $1
      ORDER BY r.semester, s.code
    `, [stRes.rows[0].id]);

    const results = rows.rows;
    const cgpa = mathEngine.calculateCGPA(results);

    return res.json({ results, cgpa });
  } catch (err) {
    return res.status(500).json({ message: 'Server error.' });
  }
}

/**
 * GET /api/results/student/:studentId
 * Faculty/Admin: Get results for any student
 */
async function getStudentResults(req, res) {
  try {
    const rows = await pool.query(`
      SELECT r.*, s.code, s.name AS subject_name, s.credits
      FROM results r
      JOIN subjects s ON s.id = r.subject_id
      WHERE r.student_id = $1
      ORDER BY r.semester, s.code
    `, [req.params.studentId]);

    const results = rows.rows;
    const cgpa = mathEngine.calculateCGPA(results);
    return res.json({ results, cgpa });
  } catch (err) {
    return res.status(500).json({ message: 'Server error.' });
  }
}

/**
 * POST /api/results
 * Faculty/Admin: Add or update a result
 * Body: { student_id, subject_id, semester, internal_marks, external_marks, max_internal, max_external }
 */
async function upsertResult(req, res) {
  const {
    student_id, subject_id, semester,
    internal_marks, external_marks,
    max_internal = 40, max_external = 60,
  } = req.body;

  try {
    const calc = mathEngine.calculateGPA(
      internal_marks, external_marks, max_internal, max_external
    );

    await pool.query(`
      INSERT INTO results
        (student_id, subject_id, semester, internal_marks, external_marks,
         max_internal, max_external, grade_points, status)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
      ON CONFLICT (student_id, subject_id, semester)
      DO UPDATE SET
        internal_marks=$4, external_marks=$5,
        max_internal=$6, max_external=$7,
        grade_points=$8, status=$9
    `, [student_id, subject_id, semester,
        internal_marks, external_marks,
        max_internal, max_external,
        calc.gpa, calc.status]);

    return res.json({ message: 'Result saved.', ...calc });
  } catch (err) {
    console.error('upsertResult:', err);
    return res.status(500).json({ message: 'Server error.' });
  }
}

module.exports = { getMyResults, getStudentResults, upsertResult };
