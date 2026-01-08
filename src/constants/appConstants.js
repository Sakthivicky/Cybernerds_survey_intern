// Application Constants
export const APP_CONFIG = {
  NAME: 'Cybernerds',
  VERSION: '1.0.0',
  DESCRIPTION: 'Create surveys and collect valuable insights',
  COMPANY_NAME: 'Cybernerds',
};

export const ROUTES = {
  DOMAIN: '/domain',
  LOGIN: '/login',
  HOME: '/',
};

export const FORM_FIELDS = {
  COMPANY_NAME: 'companyName',
  INDUSTRY: 'industry',
  COMPANY_SIZE: 'companySize',
  CONTACT_NAME: 'contactName',
  EMAIL: 'email',
  PRIMARY_LOCATION: 'primaryLocation',
  PHONE: 'phone',
  TARGET_AUDIENCE: 'targetAudience',
};

export const INDUSTRY_OPTIONS = [
  { value: '', label: 'Select an industry' },
  { value: 'Technology', label: 'Technology' },
  { value: 'Healthcare', label: 'Healthcare' },
  { value: 'Finance', label: 'Finance' },
  { value: 'Education', label: 'Education' },
  { value: 'Retail', label: 'Retail' },
  { value: 'Manufacturing', label: 'Manufacturing' },
  { value: 'Other', label: 'Other' },
];

export const COMPANY_SIZE_OPTIONS = [
  { value: '', label: 'Select company size' },
  { value: '1-10', label: '1-10 employees' },
  { value: '11-50', label: '11-50 employees' },
  { value: '51-200', label: '51-200 employees' },
  { value: '201-1000', label: '201-1000 employees' },
  { value: '1000+', label: '1000+ employees' },
];

export const URL_CONFIG = {
  BASE_URL: 'https://survey.company.com/',
  RANDOM_LENGTH: 8,
  CHARACTERS: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789',
};

export const MESSAGES = {
  LOADING: 'Loading...',
  WELCOME: 'Welcome to Survey App',
  WELCOME_BACK: 'Welcome back',
  URL_COPIED: 'URL copied to clipboard!',
  URL_COPY_FAILED: 'Failed to copy URL',
  COMPANY_INFO_SAVED: 'Company information saved successfully!',
  SIGN_IN: 'Sign In',
  SIGN_UP: 'Sign Up',
  SIGN_OUT: 'Sign Out',
  GENERATE_URL: 'Generate Random URL',
  COPY_URL: 'Copy URL',
  SAVE_COMPANY_INFO: 'Save Company Information',
  DARK_MODE: 'Dark',
  LIGHT_MODE: 'Light',
};

export const FORM_PLACEHOLDERS = {
  COMPANY_NAME: 'Enter your company name',
  CONTACT_NAME: 'Enter contact name',
  EMAIL: 'Enter email address',
  PRIMARY_LOCATION: 'Enter primary location',
  PHONE: 'Enter local number',
  TARGET_AUDIENCE: 'Describe your target audience...',
};
