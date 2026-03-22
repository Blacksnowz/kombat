import React, { useState, useEffect, useRef } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { HomeScreen, LobbyScreen, StrategyEditorScreen, WaitingScreen, RoomCreationScreen, MinionSelectionScreen, BoardPlacementScreen, LandingScreen, UserCreationScreen } from './components/Screens';
import { GameScreen, ResultScreen } from './components/Screens2';
import { GameState, MinionKind, GameMode } from './types';

// ตั้งค่า URL ของ Backend
const API_BASE = '/kombat';
const WS_BASE = '/ws';

export default function App() {
  const [screen, setScreen] = useState<'landing' | 'user-creation' | 'room-creation' | 'home' | 'minion-selection' | 'board-placement' | 'lobby' | 'strategy' | 'waiting' | 'match' | 'result'>('landing');
  const [username, setUsername] = useState<string>('');
  const [userId, setUserId] = useState<string>(''); // 💡 เก็บ UUID ของผู้เล่น
  const [roomCode, setRoomCode] = useState<string>(''); // 💡 เก็บ UUID ของห้อง
  const [isHost, setIsHost] = useState<boolean>(false);
  const [mode, setMode] = useState<GameMode>('AI_VS_PLAYER');
  const [rooms, setRooms] = useState<any[]>([]);
  const [lobbyPlayers, setLobbyPlayers] = useState<string[]>([]);
  
  const stompClientRef = useRef<Client | null>(null);
  
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [scale, setScale] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);

  const [pendingKinds, setPendingKinds] = useState<MinionKind[] | null>(null);
  const [pendingSpawns, setPendingSpawns] = useState<{row: number, col: number, kindId: string}[] | null>(null);
  const [strategies, setStrategies] = useState<[Record<string, string>, Record<string, string>]>([{}, {}]);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      const targetWidth = 1920;
      const targetHeight = 1080;
      const scaleX = window.innerWidth / targetWidth;
      const scaleY = window.innerHeight / targetHeight;
      setScale(Math.min(scaleX, scaleY));
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // 🔌 1. เชื่อมต่อ WebSocket (สำหรับรับข้อมูลอย่างเดียว)
  useEffect(() => {
    const client = new Client({
      webSocketFactory: () => new SockJS(WS_BASE),
      reconnectDelay: 5000,
      onConnect: () => {
        setIsConnected(true);

        // ดึงรายการห้องทั้งหมดมาแสดงที่หน้า Home
        client.subscribe('/topic/all-rooms', (message) => {
          const parsedMap = JSON.parse(message.body);
          // แปลง Map<UUID, GameRoom> เป็น Array เพื่อให้ Frontend ใช้ได้
          const roomsArr = Object.entries(parsedMap).map(([id, room]: [string, any]) => ({
            id: id,
            host: room.players && room.players[room.hostId] ? room.players[room.hostId].username : 'Unknown',
            mode: room.mode,
            playersCount: Object.keys(room.players || {}).length
          }));
          setRooms(roomsArr);
        });
      },
      onWebSocketClose: () => setIsConnected(false)
    });

    client.activate();
    stompClientRef.current = client;
    return () => { client.deactivate(); };
  }, []);

  // 🔌 2. Subscribe ข้อมูลห้องเฉพาะเจาะจงเมื่อได้ Room ID แล้ว
  useEffect(() => {
    if (!isConnected || !roomCode || !stompClientRef.current) return;
    const client = stompClientRef.current;
    
    // อัปเดตข้อมูลคนใน Lobby
    const subLobby = client.subscribe(`/topic/room/${roomCode}/lobby`, (message) => {
      const roomData = JSON.parse(message.body);
      if (roomData.players) {
        setLobbyPlayers(Object.values(roomData.players).map((p: any) => p.username));
      }
    });

    // รับข้อมูลอัปเดตกระดานเกม (GameState)
    const subGame = client.subscribe(`/topic/room/${roomCode}`, (message) => {
      const state = JSON.parse(message.body);
      setGameState(state);
      if (screen !== 'match' && !state.isGameOver) setScreen('match');
      if (state.isGameOver) setScreen('result');
    });

    return () => {
      subLobby.unsubscribe();
      subGame.unsubscribe();
    };
  }, [isConnected, roomCode, screen]);

  const handleBack = () => {
    switch (screen) {
      case 'user-creation': setScreen('landing'); break;
      case 'room-creation': setScreen('user-creation'); break;
      case 'home': setScreen('room-creation'); break;
      case 'lobby':
        if (roomCode && userId) fetch(`${API_BASE}/${roomCode}/leaveRoom`, { method: 'POST', headers: { 'X-Player-ID': userId } });
        setScreen('home'); break;
      case 'minion-selection': setScreen(mode === 'PVP' ? 'home' : 'room-creation'); break;
      case 'strategy': setScreen('minion-selection'); break;
      case 'board-placement': setScreen('strategy'); break;
      case 'match': setScreen(mode === 'PVP' ? 'home' : 'room-creation'); break;
      default: setScreen('landing');
    }
  };

  // 🚀 ยิง API: สร้าง User
  const handleUserComplete = async (name: string) => {
    try {
      const res = await fetch(`${API_BASE}/createUser`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: name })
      });
      const data = await res.json();
      setUserId(data.uuid); // รับ UUID ของผู้เล่นมาเก็บไว้
      setUsername(data.username);
      setScreen('room-creation');
    } catch (e) { console.error("Create user failed:", e); }
  };

  const handleModeSelect = (m: GameMode) => {
    setMode(m);
    if (m === 'PVP') {
      setScreen('home');
    } else {
      setIsHost(true);
      setScreen('minion-selection'); 
    }
  };

  const handleCreateGame = () => {
    setIsHost(true);
    setRoomCode(''); 
    setScreen('minion-selection');
  };

  const handleJoinGame = (code: string, roomMode: GameMode) => {
    setRoomCode(code);
    setIsHost(false);
    setMode(roomMode);
    setScreen('minion-selection');
  };

  const handleMinionSelectionComplete = (kinds: MinionKind[]) => {
    setPendingKinds(kinds);
    setScreen('strategy');
  };

  const handleStrategyComplete = (scriptsMap: Record<string, string>) => {
    const playerIdx = (!roomCode || isHost) ? 0 : 1;
    const newStrategies = [...strategies] as [Record<string, string>, Record<string, string>];
    newStrategies[playerIdx] = scriptsMap;
    setStrategies(newStrategies);
    setScreen('board-placement');
  };

const handleBoardPlacementComplete = async (spawns: {row: number, col: number, kindId: string}[]) => {
  setPendingSpawns(spawns);
  try {
    const res = await fetch(`${API_BASE}/createRoom`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hostId: userId, mode: mode }) // ✅ ต้องส่ง hostId ด้วย
    });
    
    // ✅ Backend return UUID เป็น string ตรงๆ ไม่ใช่ { id: ... }
    const newRoomId = (await res.text()).replace(/"/g, '');
    setRoomCode(newRoomId);

    await fetch(`${API_BASE}/${newRoomId}/start`, {
      method: 'POST',
      headers: { 'X-Player-ID': userId }
    });
    setScreen('waiting');
  } catch (e) { console.error(e); }
};

 
  // 🚀 ยิง API: ให้ Host กดเริ่มเกมจากหน้า Lobby
  const handleStartSetup = async () => {
    try {
      await fetch(`${API_BASE}/${roomCode}/start`, {
        method: 'POST',
        headers: { 'X-Player-ID': userId }
      });
      setScreen('waiting'); // รอให้ Backend ส่ง GameState กลับมาทาง WebSocket
    } catch (e) { console.error(e); }
  };

  // 🚀 ยิง API: เดินเกม (Spawn, Buy Hex, End Turn)
  const handleGameAction = async (action: string, payload: any) => {
    const headers = { 'Content-Type': 'application/json', 'X-Player-ID': userId };
    if (action === 'spawn') {
      await fetch(`${API_BASE}/${roomCode}/spawn`, { method: 'POST', headers, body: JSON.stringify(payload) });
    } else if (action === 'buy_hex') {
      await fetch(`${API_BASE}/${roomCode}/buy-hex`, { method: 'POST', headers, body: JSON.stringify(payload) });
    } else if (action === 'end_turn') {
      await fetch(`${API_BASE}/${roomCode}/end-turn`, { method: 'POST', headers });
    }
  };

  const handleExit = () => {
    if (roomCode && userId) fetch(`${API_BASE}/${roomCode}/leaveRoom`, { method: 'POST', headers: { 'X-Player-ID': userId } });
    setGameState(null);
    setStrategies([{}, {}]);
    setPendingKinds(null);
    setPendingSpawns(null);
    setRoomCode('');
    setScreen(mode === 'PVP' ? 'home' : 'room-creation');
  };

  return (
    <div className="min-h-screen bg-[#050404] flex items-center justify-center overflow-hidden">
      <div 
        ref={containerRef}
        style={{ width: '1920px', height: '1080px', transform: `scale(${scale})`, transformOrigin: 'center center', flexShrink: 0 }}
        className="relative bg-stone-950 text-stone-100 shadow-2xl"
      >
        {screen === 'landing' && <LandingScreen onStart={() => setScreen('user-creation')} />}
        {screen === 'user-creation' && <UserCreationScreen onComplete={handleUserComplete} onBack={handleBack} />}
        {screen === 'room-creation' && <RoomCreationScreen onSelect={handleModeSelect} onBack={handleBack} />}
        {screen === 'home' && <HomeScreen onCreate={handleCreateGame} onJoin={handleJoinGame} onBack={handleBack} rooms={rooms} />}
        {screen === 'lobby' && <LobbyScreen roomCode={roomCode} onStart={handleStartSetup} onBack={handleBack} players={lobbyPlayers} isHost={isHost} />}
        {screen === 'minion-selection' && <MinionSelectionScreen onComplete={handleMinionSelectionComplete} onBack={handleBack} />}
        {screen === 'board-placement' && <BoardPlacementScreen onComplete={handleBoardPlacementComplete} onBack={handleBack} playerIndex={(!roomCode || isHost) ? 0 : 1} selectedKinds={pendingKinds || []} />}
        {screen === 'strategy' && <StrategyEditorScreen onSubmit={handleStrategyComplete} onBack={handleBack} initialScripts={strategies[(!roomCode || isHost) ? 0 : 1]} selectedKinds={pendingKinds || []} />}
        {screen === 'waiting' && <WaitingScreen onBack={handleBack} mode={mode} isConnected={isConnected} />}
        {screen === 'match' && gameState && <GameScreen gameState={gameState} onAction={handleGameAction} onExit={handleExit} />}
        {screen === 'result' && gameState && <ResultScreen gameState={gameState} onExit={handleExit} />}

        <div className="absolute bottom-4 right-4 flex items-center gap-2 z-[100] bg-black/60 px-3 py-1.5 rounded-full border border-white/10 backdrop-blur-md">
          <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-500 shadow-[0_0_10px_#10b981]' : 'bg-rose-500 shadow-[0_0_10px_#f43f5e] animate-pulse'}`} />
          <span className="text-[10px] font-bold tracking-widest uppercase text-white/50">
            {isConnected ? 'Backend Connected' : 'Backend Disconnected'}
          </span>
        </div>
      </div>
    </div>
  );
}