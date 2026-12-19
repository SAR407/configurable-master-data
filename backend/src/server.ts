
import dns from 'node:dns';
dns.setServers(['8.8.8.8', '1.1.1.1']);

import express from 'express';
import cors from 'cors';

import connectDB from './config/db.js';

import authRoutes from './routes/auth.routes.js';
import masterDataRoutes from './routes/masterData.routes.js';
import configurationRoutes from './routes/configuration.routes.js';
import userRoutes from './routes/user.routes.js';

const app = express();

app.use((req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
});

// Middleware
app.use(cors());
app.use(express.json());

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/configurations', configurationRoutes);
app.use('/api/collections', masterDataRoutes);
app.use('/api/users', userRoutes);

// Root route
app.get('/', (req, res) => {
    res.send('Master Data Management API is running!');
});

// Server startup
const PORT = Number(process.env.PORT) || 3000;

const startServer = async (): Promise<void> => {
    try {
        console.log('Starting Master Data Management API...');

        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error('Server startup failed:', error);
        process.exit(1);
    }
};

startServer();
