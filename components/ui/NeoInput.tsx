import React from 'react';

interface NeoInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

const NeoInput: React.FC<NeoInputProps> = ({ label, className = '', ...props }) => {
  return (
    <div className="flex flex-col gap-1 w-full">
      {label && <label className="font-bold text-sm uppercase text-gray-800">{label}</label>}
      <input
        className={`
          w-full bg-white border-2 border-black p-3 
          focus:outline-none focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] 
          transition-all placeholder-gray-600 text-black font-medium
          ${className}
        `}
        {...props}
      />
    </div>
  );
};

export default NeoInput;