import React, { useState, useEffect } from 'react';
import { VaultState, Credential } from './types';
import * as CryptoService from './services/crypto';
import VaultDashboard from './components/VaultDashboard';
import NeoButton from './components/ui/NeoButton';
import NeoInput from './components/ui/NeoInput';
import NeoCard from './components/ui/NeoCard';
import { Lock, Unlock, Shield, Database } from 'lucide-react';

const App: React.FC = () => {
  const [vaultState, setVaultState] = useState<VaultState>({
    isSetup: false,
    isUnlocked: false,
    credentials: [],
  });

  const [masterPassword, setMasterPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  // Initial check
  useEffect(() => {
    const exists = CryptoService.vaultExists();
    setVaultState(prev => ({ ...prev, isSetup: exists }));
    setLoading(false);
  }, []);

  const handleSetup = (e: React.FormEvent) => {
    e.preventDefault();
    if (masterPassword.length < 4) {
      setError("Password too short.");
      return;
    }
    if (masterPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    
    // Create empty vault
    CryptoService.saveVault([], masterPassword);
    setVaultState({
      isSetup: true,
      isUnlocked: true,
      credentials: [],
    });
    setMasterPassword(''); // Clear from state for security
    setConfirmPassword('');
  };

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    const data = CryptoService.loadVault(masterPassword);
    
    if (data === null) {
      setError("Invalid Password. Access Denied.");
      return;
    }

    setVaultState({
      isSetup: true,
      isUnlocked: true,
      credentials: data,
    });
  };
  
  // We need to store the active key to save updates
  const [activeKey, setActiveKey] = useState<string | null>(null);

  const handleUnlockWithKey = (e: React.FormEvent) => {
    e.preventDefault();
    const data = CryptoService.loadVault(masterPassword);
    if (data === null) {
      setError("Incorrect Password");
      return;
    }
    setActiveKey(masterPassword);
    setVaultState({ isSetup: true, isUnlocked: true, credentials: data });
    setMasterPassword('');
    setError('');
  };

  const handleAddCredential = (newCred: Omit<Credential, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (!activeKey) return;
    const cred: Credential = {
      ...newCred,
      id: CryptoService.generateId(),
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    const newCredentials = [...vaultState.credentials, cred];
    CryptoService.saveVault(newCredentials, activeKey);
    setVaultState(prev => ({ ...prev, credentials: newCredentials }));
  };

  const handleDeleteCredential = (id: string) => {
    if (!activeKey) return;
    const newCredentials = vaultState.credentials.filter(c => c.id !== id);
    CryptoService.saveVault(newCredentials, activeKey);
    setVaultState(prev => ({ ...prev, credentials: newCredentials }));
  };

  const handleUpdateCredential = (updatedCred: Credential) => {
    if (!activeKey) return;
    const newCredentials = vaultState.credentials.map(c => c.id === updatedCred.id ? updatedCred : c);
    CryptoService.saveVault(newCredentials, activeKey);
    setVaultState(prev => ({ ...prev, credentials: newCredentials }));
  };

  const handleLock = () => {
    setVaultState(prev => ({ ...prev, isUnlocked: false, credentials: [] }));
    setActiveKey(null);
    setMasterPassword('');
  };

  const handleReset = () => {
    if(window.confirm("Are you sure? This will delete all your passwords permanently.")) {
        localStorage.removeItem('neovault_data');
        window.location.reload();
    }
  }

  if (loading) return <div className="min-h-screen bg-[#F4F1EA] flex items-center justify-center font-bold text-2xl">Initializing NeoVault...</div>;

  // Render Dashboard
  if (vaultState.isUnlocked) {
    return (
      <div className="min-h-screen bg-[#F4F1EA]">
        <VaultDashboard 
          credentials={vaultState.credentials} 
          onAdd={handleAddCredential}
          onDelete={handleDeleteCredential}
          onUpdate={handleUpdateCredential}
          onLock={handleLock}
        />
      </div>
    );
  }

  // Render Setup or Unlock
  return (
    <div className="min-h-screen bg-[#F4F1EA] flex flex-col items-center justify-center p-4">
      <div className="mb-8 text-center">
        <div className="bg-black text-white p-4 inline-block mb-4 shadow-[8px_8px_0px_0px_rgba(168,85,247,1)]">
          <Shield size={48} />
        </div>
        <h1 className="text-5xl font-black uppercase tracking-tighter mb-2 text-black">NeoVault</h1>
        <p className="font-bold text-gray-800">Local Encrypted Storage</p>
      </div>

      <NeoCard className="w-full max-w-md animate-in slide-in-from-bottom-4 duration-500">
        {!vaultState.isSetup ? (
          <form onSubmit={handleSetup} className="space-y-6">
            <div className="text-center space-y-2 mb-6">
              <h2 className="text-2xl font-bold uppercase text-black">Create Master Key</h2>
              <p className="text-sm text-gray-700 font-medium">This password encrypts your local data. <br/> <span className="text-red-600 font-black">Do not lose it. It cannot be recovered.</span></p>
            </div>
            
            <NeoInput 
              label="Master Password" 
              type="password" 
              value={masterPassword} 
              onChange={e => setMasterPassword(e.target.value)} 
              placeholder="••••••••"
              required
            />
            <NeoInput 
              label="Confirm Password" 
              type="password" 
              value={confirmPassword} 
              onChange={e => setConfirmPassword(e.target.value)} 
              placeholder="••••••••"
              required
            />
            
            {error && <div className="bg-red-100 border-2 border-red-500 text-red-700 p-2 font-bold text-sm text-center">{error}</div>}
            
            <NeoButton type="submit" fullWidth variant="green">
               <Database className="mr-2" /> Initialize Vault
            </NeoButton>
          </form>
        ) : (
          <form onSubmit={handleUnlockWithKey} className="space-y-6">
            <div className="text-center space-y-2 mb-6">
              <h2 className="text-2xl font-bold uppercase text-black">Unlock Vault</h2>
              <p className="text-sm text-gray-700 font-medium">Enter your master key to decrypt.</p>
            </div>

            <NeoInput 
              label="Master Password" 
              type="password" 
              value={masterPassword} 
              onChange={e => setMasterPassword(e.target.value)} 
              placeholder="••••••••"
              required
            />

            {error && <div className="bg-red-100 border-2 border-red-500 text-red-700 p-2 font-bold text-sm text-center">{error}</div>}

            <NeoButton type="submit" fullWidth variant="purple">
               <Unlock className="mr-2" /> Decrypt & Access
            </NeoButton>
            
            <div className="pt-4 border-t-2 border-dashed border-gray-400 text-center">
                <button type="button" onClick={handleReset} className="text-xs text-red-600 font-bold hover:underline tracking-wide">
                    RESET VAULT (DELETES ALL DATA)
                </button>
            </div>
          </form>
        )}
      </NeoCard>
      
      <div className="mt-8 text-xs font-bold text-gray-600 uppercase tracking-widest">
        Encrypted with AES-256 • Stored Locally
      </div>
    </div>
  );
};

export default App;