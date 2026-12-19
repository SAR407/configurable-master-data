
import mongoose, { Schema, Document } from 'mongoose';
import type { UserRole } from './user.model.js';

export type FieldType =
    | 'text'
    | 'number'
    | 'dropdown'
    | 'color'
    | 'date'
    | 'boolean';

export interface IMasterDataField {
    key: string;
    label: string;
    type: FieldType;
    required: boolean;
    options: string[];
    displayOrder: number;
}

export interface IMasterDataDefinition extends Document {
    name: string;
    normalizedName: string;
    description?: string;
    fields: IMasterDataField[];
    createdBy: mongoose.Types.ObjectId;
    allowedUsers: mongoose.Types.ObjectId[];
    allowedRoles: UserRole[];
    createdAt: Date;
    updatedAt: Date;
}

const fieldSchema = new Schema<IMasterDataField>(
    {
        key: {
            type: String,
            required: true,
            trim: true
        },
        label: {
            type: String,
            required: true,
            trim: true
        },
        type: {
            type: String,
            enum: ['text', 'number', 'dropdown', 'color', 'date', 'boolean'],
            required: true
        },
        required: {
            type: Boolean,
            default: false
        },
        options: {
            type: [String],
            default: []
        },
        displayOrder: {
            type: Number,
            default: 0
        }
    },
    { _id: false }
);

const masterDataDefinitionSchema = new Schema<IMasterDataDefinition>(
    {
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
        description: {
            type: String,
            trim: true
        },
        fields: {
            type: [fieldSchema],
            default: []
        },
        createdBy: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        allowedUsers: {
            type: [{
                type: Schema.Types.ObjectId,
                ref: 'User'
            }],
            default: []
        },
        allowedRoles: {
            type: [String],
            enum: ['ADMIN', 'PROJECT_MANAGER', 'USER'],
            default: []
        }
    },
    { timestamps: true }
);

masterDataDefinitionSchema.index(
    { normalizedName: 1 },
    { unique: true }
);

const MasterDataDefinition = mongoose.model<IMasterDataDefinition>(
    'MasterDataDefinition',
    masterDataDefinitionSchema
);

export default MasterDataDefinition;
