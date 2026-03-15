import React, { useState, useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { HomeScreen, LobbyScreen, StrategyEditorScreen, WaitingScreen, RoomCreationScreen, MinionSelectionScreen, BoardPlacementScreen, LandingScreen, UserCreationScreen } from './components/Screens';
import { GameScreen, ResultScreen } from './components/Screens2';
import { GameEngine } from './game/engine';
import { Config, GameMode, MinionKind } from './game/types';
import { parseStrategy } from './game/parser';

const DEFAULT_CONFIG: Config = {
  spawn_cost: 100,
  hex_purchase_cost: 1000,
  init_budget: 10000,
  init_hp: 100,
  turn_budget: 90,
  max_budget: 23456,
  interest_pct: 5,
  max_turns: 69,
  max_spawns: 47
};

export default function App() {
  const [screen, setScreen] = useState<'landing' | 'user-creation' | 'room-creation' | 'home' | 'minion-selection' | 'board-placement' | 'lobby' | 'strategy' | 'waiting' | 'match' | 'result'>('landing');
  const [username, setUsername] = useState<string>('');
  const [roomCode, setRoomCode] = useState<string>('');
  const [isHost, setIsHost] = useState<boolean>(false);
  const [mode, setMode] = useState<GameMode>('duel');
  const [rooms, setRooms] = useState<any[]>([]);
  const [lobbyPlayers, setLobbyPlayers] = useState<string[]>([]);
  const [isMatching, setIsMatching] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const [engine, setEngine] = useState<GameEngine | null>(null);
  const [scale, setScale] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);

  // Setup data to be used after strategy is locked
  const [pendingKinds, setPendingKinds] = useState<MinionKind[] | null>(null);
  const [pendingSpawns, setPendingSpawns] = useState<{row: number, col: number, kindId: string}[] | null>(null);

  // Strategies for both players
  const [strategies, setStrategies] = useState<[Record<string, string>, Record<string, string>]>([{}, {}]);
  const [readyPlayers, setReadyPlayers] = useState<[boolean, boolean]>([false, false]);

  useEffect(() => {
    const handleResize = () => {
      const targetWidth = 1920;
      const targetHeight = 1080;
      const windowWidth = window.innerWidth;
      const windowHeight = window.innerHeight;

      const scaleX = windowWidth / targetWidth;
      const scaleY = windowHeight / targetHeight;
      const newScale = Math.min(scaleX, scaleY);
      
      setScale(newScale);
    };

    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    // Connect to socket
    const socket = io();
    socketRef.current = socket;

    socket.on('room-list', (roomList) => {
      setRooms(roomList);
    });

    socket.on("match-found", ({ code, isHost }) => {
      setRoomCode(code);
      setIsHost(isHost);
      setIsMatching(false);
      setScreen('lobby');
      socket.emit("join-room", { code, player: username });
    });

    socket.on("error", (msg) => {
      alert(msg);
      setScreen('home');
    });

    socket.on('player-joined', ({ player, players }) => {
      setLobbyPlayers(players);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const handleBack = () => {
    switch (screen) {
      case 'user-creation':
        setScreen('landing');
        break;
      case 'room-creation':
        setScreen('user-creation');
        break;
      case 'home':
        setScreen('room-creation');
        break;
      case 'lobby':
        socketRef.current?.emit('leave-room', { code: roomCode, player: username });
        setScreen('home');
        break;
      case 'minion-selection':
        if (mode === 'pvp') {
          socketRef.current?.emit('leave-room', { code: roomCode, player: username });
          setScreen('home');
        } else {
          setScreen('room-creation');
        }
        break;
      case 'strategy':
        setScreen('minion-selection');
        break;
      case 'board-placement':
        setScreen('strategy');
        break;
      case 'waiting':
        setScreen('board-placement');
        break;
      default:
        setScreen('landing');
    }
  };

  const handleUserComplete = (name: string) => {
    setUsername(name);
    setScreen('room-creation');
  };

  const handleModeSelect = (m: GameMode) => {
    setMode(m);
    if (m === 'pvp') {
      setScreen('home');
    } else {
      setScreen('minion-selection');
    }
  };

  const handleCreateGame = () => {
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    setRoomCode(code);
    setIsHost(true);
    socketRef.current?.emit('create-room', { code, host: username, mode, status: 'setup' });
    setScreen('minion-selection');
  };

  const handleJoinGame = (code: string) => {
    setRoomCode(code);
    setIsHost(false);
    socketRef.current?.emit('join-room', { code, player: username });
    setScreen('minion-selection');
  };

  const handleStartSetup = () => {
    // This is now called from LobbyScreen when Host starts the match
    const newReady = [...readyPlayers] as [boolean, boolean];
    newReady[0] = true;
    newReady[1] = true; // Force both ready for now
    setReadyPlayers(newReady);
    setScreen('waiting');
  };

  const handleMinionSelectionComplete = (kinds: MinionKind[]) => {
    setPendingKinds(kinds);
    setScreen('strategy');
  };

  const handleStrategyComplete = (scriptsMap: Record<string, string>) => {
    const playerIdx = isHost ? 0 : 1;
    const newStrategies = [...strategies] as [Record<string, string>, Record<string, string>];
    newStrategies[playerIdx] = scriptsMap;
    setStrategies(newStrategies);
    setScreen('board-placement');
  };

  const handleBoardPlacementComplete = (spawns: {row: number, col: number, kindId: string}[]) => {
    setPendingSpawns(spawns);
    
    if (mode === 'pvp') {
      if (isHost) {
        socketRef.current?.emit('room-ready', { code: roomCode });
        setScreen('lobby');
      } else {
        const newReady = [...readyPlayers] as [boolean, boolean];
        newReady[1] = true;
        setReadyPlayers(newReady);
        setScreen('waiting');
      }
    } else {
      // Start match for non-PvP modes
      const newEngine = new GameEngine(DEFAULT_CONFIG, mode);
      
      const p1Scripts = strategies[0];
      const p2DefaultScript = `opponentLoc = opponent\nif (opponentLoc) then {\n  move up\n} else {\n  done\n}\ndone`;

      const kinds = pendingKinds || [];

      newEngine.state.minionKinds = [
        kinds.map(k => {
          const s = p1Scripts[k.id] || k.strategy;
          return { ...k, id: `p0_${k.id}`, strategy: s, ast: parseStrategy(s) };
        }),
        kinds.map(k => ({ ...k, id: `p1_${k.id}`, id_base: k.id, strategy: p2DefaultScript, ast: parseStrategy(p2DefaultScript) }))
      ];

      spawns.forEach((s) => {
        newEngine.spawnMinion(0, `p0_${s.kindId}`, s.row, s.col, true);
        newEngine.spawnMinion(1, `p1_${s.kindId}`, 7 - s.row, 7 - s.col, true);
      });

      setEngine(newEngine);
      setScreen('match');
    }
  };

  // Transition to match when both are ready (PvP)
  useEffect(() => {
    if (readyPlayers[0] && readyPlayers[1] && screen === 'waiting' && pendingKinds && pendingSpawns) {
      const kinds = pendingKinds;
      const spawns = pendingSpawns;
      const newEngine = new GameEngine(DEFAULT_CONFIG, mode);
      
      // Setup minion kinds based on strategies
      const kindsP1: MinionKind[] = kinds.map(k => {
        const s = strategies[0][k.id] || k.strategy;
        return {
          ...k,
          id: `p0_${k.id}`,
          strategy: s,
          ast: parseStrategy(s)
        };
      });
      
      const kindsP2: MinionKind[] = kinds.map(k => {
        const s = strategies[1][k.id] || k.strategy;
        return {
          ...k,
          id: `p1_${k.id}`,
          id_base: k.id,
          strategy: s,
          ast: parseStrategy(s)
        };
      });
      
      newEngine.state.minionKinds = [kindsP1, kindsP2];
      
      // Initial spawns
      spawns.forEach((s) => {
        newEngine.spawnMinion(0, `p0_${s.kindId}`, s.row, s.col, true);
        newEngine.spawnMinion(1, `p1_${s.kindId}`, 7 - s.row, 7 - s.col, true);
      });
      
      setEngine(newEngine);
      setScreen('match');
    }
  }, [readyPlayers, screen, mode, strategies, pendingKinds, pendingSpawns]);

  const handleGameEnd = () => {
    setScreen('result');
  };

  const handleExit = () => {
    setEngine(null);
    setReadyPlayers([false, false]);
    setStrategies([{}, {}]);
    setScreen('mode'); // Go back to mode select as requested
  };

  return (
    <div className="min-h-screen bg-[#050404] flex items-center justify-center overflow-hidden">
      <div 
        ref={containerRef}
        style={{
          width: '1920px',
          height: '1080px',
          transform: `scale(${scale})`,
          transformOrigin: 'center center',
          flexShrink: 0
        }}
        className="relative bg-stone-950 text-stone-100 shadow-2xl"
      >
        {screen === 'landing' && <LandingScreen onStart={() => setScreen('user-creation')} />}
        {screen === 'user-creation' && <UserCreationScreen onComplete={handleUserComplete} onBack={handleBack} />}
        {screen === 'room-creation' && <RoomCreationScreen onSelect={handleModeSelect} onBack={handleBack} />}
        {screen === 'home' && (
          <HomeScreen 
            onCreate={handleCreateGame} 
            onJoin={handleJoinGame} 
            onBack={handleBack} 
            rooms={rooms} 
          />
        )}
        {screen === 'minion-selection' && (
          <MinionSelectionScreen 
            onComplete={handleMinionSelectionComplete} 
            onBack={handleBack} 
          />
        )}
        {screen === 'board-placement' && (
          <BoardPlacementScreen 
            onComplete={handleBoardPlacementComplete} 
            onBack={handleBack} 
            playerIndex={mode === 'pvp' ? (isHost ? 0 : 1) : 0}
            selectedKinds={pendingKinds || []}
          />
        )}
        {screen === 'lobby' && (
          <LobbyScreen 
            roomCode={roomCode} 
            onStart={handleStartSetup} 
            onBack={handleBack} 
            players={lobbyPlayers}
            isHost={isHost}
          />
        )}
        {screen === 'strategy' && (
          <StrategyEditorScreen 
            onSubmit={handleStrategyComplete} 
            onBack={handleBack} 
            initialScripts={strategies[isHost ? 0 : 1]} 
            selectedKinds={pendingKinds || []}
          />
        )}
        {screen === 'waiting' && <WaitingScreen onBack={handleBack} />}
        {screen === 'match' && engine && <GameScreen engine={engine} onGameEnd={handleGameEnd} onExit={handleExit} />}
        {screen === 'result' && engine && <ResultScreen engine={engine} onExit={handleExit} />}
      </div>
    </div>
  );
}
