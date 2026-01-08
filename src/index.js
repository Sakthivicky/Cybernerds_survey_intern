import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import { AuthKitProvider } from '@workos-inc/authkit-react';

const root = ReactDOM.createRoot(document.getElementById('root'));

root.render(
  <React.StrictMode>
    <AuthKitProvider
      clientId={process.env.REACT_APP_WORKOS_CLIENT_ID}
      redirectUri={
        typeof window !== 'undefined' && window.location && window.location.origin
          ? window.location.origin
          : (process.env.REACT_APP_WORKOS_REDIRECT_URI || 'http://localhost:3000')
      }
    >
      <App />
    </AuthKitProvider>
  </React.StrictMode>
);

reportWebVitals();
