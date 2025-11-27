export interface Credential {
  id: string;
  siteName: string;
  siteUrl: string;
  username: string;
  password: string; // Decrypted in memory
  icon?: string; // Base64 encoded image
  category?: string;
  createdAt: number;
  updatedAt: number;
}

export interface VaultState {
  isSetup: boolean;
  isUnlocked: boolean;
  credentials: Credential[];
}

export enum VaultActionType {
  SET_CREDENTIALS = 'SET_CREDENTIALS',
  ADD_CREDENTIAL = 'ADD_CREDENTIAL',
  UPDATE_CREDENTIAL = 'UPDATE_CREDENTIAL',
  DELETE_CREDENTIAL = 'DELETE_CREDENTIAL',
  LOCK_VAULT = 'LOCK_VAULT',
  UNLOCK_VAULT = 'UNLOCK_VAULT',
  RESET_VAULT = 'RESET_VAULT',
}

export type ThemeColor = 'pink' | 'green' | 'yellow' | 'blue' | 'purple';

declare global {
  interface Window {
    CryptoJS: any;
  }
}