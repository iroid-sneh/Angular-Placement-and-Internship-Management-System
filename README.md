# 🎓 Placement and Internship Management System (PIMS)

> A **MEAN Stack** web application for managing student placements and internships — built as a Full Stack Web Development (FSWD) academic project.

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | **Angular 17** (Standalone Components) |
| Backend | **Node.js** + **Express.js** |
| Database | **MongoDB** (via Mongoose) |
| Auth | **JWT** (JSON Web Tokens) + **bcryptjs** |
| File Upload | **Multer** |

---

## 📁 Project Structure

```
Angular-Placement-and-Internship-Management-System/
│
├── server/                     # Backend (Node.js + Express)
│   ├── config/
│   │   ├── db.js               # MongoDB connection
│   │   └── seed.js             # Admin user auto-seed
│   ├── controllers/            # Business logic
│   ├── middleware/
│   │   ├── auth.js             # JWT auth + role authorization
│   │   └── upload.js           # Multer file upload config
│   ├── models/
│   │   ├── User.js             # User (email, password, role, profileId)
│   │   ├── Student.js          # Student profile
│   │   ├── Company.js          # Company profile
│   │   ├── Job.js              # Job postings
│   │   └── Application.js      # Job applications
│   ├── routes/
│   │   ├── authRoutes.js       # /api/auth (login, register, me)
│   │   ├── studentRoutes.js    # /api/students (CRUD)
│   │   ├── companyRoutes.js    # /api/companies (CRUD)
│   │   ├── jobRoutes.js        # /api/jobs (CRUD)
│   │   ├── applicationRoutes.js # /api/applications
│   │   └── uploadRoutes.js     # /api/upload
│   ├── uploads/                # Uploaded files stored here
│   ├── .env                    # ⚠️ Environment variables (see below)
│   ├── package.json
│   └── server.js               # Express app entry point
│
└── client/
    └── placement-app/          # Frontend (Angular 17)
        ├── src/
        │   └── app/
        │       ├── components/ # UI components (login, dashboard, etc.)
        │       ├── guards/     # Route guards (auth-based)
        │       ├── interceptors/ # HTTP interceptor (auto-attach token)
        │       ├── services/   # API service layer
        │       └── app.routes.ts  # Application routing
        └── package.json
```

---

## ✅ Prerequisites

Make sure the following are installed on your system:

| Tool | Version | Download |
|------|---------|----------|
| **Node.js** | v18+ | [nodejs.org](https://nodejs.org) |
| **npm** | v9+ | Comes with Node.js |
| **MongoDB** | v6+ | [mongodb.com](https://www.mongodb.com/try/download/community) |
| **Angular CLI** | v17 | `npm install -g @angular/cli@17` |

---

## ⚙️ Environment Setup

### 1. Configure the Backend `.env` File

The `server/.env` file is already created. Open it and verify/update:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/placement_db
JWT_SECRET=pims_super_secret_jwt_key_2024_mean_stack
```

> **Using MongoDB Atlas (Cloud)?**  
> Replace `MONGO_URI` with your Atlas connection string:
> ```
> MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/placement_db
> ```

---

## 🚀 How to Run the Project

### Step 1: Start MongoDB

Make sure MongoDB is running locally:

```bash
# On Windows (if MongoDB is installed as a service, it auto-starts)
# Or run manually:
mongod
```

> **MongoDB Compass** users: Just open the app — it will connect automatically.

---

### Step 2: Start the Backend Server

Open a terminal and run:

```bash
cd server
npm install
npm run dev
```

✅ You should see:
```
Server is running on port 5000
MongoDB Connected: localhost
Default admin seeded successfully
```

> The server runs at **http://localhost:5000**

---

### Step 3: Start the Angular Frontend

Open a **new terminal** and run:

```bash
cd client/placement-app
npm install
npm start
```

✅ You should see:
```
** Angular Live Development Server is listening on localhost:4200 **
```

> The app runs at **http://localhost:4200**

---

## 🔐 Default Login Credentials

The admin account is **automatically created** when the server starts for the first time.

| Role | Email | Password |
|------|-------|----------|
| **Admin** | `admin@gmail.com` | `admin@123` |
| Student | Register via `/register` | (your choice) |
| Company | Register via `/register` | (your choice) |

---

## 👥 User Roles & Access

### 🔴 Admin (`/admin`)
- View dashboard stats (students, companies, jobs, applications count)
- Full CRUD: Students (`/admin/students`)
- Full CRUD: Companies (`/admin/companies`)
- Full CRUD: Jobs (`/admin/jobs`)
- View all Applications (`/admin/applications`)

### 🟢 Student (`/student`)
- View personal dashboard (profile, stats)
- Browse available jobs (`/student/jobs`)
- Apply to jobs
- View applied jobs

### 🔵 Company (`/company`)
- View company dashboard (posted jobs, received applications)
- Manage job postings (`/company/jobs`) — Post, Edit, Delete
- View applications received for their jobs

---

## 🌐 API Endpoints Reference

### Auth Routes (Public)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/register` | Register student or company |
| `POST` | `/api/auth/login` | Login (returns JWT token) |
| `GET` | `/api/auth/me` | Get current user profile |

### Protected Routes (Require JWT Token)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET/POST/PUT/DELETE` | `/api/students` | Student CRUD |
| `GET/POST/PUT/DELETE` | `/api/companies` | Company CRUD |
| `GET/POST/PUT/DELETE` | `/api/jobs` | Job CRUD |
| `GET/POST` | `/api/applications` | Applications |
| `GET` | `/api/dashboard` | Admin dashboard stats |
| `GET` | `/api/dashboard/student/:id` | Student dashboard |
| `GET` | `/api/dashboard/company/:id` | Company dashboard |

---

## 🗄️ Database Collections (MongoDB)

### `users`
```js
{ email, password (hashed), role: 'admin'|'student'|'company', profileId }
```

### `students`
```js
{ name, email, department, year, cgpa }
```

### `companies`
```js
{ name, hrName, email, location }
```

### `jobs`
```js
{ companyId (ref), title, description, type: 'Job'|'Internship', packageOrStipend }
```

### `applications`
```js
{ studentId (ref), jobId (ref), createdAt }
```

---

## 🧪 Testing the Application

1. **Login as Admin** → `admin@gmail.com` / `admin@123`
2. Go to **Admin > Companies** → Add a test company
3. Go to **Admin > Jobs** → Add a job linked to that company
4. Go to **Admin > Students** → Add a test student
5. **Register** a new student from `/register` and **login**
6. Go to **Student > Jobs** → Browse and apply for a job
7. **Register** a company from `/register` and **login**
8. Go to **Company > Jobs** → Post and manage jobs, see received applications
9. **Login as Admin** → Go to **Applications** → View all submitted applications

---

## ❗ Troubleshooting

| Problem | Solution |
|---------|----------|
| `Cannot connect to MongoDB` | Make sure MongoDB is running: run `mongod` in a terminal |
| `Error: JWT_SECRET not found` | Ensure `server/.env` file exists with `JWT_SECRET` set |
| `Port 5000 already in use` | Change `PORT` in `.env` to another port (e.g., `5001`) |
| `npm install` fails | Delete `node_modules` folder and `package-lock.json`, then re-run |
| Angular app not loading | Make sure backend is running on port 5000 first |
| CORS errors in browser | The server has CORS enabled — ensure backend is running |

---

## 📦 Dependencies Summary

### Backend (`server/`)
- `express` — Web framework
- `mongoose` — MongoDB ODM
- `dotenv` — Environment variable loader
- `bcryptjs` — Password hashing
- `jsonwebtoken` — JWT auth
- `cors` — Cross-Origin Resource Sharing
- `body-parser` — Request body parsing
- `multer` — File upload handling
- `nodemon` (dev) — Auto-restart server on changes

### Frontend (`client/placement-app/`)
- `@angular/core` v17 — Angular framework
- `@angular/router` — Client-side routing
- `@angular/forms` — Template/Reactive forms
- `@angular/common/http` — HTTP client
- `rxjs` — Reactive programming

---

## 🎯 Project Features

- ✅ JWT-based authentication with role-based access control
- ✅ Three user roles: Admin, Student, Company
- ✅ Full CRUD operations for Students, Companies, and Jobs
- ✅ Job application system (students apply, companies view)
- ✅ Role-aware dashboards with stats
- ✅ HTTP interceptor for automatic token injection
- ✅ Route guards for protected pages
- ✅ Auto-seeded admin account on first run
- ✅ File upload support via Multer

---

## 📝 Notes

- This is an academic project (FSWD — Full Stack Web Development)
- The admin account is auto-created on the first server start
- All API routes (except `/api/auth/*`) require a valid JWT token
- Tokens expire after **7 days**

---

*Built with ❤️ using the MEAN Stack — MongoDB, Express.js, Angular, Node.js*
