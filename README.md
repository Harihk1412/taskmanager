# ⚡ TaskFlow — Team Task Manager

A full-stack task management app with role-based access control, project management, and real-time task tracking.

## 🚀 Live Demo
- **Frontend:** `https://your-frontend.railway.app`
- **Backend API:** `https://your-backend.railway.app`

## ✨ Features
- 🔐 JWT Authentication (Signup / Login)
- 👥 Role-Based Access Control (Admin / Member)
- 📁 Project creation and team management
- ✅ Task creation, assignment & status tracking (TODO / IN_PROGRESS / DONE / OVERDUE)
- 📊 Dashboard with stats, my tasks, overdue alerts
- 🚨 Auto-marks tasks as OVERDUE when due date passes

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, React Router v6, Axios |
| Backend | Node.js, Express.js |
| Database | PostgreSQL + Prisma ORM |
| Auth | JWT + bcrypt |
| Deployment | Railway.app |

## 🗂️ Project Structure
```
task-manager/
├── backend/          ← Express API
│   ├── src/
│   │   ├── routes/   (auth, projects, tasks, dashboard, users)
│   │   ├── middleware/(auth, admin)
│   │   └── index.js
│   └── prisma/schema.prisma
└── frontend/         ← React app
    └── src/
        ├── pages/    (Login, Signup, Dashboard, Projects, ProjectDetail)
        ├── components/(Navbar)
        └── api/      (axios instance)
```

## ⚙️ Local Setup

### 1. Clone & install dependencies

```bash
# Backend
cd backend
npm install
cp .env.example .env
# Edit .env with your PostgreSQL URL and JWT secret

# Frontend
cd frontend
npm install
cp .env.example .env
# Edit VITE_API_URL=http://localhost:5000/api
```

### 2. Setup database

```bash
cd backend
npm run db:generate
npm run db:push
```

### 3. Run both servers

```bash
# Backend (port 5000)
cd backend && npm run dev

# Frontend (port 5173)
cd frontend && npm run dev
```

## 🚂 Railway Deployment

### Backend
1. New Project → Deploy from GitHub
2. Add **PostgreSQL** service → Railway auto-sets `DATABASE_URL`
3. Set environment variables:
   ```
   JWT_SECRET=your-random-secret-string
   PORT=5000
   ```
4. Build command: `npm install && npx prisma generate && npx prisma db push`
5. Start command: `node src/index.js`

### Frontend
1. Add new service → same GitHub repo (set root to `/frontend`)
2. Set environment variable:
   ```
   VITE_API_URL=https://your-backend-url.railway.app/api
   ```
3. Build: `npm install && npm run build`
4. Start: `npx serve dist`

## 📡 API Endpoints

```
POST   /api/auth/signup              Register user
POST   /api/auth/login               Login
GET    /api/auth/me                  Get current user

GET    /api/projects                 List user's projects
POST   /api/projects                 Create project (Admin)
GET    /api/projects/:id             Get project details
PUT    /api/projects/:id             Update project
DELETE /api/projects/:id             Delete project
POST   /api/projects/:id/members     Add member
DELETE /api/projects/:id/members/:uid Remove member

GET    /api/tasks/project/:id        Get tasks for project
GET    /api/tasks/my                 Get my tasks
POST   /api/tasks                    Create task
PUT    /api/tasks/:id                Update task
PATCH  /api/tasks/:id/status         Update task status
DELETE /api/tasks/:id                Delete task

GET    /api/dashboard                Dashboard stats
GET    /api/users                    List all users
```

## 👤 Roles

| Action | Admin | Member |
|--------|-------|--------|
| Create project | ✅ | ❌ |
| Delete project | ✅ | ❌ |
| Add/remove members | ✅ | ❌ |
| Create tasks | ✅ | ✅ |
| Edit/delete any task | ✅ | ❌ |
| Update task status | ✅ | ✅ |
| View dashboard | ✅ | ✅ |
