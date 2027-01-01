# Development Notes

## Project: TaskFlow
**Status:** Production Ready  
**Version:** 1.0.0  
**Last Updated:** 2027-01-01  

## Architecture Decisions

### Why MEAN Stack?
- **MongoDB:** Flexible schema for evolving features, excellent for hierarchical data (projects → tasks → comments)
- **Express:** Minimalist, widely adopted, great middleware ecosystem
- **Angular:** Enterprise-ready framework with TypeScript, excellent tooling
- **Node.js:** JavaScript everywhere, great for real-time features

### Why TypeScript Everywhere?
- Type safety catches bugs at compile time
- Better IDE support and autocomplete
- Self-documenting code with interfaces
- Easier refactoring and maintenance

### Why Standalone Components?
- Angular 21's modern approach
- Better tree-shaking and bundle size
- More flexible and composable
- Easier to lazy load individual features

### Why Signals Over NgRx?
- Simpler for this application size
- Less boilerplate code
- Easier for students to understand
- Still reactive and performant

### Why JWT for Auth?
- Stateless authentication
- Works well with SPA architecture
- Easy to implement and secure
- Industry standard

## Code Organization

### Backend Layers
```
Request → Route → Controller → Service → Model → Database
         ↓                              ↓
    Middleware                      Validation
```

**Flow Example:**
1. Request arrives at route
2. Auth middleware validates token
3. Controller receives validated request
4. Controller calls service method
5. Service performs business logic
6. Model queries/updates database
7. Response flows back up

### Frontend Architecture
```
Component → Service → API → Backend
    ↓          ↓
  Signal    HttpClient
```

**Flow Example:**
1. Component calls service method
2. Service makes HTTP request
3. Interceptor adds auth token
4. API responds with data
5. Service returns Observable
6. Component updates Signal
7. Template auto-updates

## Key Files to Understand

### Backend Critical Files
- `src/server.ts` - Entry point, server startup
- `src/app.ts` - Express configuration, middleware, routes
- `src/config/database.ts` - MongoDB connection
- `src/middleware/auth.ts` - JWT verification
- `src/models/*.ts` - Mongoose schemas
- `src/services/*.ts` - Business logic

### Frontend Critical Files
- `src/app/app.ts` - Root component
- `src/app/app.routes.ts` - Route configuration
- `src/app/app.config.ts` - App providers
- `src/app/core/services/auth.service.ts` - Auth logic
- `src/app/core/interceptors/auth.interceptor.ts` - Token injection
- `src/app/core/guards/auth.guard.ts` - Route protection

## Common Patterns

### Backend Patterns

#### Controller Pattern
```typescript
async createEntity(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const validatedData = schema.parse(req.body);
    const entity = await service.create(req.user!.userId, validatedData);
    res.status(201).json({ success: true, data: entity });
  } catch (error) {
    next(error);
  }
}
```

#### Service Pattern
```typescript
async create(userId: string, data: CreateDto) {
  // 1. Validate business rules
  // 2. Create entity
  // 3. Log activity
  // 4. Return populated entity
}
```

#### Error Handling
```typescript
throw new AppError('Message', statusCode);
// Caught by error handler middleware
```

### Frontend Patterns

#### Component Pattern
```typescript
export class FeatureComponent implements OnInit {
  private service = inject(ServiceName);
  
  data = signal<Data[]>([]);
  loading = signal(true);
  
  ngOnInit(): void {
    this.loadData();
  }
  
  loadData(): void {
    this.loading.set(true);
    this.service.getAll().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.data.set(response.data);
        }
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }
}
```

#### Service Pattern
```typescript
@Injectable({ providedIn: 'root' })
export class FeatureService {
  private readonly baseUrl = `${environment.apiUrl}/endpoint`;
  
  constructor(private http: HttpClient) {}
  
  getAll(): Observable<ApiResponse<Entity[]>> {
    return this.http.get<ApiResponse<Entity[]>>(this.baseUrl);
  }
}
```

## Database Schema Relationships

### User ↔ Project
- User owns Projects (owner field)
- User belongs to Projects (members array)
- One-to-many and many-to-many

### Project ↔ Task
- Project has many Tasks
- Task belongs to one Project
- One-to-many

### User ↔ Task
- User creates Tasks (createdBy)
- User is assigned Tasks (assignedTo)
- One-to-many

### Task ↔ Comment
- Task has many Comments
- Comment belongs to one Task
- One-to-many

### Activity Log
- Tracks all important actions
- References User, Project, Task
- Read-only (no updates)

## Security Considerations

### What's Protected
- All API routes except `/auth/login` and `/auth/register`
- All frontend routes except `/auth/*`
- Password hashing with bcrypt
- JWT tokens with expiration
- Role-based access control
- Resource ownership verification

### What Could Be Enhanced
- Rate limiting on login attempts
- Refresh token rotation
- Password strength requirements
- Email verification
- 2FA support
- Session invalidation
- IP-based security

## Performance Considerations

### Current Optimizations
- MongoDB indexes on common queries
- Lazy loading of route modules
- Angular Signals for efficient reactivity
- Selective population of references
- Compressed builds

### Future Optimizations
- Redis caching for frequent queries
- Pagination for large lists
- Virtual scrolling for long lists
- Service workers for offline support
- CDN for static assets
- Database query optimization

## Testing Strategy

### What Should Be Tested
- Auth flow (register, login, logout)
- CRUD operations for each entity
- Permission checks (admin vs member)
- Kanban drag-drop
- Form validations
- API error handling

### Testing Tools to Add
- Backend: Jest + Supertest
- Frontend: Jasmine + Karma (already configured)
- E2E: Cypress or Playwright
- API: Postman/Insomnia collections

## Common Development Tasks

### Add a New Entity

1. **Backend:**
```bash
# 1. Create model in src/models/NewEntity.ts
# 2. Create validator in src/validators/newEntity.validator.ts
# 3. Create service in src/services/newEntity.service.ts
# 4. Create controller in src/controllers/newEntity.controller.ts
# 5. Create routes in src/routes/newEntity.routes.ts
# 6. Add routes to src/app.ts
```

2. **Frontend:**
```bash
# 1. Create model in src/app/models/new-entity.model.ts
# 2. Create service in src/app/core/services/new-entity.service.ts
# 3. Create feature component(s)
# 4. Add routes to app.routes.ts
# 5. Add navigation link to sidebar
```

### Add a New API Endpoint

1. Add route handler in controller
2. Add service method
3. Update validator if needed
4. Test with Postman
5. Update frontend service
6. Update component to use new endpoint

### Add a New Page

1. Create component in `features/`
2. Add route in `app.routes.ts`
3. Add navigation in sidebar
4. Implement component logic
5. Style with Tailwind CSS

## Known Limitations

### Current Limitations
- No file uploads (tasks/projects)
- No real-time notifications (WebSockets)
- No email notifications
- No task dependencies
- No time tracking
- No calendar view
- Single language (English)
- No dark mode

### Why These Limitations
These features were intentionally scoped out to:
- Keep the codebase understandable for students
- Focus on core MEAN stack concepts
- Avoid external service dependencies
- Keep setup simple and local

## Future Enhancement Ideas

### High Priority
- [ ] File attachments for tasks
- [ ] Email notifications
- [ ] Task comments viewing on task detail modal
- [ ] Task search across all projects
- [ ] Export project/task data to CSV/PDF

### Medium Priority
- [ ] Real-time updates with Socket.io
- [ ] Calendar view for tasks
- [ ] Time tracking per task
- [ ] Task dependencies
- [ ] Recurring tasks
- [ ] Task templates

### Low Priority
- [ ] Dark mode theme
- [ ] Multiple languages (i18n)
- [ ] Mobile apps (React Native)
- [ ] Gantt chart view
- [ ] Advanced analytics
- [ ] Integration with external tools

## Environment Variables

### Backend (.env)
```
PORT=3000                    # API server port
MONGODB_URI=...              # MongoDB connection string
JWT_SECRET=...               # Secret for signing JWT tokens
JWT_EXPIRE=7d                # Token expiration time
NODE_ENV=development         # Environment (development/production)
CORS_ORIGIN=http://...       # Allowed frontend origin
```

### Frontend (environment.ts)
```typescript
apiUrl: 'http://localhost:3000/api'  # Backend API URL
production: false                     # Production flag
```

## Deployment Checklist

### Pre-Deployment
- [ ] Update JWT_SECRET to strong random value
- [ ] Set production MongoDB URI
- [ ] Update CORS_ORIGIN to production domain
- [ ] Remove console.logs
- [ ] Build both projects
- [ ] Test production builds locally

### Backend Deployment
- [ ] Set all environment variables
- [ ] Run `npm run build`
- [ ] Deploy dist/ folder
- [ ] Set Node.js version in host config
- [ ] Configure SSL certificate
- [ ] Set up MongoDB backups

### Frontend Deployment
- [ ] Update environment.prod.ts with production API URL
- [ ] Run `npm run build`
- [ ] Deploy dist/frontend/ to static host or CDN
- [ ] Configure domain and DNS
- [ ] Set up SSL certificate
- [ ] Configure caching headers

### Post-Deployment
- [ ] Test all features
- [ ] Monitor error logs
- [ ] Set up uptime monitoring
- [ ] Configure database backups
- [ ] Document production URLs

## Maintenance Notes

### Regular Tasks
- Update dependencies quarterly
- Review security advisories
- Monitor database size
- Check error logs weekly
- Backup database daily

### Updating Dependencies
```bash
# Backend
cd backend
npm outdated
npm update
npm audit fix

# Frontend
cd frontend
npm outdated
npm update
npm audit fix
```

### Database Maintenance
```bash
# Backup
mongodump --db taskflow --out backup/

# Restore
mongorestore --db taskflow backup/taskflow/

# Clean old activities
# (MongoDB command to delete activities older than 90 days)
```

## Debugging Tips

### Backend Debugging
```bash
# Enable detailed logs
DEBUG=express:* npm run dev

# Check MongoDB queries
# Add to mongoose connection:
mongoose.set('debug', true);
```

### Frontend Debugging
```typescript
// Enable detailed HTTP logs
// In environment.ts:
enableHttpLogging: true
```

### Common Issues

**Issue:** JWT token expired
- Solution: Clear localStorage, login again
- Prevention: Implement refresh token

**Issue:** CORS errors
- Solution: Check CORS_ORIGIN in backend .env
- Ensure frontend URL matches exactly

**Issue:** MongoDB connection timeout
- Solution: Check MongoDB is running
- Verify connection string
- Check network/firewall

**Issue:** Port already in use
- Solution: Kill process or change port
- `npx kill-port 3000`

## Code Style Guidelines

### TypeScript
- Use interfaces for data shapes
- Use types for unions and primitives
- Prefer `const` over `let`
- Use arrow functions
- Use async/await over promises
- Use optional chaining `?.`
- Use nullish coalescing `??`

### Angular
- Use signals for local state
- Use services for shared state
- One component per file
- Use OnPush change detection where possible
- Use standalone components
- Use `inject()` over constructor DI

### Naming Conventions
- **Files:** `kebab-case.ts`
- **Classes:** `PascalCase`
- **Interfaces:** `PascalCase` (prefix with `I` for models)
- **Functions:** `camelCase`
- **Constants:** `UPPER_SNAKE_CASE`
- **Signals:** `camelCase` (descriptive name)

## Git Workflow

### Branch Strategy
```
main          - Production-ready code
develop       - Development branch
feature/*     - New features
bugfix/*      - Bug fixes
hotfix/*      - Urgent production fixes
```

### Commit Messages
```
feat: Add task filtering
fix: Resolve auth token expiration
docs: Update README with deployment steps
style: Format code with prettier
refactor: Extract service logic
test: Add unit tests for auth service
chore: Update dependencies
```

## Contact & Support

### For Questions
- Check README.md first
- Review PROJECT_SUMMARY.md
- Read VERIFICATION.md
- Check this file

### For Issues
- Check browser console
- Check server logs
- Review error messages
- Check MongoDB connection

---

**Last Updated:** 2027-01-01  
**Maintainer:** Development Team  
**Status:** Production Ready  
