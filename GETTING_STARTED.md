# Getting Started with TaskFlow

Welcome to TaskFlow! This guide will help you get the application running in just a few minutes.

## What is TaskFlow?

TaskFlow is a complete project and task management platform built with:
- **Frontend:** Angular 21 + TypeScript + Tailwind CSS v4
- **Backend:** Node.js + Express + TypeScript
- **Database:** MongoDB + Mongoose

## Quick Start (5 Minutes)

### Step 1: Ensure Prerequisites

Make sure you have:
- **Node.js v18+** installed
- **MongoDB** running (or connection string ready)

Check your versions:
```bash
node --version  # Should be v18 or higher
mongod --version  # Should be v6 or higher
```

### Step 2: Start MongoDB

```bash
# Option 1: Start MongoDB daemon
mongod

# Option 2: MongoDB as service (already running)
# Windows: Runs automatically
# macOS: brew services start mongodb-community
# Linux: sudo systemctl start mongod
```

### Step 3: Seed the Database

Open a terminal and run:

```bash
cd backend
npm run seed
```

You should see:
```
✓ MongoDB connected
✓ Cleared existing data
✓ Created users
✓ Created projects
✓ Created tasks
✓ Created comments
✓ Created activity logs
✅ Database seeded successfully!
```

### Step 4: Start the Backend

Keep the terminal open and run:

```bash
npm run dev
```

You should see:
```
✓ MongoDB connected
✓ Server running on port 3000
✓ Environment: development
✓ CORS enabled for: http://localhost:4200
```

### Step 5: Start the Frontend

Open a **new terminal** and run:

```bash
cd frontend
npm start
```

The application will automatically open at: **http://localhost:4200**

### Step 6: Login

Use one of these demo accounts:

**Admin Account:**
- Email: `admin@taskflow.com`
- Password: `password123`
- Can: Create projects, manage teams, assign tasks

**Member Account:**
- Email: `john@taskflow.com`
- Password: `password123`
- Can: View projects, update tasks, use Kanban board

## What to Try First

### 1. Explore the Dashboard
- View real-time statistics
- See task distribution charts
- Check recent activity
- View upcoming deadlines

### 2. Browse Projects
- Click "Projects" in the sidebar
- See sample projects with progress
- Click "View Details" on any project
- View project tasks and team members

### 3. Check Tasks
- Click "My Tasks" in the sidebar
- See your assigned tasks
- Try filtering by status or priority
- Create a new task (click "+ New Task")

### 4. Use the Kanban Board
- Click "Kanban Board" in the sidebar
- **Drag and drop** tasks between columns
- Watch the status update in real-time
- Filter by project

### 5. View the Team
- Click "Team" in the sidebar
- See all team members
- View their task statistics

## Features to Explore

### As Admin (admin@taskflow.com)
✓ Create a new project
✓ Add team members to projects
✓ Assign tasks to team members
✓ Track project progress
✓ View team activity

### As Member (john@taskflow.com)
✓ View assigned projects
✓ Create and update tasks
✓ Change task status
✓ Use the Kanban board
✓ Track your progress

## Understanding the UI

### Sidebar Navigation
- 📊 **Dashboard** - Overview and statistics
- 📁 **Projects** - All your projects
- ✓ **My Tasks** - Tasks assigned to you
- 📋 **Kanban Board** - Visual task management
- 👥 **Team** - Team member directory

### Top Bar
- **Page Title** - Shows current page
- **Bell Icon** - Notifications (coming soon)
- **Profile Menu** - Your account and logout

### Key Indicators
- 🟢 **Green** - Completed, Low priority
- 🔵 **Blue** - In Progress, Medium priority
- 🟡 **Yellow** - In Review, High priority
- 🔴 **Red** - Todo, Urgent priority

## Common Tasks

### Create a Project (Admin)
1. Go to Projects
2. Click "+ New Project"
3. Fill in the form
4. Click "Create Project"

### Create a Task
1. Go to My Tasks
2. Click "+ New Task"
3. Select project, set priority and due date
4. Click "Create"

### Move a Task on Kanban
1. Go to Kanban Board
2. Drag a task card
3. Drop it in a new column
4. Status updates automatically!

### Edit a Task
1. Go to My Tasks
2. Click "Edit" on any task
3. Update fields
4. Click "Update"

## Tips & Tricks

### Pro Tips
- Use **Ctrl+Click** to open links in new tab
- Use the **filters** to find tasks quickly
- Check the **dashboard** for overdue tasks
- Use **Kanban board** for visual workflow

### Keyboard Shortcuts (Coming Soon)
- `Ctrl+K` - Quick search
- `N` - New task
- `D` - Go to dashboard

## Troubleshooting

### Backend won't start
**Error:** "MongoDB connection failed"
- Check if MongoDB is running
- Verify connection string in `backend/.env`

### Port already in use
**Error:** "Port 3000 is already in use"
```bash
# Kill the process
npx kill-port 3000
```

### Can't login
1. Make sure you ran the seed script
2. Check credentials: `admin@taskflow.com` / `password123`
3. Clear browser cache and try again

### Kanban drag-drop not working
- Refresh the page
- Make sure you're logged in
- Check browser console for errors

## Next Steps

### Learn the Codebase
- Check `PROJECT_SUMMARY.md` for architecture
- Read `README.md` for detailed setup
- Explore the code structure

### Customize
- Add your own projects and tasks
- Invite real team members (register new accounts)
- Experiment with the features

### Deploy
- Follow deployment guide in `README.md`
- Update environment variables
- Deploy frontend and backend

## Need Help?

### Resources
- 📖 **README.md** - Detailed documentation
- 🏗️ **PROJECT_SUMMARY.md** - Implementation details
- ✅ **VERIFICATION.md** - Feature verification
- 🚀 **START.md** - Quick reference

### Common Questions

**Q: Can I change the ports?**
A: Yes! Edit `PORT` in `backend/.env` and `apiUrl` in `frontend/src/environments/environment.ts`

**Q: How do I create more users?**
A: Use the Register page or modify the seed script

**Q: Can I reset the database?**
A: Yes! Just run `npm run seed` again

**Q: Is this production-ready?**
A: Yes! Follow the deployment checklist in README.md

## What Makes TaskFlow Special?

✨ **Real Database** - Everything is stored in MongoDB, not fake data  
🔐 **Real Authentication** - JWT tokens, bcrypt hashing, secure sessions  
🎨 **Modern UI** - Built with Tailwind CSS v4, responsive design  
🎯 **Feature Complete** - Every feature works, nothing is mocked  
📱 **Responsive** - Works on mobile, tablet, and desktop  
🚀 **Production Ready** - Can be deployed as-is  

## Ready to Explore?

You're all set! Open http://localhost:4200 and start exploring TaskFlow.

Remember:
- **Admin** account can create projects
- **Member** accounts can manage tasks
- **Drag and drop** on Kanban board
- **Real-time** statistics on dashboard

Happy task managing! 🎉

---

*Having issues? Check the Troubleshooting section above or consult README.md*
