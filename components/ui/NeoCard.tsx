import React from 'react';

interface NeoCardProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
  icon?: React.ReactNode;
}

const NeoCard: React.FC<NeoCardProps> = ({ children, className = '', title, icon }) => {
  return (
    <div className={`bg-white border-2 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] p-6 ${className}`}>
      {(title || icon) && (
        <div className="flex items-center gap-3 mb-4 border-b-2 border-black pb-2">
          {icon && <div className="text-black">{icon}</div>}
          {title && <h2 className="text-xl font-bold uppercase tracking-tight">{title}</h2>}
        </div>
      )}
      {children}
    </div>
  );
};

export default NeoCard;