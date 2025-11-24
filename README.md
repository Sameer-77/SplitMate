# SplitMate AI - AI Powered Group Expense Tracker

A modern, full-stack MERN application for tracking group expenses with AI-powered features. Similar to Splitwise, but enhanced with ChatGPT integration for receipt parsing, summaries, settlement explanations, dispute resolution, and a chat assistant.

## 🚀 Features

### Core Features
- **User Authentication**: JWT-based login and registration
- **Group Management**: Create groups with unique 6-digit codes, join via code
- **Expense Tracking**: Add expenses with equal or custom splits
- **Balance Calculation**: Automatic calculation of who owes whom
- **Settlement Suggestions**: Minimum transaction algorithm for optimal settlements

### AI Features (Powered by OpenAI)
- **📸 Receipt Parsing**: Upload receipt images, AI extracts amount, date, items, and merchant
- **📊 AI Summary**: Natural language summaries of group expenses
- **💰 Settlement Explanation**: Friendly explanations of settlement transactions
- **⚖️ Dispute Resolver**: AI-powered fair resolution of expense disputes
- **💬 AI Chat Assistant**: Natural language commands to add expenses, get summaries, check balances

## 🛠 Tech Stack

### Backend
- **Node.js** with Express
- **MongoDB** with Mongoose
- **JWT** for authentication
- **OpenAI API** for AI features
- **Cloudinary** for image uploads
- **bcryptjs** for password hashing

### Frontend
- **React** with Vite
- **React Router** for navigation
- **Tailwind CSS** for styling
- **Axios** for API calls
- **React Hot Toast** for notifications

## 📦 Installation

### Prerequisites
- Node.js (v18 or higher)
- MongoDB Atlas account (or local MongoDB)
- OpenAI API key
- Cloudinary account (for receipt uploads)

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file (copy from `.env.example`):
```bash
cp .env.example .env
```

4. Configure environment variables in `.env`:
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

5. Start the backend server:
```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file (optional, defaults to `http://localhost:5000/api`):
```env
VITE_API_URL=http://localhost:5000/api
```

4. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

## 📁 Project Structure

```
SplitMate-AI/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── Group.js
│   │   ├── Expense.js
│   │   └── Settlement.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── groups.js
│   │   ├── expenses.js
│   │   └── ai.js
│   ├── middleware/
│   │   └── auth.js
│   ├── services/
│   │   └── aiService.js
│   ├── utils/
│   │   ├── groupCode.js
│   │   └── settlement.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   └── GroupPage.jsx
│   │   ├── utils/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Groups
- `POST /api/groups` - Create new group
- `POST /api/groups/join` - Join group using code
- `GET /api/groups` - Get user's groups
- `GET /api/groups/:id` - Get group details
- `GET /api/groups/:id/balances` - Get group balances and settlements

### Expenses
- `POST /api/expenses/groups/:groupId/expenses` - Create expense
- `GET /api/expenses/groups/:groupId/expenses` - Get group expenses
- `PUT /api/expenses/:id` - Update expense
- `DELETE /api/expenses/:id` - Delete expense

### AI Features
- `POST /api/ai/parse-receipt` - Parse receipt image
- `POST /api/ai/summary` - Generate group summary
- `POST /api/ai/suggest-settlement` - Get settlement explanation
- `POST /api/ai/resolve-dispute` - Resolve expense dispute
- `POST /api/ai/chat` - Process natural language command

## 🎯 Usage

1. **Register/Login**: Create an account or login with existing credentials
2. **Create Group**: Click "Create Group" and enter group name and currency
3. **Join Group**: Use the 6-digit group code to join existing groups
4. **Add Expenses**: Click "Add Expense" and fill in the details
   - Upload receipt for AI parsing (optional)
   - Choose equal or custom split
   - Select participants
5. **View Balances**: See who owes whom in the balances section
6. **AI Features**:
   - **AI Summary**: Get a natural language summary of expenses
   - **Settlement Explanation**: See friendly explanations of who should pay whom
   - **Dispute Resolver**: Describe a dispute and get AI-suggested resolution
   - **Chat Assistant**: Use natural language to add expenses or get information

## 🔧 Settlement Algorithm

The app uses a greedy algorithm to minimize the number of transactions:

1. Calculate net balance for each user
2. Separate creditors (positive balance) and debtors (negative balance)
3. Sort both lists by absolute amount
4. Pair largest creditor with largest debtor
5. Create settlement transaction for the smaller amount
6. Reduce both balances and repeat until all balances are zero

## 🌐 Deployment

### Backend (Render/Railway)
1. Push code to GitHub
2. Connect repository to Render/Railway
3. Set environment variables
4. Deploy

### Frontend (Vercel)
1. Push code to GitHub
2. Import project in Vercel
3. Set build command: `npm run build`
4. Set output directory: `dist`
5. Add environment variable: `VITE_API_URL`
6. Deploy

### Database
- Use MongoDB Atlas (free tier available)
- Update `MONGODB_URI` in backend environment variables

## 🔐 Environment Variables

### Backend
- `PORT` - Server port (default: 5000)
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT tokens
- `OPENAI_API_KEY` - OpenAI API key
- `CLOUDINARY_CLOUD_NAME` - Cloudinary cloud name
- `CLOUDINARY_API_KEY` - Cloudinary API key
- `CLOUDINARY_API_SECRET` - Cloudinary API secret

### Frontend
- `VITE_API_URL` - Backend API URL (default: http://localhost:5000/api)

## 📝 Notes

- Ensure all environment variables are set before running
- OpenAI API requires credits (pay-as-you-go)
- Cloudinary free tier includes 25GB storage
- JWT tokens expire after 7 days
- Group codes are 6-digit numeric codes

## 🤝 Contributing

This is a complete project implementation. Feel free to fork and customize for your needs.

## 📄 License

This project is open source and available for personal and commercial use.

---

**Built with ❤️ using MERN Stack and OpenAI**

