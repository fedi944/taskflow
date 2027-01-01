# Getting Started with TaskFlow

Welcome to TaskFlow! This guide covers local setup, seeded test accounts, the 2-layer role system, and step-by-step workflows for every core feature.

## Tech Stack
- **Frontend:** Angular 21 + TypeScript + Tailwind CSS v4 (Light & Dark Mode)
- **Backend:** Node.js + Express + TypeScript
- **Database:** MongoDB + Mongoose

---

## Quick Start

### 1. Prerequisites
- **Node.js v18+**
- **MongoDB v6+** running locally (or a MongoDB Atlas connection string in `backend/.env`)

### 2. Seed the Database
```bash
cd backend
npm run seed
```
This clears existing data and creates test accounts, two sample projects (with auto-generated invite codes), tasks with upcoming due dates, comments, and activity logs.

### 3. Start the Backend
```bash
cd backend
npm run dev
```
Runs at `http://localhost:3000`.

### 4. Start the Frontend
In a second terminal:
```bash
cd frontend
npm start
```
Open **`http://localhost:4200`**. Unauthenticated visitors land on `/welcome`, with **Sign In** (`/auth/login`) and **Register** (`/auth/register`).

---

## Role System (2-Layer Model)

TaskFlow separates **global app roles** from **per-project roles**:

### Global Roles (on every User)
- **`super_admin` (Super Admin):** Full workspace control — sees and manages all projects, tasks, and users; can add/remove workspace accounts and promote/demote other Super Admins.
- **`member` (Member):** Standard user — can create their own projects (automatically becoming Project Owner), join projects via invite code, and collaborate on assigned projects.

### Project Roles (per Project)
- **Owner:** The user who created the project. Full control over the project, including deleting it and promoting/demoting members to **Project Admin**.
- **Admin (Project Admin):** Can edit the project, add/remove members from that project, and create/edit/delete/assign any task inside it. Cannot delete the project or change other members' project roles.
- **Member (Project Member):** Can view the project, create tasks, post comments, and update task status and description.

> Public registration (`/auth/register`) always creates a global **`member`** account. Only a seed script or an existing `super_admin` can grant global `super_admin` access.

---

## Seeded Test Accounts

All seeded accounts use the password: **`password123`**

| Name | Email | Global Role | Project Role |
|------|-------|-------------|--------------|
| Super Admin | `admin@taskflow.com` | **Super Admin** | Owner of *Website Redesign* |
| John Doe | `john@taskflow.com` | Member | **Project Admin** on *Website Redesign*, Member on *Mobile App Development* |
| Jane Smith | `jane@taskflow.com` | Member | Member on *Website Redesign* |
| Alex Rivera | `alex@taskflow.com` | Member | **Owner** of *Mobile App Development* |

Re-run `npm run seed` inside `backend/` anytime to reset the database to this clean state. The terminal prints the generated 6-character invite codes for both seeded projects.

---

## Step-by-Step Workflows

### Creating an Account
1. From `/welcome`, click **Register** (or **Create Account**).
2. Enter your **Full name**, **Email address**, and **Password** (minimum 6 characters).
3. Click **Create Account**. You are signed in as a **Member** and redirected to `/dashboard`.
4. To test admin capabilities, either sign in with a seeded account above or ask a **Super Admin** to add/promote you from **Team**.

### Adding a Workspace Member (Super Admin only)
1. Sign in as a **Super Admin**.
2. Go to **Team** in the sidebar.
3. Click **Add Member**.
4. Fill in the user's name, email, temporary password, and global role (`Member` or `Super Admin`).
5. Optionally check any projects to assign them to right away, then click **Add Member**.

### Creating a Project
1. Go to **Projects** in the sidebar. (Any signed-in user can create a project.)
2. Click **New Project**.
3. Enter the **Project Name**, **Description**, **Start Date**, and **Deadline**.
4. Click **Create Project**. You automatically become the project's **Owner**, and a unique 6-character **Invite Code** is generated.

### Inviting or Joining a Project Team
**Option A — Share an Invite Code:**
1. Open the project from **Projects**.
2. In the **Team** panel on the right, click **Copy** next to the 6-character **Invite Code**.
3. Send the code to your teammate.
4. Your teammate goes to **Team** → **Join with Code**, pastes the code, and clicks **Join Project**.

**Option B — Add Directly (Owner, Project Admin, or Super Admin):**
1. Open the project's detail page.
2. In the **Team** panel, pick a user from the **Add member...** dropdown and click **Add**.

### Promoting a Member to Project Admin
1. Open the project as its **Owner** or a **Super Admin**.
2. In the **Team** panel, switch the member's role dropdown from **Member** to **Admin**.
3. To remove someone from the project, click the **×** button beside their name.

### Creating & Managing Tasks
1. **From Tasks:** Go to **Tasks** → click **New Task** → fill in title, description, project, optional assignee, priority, status, and due date → **Create Task**.
2. **From Project Detail:** Open a project → click **Add Task** (project is pre-selected).
3. **From Kanban Board:** Go to **Kanban Board** → click the **+** button in any column header to add a task directly to that column.
4. **Update Status Quickly:** Drag and drop cards between columns on **Kanban Board**, or use the inline status dropdown on **Tasks** or **Project Detail**.
5. **Comment on a Task:** Click any task title on **Tasks** or any card on **Kanban Board** to open the details & comments modal and post a comment.
6. **Filter Tasks:** On **Tasks**, toggle between **All Tasks** and **My Tasks**, search by keyword, or filter by status, priority, and project.

---

## Troubleshooting

- **MongoDB connection failed:** Make sure MongoDB is running and `MONGODB_URI` in `backend/.env` is correct.
- **Seed script fails to connect:** Start MongoDB first, then run `npm run seed` in `backend/`.
- **Can't log in:** Ensure the database has been seeded (`npm run seed`) and verify the credentials above.
- **Port already in use:** Stop the existing process using port `3000` (backend) or `4200` (frontend), or update `PORT` in `backend/.env` and `apiUrl` in `frontend/src/environments/environment.ts`.
