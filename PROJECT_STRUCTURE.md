# Survey Management System - Project Structure

## 📁 Directory Structure

```
src/
├── components/
│   ├── common/                 # Reusable UI components
│   │   ├── LoadingSpinner.js   # Loading indicator component
│   │   ├── SurveyUrlGenerator.js # URL generation and copying
│   │   └── ThemeToggle.js      # Dark/Light theme toggle
│   ├── forms/                  # Form components
│   │   └── CompanyInformationForm.js # Company data collection form
│   ├── layout/                 # Layout components
│   │   ├── AppHeader.js        # Application header with navigation
│   │   └── WelcomePage.js      # Landing page for unauthenticated users
│   └── pages/                  # Page components
│       └── SurveyDashboard.js  # Main dashboard page
├── constants/
│   └── appConstants.js         # Application constants and configuration
├── contexts/
│   └── ThemeContext.js         # Theme management context
├── utils/
│   ├── formValidation.js       # Form validation utilities
│   └── urlGenerator.js         # URL generation and clipboard utilities
├── App.js                      # Main application component
├── index.js                    # Application entry point
├── index.css                   # Global styles
└── .env                        # Frontend environment variables
```

## 🏗️ Architecture Overview

### Component Organization
- **Common Components**: Reusable UI elements used across the application
- **Form Components**: Specialized form handling components
- **Layout Components**: Structural components for page layout
- **Page Components**: Complete page implementations

### Key Features
- **Theme System**: Complete dark/light mode with persistent preferences
- **Form Validation**: Client-side validation with error handling
- **URL Generation**: Random survey URL generation with clipboard functionality
- **Responsive Design**: Mobile-friendly responsive layout
- **Error Handling**: Comprehensive error handling and user feedback

### Naming Conventions
- **Components**: PascalCase (e.g., `SurveyDashboard`)
- **Files**: PascalCase for components, camelCase for utilities
- **Constants**: SCREAMING_SNAKE_CASE (e.g., `APP_CONFIG`)
- **Functions**: camelCase (e.g., `generateRandomUrl`)

## 🎨 Theme System
- Centralized theme management through React Context
- Persistent theme preferences in localStorage
- Smooth transitions between themes
- Comprehensive color palette for both light and dark modes

## 📝 Form Management
- Centralized form validation logic
- Real-time error feedback
- Consistent styling across all form elements
- Accessibility features (focus states, keyboard navigation)

## 🔧 Utilities
- **URL Generation**: Secure random URL generation
- **Clipboard API**: Modern clipboard functionality with fallbacks
- **Form Validation**: Reusable validation functions
- **Constants**: Centralized configuration management
- **Environment Variables**: `.env` for frontend configuration (WorkOS, API URLs)

## 🚀 Getting Started
1. Install dependencies: `npm install`
2. Start development server: `npm start`
3. Open browser to `http://localhost:3000`

## 📦 Dependencies
- React 19.2.0
- React Router DOM (for navigation)
- WorkOS AuthKit (for authentication)
- No additional UI libraries (custom styling)

## 🎯 Best Practices Implemented
- Component composition over inheritance
- Separation of concerns (UI, logic, data)
- Consistent error handling
- Accessibility considerations
- Performance optimizations (React.memo where applicable)
- Clean code principles
- Company-standard naming conventions

## 🏗️ System Architecture

```mermaid
flowchart TD

subgraph Frontend[Frontend - React]
    UI[UI Components]
    Router[React Router]
    AuthClient[Auth Client]
    APIClient[API Utilities]
end

subgraph Backend[Backend - Node.js / Express]
    APIGateway[API Routes]
    AuthMiddleware[Auth Middleware]
    Controllers[Controllers]
    Models[Mongoose Models]
end

subgraph Database[Data Storage]
    MongoDB[(MongoDB)]
end

subgraph External[External Services]
    WorkOS[WorkOS Auth]
end

User[User / Client]

User --> UI
UI --> Router

UI -.-> AuthClient
AuthClient <-->|OIDC| WorkOS

UI --> APIClient
APIClient --> APIGateway

APIGateway --> AuthMiddleware
AuthMiddleware -.-> WorkOS

APIGateway --> Controllers
Controllers --> Models
Models <-->|Read / Write| MongoDB
```

