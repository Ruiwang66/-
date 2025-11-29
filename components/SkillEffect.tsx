import React, { useEffect, useState } from 'react';
import { ElementType } from '../types';

interface SkillEffectProps {
  type: ElementType;
  onComplete?: () => void;
}

const SkillEffect: React.FC<SkillEffectProps> = ({ type, onComplete }) => {
  const [active, setActive] = useState(true);

  useEffect(() => {
    // Determine duration based on animation length
    const timer = setTimeout(() => {
      setActive(false);
      if (onComplete) onComplete();
    }, 600); // Most animations last around 0.6s

    return () => clearTimeout(timer);
  }, [onComplete]);

  if (!active) return null;

  const containerClass = "absolute inset-0 z-30 pointer-events-none flex items-center justify-center";

  switch (type) {
    case ElementType.Fire:
      return (
        <div className={containerClass}>
          {/* Multiple flame particles */}
          {[...Array(5)].map((_, i) => (
            <div 
              key={i} 
              className="absolute w-12 h-12 rounded-full bg-gradient-to-t from-red-600 via-orange-500 to-yellow-300 blur-sm"
              style={{
                animation: `fire-burn 0.5s ease-out forwards`,
                animationDelay: `${i * 0.05}s`,
                left: `${50 + (Math.random() * 40 - 20)}%`,
                top: `${50 + (Math.random() * 40 - 20)}%`
              }}
            />
          ))}
        </div>
      );

    case ElementType.Water:
      return (
        <div className={containerClass}>
          <div 
            className="w-32 h-32 rounded-full bg-blue-500/50 border-4 border-blue-300"
            style={{ animation: 'water-splash 0.6s ease-out forwards' }}
          />
           {[...Array(6)].map((_, i) => (
            <div 
              key={i}
              className="absolute w-4 h-4 bg-blue-300 rounded-full"
              style={{
                animation: `water-splash 0.5s ease-out forwards`,
                animationDelay: `${Math.random() * 0.2}s`,
                left: `${Math.random() * 80 + 10}%`,
                top: `${Math.random() * 80 + 10}%`
              }}
            />
          ))}
        </div>
      );

    case ElementType.Electric:
      return (
        <div className={containerClass}>
          {/* Main Flash */}
          <div 
            className="absolute w-full h-full bg-yellow-400 mix-blend-screen opacity-0"
            style={{ animation: 'electric-flash 0.4s steps(5) forwards' }}
          ></div>
          {/* Jagged bolts (simulated with rotated divs) */}
          <div className="absolute w-2 h-32 bg-yellow-300 rotate-45" style={{ animation: 'electric-flash 0.3s steps(5) forwards' }}></div>
          <div className="absolute w-2 h-32 bg-white -rotate-45" style={{ animation: 'electric-flash 0.3s steps(5) 0.1s forwards' }}></div>
        </div>
      );

    case ElementType.Grass:
      return (
        <div className={containerClass}>
           {[...Array(8)].map((_, i) => {
             const angle = (i / 8) * 360;
             const tx = Math.cos(angle * Math.PI / 180) * 100 + 'px';
             const ty = Math.sin(angle * Math.PI / 180) * 100 + 'px';
             return (
               <div 
                key={i}
                className="absolute w-6 h-6 bg-green-500 rounded-tl-3xl rounded-br-3xl"
                style={{
                  '--tx': tx,
                  '--ty': ty,
                  animation: `leaf-spin 0.6s ease-out forwards`
                } as React.CSSProperties}
               />
             );
           })}
        </div>
      );
    
    case ElementType.Psychic:
      return (
        <div className={containerClass}>
          {[...Array(3)].map((_, i) => (
            <div 
              key={i}
              className="absolute rounded-full border-purple-500"
              style={{
                animation: 'psychic-wave 0.6s ease-out forwards',
                animationDelay: `${i * 0.15}s`,
                width: '50px',
                height: '50px'
              }}
            />
          ))}
        </div>
      );

    case ElementType.Normal:
    default:
      return (
        <div className={containerClass}>
          <div 
            className="w-16 h-16 bg-white rounded-full opacity-80 mix-blend-overlay"
            style={{ animation: 'normal-impact 0.3s ease-out forwards' }}
          />
          <div 
            className="absolute w-32 h-1 bg-white rotate-45"
            style={{ animation: 'normal-impact 0.2s ease-out forwards' }}
          />
           <div 
            className="absolute w-32 h-1 bg-white -rotate-45"
            style={{ animation: 'normal-impact 0.2s ease-out forwards' }}
          />
        </div>
      );
  }
};

export default SkillEffect;