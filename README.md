# 🗂️ Team Task Manager

Team Task Manager is a full-stack web application that allows users to manage projects, assign tasks, and track progress. It includes role-based access where Admins can manage projects and Members can work on assigned tasks.

---

## 🚀 Features

* User authentication (Signup / Login)
* Role-based access (Admin & Member)
* Project creation and team management
* Task creation, assignment, and status tracking
* Task priority and due dates
* Dashboard with task statistics
* 3D interactive UI elements (cursor-based movement)
* REST API integration

---

## 🛠️ Tech Stack

### Frontend

* React + Vite
* Tailwind CSS / CSS
* Framer Motion (animations)
* Three.js / React Three Fiber (3D UI)
* Recharts (charts)

### Backend

* Node.js
* Express.js
* MongoDB
* Mongoose
* JWT Authentication
* bcryptjs (password hashing)

---

## 📦 Installation

```bash
git clone https://github.com/your-username/team-task-manager.git
cd team-task-manager
npm install
```

Run the project:

```bash
npm run dev
```

App will run at:

```
http://localhost:8080
```

---

## 🌐 Deployment

This project is deployed using Railway.

### Steps:

1. Push project to GitHub
2. Connect repository to Railway
3. Add environment variables
4. Deploy project


## 📡 API Overview

Base URL: `/api`

### Auth

* POST `/api/auth/register` → Register user
* POST `/api/auth/login` → Login user

### Projects

* GET `/api/projects` → Get all projects
* POST `/api/projects` → Create project

### Tasks

* GET `/api/tasks` → Get tasks
* POST `/api/tasks` → Create task
* PATCH `/api/tasks/:id` → Update task

---

## 📁 Project Structure

```
team-task-manager/
├── server.js
├── package.json
├── vite.config.js
├── railway.toml
├── src/
│   ├── components/
│   ├── pages/
│   ├── store/
│   └── backend/
```

---

## 📌 Submission

* Live URL: team-task-manager-production-3631.up.railway.app
* GitHub Repo: https://github.com/gonavaramsaicharan/Team-task-manager

---

## 📄 License

This project is created for learning and academic purposes.
