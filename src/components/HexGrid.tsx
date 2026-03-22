import React from 'react';
import { Hex, Minion } from '../types';

interface HexGridProps {
  hexes: Hex[][];
  onHexClick: (row: number, col: number) => void;
  selectedHex?: { row: number, col: number } | null;
  purchasableHexes?: { row: number, col: number }[];
  spawnableHexes?: { row: number, col: number }[];
}

export const HexGrid: React.FC<HexGridProps> = ({ hexes, onHexClick, selectedHex, purchasableHexes, spawnableHexes }) => {
  const hexWidth = 60;
  const hexHeight = 52; // approx 60 * sqrt(3)/2
  const xOffset = hexWidth * 0.75;
  const yOffset = hexHeight;

  const numRows = hexes.length;
  const numCols = hexes[0]?.length || 0;

  return (
    <div className="relative w-full h-full overflow-auto bg-stone-grid p-20 border-4 border-[#8c6d46] shadow-[0_0_40px_rgba(0,0,0,0.4),inset_0_0_100px_rgba(140,109,70,0.2)]">
      {/* Decorative background glow & Vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(140,109,70,0.02)_0%,transparent_70%)] pointer-events-none" />
      <div className="absolute inset-0 shadow-[inset_0_0_80px_rgba(140,109,70,0.15)] pointer-events-none" />
      
      <div 
        className="relative mx-auto z-10" 
        style={{ 
          width: `${numCols * xOffset + hexWidth * 0.25}px`, 
          height: `${numRows * yOffset + hexHeight * 0.5}px` 
        }}
      >
        {hexes.map((row, rIdx) => 
          row.map((hex, cIdx) => {
            const isEvenColIndex = cIdx % 2 === 0;
            const x = cIdx * xOffset;
            const y = rIdx * yOffset + (isEvenColIndex ? yOffset / 2 : 0);
            const isSelected = selectedHex?.row === rIdx && selectedHex?.col === cIdx;
            const isPurchasable = purchasableHexes?.some(ph => ph.row === rIdx && ph.col === cIdx);
            const isSpawnable = spawnableHexes?.some(sh => sh.row === rIdx && sh.col === cIdx);
            
            let bgColor = 'bg-[#0a0807]';
            let borderColor = 'border-[#3a2a24]';
            
            if (hex.owner === 0) {
              bgColor = 'bg-sky-950/60';
              borderColor = 'border-sky-800/50';
            } else if (hex.owner === 1) {
              bgColor = 'bg-rose-950/60';
              borderColor = 'border-rose-800/50';
            }

            if (isSelected) {
              borderColor = 'border-gold';
              bgColor = 'bg-[#1a1514]';
            } else if (isSpawnable) {
              borderColor = 'border-emerald-500/60';
              bgColor = 'bg-emerald-900/40';
            } else if (isPurchasable) {
              borderColor = 'border-amber-500/40';
              bgColor = 'bg-amber-900/30';
            }

            return (
              <div
                key={`${rIdx}-${cIdx}`}
                onClick={() => onHexClick(rIdx, cIdx)}
                className={`absolute cursor-pointer transition-all duration-200 hover:brightness-125 flex items-center justify-center ${bgColor}`}
                style={{
                  left: `${x}px`,
                  top: `${y}px`,
                  width: `${hexWidth}px`,
                  height: `${hexHeight}px`,
                  clipPath: 'polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)',
                  boxShadow: isSelected 
                    ? `inset 0 0 0 2px #d4af37` 
                    : isPurchasable 
                      ? `inset 0 0 20px rgba(212, 175, 55, 0.2)` 
                      : 'none'
                }}
              >
                {isSpawnable && !isSelected && (
                  <>
                    <div className="absolute inset-0 bg-emerald-400/10 animate-pulse pointer-events-none" />
                    <div className="w-2 h-2 rounded-full bg-emerald-500/30 border border-emerald-500/50 shadow-[0_0_8px_rgba(16,185,129,0.5)] pointer-events-none" />
                  </>
                )}
                {isPurchasable && !isSelected && !isSpawnable && (
                  <>
                    <div className="absolute inset-0 bg-amber-400/10 animate-pulse pointer-events-none" />
                    <div className="w-2 h-2 rounded-full bg-amber-500/30 border border-amber-500/50 shadow-[0_0_8px_rgba(245,158,11,0.5)] pointer-events-none" />
                  </>
                )}
                <div 
                  className="absolute inset-0 pointer-events-none shadow-[inset_0_0_10px_rgba(0,0,0,0.8)]"
                  style={{
                    clipPath: 'polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)',
                  }}
                />
                
                {/* Inner border simulation since clip-path cuts borders */}
                <div 
                  className={`absolute inset-0 pointer-events-none border ${borderColor}`}
                  style={{
                    background: isSelected ? 'rgba(212, 175, 55, 0.2)' : 'transparent',
                    clipPath: 'polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)',
                    transform: 'scale(0.95)'
                  }}
                />
                
                {hex.occupant && (
                  <div className={`w-10 h-10 rounded-full border-2 flex flex-col items-center justify-center shadow-[0_4px_10px_rgba(0,0,0,0.9),inset_0_0_12px_rgba(0,0,0,0.9)] relative z-10 transition-all hover:scale-110 hover:rotate-3 hover:shadow-[0_8px_16px_rgba(0,0,0,1)] group
                    ${hex.occupant.owner === 0 ? 'border-sky-400/50 ring-2 ring-sky-900/30' : 'border-rose-400/50 ring-2 ring-rose-900/30'}`}
                  >
                    {/* Token Background Image (Realistic Armor/Warrior) */}
                    <div className="absolute inset-0 rounded-full overflow-hidden bg-[#1a1514] rotate-[-2deg]">
                      <img 
                        src={`https://picsum.photos/seed/${hex.occupant.kind.name}_armor/100/100`} 
                        alt={hex.occupant.kind.name}
                        className="w-full h-full object-cover opacity-60 mix-blend-luminosity grayscale sepia-[.3] contrast-125 blur-[.5px] hover:grayscale-0 hover:sepia-0 hover:brightness-125 hover:saturate-150 hover:blur-0 hover:scale-110 hover:opacity-100 transition-all duration-700"
                        referrerPolicy="no-referrer"
                      />
                      {/* Metallic/Glassy Overlay */}
                      <div className={`absolute inset-0 opacity-50 mix-blend-overlay bg-gradient-to-tr from-black via-transparent to-white/40`} />
                      <div className={`absolute inset-0 opacity-30 bg-gradient-to-br from-white/20 via-transparent to-black/20 pointer-events-none`} />
                      <div className={`absolute inset-0 border-[3px] rounded-full border-black/50 shadow-[inset_0_0_10px_rgba(0,0,0,1)]`} />
                    </div>

                    {/* Player Indicator Ring */}
                    <div className={`absolute -inset-1 rounded-full border-2 opacity-30 blur-[2px] transition-all group-hover:opacity-60 group-hover:scale-110 group-hover:brightness-150
                      ${hex.occupant.owner === 0 ? 'border-sky-500' : 'border-rose-500'}`} 
                    />

                    {/* Minion Initials / Name */}
                    <div className="relative z-10 flex flex-col items-center transform -translate-y-0.5 transition-all group-hover:scale-110 group-hover:rotate-[-2deg]">
                      <span className="text-[9px] font-bold leading-none font-serif tracking-widest text-gold group-hover:text-white group-hover:contrast-150 drop-shadow-[0_2px_3px_rgba(0,0,0,1)] shadow-[0_1px_1px_rgba(255,255,255,0.2)] uppercase italic transition-all">
                        {hex.occupant.kind.name.substring(0, 2)}
                      </span>
                    </div>

                    {/* HP Bar (Circular/Bottom) */}
                    <div className="absolute bottom-1.5 w-6 h-1 bg-black/80 rounded-full overflow-hidden border border-white/5 z-20 shadow-inner transition-all group-hover:scale-y-150 group-hover:brightness-125">
                      <div 
                        className={`h-full transition-all duration-700 shadow-[0_0_8px_rgba(255,255,255,0.5)] ${hex.occupant.owner === 0 ? 'bg-sky-500' : 'bg-rose-500'}`}
                        style={{ width: `${(hex.occupant.hp / 100) * 100}%` }}
                      />
                    </div>

                    {/* Defense Badge */}
                    <div className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-br from-[#3a2a24] to-[#1a1514] border-2 border-[#d4af37] rounded-full flex items-center justify-center text-[7px] font-bold text-gold shadow-[0_2px_4px_rgba(0,0,0,0.8)] z-30 transition-all group-hover:scale-125 group-hover:brightness-125 group-hover:rotate-12 sepia-[.2] contrast-125 blur-[.2px]">
                      {hex.occupant.kind.defense}
                      {/* Tooltip */}
                      <div className="absolute bottom-full right-0 mb-2 w-24 bg-[#1a1514] border border-[#d4af37] p-1 text-[8px] text-gold opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-2xl rounded">
                        DEFENSE: Reduces damage taken from attacks.
                      </div>
                    </div>

                    {/* HP Value Tooltip-like */}
                    <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 bg-[#1a1514] border border-[#d4af37] px-1.5 py-0.5 rounded text-[9px] font-bold text-gold pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity z-40 shadow-xl">
                      {hex.occupant.hp} HP
                      <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1 w-24 bg-[#1a1514] border border-[#d4af37] p-1 text-[8px] text-gold opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-2xl rounded">
                        HEALTH: Minion dies when this reaches zero.
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
