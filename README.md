# 🗂️ Team Task Manager

A full-stack task management web application with role-based access control, built with React, Node.js, Express, and MongoDB.

**Live Demo:** [https://your-app.up.railway.app](https://your-app.up.railway.app)

---

## ✨ Features

| Feature | Details |
|---------|---------|
| 🔐 Authentication | Signup / Login with JWT tokens |
| 👥 Role-Based Access | Admin and Member roles with different permissions |
| 📁 Project Management | Admins can create projects and assign members |
| ✅ Task Management | Create, assign, and track tasks with priority levels |
| 📊 Dashboard | Live stats — total tasks, completed, in-progress, pending |
| 🎨 Luxury UI | Dark Obsidian × Gold design with 3D animated background |

---

## 🛠️ Tech Stack

**Frontend**
- React 19 + Vite (JSX)
- Framer Motion (animations)
- Three.js / React Three Fiber (3D background)
- Zustand (state management)
- Recharts (dashboard charts)

**Backend**
- Node.js + Express
- MongoDB + Mongoose
- JWT authentication
- bcryptjs password hashing

**Deployment**
- Railway (full-stack on one service)
- MongoDB Atlas (database)

---

## 🚀 Local Development

### Prerequisites
- Node.js >= 20
- MongoDB Atlas account (or local MongoDB)

### Setup

```bash
# 1. Clone the repo
git clone https://github.com/your-username/team-task-manager.git
cd team-task-manager

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret

# 4. Start the dev server
npm run dev
```

App will be available at **http://localhost:8080**

---

## 🌐 Deploy to Railway

### Step 1 — Push to GitHub

```bash
git init
git add .
git commit -m "initial commit"
git remote add origin https://github.com/your-username/team-task-manager.git
git push -u origin main
```

### Step 2 — Create Railway project

1. Go to [railway.app](https://railway.app) and sign in with GitHub
2. Click **New Project → Deploy from GitHub repo**
3. Select your repository

### Step 3 — Add MongoDB

1. In your Railway project, click **+ New** → **Database → MongoDB**
2. Once provisioned, click the MongoDB service → **Variables**
3. Copy the `MONGO_URL` value

### Step 4 — Set Environment Variables

In your app service on Railway, go to **Variables** and add:

| Variable | Value |
|----------|-------|
| `MONGODB_URI` | Paste the MongoDB connection string from Step 3 |
| `JWT_SECRET` | Any long random string (e.g. 64 random chars) |
| `NODE_ENV` | `production` |

> Railway automatically sets `PORT` — you do **not** need to add it.

### Step 5 — Deploy

Railway will automatically:
1. Run `npm install`
2. Run `npm run build` (builds the React frontend)
3. Run `npm start` (starts Express in production mode serving the built frontend)

Your app will be live at the Railway-assigned URL shown in the dashboard.

---

## 📡 REST API Reference

All routes prefixed with `/api`

### Auth
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/register` | Public | Register new user |
| POST | `/api/auth/login` | Public | Login, returns JWT |
| GET | `/api/auth/me` | Authenticated | Get current user |

### Projects
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/projects` | Authenticated | List user's projects |
| POST | `/api/projects` | Admin only | Create project |
| GET | `/api/projects/:id` | Member/Admin | Get single project |

### Tasks
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/tasks` | Authenticated | List accessible tasks |
| POST | `/api/tasks` | Authenticated | Create task |
| PATCH | `/api/tasks/:id` | Member/Admin | Update task |
| DELETE | `/api/tasks/:id` | Member/Admin | Delete task |

### Health
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Returns status + DB connection state |

---

## 🔒 Role Permissions

| Action | Admin | Member |
|--------|-------|--------|
| Create projects | ✅ | ❌ |
| Assign members to projects | ✅ | ❌ |
| Create & assign tasks | ✅ | ❌ |
| Update task status | ✅ | ✅ (own projects) |
| View all tasks | ✅ | ❌ (own only) |
| View team members | ✅ | ✅ |

---

## 📁 Project Structure

```
team-task-manager/
├── server.js              # Express server (dev + prod)
├── vite.config.js         # Vite build config
├── railway.toml           # Railway deployment config
├── src/
│   ├── main.jsx           # React entry point
│   ├── App.jsx            # Router + layout
│   ├── index.css          # Design system
│   ├── components/
│   │   ├── Layout.jsx     # Sidebar navigation
│   │   ├── ThreeBackground.jsx  # 3D animated background
│   │   └── TiltCard.jsx   # Interactive card component
│   ├── pages/
│   │   ├── Login.jsx      # Auth page
│   │   ├── Dashboard.jsx  # Stats + charts
│   │   ├── Projects.jsx   # Project management
│   │   ├── Tasks.jsx      # Kanban board
│   │   └── Users.jsx      # Team management
│   ├── store/
│   │   ├── useAuthStore.js  # Auth state (Zustand)
│   │   └── useDataStore.js  # Data state (Zustand)
│   └── backend/
│       ├── models/        # Mongoose models
│       ├── routes/        # Express route handlers
│       └── middleware/    # JWT auth middleware
└── .env.example           # Environment variable template
```

---

## 📄 License

MIT
