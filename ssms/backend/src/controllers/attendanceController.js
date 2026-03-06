// ============================================================
// ATTENDANCE CONTROLLER
// Subject-wise tracking + shortage prediction math
// ============================================================
const pool        = require('../config/db');
const mathEngine  = require('../utils/mathEngine');

/**
 * GET /api/attendance/my
 * Student: Get their own subject-wise attendance with math analysis
 */
async function getMyAttendance(req, res) {
  try {
    // Get student record from logged-in user
    const stRes = await pool.query('SELECT id FROM students WHERE user_id = $1', [req.user.id]);
    if (!stRes.rows[0]) return res.status(404).json({ message: 'Student profile not found.' });
    const studentId = stRes.rows[0].id;

    // Get attendance for each enrolled subject
    const rows = await pool.query(`
      SELECT
        a.subject_id,
        s.code    AS subject_code,
        s.name    AS subject_name,
        s.credits,
        f.id      AS faculty_id,
        u.name    AS faculty_name,
        a.total_classes,
        a.present_classes,
        a.last_updated
      FROM attendance a
      JOIN subjects s ON s.id = a.subject_id
      LEFT JOIN faculty f ON f.id = s.faculty_id
      LEFT JOIN users u ON u.id = f.user_id
      WHERE a.student_id = $1
      ORDER BY s.code
    `, [studentId]);

    // Apply math analysis to each subject
    const subjects = rows.rows.map(r => ({
      ...r,
      analysis: mathEngine.analyzeAttendance(
        Number(r.present_classes),
        Number(r.total_classes)
      ),
    }));

    // Calculate overall attendance
    const overall = mathEngine.overallAttendance(rows.rows);

    return res.json({ subjects, overall });
  } catch (err) {
    console.error('getMyAttendance:', err);
    return res.status(500).json({ message: 'Server error.' });
  }
}

/**
 * GET /api/attendance/student/:studentId
 * Faculty/Admin: Get attendance for any student
 */
async function getStudentAttendance(req, res) {
  try {
    const { studentId } = req.params;

    const rows = await pool.query(`
      SELECT
        a.subject_id,
        s.code AS subject_code,
        s.name AS subject_name,
        s.credits,
        u.name AS faculty_name,
        a.total_classes, a.present_classes, a.last_updated
      FROM attendance a
      JOIN subjects s ON s.id = a.subject_id
      LEFT JOIN faculty f ON f.id = s.faculty_id
      LEFT JOIN users u ON u.id = f.user_id
      WHERE a.student_id = $1
      ORDER BY s.code
    `, [studentId]);

    const subjects = rows.rows.map(r => ({
      ...r,
      analysis: mathEngine.analyzeAttendance(
        Number(r.present_classes),
        Number(r.total_classes)
      ),
    }));

    const overall = mathEngine.overallAttendance(rows.rows);
    return res.json({ subjects, overall });
  } catch (err) {
    return res.status(500).json({ message: 'Server error.' });
  }
}

/**
 * PUT /api/attendance/update
 * Faculty/Admin: Update attendance for a student-subject
 * Body: { student_id, subject_id, total_classes, present_classes }
 */
async function updateAttendance(req, res) {
  const { student_id, subject_id, total_classes, present_classes } = req.body;

  if (present_classes > total_classes) {
    return res.status(400).json({ message: 'Present classes cannot exceed total classes.' });
  }

  try {
    await pool.query(`
      INSERT INTO attendance (student_id, subject_id, total_classes, present_classes, last_updated)
      VALUES ($1, $2, $3, $4, NOW())
      ON CONFLICT (student_id, subject_id)
      DO UPDATE SET total_classes=$3, present_classes=$4, last_updated=NOW()
    `, [student_id, subject_id, total_classes, present_classes]);

    const analysis = mathEngine.analyzeAttendance(
      Number(present_classes),
      Number(total_classes)
    );

    return res.json({ message: 'Attendance updated.', analysis });
  } catch (err) {
    console.error('updateAttendance:', err);
    return res.status(500).json({ message: 'Server error.' });
  }
}

/**
 * GET /api/attendance/all-students
 * Admin: Summary of all students' attendance
 */
async function allStudentsSummary(req, res) {
  try {
    const rows = await pool.query(`
      SELECT
        st.id AS student_id,
        u.name AS student_name,
        st.register_number,
        d.name AS department,
        st.year, st.semester,
        SUM(a.total_classes)   AS total_classes,
        SUM(a.present_classes) AS present_classes
      FROM students st
      JOIN users u ON u.id = st.user_id
      LEFT JOIN departments d ON d.id = st.department_id
      LEFT JOIN attendance a ON a.student_id = st.id
      GROUP BY st.id, u.name, st.register_number, d.name, st.year, st.semester
      ORDER BY st.register_number
    `);

    const students = rows.rows.map(r => ({
      ...r,
      overall_percent: mathEngine.attendancePercent(
        Number(r.present_classes || 0),
        Number(r.total_classes || 0)
      ),
    }));

    return res.json(students);
  } catch (err) {
    return res.status(500).json({ message: 'Server error.' });
  }
}

module.exports = {
  getMyAttendance,
  getStudentAttendance,
  updateAttendance,
  allStudentsSummary,
};
