
import mongoose, { Schema, Document } from 'mongoose';

export interface IMasterDataRecord extends Document {
    definitionId: mongoose.Types.ObjectId;
    values: Map<string, unknown>;
    createdBy: mongoose.Types.ObjectId;
    updatedBy?: mongoose.Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const masterDataRecordSchema = new Schema<IMasterDataRecord>(
    {
        definitionId: {
            type: Schema.Types.ObjectId,
            ref: 'MasterDataDefinition',
            required: true
        },
        values: {
            type: Map,
            of: Schema.Types.Mixed,
            required: true
        },
        createdBy: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        updatedBy: {
            type: Schema.Types.ObjectId,
            ref: 'User'
        }
    },
    { timestamps: true }
);

masterDataRecordSchema.index({ definitionId: 1 });

const MasterDataRecord = mongoose.model<IMasterDataRecord>(
    'MasterDataRecord',
    masterDataRecordSchema
);

export default MasterDataRecord;
