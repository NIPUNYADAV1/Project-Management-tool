# Project Management Tool (MERN Stack)

A full-stack project management tool with task tracking, a drag-and-drop Kanban board,
team collaboration via comments, and project analytics/reporting.

## Tech Stack
- **MongoDB** — data storage (via Mongoose)
- **Express.js** — REST API
- **React.js** — frontend SPA
- **Node.js** — backend runtime

## Features
- 🔐 JWT authentication (register/login)
- 🗂 Projects with multiple team members
- 🧩 Kanban board (To Do / In Progress / In Review / Done) with drag-and-drop
- ✅ Task creation, editing, assignment, priority, due dates, labels
- 💬 Comments on tasks for team collaboration
- 📊 Analytics dashboard: tasks by status/priority, workload by assignee, completion rate, overdue count

## Project Structure
```
project-management-tool/
├── backend/         Express + MongoDB API
│   ├── config/       DB connection
│   ├── models/       Mongoose schemas (User, Project, Task, Comment)
│   ├── middleware/    JWT auth middleware
│   ├── routes/        auth, projects, tasks, comments, analytics
│   └── server.js
└── frontend/        React SPA
    ├── src/
    │   ├── api/         Axios instance
    │   ├── context/     Auth context
    │   ├── components/  Navbar, KanbanColumn, TaskCard, TaskModal
    │   └── pages/       Login, Register, Dashboard, ProjectBoard, Analytics
    └── public/
```

## Setup

### Prerequisites
- Node.js 18+
- MongoDB running locally, or a MongoDB Atlas connection string

### 1. Backend
```bash
cd backend
cp .env.example .env
# edit .env and set MONGO_URI / JWT_SECRET as needed
npm install
npm run dev        # nodemon, http://localhost:5000
```

### 2. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm start           # http://localhost:3000
```

### 3. Use it
1. Open http://localhost:3000 and register an account.
2. Create a project from the dashboard.
3. Open the board, add tasks to columns, drag them between columns.
4. Click a task to edit details, assign teammates, and leave comments.
5. Click "Analytics" on a project to see reporting charts.

## API Overview
| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Create account |
| POST | /api/auth/login | Log in |
| GET  | /api/auth/me | Current user |
| GET  | /api/auth/users | List users (for assigning) |
| POST | /api/projects | Create project |
| GET  | /api/projects | List my projects |
| GET/PUT/DELETE | /api/projects/:id | Get/update/delete project |
| POST | /api/projects/:id/members | Add member |
| POST | /api/tasks | Create task |
| GET  | /api/tasks/project/:projectId | List tasks for project |
| GET/PUT/DELETE | /api/tasks/:id | Get/update/delete task |
| PUT  | /api/tasks/reorder/bulk | Bulk update status/order (drag-and-drop) |
| POST | /api/comments | Add comment |
| GET  | /api/comments/task/:taskId | List comments for task |
| DELETE | /api/comments/:id | Delete own comment |
| GET  | /api/analytics/project/:projectId | Project stats for reporting |

## Notes
- All API routes except register/login require a `Bearer` JWT in the `Authorization` header (handled automatically by the frontend once logged in).
- The Kanban board's drag-and-drop is powered by `@hello-pangea/dnd`; task reordering is persisted via the bulk reorder endpoint.
- Charts on the Analytics page use `chart.js` / `react-chartjs-2`.
