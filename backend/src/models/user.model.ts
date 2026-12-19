
import mongoose, { Schema, Document } from 'mongoose';

// Roles available in our application
export type UserRole = 'ADMIN' | 'PROJECT_MANAGER' | 'USER';

// User document structure
export interface IUser extends Document {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

// User schema
const userSchema = new Schema<IUser>(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: true
        },

        role: {
            type: String,
            enum: ['ADMIN', 'PROJECT_MANAGER', 'USER'],
            default: 'USER'
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    { timestamps: true }
);

// Create User model
const User = mongoose.model<IUser>('User', userSchema);

export default User;
