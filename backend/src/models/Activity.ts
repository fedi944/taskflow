import mongoose, { Document, Schema } from 'mongoose';

export interface IActivity extends Document {
  _id: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  project?: mongoose.Types.ObjectId;
  task?: mongoose.Types.ObjectId;
  action: string;
  description: string;
  createdAt: Date;
}

const activitySchema = new Schema<IActivity>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
    },
    project: {
      type: Schema.Types.ObjectId,
      ref: 'Project',
    },
    task: {
      type: Schema.Types.ObjectId,
      ref: 'Task',
    },
    action: {
      type: String,
      required: [true, 'Action is required'],
      enum: [
        'project_created',
        'project_updated',
        'project_deleted',
        'task_created',
        'task_updated',
        'task_assigned',
        'task_status_changed',
        'task_deleted',
        'comment_added',
        'member_added',
        'member_removed',
      ],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
activitySchema.index({ user: 1, createdAt: -1 });
activitySchema.index({ project: 1, createdAt: -1 });
activitySchema.index({ task: 1, createdAt: -1 });
activitySchema.index({ createdAt: -1 });

export const Activity = mongoose.model<IActivity>('Activity', activitySchema);
