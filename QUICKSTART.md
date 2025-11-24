# Quick Start Guide - SplitMate AI

## 🚀 Getting Started in 5 Minutes

### Step 1: Backend Setup

```bash
cd backend
npm install
```

Create `.env` file:
```env
PORT=5000
MONGODB_URI=your-mongodb-connection-string
JWT_SECRET=your-secret-key
OPENAI_API_KEY=your-openai-key
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
NODE_ENV=development
```

Start backend:
```bash
npm run dev
```

### Step 2: Frontend Setup

```bash
cd frontend
npm install
```

Start frontend:
```bash
npm run dev
```

### Step 3: Access the App

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## 📋 Getting API Keys

### MongoDB Atlas (Free)
1. Go to https://www.mongodb.com/cloud/atlas
2. Create free cluster
3. Get connection string
4. Replace `<password>` with your password

### OpenAI API
1. Go to https://platform.openai.com
2. Create account
3. Get API key from API Keys section
4. Add credits to your account

### Cloudinary (Free)
1. Go to https://cloudinary.com
2. Sign up for free account
3. Get credentials from Dashboard

## ✅ Test the App

1. Register a new account
2. Create a group
3. Add an expense
4. Try AI features (receipt parsing, summary, etc.)

## 🐛 Troubleshooting

**Backend won't start:**
- Check MongoDB connection string
- Ensure all environment variables are set
- Check if port 5000 is available

**Frontend won't connect:**
- Ensure backend is running
- Check `VITE_API_URL` in frontend `.env`
- Check browser console for errors

**AI features not working:**
- Verify OpenAI API key is correct
- Check if you have API credits
- Check backend logs for errors

## 📚 Next Steps

- Read full README.md for detailed documentation
- Customize the UI colors in `tailwind.config.js`
- Add more categories in expense form
- Deploy to production (see README.md)

