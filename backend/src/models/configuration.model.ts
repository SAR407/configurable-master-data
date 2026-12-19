
import mongoose, { Schema, Document } from 'mongoose';

// Allowed configuration types
export type ConfigurationType = 'STATUS' | 'PRIORITY';

// TypeScript interface
export interface IConfiguration extends Document {
    type: ConfigurationType;
    name: string;
    normalizedName: string;
    color: string;
    displayOrder: number;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

// MongoDB schema
const configurationSchema = new Schema<IConfiguration>(
    {
        type: {
            type: String,
            enum: ['STATUS', 'PRIORITY'],
            required: true
        },

        name: {
            type: String,
            required: true,
            trim: true
        },

        normalizedName: {
            type: String,
            required: true,
            lowercase: true,
            trim: true
        },

        color: {
            type: String,
            required: true,
            match: /^#[0-9A-Fa-f]{6}$/
        },

        displayOrder: {
            type: Number,
            required: true,
            min: 1
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

// Prevent duplicate names within the same type
configurationSchema.index(
    { type: 1, normalizedName: 1 },
    { unique: true }
);

// Create Mongoose model
const Configuration = mongoose.model<IConfiguration>(
    'Configuration',
    configurationSchema
);

export default Configuration;
