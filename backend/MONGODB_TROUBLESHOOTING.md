# MongoDB Connection Troubleshooting

## Common MongoDB Connection Errors

### 1. **IP Whitelist Issue (Most Common)**

MongoDB Atlas blocks connections from IPs not in the whitelist.

**Fix:**
1. Go to MongoDB Atlas Dashboard
2. Click "Network Access" in the left sidebar
3. Click "Add IP Address"
4. Click "Allow Access from Anywhere" (for development) OR add your current IP
5. Wait 1-2 minutes for changes to take effect

### 2. **Password with Special Characters**

If your password has special characters like `@`, `#`, `%`, etc., they need to be URL-encoded.

**Example:**
- Password: `my@pass#123`
- Encoded: `my%40pass%23123`

**Common encodings:**
- `@` → `%40`
- `#` → `%23`
- `%` → `%25`
- `&` → `%26`
- `+` → `%2B`
- `=` → `%3D`

**Or:** Change your MongoDB password to one without special characters.

### 3. **Connection String Format**

Your connection string should look like:
```
mongodb+srv://username:password@cluster.mongodb.net/database-name
```

**Check:**
- No spaces in the connection string
- Username and password are correct
- Cluster name is correct
- Database name is correct (or leave it out to use default)

### 4. **MongoDB Atlas Cluster Paused**

Free tier clusters pause after 1 hour of inactivity.

**Fix:**
1. Go to MongoDB Atlas Dashboard
2. Click on your cluster
3. Click "Resume" if it's paused
4. Wait 1-2 minutes for it to start

### 5. **Database User Not Created**

Make sure you've created a database user in MongoDB Atlas.

**Fix:**
1. Go to MongoDB Atlas Dashboard
2. Click "Database Access" in the left sidebar
3. Click "Add New Database User"
4. Create a user with username and password
5. Give it "Read and write to any database" permissions

### 6. **Connection String in .env File**

Make sure your `.env` file:
- Is in the `backend` directory
- Has no quotes around the MONGODB_URI value
- Has no spaces before/after the `=` sign

**Correct:**
```env
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/dbname
```

**Wrong:**
```env
MONGODB_URI="mongodb+srv://user:pass@cluster.mongodb.net/dbname"
MONGODB_URI = mongodb+srv://user:pass@cluster.mongodb.net/dbname
```

## Testing Your Connection

You can test your MongoDB connection string directly:

```bash
# In backend directory
node -e "require('dotenv').config(); const mongoose = require('mongoose'); mongoose.connect(process.env.MONGODB_URI).then(() => console.log('✅ Connected')).catch(e => console.error('❌ Error:', e.message))"
```

## Quick Checklist

- [ ] MongoDB Atlas cluster is running (not paused)
- [ ] IP address is whitelisted in Network Access
- [ ] Database user exists and credentials are correct
- [ ] Password is URL-encoded if it has special characters
- [ ] Connection string format is correct
- [ ] .env file is in the backend directory
- [ ] .env file has no syntax errors

## Still Having Issues?

1. Check the exact error message in the terminal
2. Verify your connection string matches the format above
3. Try creating a new database user with a simple password
4. Make sure your MongoDB Atlas account is active

