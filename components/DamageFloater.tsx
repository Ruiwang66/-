import React from 'react';

interface DamageFloaterProps {
  amount: number;
}

const DamageFloater: React.FC<DamageFloaterProps> = ({ amount }) => {
  if (amount <= 0) return null;

  return (
    <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-full z-50 pointer-events-none">
      <div className="animate-damage text-4xl md:text-6xl font-black text-white drop-shadow-[0_4px_4px_rgba(0,0,0,0.8)] stroke-black"
           style={{ textShadow: '-2px -2px 0 #cc0000, 2px -2px 0 #cc0000, -2px 2px 0 #cc0000, 2px 2px 0 #cc0000' }}>
        -{amount}
      </div>
    </div>
  );
};

export default DamageFloater;