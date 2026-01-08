import { URL_CONFIG } from '../constants/appConstants';

/**
 * Generates a random URL for surveys
 * @returns {string} A randomly generated survey URL
 */
export const generateRandomUrl = () => {
  const { BASE_URL, RANDOM_LENGTH, CHARACTERS } = URL_CONFIG;
  let randomString = '';
  
  for (let i = 0; i < RANDOM_LENGTH; i++) {
    randomString += CHARACTERS.charAt(Math.floor(Math.random() * CHARACTERS.length));
  }
  
  return `${BASE_URL}${randomString}`;
};

/**
 * Copies text to clipboard
 * @param {string} text - Text to copy
 * @returns {Promise<boolean>} Success status
 */
export const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    console.error('Failed to copy to clipboard:', error);
    return false;
  }
};
