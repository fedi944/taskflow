# TaskFlow – Full-Stack Project & Task Management Platform

A modern, full-featured project and task management application built with the MEAN stack (MongoDB, Express, Angular, Node.js) and TypeScript.

## 🚀 Features

### Authentication & Authorization
- JWT-based authentication
- Role-based access control (Admin & Member roles)
- Secure password hashing with bcrypt
- Protected routes and API endpoints

### Dashboard
- Real-time statistics and analytics
- Task distribution by status and priority
- Recent activity feed
- Upcoming deadlines
- Project progress tracking

### Project Management
- Complete CRUD operations
- Project status tracking
- Team member management
- Progress visualization
- Task statistics per project

### Task Management
- Create, edit, and delete tasks
- Task assignment to team members
- Priority levels (Low, Medium, High, Urgent)
- Status workflow (Todo, In Progress, Review, Done)
- Due date tracking
- Filter and search capabilities

### Kanban Board
- Drag-and-drop task management
- Visual workflow columns
- Real-time status updates
- Project-based filtering
- Priority and assignee indicators

### Team Management
- Team member directory
- Task assignment statistics
- Role-based permissions
- Member activity tracking

## 📋 Technology Stack

### Frontend
- **Angular 21** – Modern web framework with standalone components
- **TypeScript** – Type-safe development
- **Tailwind CSS v4** – Utility-first styling
- **Angular CDK** – Drag-and-drop functionality
- **RxJS** – Reactive programming
- **Angular Signals** – Reactive state management
- **Angular Reactive Forms** – Form validation

### Backend
- **Node.js** – JavaScript runtime
- **Express.js** – Web framework
- **TypeScript** – Type-safe backend
- **MongoDB** – NoSQL database
- **Mongoose** – MongoDB ODM
- **JWT** – Authentication tokens
- **bcryptjs** – Password hashing
- **Zod** – Request validation

## 📁 Project Structure

```
taskflow/
├── frontend/                  # Angular application
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/         # Core services, guards, interceptors
│   │   │   ├── features/     # Feature modules (dashboard, projects, tasks, etc.)
│   │   │   ├── layout/       # Layout components (sidebar, navbar)
│   │   │   ├── models/       # TypeScript interfaces
│   │   │   ├── shared/       # Shared components
│   │   │   └── environments/ # Environment configs
│   │   └── styles.css        # Global styles
│   └── package.json
│
├── backend/                   # Express API
│   ├── src/
│   │   ├── config/           # Database and environment config
│   │   ├── controllers/      # Request handlers
│   │   ├── middleware/       # Auth and error handling
│   │   ├── models/           # Mongoose models
│   │   ├── routes/           # API routes
│   │   ├── services/         # Business logic
│   │   ├── validators/       # Input validation
│   │   ├── utils/            # Utilities (seed script)
│   │   ├── app.ts            # Express app setup
│   │   └── server.ts         # Server entry point
│   └── package.json
│
└── README.md
```

## 🛠️ Prerequisites

- **Node.js** (v18 or higher)
- **MongoDB** (v6 or higher)
- **npm** or **yarn**

## 📦 Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd taskflow
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the `backend` directory:

```bash
cd ../backend
cp .env.example .env
```

Edit `.env` with your configuration:

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/taskflow
JWT_SECRET=your-secret-key-change-this-in-production
JWT_EXPIRE=7d
NODE_ENV=development
CORS_ORIGIN=http://localhost:4200
```

## 🗄️ Database Setup

### Option 1: Seed Database (Recommended for Development)

Run the seed script to populate the database with sample data:

```bash
cd backend
npm run seed
```

This creates:
- **3 users** (1 admin, 2 members)
- **2 sample projects**
- **9 sample tasks**
- **Sample comments and activity logs**

### Development Login Credentials

After seeding, you can log in with:

**Admin Account:**
- Email: `admin@taskflow.com`
- Password: `password123`

**Member Accounts:**
- Email: `john@taskflow.com` | Password: `password123`
- Email: `jane@taskflow.com` | Password: `password123`

### Option 2: Manual Setup

Start with an empty database and create your first user through the registration page.

## 🚀 Running the Application

### Start MongoDB

Make sure MongoDB is running:

```bash
# Using mongod
mongod

# Or if using MongoDB as a service
# Windows: Already running as service
# macOS: brew services start mongodb-community
# Linux: sudo systemctl start mongod
```

### Start the Backend

```bash
cd backend
npm run dev
```

The API will be available at `http://localhost:3000`

### Start the Frontend

In a new terminal:

```bash
cd frontend
npm start
```

The application will open at `http://localhost:4200`

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/register` – Register new user
- `POST /api/auth/login` – Login
- `GET /api/auth/me` – Get current user

### Projects
- `GET /api/projects` – Get all projects
- `POST /api/projects` – Create project (Admin only)
- `GET /api/projects/:id` – Get project details
- `PUT /api/projects/:id` – Update project (Owner only)
- `DELETE /api/projects/:id` – Delete project (Owner only)
- `POST /api/projects/:id/members` – Add member
- `DELETE /api/projects/:id/members/:userId` – Remove member

### Tasks
- `GET /api/tasks` – Get all tasks (with filters)
- `POST /api/tasks` – Create task
- `GET /api/tasks/:id` – Get task details
- `PUT /api/tasks/:id` – Update task
- `DELETE /api/tasks/:id` – Delete task
- `GET /api/tasks/project/:projectId` – Get tasks by project

### Team
- `GET /api/team` – Get all users
- `GET /api/team/projects/:projectId` – Get project members

### Dashboard
- `GET /api/dashboard/stats` – Get dashboard statistics

### Comments
- `GET /api/tasks/:taskId/comments` – Get task comments
- `POST /api/tasks/:taskId/comments` – Add comment

## 🔐 Security Features

- **JWT Authentication** – Secure token-based auth
- **Password Hashing** – bcrypt with salt rounds
- **Role-Based Access Control** – Admin and Member permissions
- **Request Validation** – Zod schema validation
- **Protected Routes** – Frontend guards and backend middleware
- **CORS Configuration** – Controlled cross-origin requests
- **Input Sanitization** – Mongoose validation

## 🎨 UI/UX Highlights

- **Clean & Modern Design** – Inspired by Linear and ClickUp
- **Responsive Layout** – Works on desktop, tablet, and mobile
- **Drag-and-Drop** – Intuitive Kanban board
- **Toast Notifications** – Real-time user feedback
- **Loading States** – Clear loading indicators
- **Empty States** – Helpful empty state messages
- **Form Validation** – Real-time validation feedback
- **Modal Dialogs** – Clean modal interactions

## 📝 User Roles & Permissions

### Admin
- Create, edit, and delete projects
- Manage project members
- Assign tasks to any team member
- Delete any task in their projects
- Full access to project settings

### Member
- View assigned projects
- View and update assigned tasks
- Update task status and description
- Add comments to tasks
- Track personal task progress

## 🧪 Development Scripts

### Backend
```bash
npm run dev      # Start development server with auto-reload
npm run build    # Build TypeScript to JavaScript
npm start        # Start production server
npm run seed     # Seed database with sample data
```

### Frontend
```bash
npm start        # Start development server
npm run build    # Build for production
npm test         # Run tests
```

## 🏗️ Build for Production

### Backend
```bash
cd backend
npm run build
npm start
```

### Frontend
```bash
cd frontend
npm run build
```

The build artifacts will be in `frontend/dist/` and can be served by any static hosting service.

## 🔧 Configuration

### MongoDB Connection

The application uses MongoDB. To use a remote MongoDB instance (like MongoDB Atlas):

1. Update `MONGODB_URI` in `backend/.env`:
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/taskflow?retryWrites=true&w=majority
   ```

### API URL

To change the backend API URL in the frontend, edit:
- `frontend/src/environments/environment.ts` (development)
- `frontend/src/environments/environment.prod.ts` (production)

## 📚 Learning Resources

This codebase demonstrates:
- Modern Angular standalone components
- TypeScript best practices
- RESTful API design
- MongoDB schema design
- JWT authentication flow
- Role-based authorization
- Service layer architecture
- Error handling patterns
- Form validation
- Reactive programming with RxJS
- State management with Signals

## 🤝 Contributing

This is an educational project. Feel free to fork and experiment!

## 📄 License

MIT License - feel free to use this project for learning and development.

## 🐛 Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running
- Check connection string in `.env`
- Verify MongoDB port (default: 27017)

### Port Already in Use
```bash
# Backend (port 3000)
# Kill process using port 3000
# Windows: netstat -ano | findstr :3000
# macOS/Linux: lsof -ti:3000 | xargs kill

# Frontend (port 4200)
# Angular will automatically try port 4201, 4202, etc.
```

### CORS Errors
- Verify `CORS_ORIGIN` in backend `.env` matches frontend URL
- Restart backend after changing environment variables

## 🎯 Future Enhancements

Potential features to add:
- File attachments for tasks
- Real-time notifications with WebSockets
- Calendar view for tasks
- Time tracking
- Task dependencies
- Email notifications
- Export to PDF/CSV
- Advanced analytics and reports
- Dark mode theme
- Multiple language support

---

**Built with ❤️ using the MEAN stack**
