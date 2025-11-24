# Quick Troubleshooting Guide

## Current Issues

### 1. Backend Server Not Running
**Error:** `ERR_CONNECTION_REFUSED` on port 5000

**Solution:**
```bash
cd backend
npm run dev
```

### 2. MongoDB IP Whitelist Issue
**Error:** `Could not connect to any servers in your MongoDB Atlas cluster. One common reason is that you're trying to access the database from an IP that isn't whitelisted.`

**Solution - Whitelist Your IP in MongoDB Atlas:**

1. **Go to MongoDB Atlas Dashboard:**
   - Visit https://cloud.mongodb.com
   - Log in to your account

2. **Navigate to Network Access:**
   - Click on "Network Access" in the left sidebar
   - Or go directly to: https://cloud.mongodb.com/v2#/security/network/list

3. **Add Your IP Address:**
   - Click "Add IP Address" button
   - For development, you can click "Allow Access from Anywhere" (adds `0.0.0.0/0`)
   - **OR** add your current IP address:
     - Click "Add Current IP Address" button
     - Or manually enter your IP
   - Click "Confirm"

4. **Wait 1-2 minutes** for changes to take effect

5. **Verify:**
   - Your IP should appear in the list with status "Active"
   - Try starting the backend server again

### 3. Missing .env File
**Error:** `MONGODB_URI is not set in environment variables`

**Solution:**

1. **Create `.env` file in `backend` directory:**
   ```bash
   cd backend
   # Create .env file (see template below)
   ```

2. **Add these variables to `.env`:**
   ```env
   PORT=5000
   MONGODB_URI=mongodb+srv://your-username:your-password@cluster.mongodb.net/splitmate-ai
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   OPENAI_API_KEY=sk-your-openai-api-key
   CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
   CLOUDINARY_API_KEY=your-cloudinary-api-key
   CLOUDINARY_API_SECRET=your-cloudinary-api-secret
   NODE_ENV=development
   ```

3. **Get Your MongoDB Connection String:**
   - Go to MongoDB Atlas Dashboard
   - Click "Database" → "Connect"
   - Choose "Connect your application"
   - Copy the connection string
   - Replace `<password>` with your actual password
   - Replace `<dbname>` with `splitmate-ai` (or your preferred database name)

4. **Important Notes:**
   - If your password has special characters (`@`, `#`, `%`, etc.), URL-encode them:
     - `@` → `%40`
     - `#` → `%23`
     - `%` → `%25`
   - Or change your MongoDB password to one without special characters

## Step-by-Step Fix

1. **Fix MongoDB IP Whitelist** (do this first):
   - Follow steps above to whitelist your IP in MongoDB Atlas
   - Wait 1-2 minutes

2. **Create/Update .env file:**
   - Create `.env` in `backend` directory
   - Add all required variables (see above)

3. **Start Backend Server:**
   ```bash
   cd backend
   npm run dev
   ```

4. **Verify Backend is Running:**
   - You should see: `✅ Connected to MongoDB`
   - You should see: `🚀 Server running on port 5000`
   - Visit http://localhost:5000/api/health to verify

5. **Start Frontend** (in a new terminal):
   ```bash
   cd frontend
   npm run dev
   ```

## Quick Checklist

- [ ] MongoDB Atlas cluster is running (not paused)
- [ ] IP address is whitelisted in MongoDB Atlas Network Access
- [ ] `.env` file exists in `backend` directory
- [ ] `MONGODB_URI` is correct in `.env` file
- [ ] Password in connection string is URL-encoded (if it has special characters)
- [ ] Backend server is running (`npm run dev` in backend directory)
- [ ] Frontend can connect to backend (check browser console)

## Still Having Issues?

1. **Check MongoDB Atlas Cluster Status:**
   - Make sure your cluster is not paused
   - Free tier clusters pause after 1 hour of inactivity
   - Click "Resume" if paused

2. **Test MongoDB Connection:**
   ```bash
   cd backend
   node -e "require('dotenv').config(); const mongoose = require('mongoose'); mongoose.connect(process.env.MONGODB_URI).then(() => console.log('✅ Connected')).catch(e => console.error('❌ Error:', e.message))"
   ```

3. **Check Backend Logs:**
   - Look at the terminal where backend is running
   - Read error messages carefully
   - Common issues are listed in the error output

4. **Verify Port 5000 is Available:**
   - Make sure no other application is using port 5000
   - You can change the port in `.env` if needed

