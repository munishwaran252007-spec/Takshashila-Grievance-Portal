# Takshashila University — Complaint & Grievance Portal

A complete **MERN stack** (MongoDB, Express.js, React.js, Node.js) Complaint and Grievance Management Portal built for **Takshashila University** with role-based authentication and dedicated dashboards for **Students**, **HODs**, and **Dean / Admin**.

---

## Features & User Roles

### 1. Common Login Page (`#FFFFFF` Pure White Theme)
- Single unified login page using **User ID** and **Password** (with Show/Hide password toggle).
- Centered Takshashila University logo (`client/public/takshashila-logo.jpeg`) in its original colors on a pure `#FFFFFF` white background.
- Secure JWT authentication + `bcryptjs` password hashing.
- Automatic role-based redirection and strict route/API protection so users cannot access dashboards or APIs belonging to other roles.

### 2. Student Dashboard (`/student/dashboard`)
- Personalized welcome banner and live complaint summary counts.
- **Submit New Complaint** form with title, category, priority, automatic submission date, and description.
- Track all complaints submitted by the logged-in student (`Pending`, `In Progress`, `Resolved`, `Rejected`).
- Search and filter personal complaints, view official responses, and inspect full status update timelines.

### 3. HOD Dashboard (`/hod/dashboard`)
- View all student complaints across the university (plus a focused queue for `Pending` & `In Progress` items).
- Search complaints by ID, title, student name, or Student ID; filter by category, status, priority, and department.
- Update complaint status, add official responses, and assign complaints to the appropriate university department.
- Every update is logged in the complaint's status history.

### 4. Dean / Admin Dashboard (`/admin/dashboard`)
- University-wide statistics (`Total`, `Pending`, `In Progress`, `Resolved`, `Rejected`), category breakdown, and department load summary.
- Search and filter all complaints and inspect complete status histories.
- **HOD Actions Monitor**: audit log of every status change, assignment, and remark performed by HODs.
- **University Users**: view registered accounts and provision new Student, HOD, or Dean / Admin accounts.

---

## Project Structure

```text
Takshashila-Grievance-Portal/
├── client/
│   ├── public/
│   │   └── takshashila-logo.jpeg
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── complaintController.js
│   │   └── userController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── errorMiddleware.js
│   ├── models/
│   │   ├── Complaint.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── complaintRoutes.js
│   │   └── userRoutes.js
│   ├── seed.js
│   ├── server.js
│   └── package.json
├── .env.example
├── .gitignore
└── README.md
```

---

## Beginner-Friendly Windows Setup Guide

### Step 1: Install Prerequisites
1. **Node.js (LTS version 18 or 20+)**
   - Download from [https://nodejs.org](https://nodejs.org) (choose the **LTS** installer for Windows).
   - During installation, keep **"Add to PATH"** checked.
   - Verify in **PowerShell** or **Command Prompt**:
     ```powershell
     node -v
     npm -v
     ```
2. **MongoDB** (choose **one** option):
   - **Option A — Local MongoDB on Windows**:
     - Download **MongoDB Community Server** from [https://www.mongodb.com/try/download/community](https://www.mongodb.com/try/download/community).
     - Install it with **"Install MongoDB as a Service"** checked.
     - Your local connection string will be:
       `mongodb://127.0.0.1:27017/takshashila_grievance_portal`
   - **Option B — MongoDB Atlas (Free Cloud Database)**:
     - Create a free account at [https://www.mongodb.com/atlas](https://www.mongodb.com/atlas).
     - Create a free **M0 Cluster**, add a database user (username + password), allow network access (`0.0.0.0/0` for development), and copy the **Connection String** (`mongodb+srv://...`).

### Step 2: Verify Logo File Placement
The university logo is already placed at:
```text
client/public/takshashila-logo.jpeg
```
If you ever replace the logo image, keep the exact filename `takshashila-logo.jpeg` inside `client/public/`.

### Step 3: Configure Environment Variables
1. Open PowerShell in the project root folder `Takshashila-Grievance-Portal`.
2. Copy `.env.example` to `.env`:
   ```powershell
   Copy-Item .env.example .env
   ```
3. Open `.env` in Notepad or VS Code and set:
   - `MONGO_URI` — your local MongoDB URI or MongoDB Atlas connection string.
   - `JWT_SECRET` — a long random secret string (for example: `takshashila_super_secret_jwt_2026_key`).
   - `PORT=5000`
   - `CLIENT_ORIGIN=http://localhost:5173`

> **Important**: Never commit `.env` to GitHub or share your `JWT_SECRET` / database password publicly.

### Step 4: Install Dependencies
Open PowerShell in `Takshashila-Grievance-Portal`:

1. Install **backend** dependencies:
   ```powershell
   cd server
   npm install
   ```
2. Install **frontend** dependencies:
   ```powershell
   cd ..\client
   npm install
   ```

### Step 5: Seed Sample Accounts & Complaints
Make sure MongoDB is running (or your Atlas URI is set in `.env`), then run:
```powershell
cd ..\server
npm run seed
```
*(To wipe and re-seed fresh demo data later, run `node seed.js --reset`.)*

This creates four ready-to-test accounts:

| Role | User ID | Password | Department |
| :--- | :--- | :--- | :--- |
| **Student** | `STU2026001` | `Student@123` | Computer Science & Engineering |
| **Student** | `STU2026002` | `Student@123` | Electronics & Communication |
| **HOD** | `HOD2026001` | `Hod@123` | Computer Science & Engineering |
| **Dean / Admin** | `DEAN2026001` | `Dean@123` | General Administration |

### Step 6: Start the Backend & Frontend
You will need **two** PowerShell windows open at the same time:

**Terminal 1 — Start Backend API (port 5000):**
```powershell
cd C:\Users\spide\Downloads\Takshashila-Grievance-Portal\server
npm run dev
```
You should see:
```text
MongoDB connected: ...
Server running on http://localhost:5000
```

**Terminal 2 — Start React Frontend (port 5173):**
```powershell
cd C:\Users\spide\Downloads\Takshashila-Grievance-Portal\client
npm run dev
```
Open your browser and visit:
**[http://localhost:5173](http://localhost:5173)**

---

## Deploying on Render

Deploy this repository as one **Web Service** with the repository root as its root directory (leave Render's **Root Directory** blank). The Express server serves the Vite production build from `client/dist`.

Use these commands:

**Build Command**
```text
npm ci --prefix server && npm ci --prefix client && npm run build --prefix client
```

**Start Command**
```text
npm start --prefix server
```

Set `MONGO_URI` and `JWT_SECRET` in the Render service's environment variables. Leave `VITE_API_URL` unset so the frontend uses the same-origin `/api` endpoints. Render provides `PORT` automatically.

After saving these settings, trigger a deploy. Render builds the frontend before starting Express; `/` and frontend routes serve the website, while `/api/*` continues to use the existing API routes.

---

## Testing the Project
1. **Login Page Verification**:
   - Visit `http://localhost:5173` — confirm pure white `#FFFFFF` background, centered Takshashila University logo, User ID field, and Password field with eye toggle.
2. **Student Workflow**:
   - Log in with `STU2026001` / `Student@123`.
   - Click **Submit New Complaint**, fill out title, category, priority, and description, and submit.
   - Confirm the new complaint appears with status `Pending` and a unique `TU-2026-xxxx` ID.
   - Try navigating directly to `/hod/dashboard` or `/admin/dashboard` in the address bar — verify you are automatically redirected back to `/student/dashboard`.
3. **HOD Workflow**:
   - Sign out and log in with `HOD2026001` / `Hod@123`.
   - Search and filter complaints by category and status.
   - Click **Manage** on a complaint, change status to `In Progress` or `Resolved`, assign a department, enter an official response, and save.
4. **Dean / Admin Workflow**:
   - Sign out and log in with `DEAN2026001` / `Dean@123`.
   - Inspect total/pending/in-progress/resolved statistics, open **HOD Actions & History** to see the HOD update you just made, and test **University Users** to create a new user account.
