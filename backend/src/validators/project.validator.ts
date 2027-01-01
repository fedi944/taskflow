import { z } from 'zod';

export const createProjectSchema = z.object({
  name: z.string().min(1, 'Project name is required').max(100),
  description: z.string().min(1, 'Description is required').max(1000),
  startDate: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: 'Invalid start date',
  }),
  deadline: z.string().refine((date) => !isNaN(Date.parse(date)), {
    message: 'Invalid deadline',
  }),
  status: z.enum(['active', 'completed', 'on-hold', 'archived']).optional(),
  members: z.array(z.string()).optional(),
});

export const updateProjectSchema = createProjectSchema.partial();

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
