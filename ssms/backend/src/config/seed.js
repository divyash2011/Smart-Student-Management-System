// ============================================================
// DATABASE SEEDER
// Run: node src/config/seed.js
// Creates tables and inserts sample data
// ============================================================
const pool = require('./db');
const bcrypt = require('bcryptjs');

async function seed() {
  const client = await pool.connect();
  try {
    console.log('🌱 Seeding database...');
    await client.query('BEGIN');

    // --- Create tables ---
    await client.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);

    await client.query(`
      CREATE TABLE IF NOT EXISTS departments (
        id SERIAL PRIMARY KEY, name VARCHAR(100) UNIQUE NOT NULL
      )
    `);
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(150) NOT NULL,
        email VARCHAR(150) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        role VARCHAR(20) NOT NULL CHECK (role IN ('admin','faculty','student')),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await client.query(`
      CREATE TABLE IF NOT EXISTS students (
        id SERIAL PRIMARY KEY,
        user_id INT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        register_number VARCHAR(30) UNIQUE NOT NULL,
        department_id INT REFERENCES departments(id),
        year INT NOT NULL, semester INT NOT NULL,
        phone VARCHAR(15), parent_name VARCHAR(150),
        parent_phone VARCHAR(15), address TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await client.query(`
      CREATE TABLE IF NOT EXISTS faculty (
        id SERIAL PRIMARY KEY,
        user_id INT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        department_id INT REFERENCES departments(id),
        designation VARCHAR(100), phone VARCHAR(15)
      )
    `);
    await client.query(`
      CREATE TABLE IF NOT EXISTS subjects (
        id SERIAL PRIMARY KEY,
        code VARCHAR(20) UNIQUE NOT NULL,
        name VARCHAR(150) NOT NULL,
        department_id INT REFERENCES departments(id),
        semester INT NOT NULL, credits INT DEFAULT 3,
        faculty_id INT REFERENCES faculty(id)
      )
    `);
    await client.query(`
      CREATE TABLE IF NOT EXISTS enrollments (
        id SERIAL PRIMARY KEY,
        student_id INT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
        subject_id INT NOT NULL REFERENCES subjects(id),
        UNIQUE (student_id, subject_id)
      )
    `);
    await client.query(`
      CREATE TABLE IF NOT EXISTS attendance (
        id SERIAL PRIMARY KEY,
        student_id INT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
        subject_id INT NOT NULL REFERENCES subjects(id),
        total_classes INT NOT NULL DEFAULT 0,
        present_classes INT NOT NULL DEFAULT 0,
        last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE (student_id, subject_id)
      )
    `);
    await client.query(`
      CREATE TABLE IF NOT EXISTS timetable (
        id SERIAL PRIMARY KEY,
        subject_id INT NOT NULL REFERENCES subjects(id),
        day VARCHAR(10) NOT NULL, hour_number INT NOT NULL,
        start_time TIME NOT NULL, end_time TIME NOT NULL, room VARCHAR(50)
      )
    `);
    await client.query(`
      CREATE TABLE IF NOT EXISTS results (
        id SERIAL PRIMARY KEY,
        student_id INT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
        subject_id INT NOT NULL REFERENCES subjects(id),
        semester INT NOT NULL,
        internal_marks DECIMAL(5,2) DEFAULT 0,
        external_marks DECIMAL(5,2) DEFAULT 0,
        max_internal DECIMAL(5,2) DEFAULT 40,
        max_external DECIMAL(5,2) DEFAULT 60,
        grade_points DECIMAL(4,2), status VARCHAR(10),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE (student_id, subject_id, semester)
      )
    `);
    await client.query(`
      CREATE TABLE IF NOT EXISTS certificates (
        id SERIAL PRIMARY KEY,
        student_id INT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
        title VARCHAR(200) NOT NULL,
        category VARCHAR(50) NOT NULL,
        file_path VARCHAR(500) NOT NULL,
        file_type VARCHAR(20), issued_by VARCHAR(200),
        issued_date DATE, uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Tables created');

    // --- Insert sample data ---
    await client.query(`INSERT INTO departments (name) VALUES ('Mathematics'),('Computer Science'),('Physics') ON CONFLICT DO NOTHING`);

    const h = await bcrypt.hash;
    const [adminPw, facPw, stuPw] = await Promise.all([
      bcrypt.hash('admin123', 10),
      bcrypt.hash('faculty123', 10),
      bcrypt.hash('student123', 10),
    ]);

    await client.query(`
      INSERT INTO users (name, email, password_hash, role) VALUES
        ('Admin User',       'admin@ssms.edu',      $1, 'admin'),
        ('Dr. Priya Sharma', 'priya@ssms.edu',       $2, 'faculty'),
        ('Mr. Ravi Kumar',   'ravi@ssms.edu',        $2, 'faculty'),
        ('H. Jaieshwer',     'jaieshwer@ssms.edu',   $3, 'student'),
        ('A. Preethi',       'preethi@ssms.edu',     $3, 'student'),
        ('B. Suresh',        'suresh@ssms.edu',      $3, 'student')
      ON CONFLICT (email) DO NOTHING
    `, [adminPw, facPw, stuPw]);

    const uid = async (email) => (await client.query('SELECT id FROM users WHERE email=$1',[email])).rows[0]?.id;
    const did = async (name)  => (await client.query('SELECT id FROM departments WHERE name=$1',[name])).rows[0]?.id;

    const mathId = await did('Mathematics');
    const csId   = await did('Computer Science');

    await client.query(`INSERT INTO faculty (user_id,department_id,designation,phone) VALUES ($1,$2,'Associate Professor','9876543210') ON CONFLICT DO NOTHING`, [await uid('priya@ssms.edu'), mathId]);
    await client.query(`INSERT INTO faculty (user_id,department_id,designation,phone) VALUES ($1,$2,'Assistant Professor','9876543211') ON CONFLICT DO NOTHING`, [await uid('ravi@ssms.edu'), csId]);

    const fid = async (uid) => (await client.query('SELECT id FROM faculty WHERE user_id=$1',[uid])).rows[0]?.id;
    const priyaFid = await fid(await uid('priya@ssms.edu'));
    const raviFid  = await fid(await uid('ravi@ssms.edu'));

    await client.query(`
      INSERT INTO subjects (code,name,department_id,semester,credits,faculty_id) VALUES
        ('MA301','Calculus & Differential Equations',$1,5,4,$3),
        ('MA302','Statistical Methods',$1,5,3,$3),
        ('CS301','Data Structures',$2,5,4,$4),
        ('CS302','Database Management Systems',$2,5,3,$4),
        ('MA303','Linear Algebra',$1,5,3,$3)
      ON CONFLICT (code) DO NOTHING
    `, [mathId, csId, priyaFid, raviFid]);

    const sid = async (code) => (await client.query('SELECT id FROM subjects WHERE code=$1',[code])).rows[0]?.id;
    const [ma301,ma302,cs301,cs302,ma303] = await Promise.all(['MA301','MA302','CS301','CS302','MA303'].map(sid));

    // Students
    for (const [email, reg, yr, sem] of [
      ['jaieshwer@ssms.edu','21MA1001',3,5],
      ['preethi@ssms.edu','21MA1002',3,5],
      ['suresh@ssms.edu','21MA1003',3,5],
    ]) {
      const userId = await uid(email);
      await client.query(`INSERT INTO students (user_id,register_number,department_id,year,semester) VALUES ($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING`, [userId, reg, mathId, yr, sem]);
    }

    const stid = async (email) => {
      const userId = await uid(email);
      return (await client.query('SELECT id FROM students WHERE user_id=$1',[userId])).rows[0]?.id;
    };
    const jaiId    = await stid('jaieshwer@ssms.edu');
    const preetiId = await stid('preethi@ssms.edu');
    const sureshId = await stid('suresh@ssms.edu');

    // Enroll all students in all subjects
    for (const studentId of [jaiId, preetiId, sureshId]) {
      for (const subjectId of [ma301, ma302, cs301, cs302, ma303]) {
        await client.query(`INSERT INTO enrollments (student_id,subject_id) VALUES ($1,$2) ON CONFLICT DO NOTHING`, [studentId, subjectId]);
      }
    }

    // Attendance data (total, present)
    const attData = [
      [jaiId,    ma301, 45, 37], [jaiId,    ma302, 40, 28], [jaiId,    cs301, 50, 40],
      [jaiId,    cs302, 42, 30], [jaiId,    ma303, 38, 32],
      [preetiId, ma301, 45, 42], [preetiId, ma302, 40, 36], [preetiId, cs301, 50, 46],
      [preetiId, cs302, 42, 38], [preetiId, ma303, 38, 32],
      [sureshId, ma301, 45, 30], [sureshId, ma302, 40, 28], [sureshId, cs301, 50, 38],
      [sureshId, cs302, 42, 33], [sureshId, ma303, 38, 25],
    ];
    for (const [stId, subId, total, present] of attData) {
      await client.query(`INSERT INTO attendance (student_id,subject_id,total_classes,present_classes) VALUES ($1,$2,$3,$4) ON CONFLICT (student_id,subject_id) DO UPDATE SET total_classes=$3,present_classes=$4`, [stId, subId, total, present]);
    }

    // Results
    const resData = [
      [jaiId, ma301, 35, 52], [jaiId, ma302, 32, 48], [jaiId, cs301, 38, 55],
      [jaiId, cs302, 36, 50], [jaiId, ma303, 34, 53],
    ];
    for (const [stId, subId, internal, external] of resData) {
      const total = internal + external;
      const gpa   = parseFloat(((total / 100) * 10).toFixed(2));
      const status = total >= 50 ? 'Pass' : 'Fail';
      await client.query(`INSERT INTO results (student_id,subject_id,semester,internal_marks,external_marks,grade_points,status) VALUES ($1,$2,5,$3,$4,$5,$6) ON CONFLICT DO NOTHING`, [stId, subId, internal, external, gpa, status]);
    }

    // Timetable
    const ttData = [
      [ma301,'Monday',1,'09:00','10:00','Room 101'],   [ma302,'Monday',2,'10:00','11:00','Room 101'],
      [cs301,'Monday',3,'11:00','12:00','CS Lab 1'],   [ma303,'Tuesday',1,'09:00','10:00','Room 102'],
      [cs302,'Tuesday',2,'10:00','11:00','CS Lab 2'],  [ma301,'Wednesday',1,'09:00','10:00','Room 101'],
      [cs301,'Wednesday',3,'11:00','12:00','CS Lab 1'],[ma302,'Thursday',2,'10:00','11:00','Room 101'],
      [ma303,'Thursday',4,'13:00','14:00','Room 102'], [cs302,'Friday',1,'09:00','10:00','CS Lab 2'],
      [ma301,'Friday',3,'11:00','12:00','Room 101'],
    ];
    for (const [subId, day, hour, start, end, room] of ttData) {
      await client.query(`INSERT INTO timetable (subject_id,day,hour_number,start_time,end_time,room) VALUES ($1,$2,$3,$4,$5,$6)`, [subId, day, hour, start, end, room]);
    }

    await client.query('COMMIT');
    console.log('\n🎉 Database seeded successfully!');
    console.log('📋 Credentials:');
    console.log('   admin@ssms.edu      / admin123');
    console.log('   priya@ssms.edu      / faculty123');
    console.log('   jaieshwer@ssms.edu  / student123');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Seed error:', err.message);
  } finally {
    client.release();
    process.exit(0);
  }
}

seed();
