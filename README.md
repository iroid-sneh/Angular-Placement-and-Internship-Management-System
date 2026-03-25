# 🎓 Placement and Internship Management System (PIMS)

> A **Modern MEAN Stack** web application designed for academic institutions to manage student placements and internships with a professional, glassmorphism-inspired interface.

---

## ✨ Key Enhancements (v2.0)

This version features a complete UI/UX overhaul and system-wide security improvements:

*   **💎 Premium UI/UX**: A clean, light-themed glassmorphism aesthetic with a dynamic **2x3 Stats Grid** and side-by-side header layouts.
*   **📂 Advanced Resume Portal**: Integrated professional **View (👁️)** and **Download (💾)** buttons across Admin and Student dashboards with reliable blob-based fetching.
*   **🛡️ Secure Session Management**: Transitioned to **Tab-based Sessions** using `sessionStorage` to prevent unauthorized access from shared computers.
*   **📊 Dynamic Admin Reports**: Advanced real-time filtering using a **funnel-based workflow** across Students, Companies, Jobs, and Applications.
*   **⚙️ Data Efficiency**: Flattened profile logic for rapid reporting and real-time skill tracking.

---

## 🛠️ Technology Stack

| Layer | Technology | Key Modules |
|-------|-----------|-------------|
| **Frontend** | Angular 17 | Standalone Components, RxJS, Custom Interceptors |
| **Backend** | Node.js + Express | JWT, Multer, bcryptjs, CORS |
| **Database** | MongoDB | Mongoose (ODM), Flat Data Mapping |
| **Styling** | Modern CSS | Glassmorphism, Responsive Grid (Flex/Grid) |

---

## 📁 Project Architecture

```
Angular-Placement-and-Internship-Management-System/
│
├── server/                     # 🚀 Backend (Node.js + Express)
│   ├── config/                 # ⚙️ DB Connection & Seeding
│   ├── controllers/            # 🧠 Business Logic & Data Flattening
│   ├── middleware/             # 🛡️ Auth (JWT) & Uploads (Multer)
│   ├── models/                 # 📄 Mongoose Schemas (User, Student, etc.)
│   ├── routes/                 # 🛣️ API Endpoints
│   ├── uploads/                # 📂 Secure File Storage
│   └── server.js               # 🏁 Entry Point
│
└── client/
    └── placement-app/          # 🎨 Frontend (Angular 17)
        ├── src/app/
        │   ├── components/     # UI Components (Reports, Dashboard, etc.)
        │   ├── guards/         # Auth Route Guards
        │   ├── services/       # REST Service Layer
        │   └── auth.interceptor # Automatic Token Management
        └── src/styles.css       # Global Theme & Design System
```

---

## 🚀 Installation & Setup

### 1. Prerequisites
- **Node.js** v18+ & **npm** v9+
- **MongoDB** v6+ (Local or Atlas)
- **Angular CLI** v17 (`npm install -g @angular/cli@17`)

### 2. Backend Configuration
1. Navigate to `server/`
2. Ensure `.env` contains:
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/placement_db
   JWT_SECRET=your_secure_secret_here
   ```
3. Install dependencies and start:
   ```bash
   npm install
   npm run dev
   ```
   *Note: Admin account (`admin@gmail.com`) is auto-seeded on first run.*

### 3. Frontend Configuration
1. Navigate to `client/placement-app/`
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the dev server:
   ```bash
   npm start
   ```
   *The app runs at **http://localhost:4200***

---

## 🔐 Role-Based Access

| Role | Access Level | Primary Activities |
|------|-------------|--------------------|
| **Admin** | Full Portal | Global Stats, CRUD Manage (All), Advanced Reports |
| **Company** | Corporate | Post Jobs/Internships, Track Job Applicants |
| **Student** | Applicant | Build Profile, Upload Resume, Search & Apply |

---

## 🧪 Admin Credentials (Default)

The system automatically initializes an administrator on launch:
- **Email**: `admin@gmail.com`
- **Password**: `admin@123`

---

## 🛡️ Security Features
- **JWT Authentication**: All API requests (except login/register) are secured with signed JSON Web Tokens.
- **Tab-Based Sessions**: `sessionStorage` ensures data is cleared immediately upon closing the browser tab.
- **Role Guards**: Angular route guards prevent users from manually navigating to restricted areas.
- **Hashed Passwords**: Sensitive data is stored using high-entropy salt hashing via `bcryptjs`.

---

## 📊 Core Features Implemented

- [x] **Universal Advanced Filtering**: Search and filter by multiple criteria on every report tab.
- [x] **Dynamic Stats Dashboard**: Real-time visual metrics using a 2x3 responsive grid.
- [x] **Centralized Resume Management**: One-click View/Download for all candidates.
- [x] **Flattened Profile Data**: Integrated skills and resume URLs directly into reporting views.
- [x] **Smart HTTP Interceptor**: Transparent auth token management handles all API handshakes.

---

## 📝 Contact & Contributions
This project was built for college examinations and academic submission as a comprehensive **Full Stack Web Development** demonstration.

*Developed with ❤️ by Neel using the MEAN Stack.*
