/**
 * Validates email format
 * @param {string} email - Email to validate
 * @returns {boolean} True if email is valid
 */
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validates phone number format (international format)
 * @param {string} phone - Phone number to validate
 * @returns {boolean} True if phone is valid
 */
const isValidPhone = (phone) => {
  // Remove all non-digit characters for validation
  const digitsOnly = phone.replace(/\D/g, '');
  // Phone should have between 10-15 digits
  return digitsOnly.length >= 10 && digitsOnly.length <= 15;
};

/**
 * Validates company form data
 * @param {Object} formData - Form data to validate
 * @returns {Object} Validation result with isValid and errors
 */
export const validateCompanyForm = (formData) => {
  const errors = {};
  
  if (!formData.companyName?.trim()) {
    errors.companyName = 'Company name is required';
  }
  
  if (!formData.industry) {
    errors.industry = 'Industry selection is required';
  }
  
  if (!formData.companySize) {
    errors.companySize = 'Company size selection is required';
  }
  
  if (!formData.contactName?.trim()) {
    errors.contactName = 'Contact name is required';
  }
  
  if (!formData.email?.trim()) {
    errors.email = 'Email address is required';
  } else if (!isValidEmail(formData.email)) {
    errors.email = 'Please enter a valid email address';
  }
  
  if (!formData.primaryLocation?.trim()) {
    errors.primaryLocation = 'Primary location is required';
  }
  
  // Phone is required and must be valid (E.164 style: includes country code)
  if (!formData.phone?.trim()) {
    errors.phone = 'Phone number is required';
  } else if (!isValidPhone(formData.phone)) {
    errors.phone = 'Please enter a valid phone number';
  }
  
  if (!formData.targetAudience?.trim()) {
    errors.targetAudience = 'Target audience is required';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};
