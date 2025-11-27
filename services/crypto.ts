// Wrapper for window.CryptoJS
const getCrypto = () => {
  if (typeof window !== 'undefined' && window.CryptoJS) {
    return window.CryptoJS;
  }
  throw new Error("CryptoJS not loaded");
};

const VAULT_KEY = 'neovault_data';

export const saveVault = (data: any[], masterKey: string) => {
  const CryptoJS = getCrypto();
  const jsonString = JSON.stringify(data);
  const encrypted = CryptoJS.AES.encrypt(jsonString, masterKey).toString();
  localStorage.setItem(VAULT_KEY, encrypted);
};

export const loadVault = (masterKey: string): any[] | null => {
  const CryptoJS = getCrypto();
  const encryptedData = localStorage.getItem(VAULT_KEY);
  
  if (!encryptedData) return [];

  try {
    const bytes = CryptoJS.AES.decrypt(encryptedData, masterKey);
    const decryptedString = bytes.toString(CryptoJS.enc.Utf8);
    
    if (!decryptedString) {
      // If decryption yields empty string, the key is likely wrong
      return null;
    }
    
    return JSON.parse(decryptedString);
  } catch (e) {
    console.error("Failed to decrypt vault", e);
    return null;
  }
};

export const vaultExists = (): boolean => {
  return !!localStorage.getItem(VAULT_KEY);
};

export const generateId = (): string => {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
};

export const checkPasswordStrength = (password: string): 'Weak' | 'Medium' | 'Strong' => {
  if (password.length < 8) return 'Weak';
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNum = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);
  
  const score = [hasUpper, hasLower, hasNum, hasSpecial].filter(Boolean).length;
  
  if (password.length >= 12 && score >= 3) return 'Strong';
  if (password.length >= 8 && score >= 2) return 'Medium';
  return 'Weak';
};