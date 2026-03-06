// ============================================================
// API ROUTES
// All routes are prefixed with /api
// ============================================================
const express = require('express');
const multer  = require('multer');
const path    = require('path');
const router  = express.Router();

const { protect, authorize } = require('../middleware/auth');
const auth       = require('../controllers/authController');
const attendance = require('../controllers/attendanceController');
const results    = require('../controllers/resultsController');
const main       = require('../controllers/mainController');

// ---- Multer (file upload) config ----
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../uploads'));
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname.replace(/\s/g, '_')}`);
  },
});
const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const allowed = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
    cb(null, allowed.includes(file.mimetype));
  },
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

// ============================================================
// AUTH ROUTES
// ============================================================
router.post('/auth/login',    auth.login);
router.get( '/auth/me',       protect, auth.me);
router.post('/auth/register', protect, authorize('admin'), auth.register);

// ============================================================
// STUDENT ROUTES
// ============================================================
router.get('/students',                protect, authorize('admin','faculty'), main.getAllStudents);
router.get('/students/my-profile',     protect, authorize('student'),         main.getMyProfile);
router.get('/students/:studentId',     protect, authorize('admin','faculty'), main.getStudentProfile);

// ============================================================
// ATTENDANCE ROUTES
// ============================================================
router.get('/attendance/my',                    protect, authorize('student'),          attendance.getMyAttendance);
router.get('/attendance/all-students',          protect, authorize('admin','faculty'),  attendance.allStudentsSummary);
router.get('/attendance/student/:studentId',    protect, authorize('admin','faculty'),  attendance.getStudentAttendance);
router.put('/attendance/update',                protect, authorize('admin','faculty'),  attendance.updateAttendance);

// ============================================================
// RESULTS ROUTES
// ============================================================
router.get( '/results/my',                  protect, authorize('student'),         results.getMyResults);
router.get( '/results/student/:studentId',  protect, authorize('admin','faculty'), results.getStudentResults);
router.post('/results',                     protect, authorize('admin','faculty'),  results.upsertResult);

// ============================================================
// TIMETABLE ROUTES
// ============================================================
router.get( '/timetable',      protect, main.getTimetable);
router.post('/timetable',      protect, authorize('admin'), main.addTimetableEntry);

// ============================================================
// CERTIFICATE ROUTES
// ============================================================
router.get( '/certificates/my', protect, authorize('student'), main.getMyCertificates);
router.post('/certificates',    protect, authorize('student'), upload.single('file'), main.uploadCertificate);
router.delete('/certificates/:id', protect, authorize('student','admin'), main.deleteCertificate);

// ============================================================
// ADMIN DASHBOARD
// ============================================================
router.get('/admin/stats',       protect, authorize('admin'), main.adminStats);
router.get('/departments',       protect, main.getDepartments);
router.get('/subjects',          protect, main.getSubjects);

// Health check
router.get('/health', (req, res) => res.json({ status: 'ok', time: new Date() }));

module.exports = router;
