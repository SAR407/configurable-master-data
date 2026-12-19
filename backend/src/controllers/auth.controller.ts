
import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';

export const registerUser = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        // 1. Get registration details from request body
        const { name, email, password } = req.body;

        // 2. Validate required fields
        if (!name || !email || !password) {
            res.status(400).json({
                message: 'Name, email and password are required'
            });
            return;
        }

        // 3. Normalize the input
        const normalizedName = String(name).trim();
        const normalizedEmail = String(email).trim().toLowerCase();

        if (!normalizedName || !normalizedEmail) {
            res.status(400).json({
                message: 'Name and email cannot be empty'
            });
            return;
        }

        if (typeof password !== 'string' || password.length < 8) {
            res.status(400).json({
                message: 'Password must contain at least 8 characters'
            });
            return;
        }

        // 4. Check whether the email already exists
        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            res.status(409).json({
                message: 'Email already registered'
            });
            return;
        }

        // 5. Hash the password
        const hashedPassword = await bcrypt.hash(password, 12);

        // 6. Create the user in MongoDB
        const newUser = await User.create({
            name: normalizedName,
            email: normalizedEmail,
            password: hashedPassword
            // Role defaults to USER
        });

        // 7. Send the success response
        res.status(201).json({
            message: 'User registered successfully',
            data: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role
            }
        });

    } catch (error: any) {
        if (error.code === 11000) {
            res.status(409).json({
                message: 'Email already registered'
            });
            return;
        }

        console.error('Registration error:', error);

        res.status(500).json({
            message: 'Server error during registration'
        });
    }
};
// Login user
export const loginUser = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        // 1. Get email and password
        const { email, password } = req.body;

        // 2. Validate required fields
        if (!email || !password) {
            res.status(400).json({
                message: 'Email and password are required'
            });
            return;
        }

        // 3. Normalize email
        const normalizedEmail = String(email).trim().toLowerCase();

        // 4. Find user in MongoDB
        const user = await User.findOne({
            email: normalizedEmail
        });
        console.log('User found:', !!user);

        if (!user) {
            res.status(401).json({
                message: 'Invalid email or password'
            });
            return;
        }

        // 5. Compare entered password with stored hash
        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );
        console.log('Password matched:', isPasswordValid);

        if (!isPasswordValid) {
            res.status(401).json({
                message: 'Invalid email or password'
            });
            return;
        }

        // 6. Generate JWT token
        const secret = process.env.JWT_SECRET;

        if (!secret) {
            throw new Error('JWT_SECRET is missing');
        }

        const token = jwt.sign(
            {
                userId: user._id.toString(),
                role: user.role
            },
            secret,
            {
                expiresIn: '1d'
            }
        );

        // 7. Send login response
        res.status(200).json({
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Login error:', error);

        res.status(500).json({
            message: 'Server error during login'
        });
    }
};

