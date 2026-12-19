
import { Request, Response } from 'express';
import mongoose from 'mongoose';
import MasterDataDefinition from '../models/masterDataDefinition.model.js';
import MasterDataRecord from '../models/masterDataRecord.model.js';
import User from '../models/user.model.js';

const allowedFieldTypes = [
    'text',
    'number',
    'dropdown',
    'color',
    'date',
    'boolean'
];

// Validate field definitions
const validateFields = (fields: any[]): string | null => {
    const keys = new Set<string>();

    for (const field of fields) {
        if (!field || typeof field !== 'object') {
            return 'Invalid field definition';
        }

        if (
            typeof field.key !== 'string' ||
            !/^[a-zA-Z][a-zA-Z0-9_]*$/.test(field.key) ||
            typeof field.label !== 'string' ||
            !field.label.trim() ||
            !allowedFieldTypes.includes(field.type)
        ) {
            return 'Each field needs a valid key, label and type';
        }

        if (keys.has(field.key)) {
            return `Duplicate field key: ${field.key}`;
        }

        keys.add(field.key);

        if (
            field.required !== undefined &&
            typeof field.required !== 'boolean'
        ) {
            return `Invalid required value for ${field.key}`;
        }

        if (field.type === 'dropdown') {
            if (
                !Array.isArray(field.options) ||
                field.options.length === 0 ||
                !field.options.every(
                    (option: unknown) =>
                        typeof option === 'string' &&
                        option.trim().length > 0
                )
            ) {
                return `Dropdown field ${field.label} needs valid options`;
            }

            const normalizedOptions = field.options.map(
                (option: string) => option.trim().toLowerCase()
            );

            if (new Set(normalizedOptions).size !== normalizedOptions.length) {
                return `Duplicate dropdown options in ${field.label}`;
            }
        }

        if (
            field.displayOrder !== undefined &&
            (
                typeof field.displayOrder !== 'number' ||
                !Number.isFinite(field.displayOrder) ||
                field.displayOrder < 0
            )
        ) {
            return `Invalid display order for ${field.key}`;
        }
    }

    return null;
};

// Prepare fields before saving
const prepareFields = (fields: any[]) =>
    fields.map((field, index) => ({
        key: field.key.trim(),
        label: field.label.trim(),
        type: field.type,
        required: field.required ?? false,
        options: field.type === 'dropdown'
            ? field.options.map((option: string) => option.trim())
            : [],
        displayOrder: field.displayOrder ?? index
    }));

// Validate record values against field definitions
const validateRecordValues = (
    fields: any[],
    values: any
): string | null => {

    if (
        !values ||
        typeof values !== 'object' ||
        Array.isArray(values)
    ) {
        return 'Record values must be an object';
    }

    // Prevent users from submitting undefined fields
    const allowedKeys = fields.map(field => field.key);

    const unknownKeys = Object.keys(values).filter(
        key => !allowedKeys.includes(key)
    );

    if (unknownKeys.length > 0) {
        return `Unknown fields supplied: ${unknownKeys.join(', ')}`;
    }

    for (const field of fields) {
        const value = values[field.key];

        // Required field validation
        if (
            field.required &&
            (
                value === undefined ||
                value === null ||
                (typeof value === 'string' && !value.trim())
            )
        ) {
            return `${field.label} is required`;
        }

        // Optional empty fields are allowed
        if (
            value === undefined ||
            value === null ||
            value === ''
        ) {
            continue;
        }

        let valid = false;

        switch (field.type) {

            case 'text':
                valid = typeof value === 'string';
                break;

            case 'number':
                valid =
                    typeof value === 'number' &&
                    Number.isFinite(value);
                break;

            case 'boolean':
                valid = typeof value === 'boolean';
                break;

            case 'color':
                valid =
                    typeof value === 'string' &&
                    /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(value);
                break;

            case 'date':
                valid =
                    typeof value === 'string' &&
                    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
                    !Number.isNaN(Date.parse(value)) &&
                    new Date(value).toISOString().slice(0, 10) === value;
                break;

            case 'dropdown':
                valid =
                    typeof value === 'string' &&
                    field.options.includes(value);
                break;
        }

        if (!valid) {
            return `Invalid value for ${field.label}. Expected type: ${field.type}`;
        }
    }

    return null;
};


// CREATE COLLECTION
export const createCollection = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { name, description, fields } = req.body;

        if (typeof name !== 'string' || !name.trim()) {
            res.status(400).json({
                message: 'Collection name is required'
            });
            return;
        }

        if (
            description !== undefined &&
            typeof description !== 'string'
        ) {
            res.status(400).json({
                message: 'Description must be text'
            });
            return;
        }

        if (!Array.isArray(fields) || fields.length === 0) {
            res.status(400).json({
                message: 'At least one field is required'
            });
            return;
        }

        const fieldError = validateFields(fields);

        if (fieldError) {
            res.status(400).json({ message: fieldError });
            return;
        }

        const normalizedName = name.trim().toLowerCase();

        const collection = await MasterDataDefinition.create({
            name: name.trim(),
            normalizedName,
            description: description?.trim(),
            fields: prepareFields(fields),
            createdBy: new mongoose.Types.ObjectId(req.user!.userId),

            // Initially, no USER is assigned access.
            allowedUsers: [],
            allowedRoles: []
        });

        res.status(201).json({
            message: 'Collection created successfully',
            data: collection
        });

    } catch (error: any) {
        if (error.code === 11000) {
            res.status(409).json({
                message: 'A collection with this name already exists'
            });
            return;
        }

        if (error.name === 'ValidationError') {
            res.status(400).json({ message: error.message });
            return;
        }

        console.error('Create collection error:', error);

        res.status(500).json({
            message: 'Server error while creating collection'
        });
    }
};

// CREATE RECORD
export const createRecord = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { id } = req.params;

        const collection = await MasterDataDefinition.findById(id);

        if (!collection) {
            res.status(404).json({
                message: 'Collection not found'
            });
            return;
        }

        const values = req.body.values;
        const validationError = validateRecordValues(
            collection.fields,
            values
        );

        if (validationError) {
            res.status(400).json({ message: validationError });
            return;
        }

        const record = await MasterDataRecord.create({
            definitionId: collection._id,
            values,
            createdBy: new mongoose.Types.ObjectId(req.user!.userId)
        });

        res.status(201).json({
            message: 'Record created successfully',
            data: record
        });

    } catch (error: any) {
        if (error.name === 'CastError') {
            res.status(400).json({
                message: 'Invalid collection ID'
            });
            return;
        }

        console.error('Create record error:', error);

        res.status(500).json({
            message: 'Server error while creating record'
        });
    }
};

// GET COLLECTIONS
export const getCollections = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        let collections;

        if (
            req.user?.role === 'ADMIN' ||
            req.user?.role === 'PROJECT_MANAGER'
        ) {
            collections = await MasterDataDefinition.find()
                .sort({ createdAt: -1 });
        } else {
            const userId = new mongoose.Types.ObjectId(
                req.user!.userId
            );

            collections = await MasterDataDefinition.find({
                $or: [
                    { allowedUsers: userId },
                    { allowedRoles: req.user!.role }
                ]
            }).sort({ createdAt: -1 });
        }

        res.status(200).json({
            count: collections.length,
            data: collections
        });

    } catch (error) {
        console.error('Get collections error:', error);

        res.status(500).json({
            message: 'Error retrieving collections'
        });
    }
};

// GET ONE COLLECTION
export const getCollectionById = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const collection = await MasterDataDefinition.findById(
            req.params.id
        );

        if (!collection) {
            res.status(404).json({
                message: 'Collection not found'
            });
            return;
        }

        res.status(200).json({
            data: collection
        });

    } catch (error: any) {
        res.status(error.name === 'CastError' ? 400 : 500).json({
            message: error.name === 'CastError'
                ? 'Invalid collection ID'
                : 'Server error while retrieving collection'
        });
    }
};

// UPDATE COLLECTION STRUCTURE
export const updateCollection = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { id } = req.params;
        const { name, description, fields } = req.body;

        const collection = await MasterDataDefinition.findById(id);

        if (!collection) {
            res.status(404).json({
                message: 'Collection not found'
            });
            return;
        }

        if (name !== undefined) {
            if (typeof name !== 'string' || !name.trim()) {
                res.status(400).json({
                    message: 'Collection name cannot be empty'
                });
                return;
            }

            collection.name = name.trim();
            collection.normalizedName = name.trim().toLowerCase();
        }

        if (description !== undefined) {
            if (typeof description !== 'string') {
                res.status(400).json({
                    message: 'Description must be text'
                });
                return;
            }

            collection.description = description.trim();
        }

        if (fields !== undefined) {
            if (!Array.isArray(fields) || fields.length === 0) {
                res.status(400).json({
                    message: 'At least one field is required'
                });
                return;
            }

            const fieldError = validateFields(fields);

            if (fieldError) {
                res.status(400).json({ message: fieldError });
                return;
            }

            collection.fields = prepareFields(fields) as any;
        }

        await collection.save();

        res.status(200).json({
            message: 'Collection updated successfully',
            data: collection
        });

    } catch (error: any) {
        if (error.code === 11000) {
            res.status(409).json({
                message: 'Collection name already exists'
            });
            return;
        }

        if (error.name === 'CastError') {
            res.status(400).json({
                message: 'Invalid collection ID'
            });
            return;
        }

        console.error('Update collection error:', error);

        res.status(500).json({
            message: 'Server error while updating collection'
        });
    }
};

// UPDATE COLLECTION ACCESS
export const updateCollectionAccess = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const id = req.params.id;

if (typeof id !== 'string') {
    res.status(400).json({
        message: 'Invalid collection ID'
    });
    return;
}
        const { allowedUsers, allowedRoles } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            res.status(400).json({
                message: 'Invalid collection ID'
            });
            return;
        }

        if (
            !Array.isArray(allowedUsers) ||
            !Array.isArray(allowedRoles)
        ) {
            res.status(400).json({
                message: 'allowedUsers and allowedRoles must be arrays'
            });
            return;
        }

        const validRoles = ['USER'];

        const validUserIds = allowedUsers.every(
            (userId: unknown) =>
                typeof userId === 'string' &&
                mongoose.Types.ObjectId.isValid(userId)
        );

        const validRoleValues = allowedRoles.every(
            (role: unknown) =>
                typeof role === 'string' &&
                validRoles.includes(role)
        );

        if (!validUserIds || !validRoleValues) {
            res.status(400).json({
                message: 'Invalid user IDs or roles. Only USER role can be assigned.'
            });
            return;
        }

        const collection = await MasterDataDefinition.findById(id);

        if (!collection) {
            res.status(404).json({
                message: 'Collection not found'
            });
            return;
        }

        const uniqueUserIds = [...new Set(allowedUsers)];

        const existingUsers = await User.countDocuments({
            _id: { $in: uniqueUserIds }
        });

        if (existingUsers !== uniqueUserIds.length) {
            res.status(400).json({
                message: 'One or more users do not exist'
            });
            return;
        }

        collection.allowedUsers = uniqueUserIds.map(
            (userId: string) =>
                new mongoose.Types.ObjectId(userId)
        );

        collection.allowedRoles = [...new Set(allowedRoles)] as any;

        await collection.save();

        res.status(200).json({
            message: 'Collection access updated successfully',
            data: {
                collectionId: collection._id,
                allowedUsers: collection.allowedUsers,
                allowedRoles: collection.allowedRoles
            }
        });

    } catch (error: any) {
        if (error.name === 'CastError') {
            res.status(400).json({
                message: 'Invalid collection ID'
            });
            return;
        }

        console.error('Update collection access error:', error);

        res.status(500).json({
            message: 'Error updating collection access'
        });
    }
};

// DELETE COLLECTION
export const deleteCollection = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const collection = await MasterDataDefinition.findById(
            req.params.id
        );

        if (!collection) {
            res.status(404).json({
                message: 'Collection not found'
            });
            return;
        }

        await MasterDataRecord.deleteMany({
            definitionId: collection._id
        });

        await collection.deleteOne();

        res.status(200).json({
            message: 'Collection and its records deleted successfully'
        });

    } catch (error: any) {
        if (error.name === 'CastError') {
            res.status(400).json({
                message: 'Invalid collection ID'
            });
            return;
        }

        console.error('Delete collection error:', error);

        res.status(500).json({
            message: 'Server error while deleting collection'
        });
    }
};

// GET RECORDS WITH SEARCH, FILTER, SORT AND PAGINATION
export const getRecords = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { id } = req.params;

        const collection = await MasterDataDefinition.findById(id);

        if (!collection) {
            res.status(404).json({
                message: 'Collection not found'
            });
            return;
        }

        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;

        if (
            !Number.isInteger(page) ||
            !Number.isInteger(limit) ||
            page < 1 ||
            limit < 1 ||
            limit > 100
        ) {
            res.status(400).json({
                message: 'Page must be positive and limit must be between 1 and 100'
            });
            return;
        }

        const filter: any = {
            definitionId: collection._id
        };

        // Search text fields
        const search = String(req.query.search || '').trim();

        if (search) {
            const escapedSearch = search.replace(
                /[.*+?^${}()|[\]\\]/g,
                '\\$&'
            );

            const textFields = collection.fields.filter(
                field => field.type === 'text'
            );

            if (textFields.length === 0) {
                res.status(400).json({
                    message: 'This collection has no searchable text fields'
                });
                return;
            }

            filter.$or = textFields.map(field => ({
                [`values.${field.key}`]: {
                    $regex: escapedSearch,
                    $options: 'i'
                }
            }));
        }

        // Filter by field
        const filterField = req.query.filterField;
        const filterValue = req.query.filterValue;

        if (filterField !== undefined || filterValue !== undefined) {
            if (
                typeof filterField !== 'string' ||
                typeof filterValue !== 'string' ||
                !filterField ||
                !collection.fields.some(
                    field => field.key === filterField
                )
            ) {
                res.status(400).json({
                    message: 'Invalid filter field or value'
                });
                return;
            }

            const selectedField = collection.fields.find(
                field => field.key === filterField
            )!;

            let convertedValue: unknown = filterValue;

            if (selectedField.type === 'number') {
                convertedValue = Number(filterValue);

                if (!Number.isFinite(convertedValue)) {
                    res.status(400).json({
                        message: 'Filter value must be a valid number'
                    });
                    return;
                }
            } else if (selectedField.type === 'boolean') {
                if (!['true', 'false'].includes(filterValue)) {
                    res.status(400).json({
                        message: 'Boolean filter must be true or false'
                    });
                    return;
                }

                convertedValue = filterValue === 'true';
            }

            filter[`values.${filterField}`] = convertedValue;
        }

        // Sorting
        const sortBy = String(req.query.sortBy || 'createdAt');
        const order = String(req.query.order || 'desc');

        const validSortFields = [
            'createdAt',
            'updatedAt',
            ...collection.fields.map(field => field.key)
        ];

        if (
            !validSortFields.includes(sortBy) ||
            !['asc', 'desc'].includes(order)
        ) {
            res.status(400).json({
                message: 'Invalid sorting field or order'
            });
            return;
        }

        const sortField = ['createdAt', 'updatedAt'].includes(sortBy)
            ? sortBy
            : `values.${sortBy}`;

        const sortDirection = order === 'asc' ? 1 : -1;
        const skip = (page - 1) * limit;

        const [records, totalRecords] = await Promise.all([
            MasterDataRecord.find(filter)
                .sort({ [sortField]: sortDirection })
                .skip(skip)
                .limit(limit),

            MasterDataRecord.countDocuments(filter)
        ]);

        res.status(200).json({
            collection: collection.name,
            count: records.length,
            totalRecords,
            currentPage: page,
            totalPages: Math.ceil(totalRecords / limit),
            data: records
        });

    } catch (error: any) {
        if (error.name === 'CastError') {
            res.status(400).json({
                message: 'Invalid collection ID'
            });
            return;
        }

        console.error('Get records error:', error);

        res.status(500).json({
            message: 'Server error while retrieving records'
        });
    }
};

// GET ONE RECORD
export const getRecordById = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { id, recordId } = req.params;

        const record = await MasterDataRecord.findOne({
            _id: recordId,
            definitionId: id
        });

        if (!record) {
            res.status(404).json({
                message: 'Record not found'
            });
            return;
        }

        res.status(200).json({
            data: record
        });

    } catch (error: any) {
        res.status(error.name === 'CastError' ? 400 : 500).json({
            message: error.name === 'CastError'
                ? 'Invalid record or collection ID'
                : 'Server error while retrieving record'
        });
    }
};

// UPDATE RECORD
export const updateRecord = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { id, recordId } = req.params;

        const collection = await MasterDataDefinition.findById(id);

        if (!collection) {
            res.status(404).json({
                message: 'Collection not found'
            });
            return;
        }

        const record = await MasterDataRecord.findOne({
            _id: recordId,
            definitionId: id
        });

        if (!record) {
            res.status(404).json({
                message: 'Record not found'
            });
            return;
        }

        const values = req.body.values;
        const validationError = validateRecordValues(
            collection.fields,
            values
        );

        if (validationError) {
            res.status(400).json({ message: validationError });
            return;
        }

        record.values = values;
        record.updatedBy = new mongoose.Types.ObjectId(
            req.user!.userId
        );

        await record.save();

        res.status(200).json({
            message: 'Record updated successfully',
            data: record
        });

    } catch (error: any) {
        if (error.name === 'CastError') {
            res.status(400).json({
                message: 'Invalid record or collection ID'
            });
            return;
        }

        console.error('Update record error:', error);

        res.status(500).json({
            message: 'Server error while updating record'
        });
    }
};

// DELETE RECORD
export const deleteRecord = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { id, recordId } = req.params;

        const record = await MasterDataRecord.findOneAndDelete({
            _id: recordId,
            definitionId: id
        });

        if (!record) {
            res.status(404).json({
                message: 'Record not found'
            });
            return;
        }

        res.status(200).json({
            message: 'Record deleted successfully',
            data: record
        });

    } catch (error: any) {
        if (error.name === 'CastError') {
            res.status(400).json({
                message: 'Invalid record or collection ID'
            });
            return;
        }

        console.error('Delete record error:', error);

        res.status(500).json({
            message: 'Server error while deleting record'
        });
    }
};
