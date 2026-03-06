// ============================================================
// API UTILITY
// Centralized functions for all backend calls
// ============================================================
import axios from 'axios';

// Auth
export const login          = (email, pass) => axios.post('/api/auth/login', { email, password: pass });
export const getMe          = ()             => axios.get('/api/auth/me');

// Students
export const getAllStudents  = ()   => axios.get('/api/students');
export const getMyProfile   = ()   => axios.get('/api/students/my-profile');
export const getStudentById = (id) => axios.get(`/api/students/${id}`);

// Attendance
export const getMyAttendance       = ()       => axios.get('/api/attendance/my');
export const getStudentAttendance  = (id)     => axios.get(`/api/attendance/student/${id}`);
export const getAllAttendance       = ()       => axios.get('/api/attendance/all-students');
export const updateAttendance      = (data)   => axios.put('/api/attendance/update', data);

// Results
export const getMyResults      = ()     => axios.get('/api/results/my');
export const getStudentResults = (id)   => axios.get(`/api/results/student/${id}`);
export const saveResult        = (data) => axios.post('/api/results', data);

// Timetable
export const getTimetable = (params) => axios.get('/api/timetable', { params });

// Certificates
export const getMyCertificates  = ()      => axios.get('/api/certificates/my');
export const uploadCertificate  = (form)  => axios.post('/api/certificates', form, { headers: { 'Content-Type': 'multipart/form-data' } });
export const deleteCertificate  = (id)    => axios.delete(`/api/certificates/${id}`);

// Admin
export const getAdminStats  = ()  => axios.get('/api/admin/stats');
export const getDepartments = ()  => axios.get('/api/departments');
export const getSubjects    = ()  => axios.get('/api/subjects');
export const registerUser   = (d) => axios.post('/api/auth/register', d);
