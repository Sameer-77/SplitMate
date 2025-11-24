# 🔴 URGENT: Fix MongoDB Connection to Start Backend

## The Problem
Your backend server is **exiting immediately** because it cannot connect to MongoDB. The server code requires a successful MongoDB connection before it starts listening on port 5000.

## ⚡ Quick Fix Steps (Do These Now)

### Step 1: Whitelist Your IP in MongoDB Atlas (REQUIRED)

1. **Open MongoDB Atlas Dashboard:**
   - Go to: https://cloud.mongodb.com
   - Log in to your account

2. **Navigate to Network Access:**
   - Click **"Network Access"** in the left sidebar
   - Or go directly to: https://cloud.mongodb.com/v2#/security/network/list

3. **Add Your IP Address:**
   - Click the green **"Add IP Address"** button
   - For development, click **"Allow Access from Anywhere"** (adds `0.0.0.0/0`)
     - ⚠️ **Note:** This allows access from any IP. For production, use specific IPs.
   - OR click **"Add Current IP Address"** to add only your current IP
   - Click **"Confirm"**

4. **Wait 1-2 minutes** for the changes to take effect

5. **Verify:**
   - Your IP should appear in the list with status **"Active"** (green checkmark)

### Step 2: Check Your MongoDB Connection String

1. **Verify your `.env` file** in the `backend` directory has the correct format:
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/splitmate-ai
   ```

2. **Get a fresh connection string from Atlas:**
   - Go to MongoDB Atlas Dashboard
   - Click **"Database"** → **"Connect"**
   - Choose **"Connect your application"**
   - Copy the connection string
   - Replace `<password>` with your actual database password
   - Replace `<dbname>` with `splitmate-ai` (or your preferred database name)

3. **If your password has special characters**, URL-encode them:
   - `@` → `%40`
   - `#` → `%23`
   - `%` → `%25`
   - `&` → `%26`
   - `+` → `%2B`
   - `=` → `%3D`

### Step 3: Check Cluster Status

1. **Make sure your cluster is running:**
   - Go to MongoDB Atlas Dashboard
   - Click on your cluster
   - If it shows **"Paused"**, click **"Resume"**
   - Wait 1-2 minutes for it to start

### Step 4: Start the Backend Server

After completing Steps 1-3, start the backend:

```bash
cd backend
npm run dev
```

**You should see:**
```
✅ Connected to MongoDB
🚀 Server running on port 5000
```

If you still see errors, check the terminal output for the specific error message.

## 🧪 Test Your Connection

You can test your MongoDB connection before starting the server:

```bash
cd backend
node -e "require('dotenv').config(); const mongoose = require('mongoose'); mongoose.connect(process.env.MONGODB_URI).then(() => { console.log('✅ Connected to MongoDB!'); process.exit(0); }).catch(e => { console.error('❌ Error:', e.message); process.exit(1); })"
```

## ✅ Success Checklist

Before the backend will start, verify:
- [ ] MongoDB Atlas cluster is running (not paused)
- [ ] Your IP address is whitelisted in Network Access
- [ ] `.env` file exists in `backend` directory
- [ ] `MONGODB_URI` in `.env` is correct and has no quotes
- [ ] Password in connection string is URL-encoded (if it has special characters)
- [ ] Database user exists and credentials are correct

## 🆘 Still Not Working?

1. **Check the exact error message** in the terminal when you run `npm run dev`
2. **Double-check your connection string** format
3. **Try creating a new database user** with a simple password (no special characters)
4. **Verify your MongoDB Atlas account** is active and not suspended

Once MongoDB connects successfully, your backend will start and the frontend errors will disappear!

