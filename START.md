# Quick Start Guide

## Prerequisites Check
Ensure you have:
- Node.js v18+ installed
- MongoDB running locally or connection string ready

## Quick Start (3 steps)

### 1. Start MongoDB
```bash
# Make sure MongoDB is running on localhost:27017
# Or update MONGODB_URI in backend/.env
```

### 2. Seed the Database
```bash
cd backend
npm run seed
```

### 3. Start Both Servers

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```

### 4. Open the Application
Navigate to: http://localhost:4200

## Login Credentials

After seeding, use these accounts:

**Admin Account:**
- Email: `admin@taskflow.com`
- Password: `password123`

**Member Accounts:**
- Email: `john@taskflow.com` | Password: `password123`
- Email: `jane@taskflow.com` | Password: `password123`

## Troubleshooting

### MongoDB Connection Failed
- Check if MongoDB is running: `mongod` or check service status
- Verify connection string in `backend/.env`

### Port 3000 Already in Use
- Kill the process: `npx kill-port 3000`
- Or change PORT in `backend/.env`

### Dependencies Not Installed
```bash
cd backend && npm install
cd ../frontend && npm install
```

## What's Next?

1. Explore the Dashboard - See project and task statistics
2. Create a Project - Click "New Project" (admin only)
3. Add Tasks - Create tasks and assign them to team members
4. Try the Kanban Board - Drag and drop tasks between columns
5. Check the Team Page - View all team members and their stats

Happy task managing! 🚀
