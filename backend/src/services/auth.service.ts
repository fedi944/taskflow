import jwt from 'jsonwebtoken';
import { User, IUser } from '../models/User';
import { config } from '../config/environment';
import { AppError } from '../middleware/errorHandler';
import { RegisterInput, LoginInput } from '../validators/auth.validator';

export class AuthService {
  private generateToken(userId: string, email: string, role: string): string {
    return jwt.sign(
      { userId, email, role },
      config.jwtSecret,
      { expiresIn: config.jwtExpire } as jwt.SignOptions
    );
  }

  async register(data: RegisterInput) {
    const existingUser = await User.findOne({ email: data.email });

    if (existingUser) {
      throw new AppError('Email already registered', 400);
    }

    const user = await User.create({
      name: data.name,
      email: data.email,
      password: data.password,
      // Public signup always creates a standard member; super_admin is granted only via seed or another super_admin
      role: 'member',
    });

    const token = this.generateToken(
      user._id.toString(),
      user.email,
      user.role
    );

    return {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      },
      token,
    };
  }

  async login(data: LoginInput) {
    const user = await User.findOne({ email: data.email }).select('+password');

    if (!user) {
      throw new AppError('Invalid credentials', 401);
    }

    const isPasswordValid = await user.comparePassword(data.password);

    if (!isPasswordValid) {
      throw new AppError('Invalid credentials', 401);
    }

    const token = this.generateToken(
      user._id.toString(),
      user.email,
      user.role
    );

    return {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        createdAt: user.createdAt,
      },
      token,
    };
  }

  async getMe(userId: string) {
    const user = await User.findById(userId);

    if (!user) {
      throw new AppError('User not found', 404);
    }

    return {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      createdAt: user.createdAt,
    };
  }
}
