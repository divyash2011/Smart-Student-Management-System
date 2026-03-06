# 📚 SMART STUDENT MANAGEMENT SYSTEM
### A Complete Academic Monitoring Application
**Author:** H. Jaieshwer | Department of Mathematics

---

## 🗂️ FOLDER STRUCTURE

```
ssms/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js            ← PostgreSQL connection
│   │   │   └── seed.js          ← Creates tables + sample data
│   │   ├── controllers/
│   │   │   ├── authController.js       ← Login, register
│   │   │   ├── attendanceController.js ← Attendance + math
│   │   │   ├── resultsController.js    ← GPA, marks
│   │   │   └── mainController.js       ← Profile, timetable, certs, admin
│   │   ├── middleware/
│   │   │   └── auth.js          ← JWT protect + role authorize
│   │   ├── routes/
│   │   │   └── index.js         ← All API routes
│   │   ├── utils/
│   │   │   └── mathEngine.js    ← All formulas
│   │   └── server.js            ← Express app entry point
│   ├── uploads/                 ← Certificate files stored here
│   ├── package.json
│   └── env.example              ← Copy to .env
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── shared/
│   │   │   │   └── Sidebar.js         ← Navigation sidebar
│   │   │   ├── student/
│   │   │   │   ├── Dashboard.js       ← Student home
│   │   │   │   ├── Profile.js         ← Academic profile
│   │   │   │   ├── Attendance.js      ← Attendance tracker
│   │   │   │   ├── Results.js         ← Semester results + GPA
│   │   │   │   ├── Timetable.js       ← Daily/weekly schedule
│   │   │   │   └── Certificates.js    ← Upload & manage certs
│   │   │   ├── admin/
│   │   │   │   ├── Dashboard.js       ← Admin overview
│   │   │   │   └── RegisterUser.js    ← Add student/faculty
│   │   │   └── faculty/
│   │   │       ├── Dashboard.js       ← Faculty home
│   │   │       ├── AttendanceUpdate.js← Update attendance
│   │   │       └── ResultsEntry.js    ← Enter marks
│   │   ├── context/
│   │   │   └── AuthContext.js   ← Login state management
│   │   ├── pages/
│   │   │   └── LoginPage.js     ← Login screen
│   │   ├── utils/
│   │   │   └── api.js           ← All Axios API calls
│   │   ├── styles/
│   │   │   └── global.css       ← All styles
│   │   ├── App.js               ← Routes + layout
│   │   └── index.js             ← React entry
│   └── package.json
│
└── docs/
    ├── schema.sql       ← Full database schema
    └── README.md        ← This file
```

---

## ⚙️ SETUP INSTRUCTIONS

### Step 1: Install PostgreSQL
Download from: https://www.postgresql.org/download/
Create a database:
```sql
CREATE DATABASE ssms_db;
```

### Step 2: Setup Backend
```bash
cd backend

# Copy and edit environment variables
cp env.example .env
# Open .env and set your DB_PASSWORD and other values

# Install dependencies
npm install

# Create tables and seed sample data
npm run seed
```

### Step 3: Start Backend
```bash
npm run dev
# Server starts at http://localhost:5000
```

### Step 4: Setup Frontend
```bash
cd frontend
npm install
npm start
# App opens at http://localhost:3000
```

---

## 🔐 LOGIN CREDENTIALS (After seeding)

| Role    | Email                  | Password    |
|---------|------------------------|-------------|
| Admin   | admin@ssms.edu         | admin123    |
| Faculty | priya@ssms.edu         | faculty123  |
| Student | jaieshwer@ssms.edu     | student123  |

---

## 🌐 API ENDPOINTS

### Auth
| Method | Endpoint              | Access      | Description         |
|--------|-----------------------|-------------|---------------------|
| POST   | /api/auth/login       | Public      | Login (all roles)   |
| GET    | /api/auth/me          | Any role    | Current user info   |
| POST   | /api/auth/register    | Admin only  | Create new user     |

### Students
| Method | Endpoint                   | Access          |
|--------|----------------------------|-----------------|
| GET    | /api/students              | Admin, Faculty  |
| GET    | /api/students/my-profile   | Student         |
| GET    | /api/students/:id          | Admin, Faculty  |

### Attendance
| Method | Endpoint                           | Access          |
|--------|------------------------------------|-----------------|
| GET    | /api/attendance/my                 | Student         |
| GET    | /api/attendance/all-students       | Admin, Faculty  |
| GET    | /api/attendance/student/:id        | Admin, Faculty  |
| PUT    | /api/attendance/update             | Admin, Faculty  |

### Results
| Method | Endpoint                     | Access          |
|--------|------------------------------|-----------------|
| GET    | /api/results/my              | Student         |
| GET    | /api/results/student/:id     | Admin, Faculty  |
| POST   | /api/results                 | Admin, Faculty  |

### Timetable
| Method | Endpoint           | Access          |
|--------|--------------------|-----------------|
| GET    | /api/timetable     | Any role        |
| POST   | /api/timetable     | Admin           |

### Certificates
| Method | Endpoint                 | Access    |
|--------|--------------------------|-----------|
| GET    | /api/certificates/my     | Student   |
| POST   | /api/certificates        | Student   |
| DELETE | /api/certificates/:id    | Student   |

### Admin
| Method | Endpoint             | Access |
|--------|----------------------|--------|
| GET    | /api/admin/stats     | Admin  |
| GET    | /api/departments     | Any    |
| GET    | /api/subjects        | Any    |

---

## 📐 MATHEMATICAL MODELS

### Attendance Percentage
```
Attendance% = (P / T) × 100
```

### Required Future Classes (if below 75%)
```
(P + x) / (T + x) = 0.75
Solving: x = (0.75×T − P) / 0.25  → rounded UP
```

### Maximum Safe Leave Days (if above 75%)
```
P / (T + x) = 0.75
Solving: x = (P / 0.75) − T  → rounded DOWN
```

### GPA Calculation (10-point scale)
```
GPA = (Internal + External) / (Max Internal + Max External) × 10
Pass condition: Total ≥ 50% of max marks
```

### CGPA (Weighted by Credits)
```
CGPA = Σ(GPA × Credits) / Σ(Credits)
```

---

## 🔮 FUTURE EXTENSIONS (Database Ready)

The schema already has `parent_name` and `parent_phone` columns in students table, allowing:
- Parent login portal (add parent role to users table)
- SMS alerts via Twilio using parent_phone
- Email alerts via Nodemailer
- AI performance prediction via Python microservice
- ERP integration via REST API adapters

---

## 🧪 TECHNOLOGY STACK

| Layer      | Technology                 |
|------------|----------------------------|
| Frontend   | React 18, React Router 6   |
| Charts     | Recharts                   |
| HTTP       | Axios                      |
| Backend    | Node.js + Express          |
| Database   | PostgreSQL + pg library    |
| Auth       | JWT (jsonwebtoken)         |
| Passwords  | bcryptjs (hashed)          |
| Files      | Multer (local upload)      |
| Styling    | Pure CSS (no framework)    |
