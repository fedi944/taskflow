import { User } from '../models/User';
import { Project } from '../models/Project';
import { Task } from '../models/Task';
import { Activity } from '../models/Activity';
import { Comment } from '../models/Comment';
import { connectDatabase } from '../config/database';

const seed = async () => {
  try {
    console.log('Starting database seed...');

    await connectDatabase();

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Project.deleteMany({}),
      Task.deleteMany({}),
      Activity.deleteMany({}),
      Comment.deleteMany({}),
    ]);
    console.log('Cleared existing data');

    // Create users representing the 2-layer role model
    const superAdmin = await User.create({
      name: 'Super Admin',
      email: 'admin@taskflow.com',
      password: 'password123',
      role: 'super_admin',
    });

    const john = await User.create({
      name: 'John Doe',
      email: 'john@taskflow.com',
      password: 'password123',
      role: 'member',
    });

    const jane = await User.create({
      name: 'Jane Smith',
      email: 'jane@taskflow.com',
      password: 'password123',
      role: 'member',
    });

    const alex = await User.create({
      name: 'Alex Rivera',
      email: 'alex@taskflow.com',
      password: 'password123',
      role: 'member',
    });

    console.log('Created users');

    // Future-relative due dates so tasks don't all look overdue on first load
    const daysFromNow = (days: number) => {
      const d = new Date();
      d.setDate(d.getDate() + days);
      return d;
    };

    // Project 1: Owned by Super Admin, John is Project Admin, Jane is Member
    const project1 = await Project.create({
      name: 'Website Redesign',
      description: 'Complete redesign of the company website with modern UI/UX',
      owner: superAdmin._id,
      members: [superAdmin._id, john._id, jane._id],
      memberRoles: [
        { user: superAdmin._id, role: 'admin' },
        { user: john._id, role: 'admin' },
        { user: jane._id, role: 'member' },
      ],
      status: 'active',
      startDate: daysFromNow(-14),
      deadline: daysFromNow(45),
    });

    // Project 2: Owned by Alex (demonstrates any member can own a project), John is Member
    const project2 = await Project.create({
      name: 'Mobile App Development',
      description: 'Develop a cross-platform mobile application for iOS and Android',
      owner: alex._id,
      members: [alex._id, john._id],
      memberRoles: [
        { user: alex._id, role: 'admin' },
        { user: john._id, role: 'member' },
      ],
      status: 'active',
      startDate: daysFromNow(-7),
      deadline: daysFromNow(60),
    });

    console.log('Created projects');

    // Tasks for Project 1
    const tasks1 = [
      {
        title: 'Design Homepage Mockup',
        description: 'Create high-fidelity mockups for the new homepage design',
        project: project1._id,
        assignedTo: jane._id,
        createdBy: superAdmin._id,
        priority: 'high',
        status: 'done',
        dueDate: daysFromNow(-2),
      },
      {
        title: 'Implement Navigation Bar',
        description: 'Build responsive navigation component with dropdown menus',
        project: project1._id,
        assignedTo: john._id,
        createdBy: superAdmin._id,
        priority: 'high',
        status: 'in-progress',
        dueDate: daysFromNow(5),
      },
      {
        title: 'Setup CI/CD Pipeline',
        description: 'Configure automated testing and deployment pipeline',
        project: project1._id,
        assignedTo: john._id,
        createdBy: john._id,
        priority: 'medium',
        status: 'todo',
        dueDate: daysFromNow(12),
      },
      {
        title: 'Content Migration',
        description: 'Migrate existing content from old website to new platform',
        project: project1._id,
        assignedTo: jane._id,
        createdBy: superAdmin._id,
        priority: 'medium',
        status: 'review',
        dueDate: daysFromNow(9),
      },
      {
        title: 'SEO Optimization',
        description: 'Optimize all pages for search engines and improve metadata',
        project: project1._id,
        assignedTo: undefined,
        createdBy: superAdmin._id,
        priority: 'low',
        status: 'todo',
        dueDate: daysFromNow(21),
      },
    ];

    // Tasks for Project 2
    const tasks2 = [
      {
        title: 'Setup React Native Project',
        description: 'Initialize React Native project with TypeScript and required dependencies',
        project: project2._id,
        assignedTo: alex._id,
        createdBy: alex._id,
        priority: 'urgent',
        status: 'done',
        dueDate: daysFromNow(-1),
      },
      {
        title: 'Design App UI Components',
        description: 'Create reusable UI component library following design system',
        project: project2._id,
        assignedTo: john._id,
        createdBy: alex._id,
        priority: 'high',
        status: 'in-progress',
        dueDate: daysFromNow(7),
      },
      {
        title: 'Implement Authentication',
        description: 'Build authentication flow with social login options',
        project: project2._id,
        assignedTo: john._id,
        createdBy: alex._id,
        priority: 'urgent',
        status: 'todo',
        dueDate: daysFromNow(14),
      },
      {
        title: 'API Integration',
        description: 'Integrate REST API endpoints and handle data synchronization',
        project: project2._id,
        assignedTo: undefined,
        createdBy: alex._id,
        priority: 'high',
        status: 'todo',
        dueDate: daysFromNow(25),
      },
    ];

    const createdTasks = await Task.insertMany([...tasks1, ...tasks2]);
    console.log('Created tasks');

    await Comment.create([
      {
        task: createdTasks[0]._id,
        author: superAdmin._id,
        content: 'Great work on the homepage design! The mockups look fantastic.',
      },
      {
        task: createdTasks[1]._id,
        author: jane._id,
        content: 'The navigation bar is coming along nicely. Need any help with mobile responsiveness?',
      },
    ]);
    console.log('Created comments');

    await Activity.insertMany([
      {
        user: superAdmin._id,
        project: project1._id,
        action: 'project_created',
        description: `Created project: ${project1.name}`,
      },
      {
        user: alex._id,
        project: project2._id,
        action: 'project_created',
        description: `Created project: ${project2.name}`,
      },
      {
        user: superAdmin._id,
        project: project1._id,
        task: createdTasks[0]._id,
        action: 'task_created',
        description: `Created task: ${createdTasks[0].title}`,
      },
      {
        user: jane._id,
        project: project1._id,
        task: createdTasks[0]._id,
        action: 'task_status_changed',
        description: 'Changed task "Design Homepage Mockup" status from in-progress to done',
      },
      {
        user: superAdmin._id,
        project: project1._id,
        action: 'member_added',
        description: 'Added John Doe as Project Admin on Website Redesign',
      },
    ]);
    console.log('Created activity logs');

    console.log('\nDatabase seeded successfully!');
    console.log('\nSeeded Accounts:');
    console.log('  Super Admin : admin@taskflow.com / password123');
    console.log('  Member (Project Admin on Website Redesign): john@taskflow.com / password123');
    console.log('  Member      : jane@taskflow.com / password123');
    console.log('  Member (Owner of Mobile App Development)  : alex@taskflow.com / password123');
    console.log('\nProject Invite Codes:');
    console.log(`  Website Redesign       : ${project1.inviteCode}`);
    console.log(`  Mobile App Development : ${project2.inviteCode}`);

    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
};

seed();
