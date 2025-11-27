import React from 'react';
import { ThemeColor } from '../../types';

interface NeoButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ThemeColor;
  fullWidth?: boolean;
}

const NeoButton: React.FC<NeoButtonProps> = ({ 
  children, 
  variant = 'purple', 
  fullWidth = false, 
  className = '',
  ...props 
}) => {
  const colors = {
    pink: 'bg-[#FF90E8] hover:bg-[#ff70e0]',
    green: 'bg-[#23A094] hover:bg-[#1a8a7f] text-white',
    yellow: 'bg-[#FFC900] hover:bg-[#e6b500]',
    blue: 'bg-[#90E0EF] hover:bg-[#70c0df]',
    purple: 'bg-[#a855f7] hover:bg-[#9333ea] text-white',
  };

  const baseStyles = `
    border-2 border-black 
    shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] 
    hover:shadow-none 
    hover:translate-x-[4px] hover:translate-y-[4px] 
    transition-all 
    font-bold py-3 px-6 
    flex items-center justify-center gap-2
    active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]
  `;

  return (
    <button 
      className={`${baseStyles} ${colors[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export default NeoButton;