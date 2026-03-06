-- ================================================================
-- SMART STUDENT MANAGEMENT SYSTEM
-- PostgreSQL Database Schema v1.0
-- Author: H. Jaieshwer | Department of Mathematics
-- ================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- DEPARTMENTS
CREATE TABLE departments (
    id   SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL
);

-- USERS (shared login for Admin, Faculty, Student)
CREATE TABLE users (
    id            SERIAL PRIMARY KEY,
    name          VARCHAR(150) NOT NULL,
    email         VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role          VARCHAR(20) NOT NULL CHECK (role IN ('admin','faculty','student')),
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- STUDENTS
CREATE TABLE students (
    id              SERIAL PRIMARY KEY,
    user_id         INT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    register_number VARCHAR(30) UNIQUE NOT NULL,
    department_id   INT REFERENCES departments(id),
    year            INT NOT NULL CHECK (year BETWEEN 1 AND 4),
    semester        INT NOT NULL CHECK (semester BETWEEN 1 AND 8),
    phone           VARCHAR(15),
    parent_name     VARCHAR(150),   -- Future: parent portal
    parent_phone    VARCHAR(15),    -- Future: SMS alerts
    address         TEXT,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- FACULTY
CREATE TABLE faculty (
    id            SERIAL PRIMARY KEY,
    user_id       INT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    department_id INT REFERENCES departments(id),
    designation   VARCHAR(100),
    phone         VARCHAR(15)
);

-- SUBJECTS
CREATE TABLE subjects (
    id            SERIAL PRIMARY KEY,
    code          VARCHAR(20) UNIQUE NOT NULL,
    name          VARCHAR(150) NOT NULL,
    department_id INT REFERENCES departments(id),
    semester      INT NOT NULL,
    credits       INT DEFAULT 3,
    faculty_id    INT REFERENCES faculty(id)
);

-- ENROLLMENTS (student <-> subject many-to-many)
CREATE TABLE enrollments (
    id         SERIAL PRIMARY KEY,
    student_id INT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    subject_id INT NOT NULL REFERENCES subjects(id),
    UNIQUE (student_id, subject_id)
);

-- ATTENDANCE
-- Formula: Attendance% = (present / total) * 100
-- Below 75%: needed = ceil((0.75*T - P) / 0.25)
-- Above 75%: safe_leave = floor(P/0.75 - T)
CREATE TABLE attendance (
    id              SERIAL PRIMARY KEY,
    student_id      INT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    subject_id      INT NOT NULL REFERENCES subjects(id),
    total_classes   INT NOT NULL DEFAULT 0,
    present_classes INT NOT NULL DEFAULT 0,
    last_updated    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (student_id, subject_id)
);

-- TIMETABLE
CREATE TABLE timetable (
    id          SERIAL PRIMARY KEY,
    subject_id  INT NOT NULL REFERENCES subjects(id),
    day         VARCHAR(10) NOT NULL,
    hour_number INT NOT NULL CHECK (hour_number BETWEEN 1 AND 8),
    start_time  TIME NOT NULL,
    end_time    TIME NOT NULL,
    room        VARCHAR(50)
);

-- SEMESTER RESULTS
-- GPA = (total_obtained / total_max) * 10  [10-point scale]
-- Pass if total >= 50% of max marks
CREATE TABLE results (
    id             SERIAL PRIMARY KEY,
    student_id     INT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    subject_id     INT NOT NULL REFERENCES subjects(id),
    semester       INT NOT NULL,
    internal_marks DECIMAL(5,2) DEFAULT 0,
    external_marks DECIMAL(5,2) DEFAULT 0,
    max_internal   DECIMAL(5,2) DEFAULT 40,
    max_external   DECIMAL(5,2) DEFAULT 60,
    grade_points   DECIMAL(4,2),
    status         VARCHAR(10),
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (student_id, subject_id, semester)
);

-- CERTIFICATES
CREATE TABLE certificates (
    id          SERIAL PRIMARY KEY,
    student_id  INT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    title       VARCHAR(200) NOT NULL,
    category    VARCHAR(50) NOT NULL CHECK (category IN ('Academic','Internship','Workshop','Innovation','Other')),
    file_path   VARCHAR(500) NOT NULL,
    file_type   VARCHAR(20),
    issued_by   VARCHAR(200),
    issued_date DATE,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- INDEXES
CREATE INDEX idx_attendance_student  ON attendance(student_id);
CREATE INDEX idx_results_student     ON results(student_id);
CREATE INDEX idx_enrollments_student ON enrollments(student_id);
CREATE INDEX idx_certificates_student ON certificates(student_id);
