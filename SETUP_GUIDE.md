# CyberNerds Survey - Setup Guide

## Quick Setup for Development

### Option 1: Using MongoDB Atlas (Recommended)

1. **Create a free MongoDB Atlas account** at [mongodb.com/atlas](https://mongodb.com/atlas)
2. **Create a new cluster** (free tier is sufficient)
3. **Get your connection string** from Atlas dashboard
4. **Create a `.env` file** in the `backend` folder:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/cybernerds_survey
```

### Option 2: Local MongoDB Installation

1. **Install MongoDB Community Server** from [mongodb.com/try/download/community](https://mongodb.com/try/download/community)
2. **Start MongoDB service**:
   - Windows: Run `mongod` in command prompt
   - macOS: `brew services start mongodb-community`
   - Linux: `sudo systemctl start mongod`

3. **Create a `.env` file** in the `backend` folder:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/cybernerds_survey
```

## Setup Steps

### 1. Install Dependencies
```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies (from project root)
cd ..
npm install
```

### 2. Configure Environment
**Backend Configuration:**
Create `backend/.env` file with your MongoDB URI (see options above).

**Frontend Configuration:**
Create a `.env` file in the project root directory:
```env
REACT_APP_WORKOS_CLIENT_ID="WorkOS - - Id"
REACT_APP_WORKOS_REDIRECT_URI=http://localhost:3000
```

### 3. Seed the Database
```bash
cd backend
node seed-questions.js
```

### 4. Start the Backend Server
```bash
cd backend
npm start
```

### 5. Start the Frontend (in a new terminal)
```bash
npm start
```

## Troubleshooting

### MongoDB Connection Issues
- **Error**: `connect ECONNREFUSED ::1:27017`
- **Solution**: MongoDB is not running. Use MongoDB Atlas or start local MongoDB service.

### Backend Server Issues
- **Error**: `Failed to authenticate client`
- **Solution**: Make sure backend server is running on port 5000

### CORS Issues
- **Error**: CORS policy blocks requests
- **Solution**: Backend includes CORS middleware, but ensure both servers are running

## Development Workflow

1. **Start MongoDB** (Atlas or local)
2. **Start Backend**: `cd backend && npm start`
3. **Start Frontend**: `npm start` (in project root)
4. **Access Application**: `http://localhost:3000`

## Production Deployment

For production deployment:
1. Use MongoDB Atlas (production cluster)
2. Set up proper environment variables
3. Configure WorkOS for authentication
4. Deploy to your preferred hosting platform

## Need Help?

If you encounter issues:
1. Check that MongoDB is running and accessible
2. Verify backend server is running on port 5000
3. Check browser console for JavaScript errors
4. Check backend console for server errors
