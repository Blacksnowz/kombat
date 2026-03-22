import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GameState, Hex, MinionKind } from '../types';
import { HexGrid } from './HexGrid';
import { Shield, Coins, Users, FastForward, Play, Square, Flag, Trophy, Skull, Scale, ScrollText, Book } from 'lucide-react';

interface GameScreenProps {
  gameState: GameState;
  onAction: (action: string, payload: any) => void;
  onExit: () => void;
}

export const GameScreen: React.FC<GameScreenProps> = ({ gameState, onAction, onExit }) => {
  const [showEndBanner, setShowEndBanner] = useState(false);
  const [selectedMinionKind, setSelectedMinionKind] = useState<MinionKind | null>(null);
  const [selectedHex, setSelectedHex] = useState<{row: number, col: number} | null>(null);
  const logEndRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    if (gameState.status === 'ended' && !showEndBanner) {
      setShowEndBanner(true);
    }
  }, [gameState.status, showEndBanner]);

  const isBotVsBot = gameState.mode === 'bot_vs_bot';
  const isMyTurn = true; // Logic for turn checking can be added here if needed

  const handleNextTurn = () => {
    if (gameState.status === 'playing' && !isBotVsBot) {
      onAction('end_turn', {});
      setSelectedMinionKind(null);
    }
  };

  const handleHexClick = (r: number, c: number) => {
    if (gameState.status !== 'playing' || isBotVsBot) return;
    setSelectedHex({ row: r, col: c });
  };

  const handleBuyHex = () => {
    if (selectedHex && gameState.status === 'playing' && !isBotVsBot) {
      onAction('purchase_hex', { row: selectedHex.row, col: selectedHex.col });
    }
  };

  const handleSpawnMinion = () => {
    if (selectedHex && selectedMinionKind && gameState.status === 'playing' && !isBotVsBot) {
      onAction('spawn_minion', { kindId: selectedMinionKind.id, row: selectedHex.row, col: selectedHex.col });
      setSelectedMinionKind(null);
    }
  };

  const handleSurrender = () => {
    if (gameState.status === 'playing') {
      onAction('surrender', {});
    }
  };

  // These should ideally be provided by the backend or calculated via a shared utility
  const purchasableHexes: {row: number, col: number}[] = []; 
  const spawnableHexes: {row: number, col: number}[] = [];

  return (
    <div className="flex min-h-full w-full bg-[#0a0808] text-[#e6d5c3] font-serif overflow-hidden">
      {/* Left Panel - Player 1 */}
      <div className="w-64 md:w-72 bg-[#110d0c] border border-[#3a2a24] shadow-[inset_0_0_30px_rgba(0,0,0,1),4px_0_24px_rgba(0,0,0,0.8)] border-r-2 border-r-[#8c6d46] p-4 flex flex-col z-20 shrink-0">
        <div className="text-center mb-4">
          <div className={`border-ornate text-lg md:text-xl py-1 font-bold tracking-widest uppercase shadow-inner transition-colors duration-500 ${gameState.currentTurnPlayer === 0 ? 'bg-sky-900/40 text-sky-400 border-sky-500/50' : 'bg-[#2a1f1a] text-gold'}`}>
            {gameState.players[0].isBot ? 'AI 1' : 'Player 1'}
          </div>
        </div>
        
        <div className="aspect-[3/4] border-ornate mb-4 relative overflow-hidden bg-[#1a1514] shrink-0">
          <img src="https://picsum.photos/seed/p1_portrait/400/600" alt="Player 1" className="w-full h-full object-cover opacity-60 mix-blend-luminosity" referrerPolicy="no-referrer" />
          <div className="absolute inset-0 shadow-[inset_0_0_40px_rgba(0,0,0,0.9)] pointer-events-none" />
          <div className="absolute bottom-2 left-0 w-full text-center text-sky-400 font-bold tracking-widest text-shadow-sm text-xs md:text-sm">
            GUARDIAN
          </div>
        </div>

        <div className="space-y-2 bg-[#1a1514] border border-[#3a2a24] p-3 shadow-inner shrink-0">
           <div className="flex justify-between items-center text-xs md:text-sm border-b border-[#3a2a24] pb-1">
             <span className="text-[#a68a61] flex items-center gap-2"><Coins className="w-4 h-4"/> BUDGET</span> 
             <span className="text-sky-400 font-bold text-base md:text-lg">{gameState.players[0].budget}</span>
           </div>
           <div className="flex justify-between items-center text-xs md:text-sm">
             <span className="text-[#a68a61] flex items-center gap-2"><Shield className="w-4 h-4"/> HP</span> 
             <span className="text-sky-400 font-bold text-base md:text-lg">
               {gameState.minions.find(m => m.owner === 0)?.hp || 0}
             </span>
           </div>
        </div>
      </div>

      {/* Main Center Area */}
      <div className="flex-1 flex flex-col relative min-w-0">
        {/* Top Bar */}
        <div className="h-14 bg-[#110d0c] border border-[#3a2a24] shadow-[inset_0_0_30px_rgba(0,0,0,1),0_4px_24px_rgba(0,0,0,0.8)] border-b-2 border-b-[#8c6d46] flex items-center justify-between px-4 md:px-6 z-20 shrink-0">
          <div className="text-sm md:text-xl font-bold text-gold tracking-widest truncate mr-4">
            TURN {gameState.players[0].turnCount + gameState.players[1].turnCount} : <span className={gameState.currentTurnPlayer === 0 ? 'text-sky-400' : 'text-rose-400'}>{gameState.players[gameState.currentTurnPlayer].isBot ? 'AI' : 'PLAYER'} {gameState.currentTurnPlayer + 1}</span>
          </div>
          
          <div className="flex gap-2 md:gap-4 items-center shrink-0">
            <button 
              onClick={handleSurrender}
              disabled={gameState.status === 'ended'}
              className="btn-rpg px-3 md:px-6 py-1 text-[10px] md:text-sm flex items-center gap-2 text-rose-400 border-rose-500/50 hover:bg-rose-900/20 disabled:opacity-30"
            >
              <Flag className="w-3 h-3" /> <span className="hidden sm:inline">SURRENDER</span>
            </button>
            <button 
              onClick={handleNextTurn}
              disabled={gameState.status === 'ended'}
              className="btn-rpg px-3 md:px-6 py-1 text-[10px] md:text-sm flex items-center gap-2 disabled:opacity-30"
            >
              <FastForward className="w-3 h-3" /> <span className="hidden sm:inline">NEXT TURN</span>
            </button>
          </div>
        </div>

        {/* Hex Grid Area */}
        <div className="flex-1 p-4 md:p-8 flex items-center justify-center relative bg-[#050404] overflow-hidden min-h-[300px]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(140,109,70,0.05)_0%,transparent_70%)] pointer-events-none" />
          
          <div className="relative p-2 md:p-4 bg-[#1a1514] border-4 border-[#8c6d46] shadow-[0_20px_50px_rgba(0,0,0,1)] rounded-sm scale-75 md:scale-90 lg:scale-100 transition-transform">
            <HexGrid 
              hexes={gameState.hexes} 
              onHexClick={handleHexClick} 
              selectedHex={selectedHex} 
              purchasableHexes={purchasableHexes}
              spawnableHexes={spawnableHexes}
            />
          </div>

          {/* Game Log - Bottom Left */}
          <div className="absolute bottom-4 left-4 w-64 md:w-[350px] h-32 md:h-48 bg-[#1a1514]/95 border-ornate z-40 flex flex-col shadow-[0_0_40px_rgba(0,0,0,0.9)] backdrop-blur-md hidden sm:flex">
            <div className="px-4 py-2 border-b border-[#3a2a24] flex justify-between items-center bg-[#2a1f1a]">
              <h3 className="text-gold font-bold tracking-widest uppercase text-[10px]">Chronicle of War</h3>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-1 font-serif text-[10px] scrollbar-thin scrollbar-thumb-[#8c6d46] scrollbar-track-transparent">
              {gameState.logs.map((log, i) => (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={i} 
                  className="border-l-2 border-[#8c6d46] pl-2 py-0.5 bg-black/10"
                >
                  <span className="text-[#a68a61]">{log}</span>
                </motion.div>
              ))}
              <div ref={logEndRef} />
            </div>
          </div>

          {/* End Game Notification Overlay */}
          <AnimatePresence>
            {showEndBanner && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onExit}
                className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm cursor-pointer"
                title="Click to skip"
              >
                <motion.div
                  initial={{ scale: 0.5, y: 100, opacity: 0 }}
                  animate={{ scale: 1, y: 0, opacity: 1 }}
                  className="bg-parchment border-ornate p-12 text-center relative overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.9)]"
                >
                  <div className={`absolute inset-0 opacity-20 blur-3xl ${gameState.winner === 'tie' ? 'bg-amber-500' : gameState.winner === 0 ? 'bg-sky-500' : 'bg-rose-500'}`} />
                  
                  <div className="relative z-10 space-y-6">
                    {gameState.winner === 'tie' ? (
                      <>
                        <Scale className="w-24 h-24 mx-auto text-amber-900 drop-shadow-lg" />
                        <h2 className="text-6xl font-bold text-amber-900 tracking-widest uppercase">STALEMATE</h2>
                      </>
                    ) : (
                      <>
                        {gameState.winner === 0 ? (
                          <Trophy className="w-24 h-24 mx-auto text-sky-900 drop-shadow-lg" />
                        ) : (
                          <Skull className="w-24 h-24 mx-auto text-rose-900 drop-shadow-lg" />
                        )}
                        <h2 className={`text-7xl font-bold tracking-tighter uppercase ${gameState.winner === 0 ? 'text-sky-900' : 'text-rose-900'}`}>
                          {gameState.winner === 0 ? 'VICTORY' : 'DEFEAT'}
                        </h2>
                        <h3 className="text-3xl font-bold text-[#1a1514]">{gameState.players[gameState.winner as number].isBot ? 'AI' : 'PLAYER'} {gameState.winner as number + 1} TRIUMPHS</h3>
                      </>
                    )}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Spellbook Bottom Panel */}
        <div className="bg-[#0a0808] border-t-2 border-[#8c6d46] p-4 flex flex-col md:flex-row gap-4 z-30 shadow-[0_-10px_50px_rgba(0,0,0,0.8)] h-auto md:h-[220px] shrink-0">
          {/* Main Spellbook Area */}
          <div className="flex-1 border-2 border-[#3a2a24] bg-[#e6d5c3]/10 p-4 relative flex flex-col min-h-[120px]">
            <div className="absolute -top-3 left-6 bg-[#1a1514] border border-[#8c6d46] px-4 py-0.5 text-gold text-[10px] font-bold tracking-[0.2em] uppercase z-10">
              Spellbook
            </div>
            
            <div className="flex-1 flex gap-4 md:gap-6 overflow-x-auto items-center px-2 md:px-4 scrollbar-thin scrollbar-thumb-[#8c6d46] scrollbar-track-transparent">
              {gameState.minionKinds[gameState.currentTurnPlayer].map((kind) => (
                <button
                  key={kind.id}
                  onClick={() => setSelectedMinionKind(selectedMinionKind?.id === kind.id ? null : kind)}
                  className={`group relative w-24 md:w-32 h-32 md:h-40 flex flex-col items-center justify-between p-2 border-2 transition-all duration-300 shrink-0 ${selectedMinionKind?.id === kind.id ? 'bg-gold/10 border-gold shadow-[0_0_20px_rgba(212,175,55,0.3)]' : 'bg-black/40 border-[#3a2a24] hover:border-[#8c6d46]'}`}
                >
                  <div className="w-14 md:w-20 h-14 md:h-20 rounded-full border-2 md:border-4 border-[#3a2a24] group-hover:border-gold/50 overflow-hidden relative transition-colors">
                    <img 
                      src={`https://picsum.photos/seed/${kind.name}_icon/100/100`} 
                      alt={kind.name}
                      className="w-full h-full object-cover opacity-40 group-hover:opacity-100 grayscale group-hover:grayscale-0 transition-all duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-gold font-bold text-sm md:text-xl drop-shadow-[0_2px_4px_rgba(0,0,0,1)] uppercase tracking-tighter opacity-80 group-hover:opacity-100">
                        {kind.name.substring(0, 2)}
                      </span>
                    </div>
                    {/* Cost Badge */}
                    <div className="absolute top-0 right-0 w-5 h-5 md:w-6 md:h-6 bg-gold text-black rounded-full flex items-center justify-center text-[8px] md:text-[10px] font-bold border-2 border-black shadow-lg">
                      {gameState.config.spawn_cost / 10}
                    </div>
                  </div>
                  
                  <div className="text-center space-y-0.5 md:space-y-1">
                    <div className="text-gold font-bold uppercase tracking-widest text-[8px] md:text-[10px] group-hover:text-white transition-colors truncate w-full">{kind.name}</div>
                    <div className="flex gap-2 md:gap-3 justify-center">
                      <span className={`text-[7px] md:text-[8px] font-bold ${gameState.currentTurnPlayer === 0 ? 'text-sky-400' : 'text-rose-400'}`}>HP {kind.hp}</span>
                      <span className="text-[7px] md:text-[8px] text-emerald-400 font-bold">DEF {kind.defense}</span>
                    </div>
                  </div>

                  {selectedMinionKind?.id === kind.id && (
                    <motion.div 
                      layoutId="spell-active"
                      className="absolute -inset-1 border-2 border-gold pointer-events-none"
                      initial={false}
                    />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Action Buttons Area */}
          <div className="w-full md:w-72 flex flex-row md:flex-col gap-2 md:gap-3 justify-center">
            <div className="hidden md:block text-[10px] text-[#a68a61] font-bold tracking-widest text-right mb-1 uppercase opacity-60">
              Target: <span className="text-gold">{selectedHex ? `${selectedHex.row + 1},${selectedHex.col + 1}` : 'None'}</span>
            </div>
            
            <button 
              onClick={handleBuyHex}
              disabled={isBotVsBot || !selectedHex || gameState.players[gameState.currentTurnPlayer].hexesBoughtThisTurn >= 1 || !purchasableHexes.some(ph => ph.row === selectedHex.row && ph.col === selectedHex.col)}
              className="btn-rpg flex-1 md:w-full py-2 md:py-3 text-[10px] md:text-sm font-bold tracking-[0.1em] md:tracking-[0.15em] uppercase disabled:opacity-20 transition-all active:scale-95"
            >
              Buy Hex ({gameState.config.hex_purchase_cost}) {gameState.players[gameState.currentTurnPlayer].hexesBoughtThisTurn >= 1 && "(1/1)"}
            </button>

            <button 
              onClick={handleSpawnMinion}
              disabled={isBotVsBot || !selectedHex || !selectedMinionKind || !spawnableHexes.some(sh => sh.row === selectedHex.row && sh.col === selectedHex.col)}
              className="btn-rpg flex-1 md:w-full py-2 md:py-3 text-[10px] md:text-sm font-bold tracking-[0.1em] md:tracking-[0.15em] uppercase disabled:opacity-20 transition-all active:scale-95"
            >
              Spawn ({gameState.config.spawn_cost})
            </button>

            <button 
              onClick={handleNextTurn}
              disabled={isBotVsBot || gameState.status === 'ended'}
              className="btn-rpg flex-1 md:w-full py-2 md:py-3 text-[10px] md:text-sm font-bold tracking-[0.1em] md:tracking-[0.15em] uppercase bg-gold/5 border-gold/40 text-gold hover:bg-gold/10 disabled:opacity-20 transition-all active:scale-95"
            >
              End Turn
            </button>
          </div>
        </div>
      </div>

        {/* Right Panel - Player 2 */}
      <div className="w-64 md:w-72 bg-[#110d0c] border border-[#3a2a24] shadow-[inset_0_0_30px_rgba(0,0,0,1),-4px_0_24px_rgba(0,0,0,0.8)] border-l-2 border-l-[#8c6d46] p-4 flex flex-col z-20 shrink-0">
        <div className="text-center mb-4">
          <div className={`border-ornate text-lg md:text-xl py-1 font-bold tracking-widest uppercase shadow-inner transition-colors duration-500 ${gameState.currentTurnPlayer === 1 ? 'bg-rose-900/40 text-rose-400 border-rose-500/50' : 'bg-[#2a1f1a] text-gold'}`}>
            {gameState.players[1].isBot ? 'AI 2' : 'Player 2'}
          </div>
        </div>
        
        <div className="aspect-[3/4] border-ornate mb-4 relative overflow-hidden bg-[#1a1514] shrink-0">
          <img src="https://picsum.photos/seed/p2_portrait/400/600" alt="Player 2" className="w-full h-full object-cover opacity-60 mix-blend-luminosity" referrerPolicy="no-referrer" />
          <div className="absolute inset-0 shadow-[inset_0_0_40px_rgba(0,0,0,0.9)] pointer-events-none" />
          <div className="absolute bottom-2 left-0 w-full text-center text-rose-400 font-bold tracking-widest text-shadow-sm text-xs md:text-sm">
            INVADER
          </div>
        </div>

        <div className="space-y-2 bg-[#1a1514] border border-[#3a2a24] p-3 shadow-inner shrink-0">
           <div className="flex justify-between items-center text-xs md:text-sm border-b border-[#3a2a24] pb-1">
             <span className="text-[#a68a61] flex items-center gap-2"><Coins className="w-4 h-4"/> BUDGET</span> 
             <span className="text-rose-400 font-bold text-base md:text-lg">{gameState.players[1].budget}</span>
           </div>
           <div className="flex justify-between items-center text-xs md:text-sm">
             <span className="text-[#a68a61] flex items-center gap-2"><Shield className="w-4 h-4"/> HP</span> 
             <span className="text-rose-400 font-bold text-base md:text-lg">
               {gameState.minions.find(m => m.owner === 1)?.hp || 0}
             </span>
           </div>
        </div>
      </div>
    </div>
  );
};

export const ResultScreen: React.FC<{ gameState: GameState, onExit: () => void }> = ({ gameState, onExit }) => {
  const winner = gameState.winner;
  const isWinnerBot = winner !== 'tie' && gameState.players[winner as number].isBot;
  const winnerText = winner === 'tie' ? "It's a Tie!" : `${isWinnerBot ? 'AI' : 'Player'} ${winner as number + 1} Wins!`;
  const winnerColor = winner === 0 ? 'text-sky-400' : winner === 1 ? 'text-rose-400' : 'text-gold';

  const p1Minions = gameState.minions.filter(m => m.owner === 0);
  const p2Minions = gameState.minions.filter(m => m.owner === 1);
  const p1TotalHp = p1Minions.reduce((sum, m) => sum + m.hp, 0);
  const p2TotalHp = p2Minions.reduce((sum, m) => sum + m.hp, 0);
  const p1Budget = gameState.players[0].budget;
  const p2Budget = gameState.players[1].budget;

  return (
    <div className="min-h-full w-full bg-[#0a0808] text-[#e6d5c3] font-serif flex items-center justify-center p-4 md:p-8 overflow-y-auto">
      <div className="max-w-2xl w-full panel-dark border-ornate p-6 md:p-12 shadow-[0_0_50px_rgba(140,109,70,0.3)] text-center space-y-10 relative my-8">
        <div className="space-y-4">
          {winner === 'tie' ? (
            <Scale className="w-24 h-24 mx-auto text-amber-500 drop-shadow-lg" />
          ) : (
            <Trophy className={`w-24 h-24 mx-auto ${winnerColor} drop-shadow-lg`} />
          )}
          <h1 className={`text-4xl md:text-6xl font-bold ${winnerColor} drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] uppercase tracking-tighter`}>{winnerText}</h1>
          <p className="text-[#a68a61] italic text-lg md:text-xl">The battle has concluded. A victor has emerged.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-8 border-y border-[#3a2a24] bg-black/20 rounded-lg">
          {/* Player 1 Stats */}
          <div className="space-y-4 text-left px-6 md:border-r md:border-[#3a2a24]">
            <h3 className="text-sky-400 font-bold tracking-widest uppercase border-b border-sky-900/30 pb-2">{gameState.players[0].isBot ? 'AI 1' : 'Player 1'}</h3>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-[#a68a61] flex items-center gap-2"><Users className="w-4 h-4" /> Minions</span>
                <span className="text-sky-400 font-bold">{p1Minions.length}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#a68a61] flex items-center gap-2"><Shield className="w-4 h-4" /> Total HP</span>
                <span className="text-sky-400 font-bold">{p1TotalHp}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#a68a61] flex items-center gap-2"><Coins className="w-4 h-4" /> Budget</span>
                <span className="text-sky-400 font-bold">{p1Budget}</span>
              </div>
            </div>
          </div>

          {/* Player 2 Stats */}
          <div className="space-y-4 text-left px-6">
            <h3 className="text-rose-400 font-bold tracking-widest uppercase border-b border-rose-900/30 pb-2">{gameState.players[1].isBot ? 'AI 2' : 'Player 2'}</h3>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-[#a68a61] flex items-center gap-2"><Users className="w-4 h-4" /> Minions</span>
                <span className="text-rose-400 font-bold">{p2Minions.length}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#a68a61] flex items-center gap-2"><Shield className="w-4 h-4" /> Total HP</span>
                <span className="text-rose-400 font-bold">{p2TotalHp}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#a68a61] flex items-center gap-2"><Coins className="w-4 h-4" /> Budget</span>
                <span className="text-rose-400 font-bold">{p2Budget}</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex flex-col gap-4">
          <button 
            onClick={onExit}
            className="w-full py-5 bg-transparent border-ornate hover:bg-[#1a1514] text-[#e6d5c3] font-bold tracking-widest transition-all duration-300 text-xl uppercase"
          >
            EXIT TO MAIN MENU
          </button>
        </div>
      </div>
    </div>
  );
};
