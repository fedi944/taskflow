import mongoose from 'mongoose';
import { User } from '../models/User';
import { Project } from '../models/Project';
import { Task } from '../models/Task';
import { Activity } from '../models/Activity';
import { Comment } from '../models/Comment';
import { connectDatabase } from '../config/database';

const seed = async () => {
  try {
    console.log('🌱 Starting database seed...');
    
    await connectDatabase();

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Project.deleteMany({}),
      Task.deleteMany({}),
      Activity.deleteMany({}),
      Comment.deleteMany({}),
    ]);
    console.log('✓ Cleared existing data');

    // Create users
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@taskflow.com',
      password: 'password123',
      role: 'admin',
    });

    const member1 = await User.create({
      name: 'John Doe',
      email: 'john@taskflow.com',
      password: 'password123',
      role: 'member',
    });

    const member2 = await User.create({
      name: 'Jane Smith',
      email: 'jane@taskflow.com',
      password: 'password123',
      role: 'member',
    });

    console.log('✓ Created users');
    console.log('  Admin: admin@taskflow.com / password123');
    console.log('  Member 1: john@taskflow.com / password123');
    console.log('  Member 2: jane@taskflow.com / password123');

    // Create projects
    const project1 = await Project.create({
      name: 'Website Redesign',
      description: 'Complete redesign of the company website with modern UI/UX',
      owner: admin._id,
      members: [admin._id, member1._id, member2._id],
      status: 'active',
      startDate: new Date('2024-01-01'),
      deadline: new Date('2024-06-30'),
    });

    const project2 = await Project.create({
      name: 'Mobile App Development',
      description: 'Develop a cross-platform mobile application for iOS and Android',
      owner: admin._id,
      members: [admin._id, member1._id],
      status: 'active',
      startDate: new Date('2024-02-01'),
      deadline: new Date('2024-08-31'),
    });

    console.log('✓ Created projects');

    // Create tasks for project 1
    const tasks1 = [
      {
        title: 'Design Homepage Mockup',
        description: 'Create high-fidelity mockups for the new homepage design',
        project: project1._id,
        assignedTo: member2._id,
        createdBy: admin._id,
        priority: 'high',
        status: 'done',
        dueDate: new Date('2024-01-15'),
      },
      {
        title: 'Implement Navigation Bar',
        description: 'Build responsive navigation component with dropdown menus',
        project: project1._id,
        assignedTo: member1._id,
        createdBy: admin._id,
        priority: 'high',
        status: 'in-progress',
        dueDate: new Date('2024-01-20'),
      },
      {
        title: 'Setup CI/CD Pipeline',
        description: 'Configure automated testing and deployment pipeline',
        project: project1._id,
        assignedTo: member1._id,
        createdBy: admin._id,
        priority: 'medium',
        status: 'todo',
        dueDate: new Date('2024-02-01'),
      },
      {
        title: 'Content Migration',
        description: 'Migrate existing content from old website to new platform',
        project: project1._id,
        assignedTo: member2._id,
        createdBy: admin._id,
        priority: 'medium',
        status: 'review',
        dueDate: new Date('2024-02-15'),
      },
      {
        title: 'SEO Optimization',
        description: 'Optimize all pages for search engines and improve metadata',
        project: project1._id,
        assignedTo: undefined,
        createdBy: admin._id,
        priority: 'low',
        status: 'todo',
        dueDate: new Date('2024-03-01'),
      },
    ];

    // Create tasks for project 2
    const tasks2 = [
      {
        title: 'Setup React Native Project',
        description: 'Initialize React Native project with TypeScript and required dependencies',
        project: project2._id,
        assignedTo: member1._id,
        createdBy: admin._id,
        priority: 'urgent',
        status: 'done',
        dueDate: new Date('2024-02-05'),
      },
      {
        title: 'Design App UI Components',
        description: 'Create reusable UI component library following design system',
        project: project2._id,
        assignedTo: member1._id,
        createdBy: admin._id,
        priority: 'high',
        status: 'in-progress',
        dueDate: new Date('2024-02-20'),
      },
      {
        title: 'Implement Authentication',
        description: 'Build authentication flow with social login options',
        project: project2._id,
        assignedTo: member1._id,
        createdBy: admin._id,
        priority: 'urgent',
        status: 'todo',
        dueDate: new Date('2024-03-10'),
      },
      {
        title: 'API Integration',
        description: 'Integrate REST API endpoints and handle data synchronization',
        project: project2._id,
        assignedTo: undefined,
        createdBy: admin._id,
        priority: 'high',
        status: 'todo',
        dueDate: new Date('2024-03-25'),
      },
    ];

    const createdTasks = await Task.insertMany([...tasks1, ...tasks2]);
    console.log('✓ Created tasks');

    // Create some comments
    await Comment.create({
      task: createdTasks[0]._id,
      author: admin._id,
      content: 'Great work on the homepage design! The mockups look fantastic.',
    });

    await Comment.create({
      task: createdTasks[1]._id,
      author: member2._id,
      content: 'The navigation bar is coming along nicely. Need any help with the mobile responsiveness?',
    });

    console.log('✓ Created comments');

    // Create activity logs
    await Activity.insertMany([
      {
        user: admin._id,
        project: project1._id,
        action: 'project_created',
        description: `Created project: ${project1.name}`,
      },
      {
        user: admin._id,
        project: project2._id,
        action: 'project_created',
        description: `Created project: ${project2.name}`,
      },
      {
        user: admin._id,
        project: project1._id,
        task: createdTasks[0]._id,
        action: 'task_created',
        description: `Created task: ${createdTasks[0].title}`,
      },
      {
        user: member2._id,
        project: project1._id,
        task: createdTasks[0]._id,
        action: 'task_status_changed',
        description: 'Changed task status from in-progress to done',
      },
      {
        user: admin._id,
        project: project1._id,
        action: 'member_added',
        description: 'Added John Doe to the project',
      },
    ]);

    console.log('✓ Created activity logs');
    console.log('\n✅ Database seeded successfully!');
    console.log('\n📝 Login credentials:');
    console.log('   Admin: admin@taskflow.com / password123');
    console.log('   Member 1: john@taskflow.com / password123');
    console.log('   Member 2: jane@taskflow.com / password123');
    
    process.exit(0);
  } catch (error) {
    console.error('✗ Seed failed:', error);
    process.exit(1);
  }
};

seed();
