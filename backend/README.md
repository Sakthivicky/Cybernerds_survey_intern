# CyberNerds Survey Backend API

A Node.js/Express backend API for storing and managing survey results in MongoDB.

## Features

- **Survey Management**: Create, read, update, and delete surveys
- **Response Storage**: Store survey responses with timestamps
- **Company Information**: Manage company data associated with surveys
- **Statistics**: Get overview statistics and analytics
- **MongoDB Integration**: Robust data persistence with Mongoose ODM

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file in the backend directory:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/cybernerds_survey
NODE_ENV=development
```

3. Make sure MongoDB is running on your system

## Running the Server

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The server will start on `http://localhost:5000`

## API Endpoints

### Health Check
- `GET /api/health` - Check if the API is running

### Surveys
- `POST /api/surveys` - Create a new survey
- `GET /api/surveys` - Get all surveys (with pagination)
- `GET /api/surveys/:id` - Get survey by ID
- `GET /api/surveys/url/:surveyUrl` - Get survey by URL
- `POST /api/surveys/:id/responses` - Add response to survey
- `PUT /api/surveys/:id/status` - Update survey status
- `DELETE /api/surveys/:id` - Delete survey

### Companies
- `GET /api/companies` - Get all companies (with pagination)
- `GET /api/companies/:id` - Get company by ID
- `GET /api/companies/search/:name` - Search companies by name
- `PUT /api/companies/:id` - Update company information
- `GET /api/companies/stats/overview` - Get company statistics

## Data Models

### Survey Model
```javascript
{
  surveyUrl: String (unique),
  companyInfo: {
    companyName: String,
    industry: String,
    companySize: String,
    mainProducts: String,
    targetMarket: String,
    businessGoals: String
  },
  responses: [{
    questionId: String,
    question: String,
    answer: Mixed,
    responseTime: Date
  }],
  createdAt: Date,
  updatedAt: Date,
  status: String (active/inactive/completed),
  totalResponses: Number
}
```

### Company Model
```javascript
{
  companyName: String (unique),
  industry: String,
  companySize: String,
  mainProducts: String,
  targetMarket: String,
  businessGoals: String,
  contactInfo: {
    email: String,
    phone: String,
    website: String
  },
  createdAt: Date,
  updatedAt: Date,
  status: String (active/inactive),
  surveys: [ObjectId] // References to Survey documents
}
```

## Example Usage

### Create a Survey
```bash
curl -X POST http://localhost:5000/api/surveys \
  -H "Content-Type: application/json" \
  -d '{
    "surveyUrl": "https://survey.company.com/abc123",
    "companyInfo": {
      "companyName": "Tech Corp",
      "industry": "Technology",
      "companySize": "51-200",
      "mainProducts": "Software Solutions",
      "targetMarket": "Enterprise Clients",
      "businessGoals": "Digital Transformation"
    }
  }'
```

### Add Response to Survey
```bash
curl -X POST http://localhost:5000/api/surveys/SURVEY_ID/responses \
  -H "Content-Type: application/json" \
  -d '{
    "questionId": "q1",
    "question": "How satisfied are you with our service?",
    "answer": "Very satisfied"
  }'
```

## Environment Variables

- `PORT` - Server port (default: 5000)
- `MONGODB_URI` - MongoDB connection string
- `NODE_ENV` - Environment (development/production)

## Dependencies

- **express** - Web framework
- **mongoose** - MongoDB ODM
- **cors** - Cross-origin resource sharing
- **dotenv** - Environment variable management

## Development Dependencies

- **nodemon** - Auto-restart server during development
