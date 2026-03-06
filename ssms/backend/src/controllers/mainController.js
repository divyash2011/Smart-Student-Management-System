// ============================================================
// STUDENTS CONTROLLER - Profile management
// ============================================================
const pool = require('../config/db');

async function getAllStudents(req, res) {
  try {
    const rows = await pool.query(`
      SELECT st.id, u.name, u.email, st.register_number,
             d.name AS department, st.year, st.semester,
             st.phone, st.parent_name, st.created_at
      FROM students st
      JOIN users u ON u.id = st.user_id
      LEFT JOIN departments d ON d.id = st.department_id
      ORDER BY st.register_number
    `);
    return res.json(rows.rows);
  } catch (err) {
    return res.status(500).json({ message: 'Server error.' });
  }
}

async function getStudentProfile(req, res) {
  try {
    const { studentId } = req.params;
    const r = await pool.query(`
      SELECT st.*, u.name, u.email, d.name AS department_name
      FROM students st
      JOIN users u ON u.id = st.user_id
      LEFT JOIN departments d ON d.id = st.department_id
      WHERE st.id = $1
    `, [studentId]);

    if (!r.rows[0]) return res.status(404).json({ message: 'Student not found.' });

    // Get enrolled subjects
    const subs = await pool.query(`
      SELECT s.id, s.code, s.name, s.credits, u.name AS faculty_name
      FROM enrollments e
      JOIN subjects s ON s.id = e.subject_id
      LEFT JOIN faculty f ON f.id = s.faculty_id
      LEFT JOIN users u ON u.id = f.user_id
      WHERE e.student_id = $1
    `, [studentId]);

    return res.json({ profile: r.rows[0], subjects: subs.rows });
  } catch (err) {
    return res.status(500).json({ message: 'Server error.' });
  }
}

async function getMyProfile(req, res) {
  try {
    const r = await pool.query(`
      SELECT st.*, u.name, u.email, d.name AS department_name
      FROM students st
      JOIN users u ON u.id = st.user_id
      LEFT JOIN departments d ON d.id = st.department_id
      WHERE st.user_id = $1
    `, [req.user.id]);
    if (!r.rows[0]) return res.status(404).json({ message: 'Profile not found.' });
    return res.json(r.rows[0]);
  } catch (err) {
    return res.status(500).json({ message: 'Server error.' });
  }
}

// ============================================================
// TIMETABLE CONTROLLER
// ============================================================
async function getTimetable(req, res) {
  try {
    // Get department from student's profile (or query param)
    let deptId = req.query.department_id;
    let semester = req.query.semester;

    if (!deptId && req.user.role === 'student') {
      const st = await pool.query('SELECT department_id, semester FROM students WHERE user_id = $1', [req.user.id]);
      deptId   = st.rows[0]?.department_id;
      semester = st.rows[0]?.semester;
    }

    const rows = await pool.query(`
      SELECT t.id, t.day, t.hour_number, t.start_time, t.end_time, t.room,
             s.code, s.name AS subject_name, s.credits,
             u.name AS faculty_name
      FROM timetable t
      JOIN subjects s ON s.id = t.subject_id
      LEFT JOIN faculty f ON f.id = s.faculty_id
      LEFT JOIN users u ON u.id = f.user_id
      WHERE s.department_id = $1 AND s.semester = $2
      ORDER BY
        CASE t.day
          WHEN 'Monday' THEN 1 WHEN 'Tuesday' THEN 2
          WHEN 'Wednesday' THEN 3 WHEN 'Thursday' THEN 4
          WHEN 'Friday' THEN 5 WHEN 'Saturday' THEN 6
        END,
        t.hour_number
    `, [deptId, semester]);

    // Group by day for easy frontend rendering
    const byDay = {};
    for (const row of rows.rows) {
      if (!byDay[row.day]) byDay[row.day] = [];
      byDay[row.day].push(row);
    }

    return res.json({ raw: rows.rows, byDay });
  } catch (err) {
    console.error('getTimetable:', err);
    return res.status(500).json({ message: 'Server error.' });
  }
}

async function addTimetableEntry(req, res) {
  const { subject_id, day, hour_number, start_time, end_time, room } = req.body;
  try {
    await pool.query(
      'INSERT INTO timetable (subject_id,day,hour_number,start_time,end_time,room) VALUES ($1,$2,$3,$4,$5,$6)',
      [subject_id, day, hour_number, start_time, end_time, room]
    );
    return res.status(201).json({ message: 'Timetable entry added.' });
  } catch (err) {
    return res.status(500).json({ message: 'Server error.' });
  }
}

// ============================================================
// CERTIFICATES CONTROLLER
// ============================================================
async function getMyCertificates(req, res) {
  try {
    const st = await pool.query('SELECT id FROM students WHERE user_id = $1', [req.user.id]);
    if (!st.rows[0]) return res.status(404).json({ message: 'Student not found.' });

    const rows = await pool.query(
      'SELECT * FROM certificates WHERE student_id = $1 ORDER BY uploaded_at DESC',
      [st.rows[0].id]
    );
    return res.json(rows.rows);
  } catch (err) {
    return res.status(500).json({ message: 'Server error.' });
  }
}

async function uploadCertificate(req, res) {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded.' });

  const { title, category, issued_by, issued_date } = req.body;

  try {
    const st = await pool.query('SELECT id FROM students WHERE user_id = $1', [req.user.id]);
    if (!st.rows[0]) return res.status(404).json({ message: 'Student not found.' });

    const fileType = req.file.mimetype.includes('pdf') ? 'pdf' : 'image';
    const filePath = `uploads/${req.file.filename}`;

    await pool.query(`
      INSERT INTO certificates (student_id, title, category, file_path, file_type, issued_by, issued_date)
      VALUES ($1,$2,$3,$4,$5,$6,$7)
    `, [st.rows[0].id, title, category, filePath, fileType, issued_by, issued_date || null]);

    return res.status(201).json({ message: 'Certificate uploaded.', file: filePath });
  } catch (err) {
    console.error('uploadCertificate:', err);
    return res.status(500).json({ message: 'Server error.' });
  }
}

async function deleteCertificate(req, res) {
  try {
    await pool.query('DELETE FROM certificates WHERE id = $1', [req.params.id]);
    return res.json({ message: 'Certificate deleted.' });
  } catch (err) {
    return res.status(500).json({ message: 'Server error.' });
  }
}

// ============================================================
// ADMIN DASHBOARD STATS
// ============================================================
async function adminStats(req, res) {
  try {
    const [students, faculty, subjects, lowAtt] = await Promise.all([
      pool.query('SELECT COUNT(*) FROM students'),
      pool.query('SELECT COUNT(*) FROM faculty'),
      pool.query('SELECT COUNT(*) FROM subjects'),
      pool.query(`
        SELECT COUNT(DISTINCT student_id) FROM attendance
        WHERE total_classes > 0
          AND (present_classes::float / total_classes) < 0.75
      `),
    ]);

    return res.json({
      totalStudents:     Number(students.rows[0].count),
      totalFaculty:      Number(faculty.rows[0].count),
      totalSubjects:     Number(subjects.rows[0].count),
      studentsLowAttendance: Number(lowAtt.rows[0].count),
    });
  } catch (err) {
    return res.status(500).json({ message: 'Server error.' });
  }
}

async function getDepartments(req, res) {
  try {
    const r = await pool.query('SELECT * FROM departments ORDER BY name');
    return res.json(r.rows);
  } catch (err) {
    return res.status(500).json({ message: 'Server error.' });
  }
}

async function getSubjects(req, res) {
  try {
    const r = await pool.query(`
      SELECT s.*, d.name AS department_name, u.name AS faculty_name
      FROM subjects s
      LEFT JOIN departments d ON d.id = s.department_id
      LEFT JOIN faculty f ON f.id = s.faculty_id
      LEFT JOIN users u ON u.id = f.user_id
      ORDER BY s.code
    `);
    return res.json(r.rows);
  } catch (err) {
    return res.status(500).json({ message: 'Server error.' });
  }
}

module.exports = {
  getAllStudents,
  getStudentProfile,
  getMyProfile,
  getTimetable,
  addTimetableEntry,
  getMyCertificates,
  uploadCertificate,
  deleteCertificate,
  adminStats,
  getDepartments,
  getSubjects,
};
