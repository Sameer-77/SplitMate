import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';

import authRoutes from './routes/auth.js';
import groupRoutes from './routes/groups.js';
import expenseRoutes from './routes/expenses.js';
import aiRoutes from './routes/ai.js';

dotenv.config();

// Ensure MongoDB URI exists
if (!process.env.MONGODB_URI) {
    console.error('❌ MONGODB_URI is missing in .env');
    process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/groups', groupRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/ai', aiRoutes);

// Health Check Route
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'SplitMate AI Backend is running' });
});

// MongoDB Connection (FINAL WORKING VERSION)
mongoose
    .connect(process.env.MONGODB_URI)
    .then(() => {
        console.log('✅ Connected to MongoDB');
        app.listen(PORT, () =>
            console.log(`🚀 Server running on http://localhost:${PORT}`)
        );
    })
    .catch((error) => {
        console.error('❌ MongoDB Connection Error:', error.message || error);
        console.error('\nPossible Fixes:');
        console.error('1. Check MONGODB_URI in .env');
        console.error('2. Whitelist IP in MongoDB Atlas');
        console.error('3. URL encode special chars in password');
        console.error('4. Make sure cluster is active');
        console.error('5. Verify credentials');
        process.exit(1);
    });

export default app;
