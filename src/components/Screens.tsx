import React, { useState } from 'react';
import { Play, Users, Cpu, Swords, Shield, ScrollText, Check, AlertCircle, ChevronLeft, Sparkles, Search } from 'lucide-react';
import { motion } from 'motion/react';
import { Config, GameMode, MinionKind, Hex } from '../game/types';
import { parseStrategy } from '../game/parser';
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
    { id: 'pvp', name: 'Player vs Player', icon: Users, desc: 'Battle against another human warrior.' },
    { id: 'duel', name: 'Player vs Bot', icon: Swords, desc: 'Test your strategy against the machine.' },
    { id: 'auto', name: 'Bot vs Bot', icon: Cpu, desc: 'Observe the clash of two automated minds.' }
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
          <h1 className="text-6xl font-bold tracking-[0.2em] text-gold drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] uppercase">Create Room</h1>
          <p className="text-[#a68a61] italic text-xl">Select the trials that await you.</p>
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
    <div className="h-full bg-[#0a0808] text-[#e6d5c3] font-serif p-8 flex items-center justify-center relative">
      <button 
        onClick={handleInternalBack}
        className="absolute top-8 left-8 flex items-center gap-2 text-[#a68a61] hover:text-gold transition-colors uppercase tracking-widest font-bold text-sm"
      >
        <ChevronLeft className="w-5 h-5" /> Back
      </button>
      <div className="max-w-4xl w-full panel-dark border-ornate p-12 shadow-2xl space-y-12">
        {step === 'kinds' && (
          <div className="text-center space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-4xl font-bold text-gold tracking-widest uppercase">Number of Minion Kinds</h2>
            <div className="flex justify-center gap-8">
              {[1, 2, 3, 4, 5].map(n => (
                <button 
                  key={n}
                  onClick={() => { setNumKinds(n); setStep('selection'); }}
                  className="w-20 h-20 rounded-full border-2 border-[#8c6d46] flex items-center justify-center text-3xl font-bold hover:border-gold hover:text-gold transition-all hover:scale-110"
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 'selection' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="text-center">
              <h2 className="text-4xl font-bold text-gold tracking-widest uppercase">Select {numKinds} Classes</h2>
              <p className="text-[#a68a61] italic mt-2">Choose the warriors that will represent your house.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {availableKinds.map(k => (
                <button 
                  key={k.id}
                  onClick={() => handleToggleKind(k)}
                  className={`p-6 border-2 transition-all flex flex-col gap-4 relative overflow-hidden group
                    ${selectedKinds.find(sk => sk.id === k.id) ? 'border-gold bg-[#1a1514] shadow-[0_0_20px_rgba(212,175,55,0.2)]' : 'border-[#3a2a24] bg-black/40 hover:border-[#8c6d46]'}`}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full border-2 border-[#3a2a24] group-hover:border-gold/50 overflow-hidden transition-colors">
                      <img src={`https://picsum.photos/seed/${k.name}_portrait/100/100`} alt={k.name} className="w-full h-full object-cover grayscale opacity-40 group-hover:opacity-100 group-hover:grayscale-0 transition-all duration-500" />
                    </div>
                    <div className="text-left">
                      <div className="text-xl font-bold uppercase tracking-widest text-gold">{k.name}</div>
                      <div className="flex gap-3 mt-1">
                        <span className="text-[10px] font-bold text-sky-400">HP {k.hp}</span>
                        <span className="text-[10px] font-bold text-emerald-400">DEF {k.defense}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-xs text-[#a68a61] text-left italic leading-relaxed">
                    {k.description}
                  </div>

                  {selectedKinds.find(sk => sk.id === k.id) && (
                    <div className="absolute top-2 right-2"><Check className="w-6 h-6 text-gold" /></div>
                  )}
                </button>
              ))}
            </div>
            <button 
              disabled={selectedKinds.length !== numKinds}
              onClick={() => onComplete(selectedKinds)}
              className="w-full py-4 bg-[#1a1514] border-ornate text-gold font-bold tracking-widest hover:bg-[#2a2220] disabled:opacity-30 transition-all"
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
    <div className="h-full bg-[#0a0808] text-[#e6d5c3] font-serif p-8 flex items-center justify-center relative">
      <button 
        onClick={onBack}
        className="absolute top-8 left-8 flex items-center gap-2 text-[#a68a61] hover:text-gold transition-colors uppercase tracking-widest font-bold text-sm"
      >
        <ChevronLeft className="w-5 h-5" /> Back
      </button>
      <div className="max-w-5xl w-full panel-dark border-ornate p-12 shadow-2xl space-y-12">
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="text-center">
            <h2 className="text-4xl font-bold text-gold tracking-widest uppercase">Initial Summoning</h2>
            <p className="text-[#a68a61] italic mt-2">Select a warrior and a location to begin your conquest.</p>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            {/* Minion Selection */}
            <div className="space-y-6">
              <h3 className="text-xl font-bold text-gold uppercase tracking-widest border-b border-[#3a2a24] pb-2">1. Choose Warrior</h3>
              <div className="grid grid-cols-1 gap-4">
                {selectedKinds.map(k => (
                  <button
                    key={k.id}
                    onClick={() => setSelectedKindId(k.id)}
                    className={`p-4 border-2 transition-all flex items-center gap-4 relative overflow-hidden
                      ${selectedKindId === k.id ? 'border-gold bg-[#1a1514] shadow-[0_0_15px_rgba(212,175,55,0.2)]' : 'border-[#3a2a24] bg-black/40 hover:border-[#8c6d46]'}`}
                  >
                    <div className="w-12 h-12 rounded-full border-2 border-[#3a2a24] overflow-hidden">
                      <img src={`https://picsum.photos/seed/${k.name}_icon/100/100`} alt={k.name} className="w-full h-full object-cover grayscale opacity-60" />
                    </div>
                    <div className="flex-1 text-left">
                      <div className="font-bold uppercase tracking-wider text-gold">{k.name}</div>
                      <div className="text-[10px] text-[#a68a61]">HP: {k.hp} | DEF: {k.defense}</div>
                    </div>
                    {selectedKindId === k.id && <Check className="w-5 h-5 text-gold" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Board Selection */}
            <div className="space-y-6">
              <h3 className="text-xl font-bold text-gold uppercase tracking-widest border-b border-[#3a2a24] pb-2">2. Choose Location</h3>
              <div className="w-full aspect-video bg-black/40 border border-[#3a2a24] p-4 flex items-center justify-center overflow-hidden">
                <div className="scale-75 origin-center">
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
                  <div className="px-6 py-3 bg-[#1a1514] border border-gold/30 text-gold rounded-sm flex items-center gap-3 animate-in fade-in zoom-in">
                    <span className="text-xs text-[#a68a61] uppercase font-bold">Summoning at:</span>
                    <span className="font-mono text-lg">({spawns[0].row}, {spawns[0].col})</span>
                  </div>
                ) : (
                  <div className="px-6 py-3 bg-black/20 border border-dashed border-[#3a2a24] text-[#a68a61] rounded-sm flex items-center gap-3 italic text-sm">
                    Select a location on the grid...
                  </div>
                )}
              </div>
            </div>
          </div>

          <button 
            disabled={spawns.length < 1}
            onClick={() => onComplete(spawns)}
            className="w-full py-5 bg-[#1a1514] border-ornate text-gold font-bold tracking-[0.3em] hover:bg-[#2a2220] disabled:opacity-30 transition-all shadow-2xl text-xl"
          >
            CONFIRM SUMMONING
          </button>
        </div>
      </div>
    </div>
  );
};

interface HomeScreenProps {
  onCreate: () => void;
  onJoin: (code: string) => void;
  onBack: () => void;
  rooms: any[];
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ 
  onCreate, onJoin, onBack, rooms
}) => {
  const [isJoining, setIsJoining] = useState(false);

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
                <span className="text-xs text-gold/50">{rooms.length} Rooms Found</span>
              </div>
              
              <div className="grid grid-cols-1 gap-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                {rooms.filter(r => r.status === 'waiting' && r.players.length < 2).length > 0 ? (
                  rooms.filter(r => r.status === 'waiting' && r.players.length < 2).map((room) => (
                    <button
                      key={room.code}
                      onClick={() => onJoin(room.code)}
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
                            <div key={i} className={`w-8 h-8 rounded-full border-2 border-[#0a0808] flex items-center justify-center ${i < room.players.length ? 'bg-gold' : 'bg-[#2a2220]'}`}>
                              <Users className={`w-4 h-4 ${i < room.players.length ? 'text-black' : 'text-[#3a2a24]'}`} />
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
          <div className="flex flex-col items-center gap-4">
            <div className="w-20 h-20 rounded-full bg-[#8c6d46] border-2 border-gold flex items-center justify-center shadow-lg">
              <Users className="w-10 h-10 text-white" />
            </div>
            <span className="font-bold text-gold">{players[0] || 'Host'}</span>
            <span className="text-xs text-emerald-500 font-bold uppercase tracking-widest">Ready</span>
          </div>

          <div className="flex flex-col items-center gap-4">
            <div className={`w-20 h-20 rounded-full border-2 flex items-center justify-center shadow-lg transition-all duration-500 ${players.length > 1 ? 'bg-[#8c6d46] border-gold' : 'bg-[#1a1514] border-[#3a2a24] opacity-50'}`}>
              <Users className={`w-10 h-10 ${players.length > 1 ? 'text-white' : 'text-[#3a2a24]'}`} />
            </div>
            <span className={`font-bold transition-colors ${players.length > 1 ? 'text-gold' : 'text-[#3a2a24]'}`}>
              {players[1] || 'Waiting...'}
            </span>
            {players.length > 1 && <span className="text-xs text-emerald-500 font-bold uppercase tracking-widest">Connected</span>}
          </div>
        </div>

        {isHost ? (
          <button 
            onClick={onStart}
            disabled={players.length < 2}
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

  // Map of minion ID to its current script
  const [scriptsMap, setScriptsMap] = useState<Record<string, string>>(() => {
    if (initialScripts && Object.keys(initialScripts).length > 0) return initialScripts;
    
    const initial: Record<string, string> = {};
    kindsToEdit.forEach(k => {
      initial[k.id] = k.strategy;
    });
    return initial;
  });

  const [activeKindId, setActiveKindId] = useState<string>(() => {
    return kindsToEdit[0].id;
  });

  const [error, setError] = useState<string | null>(null);
  const [isValidated, setIsValidated] = useState<boolean>(false);
  const [validationResults, setValidationResults] = useState<Record<string, { valid: boolean, error: string | null }>>({});

  const currentScript = scriptsMap[activeKindId] || '';

  const handleScriptChange = (newScript: string) => {
    setScriptsMap(prev => ({
      ...prev,
      [activeKindId]: newScript
    }));
    setIsValidated(false);
    setError(null);
    setValidationResults(prev => ({
      ...prev,
      [activeKindId]: { valid: false, error: null }
    }));
  };

  const handleValidate = () => {
    try {
      parseStrategy(currentScript);
      setIsValidated(true);
      setError(null);
      setValidationResults(prev => ({
        ...prev,
        [activeKindId]: { valid: true, error: null }
      }));
    } catch (e: any) {
      setIsValidated(false);
      const msg = e.message || 'Syntax error in strategy';
      setError(msg);
      setValidationResults(prev => ({
        ...prev,
        [activeKindId]: { valid: false, error: msg }
      }));
    }
  };

  const handleSubmit = () => {
    const results: Record<string, { valid: boolean, error: string | null }> = {};
    let allValid = true;
    let firstError: string | null = null;
    let firstErrorKind: string | null = null;

    kindsToEdit.forEach(kind => {
      try {
        parseStrategy(scriptsMap[kind.id]);
        results[kind.id] = { valid: true, error: null };
      } catch (e: any) {
        const msg = e.message || 'Syntax error';
        results[kind.id] = { valid: false, error: msg };
        allValid = false;
        if (!firstError) {
          firstError = msg;
          firstErrorKind = kind.name;
        }
      }
    });

    setValidationResults(results);

    if (allValid) {
      onSubmit(scriptsMap);
    } else {
      setError(`Validation failed for ${firstErrorKind}: ${firstError}`);
      if (firstErrorKind) {
        const kind = kindsToEdit.find(k => k.name === firstErrorKind);
        if (kind) setActiveKindId(kind.id);
      }
    }
  };

  return (
    <div className="h-full bg-[#0a0808] text-[#e6d5c3] font-serif p-12 flex flex-col relative overflow-auto">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(140,109,70,0.05)_0%,transparent_70%)] pointer-events-none" />
      
      <div className="flex justify-between items-start mb-8 relative z-10">
        <h1 className="text-5xl font-bold tracking-widest text-gold drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] uppercase">Strategy Editor</h1>
        <button 
          onClick={onBack}
          className="px-8 py-3 bg-[#1a1514] border-ornate text-gold font-bold tracking-widest hover:bg-[#2a2220] transition-all text-sm"
        >
          BACK
        </button>
      </div>

      <div className="flex-1 panel-dark border-ornate p-8 flex flex-col gap-8 mb-8 relative z-10 shadow-2xl">
        <div className="flex flex-wrap gap-4">
          {kindsToEdit.map((kind) => {
            const status = validationResults[kind.id];
            return (
              <button
                key={kind.id}
                onClick={() => {
                  setActiveKindId(kind.id);
                  setIsValidated(status?.valid || false);
                  setError(status?.error || null);
                }}
                className={`px-8 py-3 border transition-all text-sm font-bold tracking-widest uppercase min-w-[140px] rounded-sm flex items-center justify-center gap-2
                  ${activeKindId === kind.id 
                    ? 'bg-[#2a2220] border-gold text-gold shadow-[0_0_15px_rgba(140,109,70,0.3)]' 
                    : 'bg-[#1a1514] border-[#8c6d46] text-[#a68a61] hover:border-gold hover:text-gold'}`}
              >
                {kind.name}
                {status?.valid && <Check className="w-3 h-3 text-emerald-400" />}
                {status?.error && <AlertCircle className="w-3 h-3 text-red-400" />}
              </button>
            );
          })}
        </div>

        <div className="space-y-4 flex-1 flex flex-col">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gold tracking-widest uppercase flex items-center gap-3">
              <ScrollText className="w-6 h-6" /> Code Editor - {kindsToEdit.find(k => k.id === activeKindId)?.name}
            </h2>
            <button 
              onClick={handleValidate}
              className="px-6 py-2 bg-[#1a1514] border border-gold/50 text-gold font-bold tracking-widest hover:bg-gold hover:text-black transition-all text-sm flex items-center gap-2"
            >
              <Check className="w-4 h-4" /> VALIDATE
            </button>
          </div>
          <div className="flex-1 border border-[#3a2a24] bg-black/60 rounded-sm overflow-hidden flex flex-col shadow-inner">
            <textarea 
              value={currentScript}
              onChange={e => handleScriptChange(e.target.value)}
              spellCheck={false}
              className="w-full h-full p-6 font-mono text-lg focus:outline-none resize-none bg-transparent text-emerald-400/90 selection:bg-gold/30"
              placeholder="// Enter your strategy here..."
            />
          </div>
        </div>

        <div className="flex flex-col items-start gap-4 h-8">
          {error && (
            <div className="text-red-400 text-sm font-mono flex items-center gap-2 bg-red-950/30 px-4 py-2 rounded-sm border border-red-900/50">
              <AlertCircle className="w-4 h-4" /> {error}
            </div>
          )}
          {isValidated && !error && (
            <div className="text-emerald-400 text-sm font-mono flex items-center gap-2 bg-emerald-950/30 px-4 py-2 rounded-sm border border-emerald-900/50">
              <Check className="w-4 h-4" /> Strategy is valid!
            </div>
          )}
        </div>
      </div>

      <button 
        onClick={handleSubmit}
        className="w-full max-w-xl mx-auto py-6 bg-[#1a1514] border-ornate text-gold text-2xl font-bold tracking-[0.3em] hover:bg-[#2a2220] transition-all active:scale-[0.98] shadow-[0_0_30px_rgba(0,0,0,0.5)] uppercase"
      >
        Lock Strategy
      </button>
    </div>
  );
};

export const WaitingScreen: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full bg-[#0a0808] text-[#e6d5c3] font-serif p-8 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(140,109,70,0.1)_0%,transparent_70%)] pointer-events-none" />
      
      <button 
        onClick={onBack}
        className="absolute top-8 left-8 flex items-center gap-2 text-[#a68a61] hover:text-gold transition-colors uppercase tracking-widest font-bold text-sm z-20"
      >
        <ChevronLeft className="w-5 h-5" /> Back
      </button>
      <div className="text-center space-y-8 animate-in fade-in duration-1000">
        <div className="relative">
          <div className="w-32 h-32 border-4 border-gold/20 border-t-gold rounded-full animate-spin mx-auto" />
          <Swords className="w-12 h-12 text-gold absolute inset-0 m-auto animate-pulse" />
        </div>
        <div className="space-y-2">
          <h2 className="text-4xl font-bold tracking-[0.2em] text-gold uppercase">Waiting for Opponent</h2>
          <p className="text-[#a68a61] italic">Both players must lock their strategies to begin the match...</p>
        </div>
        
        <div className="flex justify-center gap-4 mt-12">
          <div className="w-3 h-3 bg-gold rounded-full animate-bounce [animation-delay:-0.3s]" />
          <div className="w-3 h-3 bg-gold rounded-full animate-bounce [animation-delay:-0.15s]" />
          <div className="w-3 h-3 bg-gold rounded-full animate-bounce" />
        </div>
      </div>
    </div>
  );
};
