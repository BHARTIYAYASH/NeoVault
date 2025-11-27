import React, { useState, useRef, useMemo } from 'react';
import { Credential } from '../types';
import NeoCard from './ui/NeoCard';
import NeoButton from './ui/NeoButton';
import NeoInput from './ui/NeoInput';
import NeoTooltip from './ui/NeoTooltip';
import { Search, Plus, Copy, Eye, EyeOff, Trash2, Edit2, Key, Sparkles, HelpCircle, Mic, Square, ChevronDown } from 'lucide-react';
import StatsChart from './StatsChart';
import { checkPasswordStrength } from '../services/crypto';
import { generateAppIcon, parseVoiceCredential } from '../services/ai';

interface VaultDashboardProps {
  credentials: Credential[];
  onAdd: (c: Omit<Credential, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onDelete: (id: string) => void;
  onUpdate: (c: Credential) => void;
  onLock: () => void;
}

const VaultDashboard: React.FC<VaultDashboardProps> = ({ credentials, onAdd, onDelete, onUpdate, onLock }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Form State
  const [siteName, setSiteName] = useState('');
  const [siteUrl, setSiteUrl] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [category, setCategory] = useState('');
  const [generatedIcon, setGeneratedIcon] = useState<string | undefined>(undefined);
  const [isGeneratingIcon, setIsGeneratingIcon] = useState(false);

  // Recording State
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessingVoice, setIsProcessingVoice] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const [visiblePasswords, setVisiblePasswords] = useState<Set<string>>(new Set());

  // Calculate unique categories for filter
  const uniqueCategories = useMemo(() => {
    const cats = new Set<string>();
    credentials.forEach(c => {
      cats.add(c.category || 'Uncategorized');
    });
    return ['All', ...Array.from(cats).sort()];
  }, [credentials]);

  const filtered = credentials.filter(c => {
    const matchesSearch = c.siteName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          c.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (c.category && c.category.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const itemCategory = c.category || 'Uncategorized';
    const matchesCategory = selectedCategory === 'All' || itemCategory === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  const togglePasswordVisibility = (id: string) => {
    const newSet = new Set(visiblePasswords);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setVisiblePasswords(newSet);
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const resetForm = () => {
    setSiteName('');
    setSiteUrl('');
    setUsername('');
    setPassword('');
    setCategory('');
    setGeneratedIcon(undefined);
    setEditingId(null);
  };

  const openAddModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const openEditModal = (c: Credential) => {
    setSiteName(c.siteName);
    setSiteUrl(c.siteUrl);
    setUsername(c.username);
    setPassword(c.password);
    setCategory(c.category || '');
    setGeneratedIcon(c.icon);
    setEditingId(c.id);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      const existing = credentials.find(c => c.id === editingId);
      if (existing) {
        onUpdate({
          ...existing,
          siteName,
          siteUrl,
          username,
          password,
          category,
          icon: generatedIcon,
          updatedAt: Date.now()
        });
      }
    } else {
      onAdd({
        siteName,
        siteUrl,
        username,
        password,
        category,
        icon: generatedIcon,
      });
    }
    setIsModalOpen(false);
    resetForm();
  };

  const generatePassword = () => {
    const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+";
    let pass = "";
    for (let i = 0; i < 16; i++) {
        pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setPassword(pass);
  };

  const handleGenerateIcon = async () => {
    if (!siteName) return;
    setIsGeneratingIcon(true);
    const icon = await generateAppIcon(siteName);
    if (icon) {
      setGeneratedIcon(icon);
    }
    setIsGeneratingIcon(false);
  };

  // Voice Command Logic
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        setIsRecording(false);
        setIsProcessingVoice(true);
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        
        // Convert blob to base64
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64String = (reader.result as string).split(',')[1];
          const result = await parseVoiceCredential(base64String, 'audio/webm');
          
          if (result) {
            resetForm();
            setSiteName(result.siteName);
            setUsername(result.username);
            setPassword(result.password);
            setIsModalOpen(true);
            
            // Auto generate icon if site name is present
            if(result.siteName) {
                // We fire this asynchronously
                generateAppIcon(result.siteName).then(icon => {
                    if(icon) setGeneratedIcon(icon);
                });
            }
          } else {
            alert("Could not understand the audio. Please try again.");
          }
          setIsProcessingVoice(false);
        };
        
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Microphone access is required for voice commands.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-4 space-y-8 pb-20">
      {/* Voice Recording Overlay */}
      {(isRecording || isProcessingVoice) && (
        <div className="fixed inset-0 bg-[#F4F1EA] z-[100] flex flex-col items-center justify-center animate-in fade-in duration-300">
           <div className={`w-64 h-64 rounded-full border-8 border-black flex items-center justify-center mb-8 relative ${isRecording ? 'animate-pulse' : ''}`}>
              <div className="absolute inset-0 bg-red-500 rounded-full opacity-20 animate-ping"></div>
              {isRecording ? <Mic size={80} className="text-black relative z-10" /> : <Sparkles size={80} className="text-black animate-spin relative z-10" />}
           </div>
           <h2 className="text-4xl font-black uppercase text-black mb-4">
             {isRecording ? "Listening..." : "Processing..."}
           </h2>
           <p className="font-bold text-gray-600 mb-8 text-center max-w-md">
             {isRecording 
               ? "Say something like: \"Netflix password is super secret 123 for user bob\"" 
               : "Extracting details with Gemini AI..."}
           </p>
           {isRecording && (
             <NeoButton onClick={stopRecording} variant="pink" className="min-w-[200px] text-xl py-4">
               <Square className="mr-2 fill-current" /> STOP & SAVE
             </NeoButton>
           )}
        </div>
      )}

      {/* Header */}
      <div className="bg-white border-2 border-black p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tighter text-black">NeoVault</h1>
          <p className="font-bold text-gray-800 mt-1">Local. Secure. Encrypted on Device.</p>
        </div>
        <div className="flex gap-4 w-full md:w-auto flex-wrap">
          <NeoTooltip content="Add via Voice Command">
             <NeoButton onClick={startRecording} variant="yellow" className="px-4"><Mic size={20} /></NeoButton>
          </NeoTooltip>
          <NeoTooltip content="Encrypts and closes the vault">
            <NeoButton onClick={onLock} variant="pink">Lock Vault</NeoButton>
          </NeoTooltip>
          <NeoTooltip content="Add a new password entry">
            <NeoButton onClick={openAddModal} variant="green"><Plus size={20} /> New</NeoButton>
          </NeoTooltip>
        </div>
      </div>

      {/* Stats & Search */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <NeoCard title="Security Score" className="col-span-1">
           <StatsChart credentials={credentials} />
        </NeoCard>
        
        <NeoCard className="col-span-1 md:col-span-2 flex flex-col justify-center gap-4 bg-[#FFC900] bg-opacity-20">
            <h2 className="text-2xl font-black flex items-center gap-2 text-black">
              <Search className="border-2 border-black rounded-full p-1 w-8 h-8 bg-white text-black" /> 
              QUICK SEARCH
            </h2>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-grow">
                <NeoTooltip content="Enter site name or username to quickly find a credential." position="bottom" className="w-full">
                  <input 
                    type="text" 
                    placeholder="Find Netflix, Google, Amazon..." 
                    className="w-full px-6 py-4 border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] focus:outline-none text-xl font-bold placeholder:text-gray-500 text-black focus:bg-white transition-colors"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </NeoTooltip>
              </div>
              <div className="relative md:w-1/3">
                 <div className="relative h-full">
                     <select 
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="w-full h-full px-4 py-4 border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] focus:outline-none text-xl font-bold bg-white text-black appearance-none cursor-pointer"
                     >
                        {uniqueCategories.map(c => (
                            <option key={c} value={c}>{c}</option>
                        ))}
                     </select>
                     <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-black stroke-[3px]" />
                 </div>
              </div>
            </div>
        </NeoCard>
      </div>

      {/* Empty State Guide */}
      {credentials.length === 0 && (
        <div className="border-2 border-black border-dashed p-8 bg-white text-center space-y-4 rounded-lg shadow-sm">
          <div className="bg-[#90E0EF] w-16 h-16 mx-auto border-2 border-black flex items-center justify-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <HelpCircle size={32} className="text-black" />
          </div>
          <h2 className="text-2xl font-black uppercase text-black">Start Your Vault</h2>
          <p className="max-w-md mx-auto font-bold text-gray-800">
            Your vault is currently empty. Click <span className="font-bold bg-[#23A094] text-white px-2 py-0.5 mx-1 border border-black">New</span> or <span className="font-bold bg-[#FFC900] text-black px-2 py-0.5 mx-1 border border-black"><Mic size={12} className="inline"/></span> to add a credential.
          </p>
          <p className="text-sm text-gray-600 font-medium">All data is encrypted using AES-256 and stored only in your browser's local storage.</p>
        </div>
      )}

      {/* Credentials List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map(cred => {
           const strength = checkPasswordStrength(cred.password);
           const strengthColor = strength === 'Strong' ? 'bg-[#23A094]' : strength === 'Medium' ? 'bg-[#FFC900]' : 'bg-[#FF90E8]';
           
           return (
            <div key={cred.id} className="group relative bg-white border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] p-5 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all flex flex-col h-full">
              {/* Category Badge */}
              {cred.category && (
                <div className="absolute top-0 left-0 px-2 py-0.5 border-r-2 border-b-2 border-black text-[10px] font-black uppercase text-black bg-[#90E0EF] z-10 tracking-wider">
                  {cred.category}
                </div>
              )}
              
              <div className={`absolute top-0 right-0 px-2 py-0.5 border-l-2 border-b-2 border-black text-xs font-bold text-white ${strengthColor} z-10`}>
                {strength.toUpperCase()}
              </div>
              
              <div className="flex items-start gap-4 mb-4 mt-4">
                <div className="shrink-0 w-12 h-12 bg-white border-2 border-black flex items-center justify-center font-bold text-xl uppercase overflow-hidden">
                  {cred.icon ? (
                    <img src={cred.icon} alt={cred.siteName} className="w-full h-full object-cover" />
                  ) : (
                    cred.siteName.substring(0,2)
                  )}
                </div>
                <div className="overflow-hidden">
                  <h3 className="font-black text-lg leading-tight truncate text-black" title={cred.siteName}>{cred.siteName}</h3>
                  <a href={cred.siteUrl} target="_blank" rel="noreferrer" className="text-xs text-blue-700 hover:text-blue-900 hover:underline truncate block w-full font-bold font-mono mt-1">
                    {cred.siteUrl || 'No URL'}
                  </a>
                </div>
              </div>

              <div className="space-y-4 flex-grow">
                <div className="bg-gray-50 p-3 border-2 border-black flex flex-col gap-1">
                  <span className="text-[10px] font-black uppercase text-gray-700 tracking-wider">Username</span>
                  <div className="flex justify-between items-center gap-2">
                    <span className="truncate font-mono font-bold text-sm select-all text-black">{cred.username}</span>
                    <NeoTooltip content="Copy Username" position="left">
                      <button onClick={() => handleCopy(cred.username)} className="hover:bg-gray-200 p-1.5 rounded-md transition-colors border-2 border-transparent hover:border-black text-black">
                        <Copy size={14}/>
                      </button>
                    </NeoTooltip>
                  </div>
                </div>

                <div className="bg-gray-50 p-3 border-2 border-black flex flex-col gap-1">
                  <span className="text-[10px] font-black uppercase text-gray-700 tracking-wider">Password</span>
                  <div className="flex justify-between items-center gap-2">
                    <span className="truncate font-mono font-bold text-sm text-black">
                      {visiblePasswords.has(cred.id) ? cred.password : '••••••••••••'}
                    </span>
                    <div className="flex gap-1">
                      <NeoTooltip content={visiblePasswords.has(cred.id) ? "Hide" : "Show"}>
                        <button onClick={() => togglePasswordVisibility(cred.id)} className="hover:bg-gray-200 p-1.5 rounded-md transition-colors border-2 border-transparent hover:border-black text-black">
                          {visiblePasswords.has(cred.id) ? <EyeOff size={14}/> : <Eye size={14}/>}
                        </button>
                      </NeoTooltip>
                      <NeoTooltip content="Copy Password" position="left">
                        <button onClick={() => handleCopy(cred.password)} className="hover:bg-gray-200 p-1.5 rounded-md transition-colors border-2 border-transparent hover:border-black text-black">
                          <Copy size={14}/>
                        </button>
                      </NeoTooltip>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-6 pt-4 border-t-2 border-dashed border-gray-400">
                <button onClick={() => openEditModal(cred)} className="flex-1 flex items-center justify-center gap-2 py-2 text-sm font-bold bg-yellow-100 border-2 border-transparent hover:border-black hover:bg-yellow-200 transition-all text-black">
                  <Edit2 size={14} /> Edit
                </button>
                <button onClick={() => onDelete(cred.id)} className="flex-1 flex items-center justify-center gap-2 py-2 text-sm font-bold text-red-600 bg-red-50 border-2 border-transparent hover:border-black hover:bg-red-100 transition-all">
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
           );
        })}
      </div>

      {filtered.length === 0 && credentials.length > 0 && (
        <div className="text-center py-20 bg-white border-2 border-black border-dashed">
          <h2 className="text-2xl font-black text-black">NOTHING FOUND</h2>
          <p className="text-gray-700 font-bold">Try searching for something else or changing filters.</p>
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-lg border-2 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-6 relative animate-in fade-in zoom-in duration-200 my-auto">
             <button onClick={() => setIsModalOpen(false)} className="absolute top-4 right-4 font-bold text-xl hover:text-red-500 w-8 h-8 flex items-center justify-center border-2 border-transparent hover:border-black transition-all text-black">✕</button>
             <h2 className="text-2xl font-black uppercase mb-6 flex items-center gap-2 border-b-4 border-black pb-2 w-fit text-black">
               {editingId ? <Edit2 className="stroke-[3px]" /> : <Plus className="stroke-[3px]" />}
               {editingId ? 'Edit Credential' : 'Add Credential'}
             </h2>
             
             <form onSubmit={handleSubmit} className="space-y-6">
               <div className="flex gap-4 items-end">
                 <div className="flex-1">
                   <NeoInput 
                      label="Site Name" 
                      placeholder="e.g. Netflix" 
                      value={siteName} 
                      onChange={e => setSiteName(e.target.value)} 
                      required 
                      autoFocus
                    />
                 </div>
                 <div className="flex flex-col gap-1 items-center">
                    <span className="text-[10px] font-bold uppercase text-gray-700">Icon</span>
                    <div className="w-12 h-12 border-2 border-black bg-gray-100 flex items-center justify-center overflow-hidden relative group">
                        {generatedIcon ? <img src={generatedIcon} alt="Icon" className="w-full h-full object-cover" /> : <div className="text-xs text-gray-500 font-bold">?</div>}
                        {isGeneratingIcon && <div className="absolute inset-0 bg-white/80 flex items-center justify-center"><div className="animate-spin w-4 h-4 border-2 border-black border-t-transparent rounded-full"></div></div>}
                    </div>
                 </div>
               </div>
               
               <div className="flex justify-end">
                  <button 
                    type="button" 
                    onClick={handleGenerateIcon} 
                    disabled={!siteName || isGeneratingIcon}
                    className="text-xs font-bold flex items-center gap-1 bg-black text-white px-3 py-1.5 hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Sparkles size={12} /> {isGeneratingIcon ? 'Thinking...' : 'Generate Icon (AI)'}
                  </button>
               </div>
               
               <NeoInput 
                  label="Category" 
                  placeholder="e.g. Work, Social, Email, Finance" 
                  value={category} 
                  onChange={e => setCategory(e.target.value)} 
                  list="category-suggestions"
                />
               <datalist id="category-suggestions">
                 <option value="Work" />
                 <option value="Social" />
                 <option value="Email" />
                 <option value="Finance" />
                 <option value="Entertainment" />
                 <option value="Shopping" />
               </datalist>

               <NeoInput 
                  label="URL (Optional)" 
                  placeholder="https://www.netflix.com" 
                  value={siteUrl} 
                  onChange={e => setSiteUrl(e.target.value)} 
                />
               <NeoInput 
                  label="Username / Email" 
                  placeholder="user@example.com" 
                  value={username} 
                  onChange={e => setUsername(e.target.value)} 
                  required 
                />
               
               <div className="relative">
                 <NeoInput 
                    label="Password" 
                    type="text" 
                    placeholder="Super secure password..." 
                    value={password} 
                    onChange={e => setPassword(e.target.value)} 
                    required 
                  />
                  <div className="mt-2 flex justify-end">
                      <button 
                        type="button" 
                        onClick={generatePassword} 
                        className="flex items-center gap-2 text-sm font-bold bg-purple-200 border-2 border-black px-3 py-1.5 hover:bg-purple-300 transition-colors shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
                      >
                        <Key size={14} /> Suggest Strong Password
                      </button>
                  </div>
               </div>
               
               <div className="space-y-1">
                 <div className="flex gap-1 mt-2">
                    <div className={`h-3 flex-1 border-2 border-black transition-colors ${checkPasswordStrength(password) === 'Weak' ? 'bg-pink-400' : 'bg-white'}`}></div>
                    <div className={`h-3 flex-1 border-2 border-black transition-colors ${checkPasswordStrength(password) === 'Medium' ? 'bg-yellow-400' : 'bg-white'}`}></div>
                    <div className={`h-3 flex-1 border-2 border-black transition-colors ${checkPasswordStrength(password) === 'Strong' ? 'bg-[#23A094]' : 'bg-white'}`}></div>
                 </div>
                 <div className="flex justify-between text-xs font-bold uppercase">
                    <span className="text-black">Strength:</span>
                    <span className={
                      checkPasswordStrength(password) === 'Strong' ? 'text-[#1a8a7f]' : 
                      checkPasswordStrength(password) === 'Medium' ? 'text-yellow-700' : 'text-pink-700'
                    }>{checkPasswordStrength(password)}</span>
                 </div>
               </div>

               <div className="pt-6 flex gap-4 border-t-2 border-dashed border-gray-400">
                 <NeoButton type="button" onClick={() => setIsModalOpen(false)} variant="pink" className="flex-1">Cancel</NeoButton>
                 <NeoButton type="submit" variant="green" className="flex-1">Save Credential</NeoButton>
               </div>
             </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default VaultDashboard;