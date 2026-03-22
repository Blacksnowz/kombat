import React, { useState } from 'react';
import { Play, Users, Cpu, Swords, Shield, ScrollText, Check, AlertCircle, ChevronLeft, Sparkles, Search } from 'lucide-react';
import { motion } from 'motion/react';
import { Config, GameMode, MinionKind, Hex } from '../types';
import { HexGrid } from './HexGrid';

interface LandingScreenProps {
  onStart: () => void;
}

export const LandingScreen: React.FC<LandingScreenProps> = ({ onStart }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full bg-[#0a0808] text-[#e6d5c3] font-serif p-8 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(140,109,70,0.15)_0%,transparent_70%)] pointer-events-none" />
      <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none overflow-hidden">
        <motion.div 
          animate={{ 
            rotate: 360,
            scale: [1, 1.2, 1]
          }}
          transition={{ 
            duration: 60, 
            repeat: Infinity, 
            ease: "linear" 
          }}
          className="absolute -top-1/2 -left-1/2 w-full h-full border-[1px] border-[#8c6d46] rounded-full"
        />
        <motion.div 
          animate={{ 
            rotate: -360,
            scale: [1.2, 1, 1.2]
          }}
          transition={{ 
            duration: 90, 
            repeat: Infinity, 
            ease: "linear" 
          }}
          className="absolute -bottom-1/2 -right-1/2 w-full h-full border-[1px] border-[#8c6d46] rounded-full opacity-50"
        />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.2, ease: "easeOut" }}
        className="max-w-4xl w-full text-center space-y-12 relative z-10"
      >
        <div className="space-y-4">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.5, duration: 1 }}
            className="flex justify-center mb-8"
          >
            <div className="relative">
              <Shield className="w-32 h-32 text-gold drop-shadow-[0_0_20px_rgba(212,175,55,0.5)]" />
              <motion.div
                animate={{ opacity: [0.3, 0.7, 0.3] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <Swords className="w-12 h-12 text-gold" />
              </motion.div>
            </div>
          </motion.div>
          
          <h1 className="text-[120px] font-bold tracking-[0.2em] text-gold drop-shadow-[0_4px_15px_rgba(0,0,0,0.9)] leading-none">
            KOMBAT
          </h1>
          <div className="h-1 w-64 bg-gradient-to-r from-transparent via-gold to-transparent mx-auto" />
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5, duration: 1 }}
          className="pt-12"
        >
          <button 
            onClick={onStart}
            className="group relative px-16 py-6 bg-[#1a1514] border-ornate overflow-hidden transition-all duration-500 hover:scale-110 hover:shadow-[0_0_50px_rgba(140,109,70,0.4)] active:scale-95"
          >
            <div className="absolute inset-0 bg-gold/5 group-hover:bg-gold/10 transition-colors" />
            <div className="relative flex items-center gap-4 text-gold text-3xl font-bold tracking-[0.3em] uppercase">
              <Play className="w-8 h-8 fill-gold" />
              ENTER THE ARENA
              <Sparkles className="w-6 h-6 animate-pulse" />
            </div>
            
            {/* Corner Accents */}
            <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-gold/40" />
            <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-gold/40" />
            <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-gold/40" />
            <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-gold/40" />
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
};

interface UserCreationScreenProps {
  onComplete: (name: string) => void;
  onBack: () => void;
}

export const UserCreationScreen: React.FC<UserCreationScreenProps> = ({ onComplete, onBack }) => {
  const [name, setName] = useState('');

  return (
    <div className="flex flex-col items-center justify-center h-full bg-[#0a0808] text-[#e6d5c3] font-serif p-8 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(140,109,70,0.15)_0%,transparent_70%)] pointer-events-none" />
      
      <button 
        onClick={onBack}
        className="absolute top-8 left-8 flex items-center gap-2 text-[#a68a61] hover:text-gold transition-colors uppercase tracking-widest font-bold text-sm z-20"
      >
        <ChevronLeft className="w-5 h-5" /> Back
      </button>

      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full panel-dark border-ornate p-12 shadow-2xl space-y-8 relative z-10 text-center"
      >
        <div className="space-y-2">
          <h2 className="text-4xl font-bold text-gold tracking-widest uppercase">Identity</h2>
          <p className="text-[#a68a61] italic">Enter your name to join the ranks.</p>
        </div>

        <div className="space-y-4">
          <input 
            type="text" 
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="WARRIOR NAME"
            className="w-full bg-[#1a1514] border-ornate p-4 text-center text-2xl font-bold tracking-widest text-gold focus:outline-none focus:ring-2 focus:ring-gold/50 placeholder:text-gold/20"
            autoFocus
          />
          
          <button 
            disabled={!name.trim()}
            onClick={() => onComplete(name.trim())}
            className="w-full py-4 bg-[#1a1514] border-ornate text-gold font-bold tracking-widest hover:bg-[#2a2220] disabled:opacity-30 transition-all shadow-xl uppercase"
          >
            Confirm Identity
          </button>
        </div>
      </motion.div>
    </div>
  );
};

interface RoomCreationScreenProps {
  onSelect: (mode: GameMode) => void;
  onBack: () => void;
}

export const RoomCreationScreen: React.FC<RoomCreationScreenProps> = ({ onSelect, onBack }) => {
  const modes = [
  { id: 'PVP', name: 'Player vs Player', icon: Users, desc: 'Battle against another human warrior.' },
  { id: 'AI_VS_PLAYER', name: 'Player vs Bot', icon: Swords, desc: 'Test your strategy against the machine.' },
  { id: 'AI_VS_AI', name: 'Bot vs Bot', icon: Cpu, desc: 'Observe the clash of two automated minds.' }
  ];

  return (
    <div className="flex flex-col items-center justify-center h-full bg-[#0a0808] text-[#e6d5c3] font-serif p-8 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(140,109,70,0.15)_0%,transparent_70%)] pointer-events-none" />
      
      <button 
        onClick={onBack}
        className="absolute top-8 left-8 flex items-center gap-2 text-[#a68a61] hover:text-gold transition-colors uppercase tracking-widest font-bold text-sm z-20"
      >
        <ChevronLeft className="w-5 h-5" /> Back
      </button>

      <div className="max-w-6xl w-full text-center space-y-12 relative z-10">
        <div className="space-y-4">
          <h1 className="text-6xl font-bold tracking-[0.2em] text-gold drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] uppercase">Select Trial</h1>
          <p className="text-[#a68a61] italic text-xl">Choose the path that leads to glory.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {modes.map(m => (
            <button 
              key={m.id}
              onClick={() => onSelect(m.id as GameMode)}
              className="group panel-dark border-ornate p-10 hover:bg-[#1a1514] transition-all duration-500 hover:scale-105 shadow-2xl flex flex-col items-center gap-8 relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gold/0 group-hover:bg-gold/5 transition-colors" />
              
              <div className="w-24 h-24 rounded-full bg-[#2a1f1a] border-2 border-[#8c6d46] flex items-center justify-center group-hover:border-gold transition-all duration-500 group-hover:shadow-[0_0_30px_rgba(212,175,55,0.3)]">
                <m.icon className="w-12 h-12 text-gold" />
              </div>
              
              <div className="space-y-4">
                <h3 className="text-3xl font-bold text-gold uppercase tracking-widest">{m.name}</h3>
                <p className="text-sm text-[#a68a61] leading-relaxed">{m.desc}</p>
              </div>

              <div className="w-full h-1 bg-gradient-to-r from-transparent via-[#8c6d46]/30 to-transparent group-hover:via-gold/50 transition-all" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export const availableKinds: MinionKind[] = [
  { 
    id: 'scout', 
    name: 'Scout', 
    hp: 50, 
    defense: 5, 
    description: 'Fast and agile, perfect for early exploration and quick strikes.',
    strategy: 'opponentLoc = opponent\nif (opponentLoc) then {\n  dist = opponentLoc / 10\n  dir = opponentLoc % 10\n  if (dist - 1) then {\n    move up\n  } else {\n    shoot up 10\n  }\n} else {\n  done\n}\ndone' 
  },
  { 
    id: 'guard', 
    name: 'Guard', 
    hp: 120, 
    defense: 15, 
    description: 'A sturdy defender with high health and defense. Holds the line.',
    strategy: 'opponentLoc = opponent\nif (opponentLoc) then {\n  dist = opponentLoc / 10\n  dir = opponentLoc % 10\n  if (dist - 2) then {\n    move up\n  } else {\n    shoot up 15\n  }\n} else {\n  done\n}\ndone' 
  },
  { 
    id: 'reaper', 
    name: 'Reaper', 
    hp: 60, 
    defense: 8, 
    description: 'Deals massive damage from a distance but is fragile.',
    strategy: 'opponentLoc = opponent\nif (opponentLoc) then {\n  dist = opponentLoc / 10\n  dir = opponentLoc % 10\n  if (dist - 4) then {\n    move up\n  } else {\n    shoot up 25\n  }\n} else {\n  done\n}\ndone' 
  },
  { 
    id: 'knight', 
    name: 'Knight', 
    hp: 100, 
    defense: 12, 
    description: 'Balanced warrior. Strong offense and decent survivability.',
    strategy: 'opponentLoc = opponent\nif (opponentLoc) then {\n  dist = opponentLoc / 10\n  dir = opponentLoc % 10\n  if (dist - 1) then {\n    move up\n  } else {\n    shoot up 20\n  }\n} else {\n  done\n}\ndone' 
  },
  { 
    id: 'paladin', 
    name: 'Paladin', 
    hp: 80, 
    defense: 10, 
    description: 'Divine warrior with powerful long-range smites.',
    strategy: 'opponentLoc = opponent\nif (opponentLoc) then {\n  dist = opponentLoc / 10\n  dir = opponentLoc % 10\n  if (dist - 5) then {\n    move up\n  } else {\n    shoot up 40\n  }\n} else {\n  done\n}\ndone' 
  },
];

export interface MinionSelectionScreenProps {
  onComplete: (kinds: MinionKind[]) => void;
  onBack: () => void;
}

export const MinionSelectionScreen: React.FC<MinionSelectionScreenProps> = ({ onComplete, onBack }) => {
  const [numKinds, setNumKinds] = useState(2);
  const [selectedKinds, setSelectedKinds] = useState<MinionKind[]>([]);
  const [step, setStep] = useState<'kinds' | 'selection'>('kinds');

  const handleToggleKind = (kind: MinionKind) => {
    if (selectedKinds.find(k => k.id === kind.id)) {
      setSelectedKinds(selectedKinds.filter(k => k.id !== kind.id));
    } else if (selectedKinds.length < numKinds) {
      setSelectedKinds([...selectedKinds, kind]);
    }
  };

  const handleInternalBack = () => {
    if (step === 'selection') {
      setStep('kinds');
    } else {
      onBack();
    }
  };

  return (
    <div className="min-h-full w-full bg-[#0a0808] text-[#e6d5c3] font-serif p-4 md:p-8 flex items-center justify-center relative overflow-y-auto">
      <button 
        onClick={handleInternalBack}
        className="absolute top-4 left-4 md:top-8 md:left-8 flex items-center gap-2 text-[#a68a61] hover:text-gold transition-colors uppercase tracking-widest font-bold text-xs md:text-sm z-50"
      >
        <ChevronLeft className="w-4 h-4 md:w-5 md:h-5" /> Back
      </button>
      <div className="max-w-6xl w-full panel-dark border-ornate p-4 md:p-12 shadow-2xl my-4 md:my-8">
        {step === 'kinds' && (
          <div className="text-center space-y-8 md:space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500 py-8 md:py-12">
            <div className="space-y-2 md:space-y-4">
              <h2 className="text-3xl md:text-5xl font-bold text-gold tracking-widest uppercase">Army Composition</h2>
              <p className="text-[#a68a61] italic text-sm md:text-lg">How many distinct warrior classes shall lead your forces?</p>
            </div>
            <div className="flex flex-wrap justify-center gap-4 md:gap-8">
              {[1, 2, 3, 4, 5].map(n => (
                <button 
                  key={n}
                  onClick={() => { setNumKinds(n); setStep('selection'); }}
                  className={`w-16 h-16 md:w-24 md:h-24 rounded-full border-2 flex items-center justify-center text-2xl md:text-4xl font-bold transition-all hover:scale-110 shadow-lg
                    ${numKinds === n ? 'border-gold text-gold bg-gold/10' : 'border-[#8c6d46] text-[#a68a61] hover:border-gold hover:text-gold'}`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 'selection' && (
          <div className="space-y-8 md:space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="text-center space-y-2">
              <h2 className="text-3xl md:text-5xl font-bold text-gold tracking-widest uppercase">Select {numKinds} Classes</h2>
              <p className="text-[#a68a61] italic text-sm md:text-lg">Choose the warriors that will represent your house.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {availableKinds.map(k => (
                <button 
                  key={k.id}
                  onClick={() => handleToggleKind(k)}
                  className={`p-4 md:p-6 border-2 transition-all flex flex-col gap-3 md:gap-4 relative overflow-hidden group min-h-[140px] md:min-h-[180px]
                    ${selectedKinds.find(sk => sk.id === k.id) ? 'border-gold bg-[#1a1514] shadow-[0_0_20px_rgba(212,175,55,0.2)]' : 'border-[#3a2a24] bg-black/40 hover:border-[#8c6d46]'}`}
                >
                  <div className="flex items-center gap-3 md:gap-4">
                    <div className="w-12 h-12 md:w-16 md:h-16 rounded-full border-2 border-[#3a2a24] group-hover:border-gold/50 overflow-hidden transition-colors shrink-0">
                      <img src={`https://picsum.photos/seed/${k.name}_portrait/100/100`} alt={k.name} className="w-full h-full object-cover grayscale opacity-40 group-hover:opacity-100 group-hover:grayscale-0 transition-all duration-500" referrerPolicy="no-referrer" />
                    </div>
                    <div className="text-left">
                      <div className="text-lg md:text-xl font-bold uppercase tracking-widest text-gold">{k.name}</div>
                      <div className="flex gap-2 md:gap-3 mt-1">
                        <span className="text-[8px] md:text-[10px] font-bold text-sky-400">HP {k.hp}</span>
                        <span className="text-[8px] md:text-[10px] font-bold text-emerald-400">DEF {k.defense}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-[10px] md:text-xs text-[#a68a61] text-left italic leading-relaxed line-clamp-3">
                    {k.description}
                  </div>

                  {selectedKinds.find(sk => sk.id === k.id) && (
                    <div className="absolute top-2 right-2"><Check className="w-4 h-4 md:w-6 md:h-6 text-gold" /></div>
                  )}
                </button>
              ))}
            </div>
            <button 
              disabled={selectedKinds.length !== numKinds}
              onClick={() => onComplete(selectedKinds)}
              className="w-full py-4 md:py-6 bg-[#1a1514] border-ornate text-gold font-bold tracking-[0.2em] hover:bg-[#2a2220] disabled:opacity-30 transition-all text-lg md:text-xl shadow-2xl"
            >
              CONFIRM CLASSES
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export interface BoardPlacementScreenProps {
  onComplete: (spawns: {row: number, col: number, kindId: string}[]) => void;
  onBack: () => void;
  playerIndex?: number;
  selectedKinds: MinionKind[];
}

export const BoardPlacementScreen: React.FC<BoardPlacementScreenProps> = ({ onComplete, onBack, playerIndex = 0, selectedKinds }) => {
  const [spawns, setSpawns] = useState<{row: number, col: number, kindId: string}[]>([]);
  const [selectedKindId, setSelectedKindId] = useState<string>(selectedKinds[0]?.id || '');

  const spawnableHexes = playerIndex === 0 
    ? [[0,0], [0,1], [1,0], [0,2], [1,1]]
    : [[7,7], [7,6], [6,7], [7,5], [6,6]];

  const isSpawnable = (r: number, c: number) => spawnableHexes.some(([row, col]) => row === r && col === c);

  const dummyHexes: Hex[][] = Array(8).fill(null).map((_, r) => 
    Array(8).fill(null).map((_, c) => ({ 
      row: r, 
      col: c, 
      owner: isSpawnable(r, c) ? playerIndex : undefined 
    }))
  );

  return (
    <div className="min-h-full w-full bg-[#0a0808] text-[#e6d5c3] font-serif p-4 md:p-8 flex items-center justify-center relative overflow-y-auto">
      <button 
        onClick={onBack}
        className="absolute top-4 left-4 md:top-8 md:left-8 flex items-center gap-2 text-[#a68a61] hover:text-gold transition-colors uppercase tracking-widest font-bold text-xs md:text-sm z-50"
      >
        <ChevronLeft className="w-4 h-4 md:w-5 md:h-5" /> Back
      </button>
      <div className="max-w-6xl w-full panel-dark border-ornate p-4 md:p-12 shadow-2xl my-4 md:my-8">
        <div className="space-y-8 md:space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="text-center space-y-2">
            <h2 className="text-3xl md:text-5xl font-bold text-gold tracking-widest uppercase">Initial Summoning</h2>
            <p className="text-[#a68a61] italic text-sm md:text-lg">Select a warrior and a location to begin your conquest.</p>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12 items-start">
            {/* Minion Selection */}
            <div className="space-y-4 md:space-y-6">
              <h3 className="text-lg md:text-xl font-bold text-gold uppercase tracking-widest border-b border-[#3a2a24] pb-2">1. Choose Warrior</h3>
              <div className="grid grid-cols-1 gap-3 md:gap-4">
                {selectedKinds.map(k => (
                  <button
                    key={k.id}
                    onClick={() => setSelectedKindId(k.id)}
                    className={`p-3 md:p-4 border-2 transition-all flex items-center gap-3 md:gap-4 relative overflow-hidden group
                      ${selectedKindId === k.id ? 'border-gold bg-[#1a1514] shadow-[0_0_15px_rgba(212,175,55,0.2)]' : 'border-[#3a2a24] bg-black/40 hover:border-[#8c6d46]'}`}
                  >
                    <div className="w-10 h-10 md:w-14 md:h-14 rounded-full border-2 border-[#3a2a24] group-hover:border-gold/50 overflow-hidden transition-colors shrink-0">
                      <img src={`https://picsum.photos/seed/${k.name}_icon/100/100`} alt={k.name} className="w-full h-full object-cover grayscale opacity-60 group-hover:opacity-100 group-hover:grayscale-0 transition-all duration-500" referrerPolicy="no-referrer" />
                    </div>
                    <div className="flex-1 text-left">
                      <div className="font-bold uppercase tracking-wider text-gold text-base md:text-lg">{k.name}</div>
                      <div className="flex gap-2 md:gap-3 mt-1">
                        <span className="text-[8px] md:text-[10px] font-bold text-sky-400">HP {k.hp}</span>
                        <span className="text-[8px] md:text-[10px] font-bold text-emerald-400">DEF {k.defense}</span>
                      </div>
                    </div>
                    {selectedKindId === k.id && <Check className="w-4 h-4 md:w-6 md:h-6 text-gold" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Board Selection */}
            <div className="space-y-4 md:space-y-6">
              <h3 className="text-lg md:text-xl font-bold text-gold uppercase tracking-widest border-b border-[#3a2a24] pb-2">2. Choose Location</h3>
              <div className="w-full min-h-[300px] md:min-h-[400px] bg-black/40 border border-[#3a2a24] p-2 md:p-4 flex items-center justify-center overflow-hidden rounded-sm shadow-inner">
                <div className="scale-75 md:scale-90 lg:scale-100 transition-transform">
                  <HexGrid 
                    hexes={dummyHexes} 
                    onHexClick={(r, c) => {
                      if (!isSpawnable(r, c)) return;
                      setSpawns([{ row: r, col: c, kindId: selectedKindId }]);
                    }}
                    selectedHex={null}
                    purchasableHexes={spawns}
                  />
                </div>
              </div>

              <div className="flex justify-center">
                {spawns.length > 0 ? (
                  <div className="px-4 md:px-8 py-2 md:py-4 bg-[#1a1514] border border-gold/30 text-gold rounded-sm flex items-center gap-3 md:gap-4 animate-in fade-in zoom-in shadow-lg">
                    <span className="text-sm text-[#a68a61] uppercase font-bold tracking-widest">Summoning at:</span>
                    <span className="font-mono text-2xl text-white">({spawns[0].row}, {spawns[0].col})</span>
                  </div>
                ) : (
                  <div className="px-8 py-4 bg-black/20 border border-dashed border-[#3a2a24] text-[#a68a61] rounded-sm flex items-center gap-3 italic text-sm tracking-widest uppercase">
                    Select a location on the grid...
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="pt-8">
            <button 
              disabled={spawns.length < 1}
              onClick={() => onComplete(spawns)}
              className="w-full py-6 bg-[#1a1514] border-ornate text-gold font-bold tracking-[0.4em] hover:bg-[#2a2220] disabled:opacity-30 transition-all shadow-2xl text-2xl uppercase"
            >
              CONFIRM SUMMONING
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface HomeScreenProps {
  onCreate: () => void;
  onJoin: (code: string, mode: GameMode) => void;
  onBack: () => void;
  rooms: any[];
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ 
  onCreate, onJoin, onBack, rooms
}) => {
  const [isJoining, setIsJoining] = useState(false);
  // 🛡️ ป้องกันหน้าจอขาวใน HomeScreen 
  const safeRooms = Array.isArray(rooms) ? rooms : [];

  return (
    <div className="flex flex-col items-center justify-center h-full bg-[#0a0808] text-[#e6d5c3] font-serif p-8 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(140,109,70,0.15)_0%,transparent_70%)] pointer-events-none" />
      
      <button 
        onClick={onBack}
        className="absolute top-8 left-8 flex items-center gap-2 text-[#a68a61] hover:text-gold transition-colors uppercase tracking-widest font-bold text-sm z-20"
      >
        <ChevronLeft className="w-5 h-5" /> Back
      </button>
      <div className="max-w-4xl w-full text-center space-y-12 relative z-10">
        <h1 className="text-8xl font-bold tracking-widest text-gold drop-shadow-[0_4px_15px_rgba(0,0,0,0.9)] mb-16">
          ARENA
        </h1>
        
        {!isJoining ? (
          <div className="flex flex-col gap-6 items-center">
            <button 
              onClick={onCreate}
              className="w-80 py-5 bg-[#1a1514] border-ornate hover:bg-[#2a2220] text-gold font-bold tracking-widest transition-all duration-300 hover:scale-105 shadow-xl flex items-center justify-center gap-3 text-xl"
            >
              <Users className="w-6 h-6" /> CREATE ROOM
            </button>

            <button 
              onClick={() => setIsJoining(true)}
              className="w-80 py-5 bg-transparent border-ornate hover:bg-[#1a1514] text-[#e6d5c3] font-bold tracking-widest transition-all duration-300 hover:scale-105 shadow-xl flex items-center justify-center gap-3 text-xl"
            >
              <Search className="w-6 h-6" /> JOIN ROOM
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-8 items-center animate-in fade-in zoom-in duration-300 w-full max-w-2xl mx-auto">
            <div className="w-full space-y-4">
              <div className="flex justify-between items-end">
                <label className="block text-sm font-bold uppercase tracking-widest text-[#a68a61]">Available Rooms</label>
                <span className="text-xs text-gold/50">{safeRooms.length} Rooms Found</span>
              </div>
              
              <div className="grid grid-cols-1 gap-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                {safeRooms.filter(r => r && r.status === 'waiting' && r.players && r.players.length < 2).length > 0 ? (
                  safeRooms.filter(r => r && r.status === 'waiting' && r.players && r.players.length < 2).map((room) => (
                    <button
                      key={room.code}
                      onClick={() => onJoin(room.code, room.mode)}
                      className="flex items-center justify-between p-6 bg-[#1a1514] border-ornate hover:bg-[#2a2220] transition-all group relative overflow-hidden"
                    >
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-gold scale-y-0 group-hover:scale-y-100 transition-transform" />
                      <div className="flex flex-col items-start">
                        <span className="text-gold font-bold text-xl tracking-widest uppercase">{room.host}'S ROOM</span>
                        <span className="text-xs text-[#a68a61] uppercase mt-1">Mode: {room.mode}</span>
                      </div>
                      <div className="flex items-center gap-6">
                        <div className="flex -space-x-2">
                          {Array.from({ length: 2 }).map((_, i) => (
                            <div key={i} className={`w-8 h-8 rounded-full border-2 border-[#0a0808] flex items-center justify-center ${i < (room.players?.length || 0) ? 'bg-gold' : 'bg-[#2a2220]'}`}>
                              <Users className={`w-4 h-4 ${i < (room.players?.length || 0) ? 'text-black' : 'text-[#3a2a24]'}`} />
                            </div>
                          ))}
                        </div>
                        <div className="px-6 py-2 bg-gold/10 border border-gold/30 text-gold text-xs font-bold uppercase tracking-widest group-hover:bg-gold group-hover:text-black transition-all">
                          Join
                        </div>
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="p-20 border-2 border-dashed border-[#3a2a24] text-[#a68a61] flex flex-col items-center gap-4">
                    <Shield className="w-12 h-12 opacity-20" />
                    <p className="italic">No active rooms found. Create one to start!</p>
                    <button onClick={onCreate} className="text-gold underline hover:text-white transition-colors">Create Room</button>
                  </div>
                )}
              </div>
            </div>

            <button 
              onClick={() => setIsJoining(false)}
              className="px-12 py-4 bg-transparent border-ornate hover:bg-[#1a1514] text-[#e6d5c3] font-bold tracking-widest transition-colors uppercase"
            >
              Back
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

interface LobbyScreenProps {
  roomCode: string;
  onStart: () => void;
  onBack: () => void;
  players: string[];
  isHost: boolean;
}

export const LobbyScreen: React.FC<LobbyScreenProps> = ({ roomCode, onStart, onBack, players, isHost }) => {
  // 🛡️ ขั้นตอนที่ 1: เตรียม Safe Array เพื่อป้องกันจอขาว
  const safePlayers = Array.isArray(players) ? players : (players ? [players] : []);

  // 🛡️ ขั้นตอนที่ 2: ดึงชื่อผู้เล่นออกมาเตรียมไว้
  const player1Name = safePlayers.length > 0 ? safePlayers[0] : 'Host';
  const player2Name = safePlayers.length > 1 ? safePlayers[1] : 'Waiting...';
  const hasOpponent = safePlayers.length > 1;

  return (
    <div className="flex flex-col items-center justify-center h-full bg-[#0a0808] text-[#e6d5c3] font-serif p-8 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(140,109,70,0.1)_0%,transparent_70%)] pointer-events-none" />
      
      <button 
        onClick={onBack}
        className="absolute top-8 left-8 flex items-center gap-2 text-[#a68a61] hover:text-gold transition-colors uppercase tracking-widest font-bold text-sm z-20"
      >
        <ChevronLeft className="w-5 h-5" /> Back
      </button>

      <div className="max-w-3xl w-full panel-dark border-ornate p-16 shadow-[0_0_60px_rgba(0,0,0,0.9)] relative z-10 text-center space-y-12">
        <div className="space-y-4">
          <h2 className="text-2xl font-bold tracking-widest text-[#a68a61] uppercase">Arena Status</h2>
          <div className="text-4xl font-bold text-gold tracking-widest bg-[#1a1514] py-8 rounded-sm border-ornate shadow-inner uppercase">
            Preparing for Battle
          </div>
          <p className="text-xs text-[#a68a61] tracking-widest uppercase">Room: {roomCode}</p>
        </div>

        <div className="flex justify-center gap-12 py-8">
          {/* Player 1 Slot */}
          <div className="flex flex-col items-center gap-4">
            <div className="w-20 h-20 rounded-full bg-[#8c6d46] border-2 border-gold flex items-center justify-center shadow-lg">
              <Users className="w-10 h-10 text-white" />
            </div>
            <span className="font-bold text-gold">{player1Name}</span>
            <span className="text-xs text-emerald-500 font-bold uppercase tracking-widest">Ready</span>
          </div>

          {/* Player 2 Slot */}
          <div className="flex flex-col items-center gap-4">
            <div className={`w-20 h-20 rounded-full border-2 flex items-center justify-center shadow-lg transition-all duration-500 ${hasOpponent ? 'bg-[#8c6d46] border-gold' : 'bg-[#1a1514] border-[#3a2a24] opacity-50'}`}>
              <Users className={`w-10 h-10 ${hasOpponent ? 'text-white' : 'text-[#3a2a24]'}`} />
            </div>
            <span className={`font-bold transition-colors ${hasOpponent ? 'text-gold' : 'text-[#3a2a24]'}`}>
              {player2Name}
            </span>
            {hasOpponent && <span className="text-xs text-emerald-500 font-bold uppercase tracking-widest">Connected</span>}
          </div>
        </div>

        {isHost ? (
          <button 
            onClick={onStart}
            disabled={!hasOpponent}
            className="w-full py-5 bg-gold text-black font-bold tracking-widest transition-all duration-300 disabled:opacity-50 text-xl hover:scale-105 shadow-[0_0_20px_rgba(212,175,55,0.3)]"
          >
            START MATCH
          </button>
        ) : (
          <div className="w-full py-5 bg-[#1a1514] border-ornate text-[#a68a61] font-bold tracking-widest animate-pulse">
            WAITING FOR HOST TO START...
          </div>
        )}
      </div>
    </div>
  );
};

interface StrategyEditorScreenProps {
  onSubmit: (scripts: Record<string, string>) => void;
  onBack: () => void;
  initialScripts?: Record<string, string>;
  selectedKinds?: MinionKind[];
}

export const StrategyEditorScreen: React.FC<StrategyEditorScreenProps> = ({ onSubmit, onBack, initialScripts, selectedKinds }) => {
  const kindsToEdit = selectedKinds && selectedKinds.length > 0 ? selectedKinds : availableKinds;

  // 1. เก็บ Strategy ของแต่ละ Minion
  const [scriptsMap, setScriptsMap] = useState<Record<string, string>>(() => {
    if (initialScripts && Object.keys(initialScripts).length > 0) return initialScripts;
    const initial: Record<string, string> = {};
    kindsToEdit.forEach(k => { initial[k.id] = k.strategy; });
    return initial;
  });

  // 2. เก็บสถานะการ Validate ของแต่ละ Minion ('pending' | 'valid' | 'invalid')
  const [validationStatus, setValidationStatus] = useState<Record<string, 'pending' | 'valid' | 'invalid'>>(() => {
    const initial: Record<string, 'pending' | 'valid' | 'invalid'> = {};
    kindsToEdit.forEach(k => { initial[k.id] = 'pending'; });
    return initial;
  });

  // 3. เก็บข้อความ Error (ถ้ามี)
  const [errorMessage, setErrorMessage] = useState<string>('');

  const [activeKindId, setActiveKindId] = useState<string>(kindsToEdit[0].id);
  const currentScript = scriptsMap[activeKindId] || '';

  const handleScriptChange = (newScript: string) => {
    setScriptsMap(prev => ({ ...prev, [activeKindId]: newScript }));
    // เมื่อมีการพิมพ์แก้โค้ด ให้รีเซ็ตสถานะเป็น pending
    setValidationStatus(prev => ({ ...prev, [activeKindId]: 'pending' }));
    setErrorMessage('');
  };

  // 💡 ฟังก์ชันจำลองการ Validate (เดี๋ยวเราต้องเชื่อมกับ Backend หรือ Logic จริงๆ ของคุณ)
  const handleValidate = () => {
    const scriptToTest = scriptsMap[activeKindId];
    
    // --- 🚧 ตรงนี้คือจุดที่คุณต้องใส่ Logic ตรวจสอบ Syntax ---
    // ตัวอย่าง: สมมติว่าถ้าไม่มีคำว่า 'done' ถือว่าผิด
    if (!scriptToTest.includes('done')) {
        setValidationStatus(prev => ({ ...prev, [activeKindId]: 'invalid' }));
        setErrorMessage('Syntax Error: Strategy must end with "done"');
    } else {
        setValidationStatus(prev => ({ ...prev, [activeKindId]: 'valid' }));
        setErrorMessage('Validate!');
    }
    // ---------------------------------------------------
  };

  const handleSubmit = () => {
    // ออปชันเสริม: เช็คว่า Validate ผ่านหมดทุกตัวหรือยังก่อนให้ไปต่อ
    // const allValid = Object.values(validationStatus).every(status => status === 'valid');
    // if (!allValid) { alert("Please validate all strategies first!"); return; }
    
    onSubmit(scriptsMap);
  };

  return (
    <div className="min-h-full w-full bg-[#0a0808] text-[#e6d5c3] font-serif p-4 md:p-12 flex flex-col items-center justify-center relative overflow-y-auto">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(140,109,70,0.05)_0%,transparent_70%)] pointer-events-none" />
      
      <div className="max-w-7xl w-full flex flex-col md:flex-row justify-between items-center gap-4 mb-6 md:mb-8 relative z-10">
        <h1 className="text-2xl md:text-5xl font-bold tracking-widest text-gold drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] uppercase text-center md:text-left">Strategy Editor</h1>
        <button 
          onClick={onBack}
          className="w-full md:w-auto px-6 md:px-8 py-2 md:py-3 bg-[#1a1514] border-ornate text-gold font-bold tracking-widest hover:bg-[#2a2220] transition-all text-xs md:text-sm"
        >
          BACK
        </button>
      </div>

      <div className="max-w-7xl w-full panel-dark border-ornate p-4 md:p-8 flex flex-col gap-6 md:gap-8 mb-6 md:mb-8 relative z-10 shadow-2xl min-h-[500px] md:min-h-[600px]">
        {/* แถบเลือก Minion */}
        <div className="flex flex-wrap gap-2 md:gap-4 justify-center md:justify-start">
          {kindsToEdit.map((kind) => {
            const isCurrent = activeKindId === kind.id;
            const status = validationStatus[kind.id];
            
            // กำหนดสีไฟสถานะ
            let dotColor = 'bg-[#3a2a24]'; // pending (เทา)
            if (status === 'valid') dotColor = 'bg-emerald-500 shadow-[0_0_5px_#10b981]'; // เขียว
            if (status === 'invalid') dotColor = 'bg-rose-500 shadow-[0_0_5px_#f43f5e]'; // แดง

            return (
              <button
                key={kind.id}
                onClick={() => { setActiveKindId(kind.id); setErrorMessage(''); }}
                className={`px-3 md:px-8 py-2 md:py-3 border transition-all text-[10px] md:text-sm font-bold tracking-widest uppercase min-w-[80px] md:min-w-[140px] rounded-sm flex items-center justify-center gap-2 relative
                  ${isCurrent 
                    ? 'bg-[#2a2220] border-gold text-gold shadow-[0_0_15px_rgba(140,109,70,0.3)]' 
                    : 'bg-[#1a1514] border-[#3a2a24] text-[#a68a61] hover:border-[#8c6d46]'}`}
              >
                {kind.name}
                <div className="flex items-center gap-1">
                  <div className={`w-2 h-2 rounded-full ${dotColor} transition-colors duration-300`} title={`Status: ${status}`} />
                </div>
              </button>
            );
          })}
        </div>

        {/* ส่วน Editor และปุ่ม Validate */}
        <div className="space-y-4 flex-1 flex flex-col min-h-[300px] md:min-h-[400px]">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <h2 className="text-lg md:text-2xl font-bold text-gold tracking-widest uppercase flex items-center gap-2 md:gap-3">
              <ScrollText className="w-4 h-4 md:w-6 md:h-6" /> Code Editor - {kindsToEdit.find(k => k.id === activeKindId)?.name}
            </h2>
            
            {/* 💡 เพิ่มปุ่ม Validate ตรงนี้ */}
            <button 
              onClick={handleValidate}
              className="px-6 py-2 bg-indigo-900/30 border border-indigo-500/50 text-indigo-300 hover:bg-indigo-800/50 hover:text-indigo-100 transition-colors font-bold tracking-widest uppercase text-xs md:text-sm shadow-lg flex items-center gap-2"
            >
              <Check className="w-4 h-4" /> Validate Syntax
            </button>
          </div>
          
          <div className="flex-1 border border-[#3a2a24] bg-black/60 rounded-sm overflow-hidden flex flex-col shadow-inner min-h-[200px] md:min-h-[300px] relative">
            <textarea 
              value={currentScript}
              onChange={e => handleScriptChange(e.target.value)}
              spellCheck={false}
              className="w-full h-full p-4 md:p-6 font-mono text-xs md:text-lg focus:outline-none resize-none bg-transparent text-emerald-400/90 selection:bg-gold/30"
              placeholder="// Enter your strategy here..."
            />
            
            {/* แสดง Error Message ด้านล่างกล่องข้อความ */}
            {errorMessage && (
              <div className={`absolute bottom-0 left-0 w-full p-2 text-xs md:text-sm font-bold tracking-widest text-center
                ${validationStatus[activeKindId] === 'valid' ? 'bg-emerald-900/80 text-emerald-200' : 'bg-rose-900/80 text-rose-200'}`}>
                {errorMessage}
              </div>
            )}
          </div>
        </div>
      </div>

      <button 
        onClick={handleSubmit}
        className="w-full max-w-xl mx-auto py-4 md:py-6 bg-[#1a1514] border-ornate text-lg md:text-2xl font-bold tracking-[0.2em] md:tracking-[0.3em] hover:bg-[#2a2220] transition-all active:scale-[0.98] shadow-[0_0_30px_rgba(0,0,0,0.5)] uppercase mb-8"
      >
        Lock Strategy
      </button>
    </div>
  );
};

export const WaitingScreen: React.FC<{ onBack: () => void, mode?: GameMode, isConnected?: boolean }> = ({ onBack, mode, isConnected }) => {
  const isAI = mode === 'AI_VS_PLAYER' || mode === 'AI_VS_AI';
  return (
    <div className="min-h-full w-full bg-[#0a0808] text-[#e6d5c3] font-serif p-4 md:p-8 flex items-center justify-center relative overflow-y-auto">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(140,109,70,0.1)_0%,transparent_70%)] pointer-events-none" />
      
      <button 
        onClick={onBack}
        className="absolute top-4 left-4 md:top-8 md:left-8 flex items-center gap-2 text-[#a68a61] hover:text-gold transition-colors uppercase tracking-widest font-bold text-xs md:text-sm z-20"
      >
        <ChevronLeft className="w-4 h-4 md:w-5 md:h-5" /> Back
      </button>
      <div className="max-w-2xl w-full panel-dark border-ornate p-8 md:p-12 shadow-2xl text-center space-y-6 md:space-y-8 animate-in fade-in zoom-in duration-700 my-4 md:my-8">
        <div className="relative w-24 h-24 md:w-32 md:h-32 mx-auto">
          {!isConnected ? (
            <div className="absolute inset-0 flex items-center justify-center">
              <AlertCircle className="w-16 h-16 text-rose-500 animate-pulse" />
            </div>
          ) : (
            <>
              <div className="absolute inset-0 border-4 border-gold/20 rounded-full animate-ping" />
              <div className="absolute inset-0 border-t-4 border-gold rounded-full animate-spin" />
              <Swords className="w-8 h-8 md:w-12 md:h-12 text-gold absolute inset-0 m-auto animate-pulse" />
            </>
          )}
        </div>
        <div className="space-y-2 md:space-y-4">
          <h2 className={`text-2xl md:text-4xl font-bold tracking-[0.1em] md:tracking-[0.2em] uppercase ${!isConnected ? 'text-rose-500' : 'text-gold'}`}>
            {!isConnected ? 'Connection Lost' : (isAI ? 'Initializing Arena' : 'Waiting for Opponent')}
          </h2>
          <p className="text-[#a68a61] italic text-sm md:text-lg">
            {!isConnected 
              ? 'The link to the server has been severed. Check your connection.' 
              : (isAI ? 'The machine is preparing its strategy. Steel your heart.' : 'Both players must lock their strategies to begin the match...')}
          </p>
        </div>
        
        {isConnected && (
          <div className="flex justify-center gap-3 md:gap-4 mt-8 md:mt-12">
            {[0, 1, 2].map(i => (
              <div key={i} className="w-2 h-2 md:w-3 md:h-3 bg-gold rounded-full animate-bounce" style={{ animationDelay: `${i * 0.2}s` }} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};