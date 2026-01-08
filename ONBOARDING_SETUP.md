# CyberNerds Survey - Onboarding Dashboard Setup

This document explains how to set up and use the new WorkOS-integrated onboarding dashboard for the CyberNerds Survey application.

## Overview

The onboarding dashboard provides a smooth, logical flow for authenticated users:
1. **Authenticate** → WorkOS authentication
2. **Identify client** → Check if first-time user, create client record
3. **Choose focus areas** → Select one or more focus areas (Web Development, Mobile App, etc.)
4. **Answer tailored questions** → Dynamic questions based on selected focus areas
5. **Confirm completion** → Summary and next steps

## Features

### 🔐 WorkOS Integration
- Seamless authentication with WorkOS
- Automatic client identification and creation
- First-time user detection
- Organization-based user management

### 🎯 Focus Area Selection
- 8 predefined focus areas:
  - Web Development
  - Mobile App
  - Cloud Infrastructure
  - AI/ML Solutions
  - DevOps
  - Cybersecurity
  - Data Analytics
  - UI/UX Design
- Multi-select capability
- Visual selection interface

### 📝 Dynamic Question Flow
- Questions filtered by selected focus areas
- Step-by-step form with progress tracking
- Multiple question types:
  - Text input
  - Textarea
  - Select dropdown
  - Radio buttons
  - Checkboxes
  - Number input
  - Email input
  - URL input
- Real-time validation
- Answer persistence (prevents duplicates)

### ✅ Completion Flow
- Summary of collected information
- Next steps explanation
- Option to review/edit answers
- Start new session capability

## Database Models

### Client Model
```javascript
{
  workosUserId: String (unique),
  workosOrganizationId: String,
  email: String,
  firstName: String,
  lastName: String,
  focusAreas: [String],
  onboardingStatus: String,
  isFirstTime: Boolean,
  lastLogin: Date
}
```

### Question Model
```javascript
{
  questionId: String (unique),
  question: String,
  questionType: String,
  focusAreas: [String],
  options: [Object],
  validation: Object,
  category: String,
  priority: Number,
  displayOrder: Number
}
```

### ClientAnswer Model
```javascript
{
  clientId: ObjectId,
  questionId: String,
  answer: Mixed,
  answeredAt: Date,
  sessionId: String,
  isValid: Boolean
}
```

## API Endpoints

### Client Management
- `POST /api/clients/auth/callback` - WorkOS authentication callback
- `GET /api/clients/:clientId` - Get client details
- `PUT /api/clients/:clientId/focus-areas` - Update focus areas
- `POST /api/clients/:clientId/complete-onboarding` - Complete onboarding

### Questions & Answers
- `GET /api/clients/:clientId/questions` - Get questions for client's focus areas
- `POST /api/clients/:clientId/answers` - Submit answer (upsert)
- `GET /api/clients/:clientId/answers` - Get client's answers

## Setup Instructions

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Configure Environment
Make sure your `backend/config.js` has the correct MongoDB URI and other settings.

### 3. Seed Sample Questions
```bash
cd backend
node seed-questions.js
```

This will populate the database with sample questions for all focus areas.

### 4. Start the Backend Server
```bash
cd backend
npm start
```

### 5. Start the Frontend
```bash
npm start
```

## Component Structure

```
src/components/
├── pages/
│   └── OnboardingDashboard.js          # Main onboarding container
├── onboarding/
│   ├── FocusAreaSelection.js           # Focus area selection step
│   ├── QuestionFlow.js                 # Dynamic question form
│   └── OnboardingComplete.js          # Completion summary
└── common/
    └── LoadingSpinner.js               # Loading states
```

## Usage Flow

### 1. Authentication
When a user authenticates through WorkOS, they are redirected to the onboarding dashboard.

### 2. Client Identification
The system checks if the user exists in the database:
- **New user**: Creates a new client record with `isFirstTime: true`
- **Existing user**: Updates last login and sets `isFirstTime: false`

### 3. Focus Area Selection
For first-time users or users without focus areas:
- Display 8 focus area cards
- Allow multi-selection
- Save selections to database
- Update onboarding status to `focus_areas_selected`

### 4. Question Flow
Based on selected focus areas:
- Fetch relevant questions from database
- Exclude already answered questions
- Display step-by-step form
- Real-time answer validation
- Immediate answer persistence

### 5. Completion
After all questions are answered:
- Show completion summary
- Update onboarding status to `completed`
- Display next steps
- Provide options to review or start new session

## Customization

### Adding New Focus Areas
1. Update the `availableFocusAreas` array in `OnboardingDashboard.js`
2. Add corresponding questions in `seed-questions.js`
3. Update the enum in the `Client` model

### Adding New Question Types
1. Extend the `questionType` enum in the `Question` model
2. Add rendering logic in `QuestionFlow.js`
3. Update validation rules as needed

### Styling
All components use the theme context for consistent styling. Modify `ThemeContext.js` to change colors and styling.

## Error Handling

The system includes comprehensive error handling:
- Network errors during API calls
- Validation errors for form inputs
- Database connection issues
- Authentication failures

All errors are displayed to the user with appropriate retry options.

## Performance Considerations

- Questions are fetched only once per session
- Answers are persisted immediately to prevent data loss
- Duplicate prevention through database constraints
- Efficient querying with proper indexing

## Security

- WorkOS handles authentication securely
- Client data is isolated by organization
- Input validation on both frontend and backend
- No sensitive data stored in client-side state

## Troubleshooting

### Common Issues

1. **Questions not loading**: Check if database is seeded with sample questions
2. **Authentication errors**: Verify WorkOS configuration
3. **Answer not saving**: Check database connection and API endpoints
4. **Styling issues**: Verify theme context is properly configured

### Debug Mode
Enable debug logging by setting `NODE_ENV=development` in your environment variables.

## Future Enhancements

- Question branching based on previous answers
- Progress saving and resume capability
- Advanced analytics and reporting
- Integration with CRM systems
- Multi-language support
- Advanced question types (file upload, date picker, etc.)
