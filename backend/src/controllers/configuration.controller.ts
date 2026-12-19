

import { Request, Response } from 'express';
import Configuration, {
    ConfigurationType
} from '../models/configuration.model.js';

const validTypes: ConfigurationType[] = ['STATUS', 'PRIORITY'];

const isValidColor = (color: unknown): boolean =>
    typeof color === 'string' &&
    /^#[0-9A-Fa-f]{6}$/.test(color);

const isValidDisplayOrder = (value: unknown): boolean =>
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= 1;

// CREATE Status or Priority
export const createConfiguration = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { type, name, color, displayOrder } = req.body;

        if (!validTypes.includes(type)) {
            res.status(400).json({
                message: 'Type must be STATUS or PRIORITY'
            });
            return;
        }

        if (typeof name !== 'string' || !name.trim()) {
            res.status(400).json({
                message: 'Name is required'
            });
            return;
        }

        if (!isValidColor(color)) {
            res.status(400).json({
                message: 'Color must be a valid six-digit hexadecimal color'
            });
            return;
        }

        if (!isValidDisplayOrder(displayOrder)) {
            res.status(400).json({
                message: 'Display order must be a positive integer'
            });
            return;
        }

        const trimmedName = name.trim();

        const configuration = await Configuration.create({
            type,
            name: trimmedName,
            normalizedName: trimmedName.toLowerCase(),
            color,
            displayOrder
        });

        res.status(201).json({
            message: 'Configuration created successfully',
            data: configuration
        });

    } catch (error: any) {
        if (error.code === 11000) {
            res.status(409).json({
                message: 'This name already exists for this configuration type'
            });
            return;
        }

        if (error.name === 'ValidationError') {
            res.status(400).json({ message: error.message });
            return;
        }

        console.error('Create configuration error:', error);

        res.status(500).json({
            message: 'Server error while creating configuration'
        });
    }
};

// GET all configurations
export const getConfigurations = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const { type, search } = req.query;

        const filter: any = {};

        if (type !== undefined) {
            if (
                typeof type !== 'string' ||
                !validTypes.includes(type as ConfigurationType)
            ) {
                res.status(400).json({
                    message: 'Type must be STATUS or PRIORITY'
                });
                return;
            }

            filter.type = type;
        }

        if (search !== undefined) {
            if (typeof search !== 'string') {
                res.status(400).json({
                    message: 'Search must be a string'
                });
                return;
            }

            filter.name = {
                $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
                $options: 'i'
            };
        }

        const configurations = await Configuration.find(filter)
            .sort({ displayOrder: 1 });

        res.status(200).json({
            count: configurations.length,
            data: configurations
        });

    } catch (error) {
        console.error('Get configurations error:', error);

        res.status(500).json({
            message: 'Server error while retrieving configurations'
        });
    }
};

// GET configuration by ID
export const getConfigurationById = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const id = req.params.id;

        if (
            typeof id !== 'string' ||
            !/^[0-9a-fA-F]{24}$/.test(id)
        ) {
            res.status(400).json({
                message: 'Invalid configuration ID'
            });
            return;
        }

        const configuration = await Configuration.findById(id);

        if (!configuration) {
            res.status(404).json({
                message: 'Configuration not found'
            });
            return;
        }

        res.status(200).json({ data: configuration });

    } catch (error) {
        console.error('Get configuration error:', error);

        res.status(500).json({
            message: 'Server error while retrieving configuration'
        });
    }
};

// UPDATE configuration
export const updateConfiguration = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const id = req.params.id;

        if (
            typeof id !== 'string' ||
            !/^[0-9a-fA-F]{24}$/.test(id)
        ) {
            res.status(400).json({
                message: 'Invalid configuration ID'
            });
            return;
        }

        const { type, name, color, displayOrder, isActive } = req.body;

        const configuration = await Configuration.findById(id);

        if (!configuration) {
            res.status(404).json({
                message: 'Configuration not found'
            });
            return;
        }

        if (type !== undefined) {
            if (
                typeof type !== 'string' ||
                !validTypes.includes(type as ConfigurationType)
            ) {
                res.status(400).json({
                    message: 'Type must be STATUS or PRIORITY'
                });
                return;
            }

            configuration.type = type as ConfigurationType;
        }

        if (name !== undefined) {
            if (typeof name !== 'string' || !name.trim()) {
                res.status(400).json({
                    message: 'Name cannot be empty'
                });
                return;
            }

            configuration.name = name.trim();
            configuration.normalizedName = name.trim().toLowerCase();
        }

        if (color !== undefined) {
            if (!isValidColor(color)) {
                res.status(400).json({
                    message: 'Invalid color format'
                });
                return;
            }

            configuration.color = color;
        }

        if (displayOrder !== undefined) {
            if (!isValidDisplayOrder(displayOrder)) {
                res.status(400).json({
                    message: 'Display order must be a positive integer'
                });
                return;
            }

            configuration.displayOrder = displayOrder;
        }

        if (isActive !== undefined) {
            if (typeof isActive !== 'boolean') {
                res.status(400).json({
                    message: 'isActive must be true or false'
                });
                return;
            }

            configuration.isActive = isActive;
        }

        await configuration.save();

        res.status(200).json({
            message: 'Configuration updated successfully',
            data: configuration
        });

    } catch (error: any) {
        if (error.code === 11000) {
            res.status(409).json({
                message: 'This name already exists for this configuration type'
            });
            return;
        }

        if (error.name === 'ValidationError') {
            res.status(400).json({ message: error.message });
            return;
        }

        console.error('Update configuration error:', error);

        res.status(500).json({
            message: 'Server error while updating configuration'
        });
    }
};

// ACTIVATE / DEACTIVATE configuration
export const toggleConfigurationStatus = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const id = req.params.id;
        const { isActive } = req.body;

        if (
            typeof id !== 'string' ||
            !/^[0-9a-fA-F]{24}$/.test(id)
        ) {
            res.status(400).json({
                message: 'Invalid configuration ID'
            });
            return;
        }

        if (typeof isActive !== 'boolean') {
            res.status(400).json({
                message: 'isActive must be true or false'
            });
            return;
        }

        const configuration = await Configuration.findById(id);

        if (!configuration) {
            res.status(404).json({
                message: 'Configuration not found'
            });
            return;
        }

        configuration.isActive = isActive;
        await configuration.save();

        res.status(200).json({
            message: isActive
                ? 'Configuration activated successfully'
                : 'Configuration deactivated successfully',
            data: configuration
        });

    } catch (error) {
        console.error('Toggle configuration error:', error);

        res.status(500).json({
            message: 'Server error while updating configuration status'
        });
    }
};

// DELETE configuration
export const deleteConfiguration = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const id = req.params.id;

        if (
            typeof id !== 'string' ||
            !/^[0-9a-fA-F]{24}$/.test(id)
        ) {
            res.status(400).json({
                message: 'Invalid configuration ID'
            });
            return;
        }

        const configuration = await Configuration.findByIdAndDelete(id);

        if (!configuration) {
            res.status(404).json({
                message: 'Configuration not found'
            });
            return;
        }

        res.status(200).json({
            message: 'Configuration deleted successfully',
            data: configuration
        });

    } catch (error) {
        console.error('Delete configuration error:', error);

        res.status(500).json({
            message: 'Server error while deleting configuration'
        });
    }
};
