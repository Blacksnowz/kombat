// src/constants.ts
export const STOMP_DESTINATIONS = {
  // Client ส่งไป Server (เปลี่ยน /app เป็น Prefix ที่ตั้งไว้ใน Backend)
  SEND_JOIN_ROOM: '/app/join-room',
  SEND_CREATE_ROOM: '/app/create-room',
  SEND_START_MATCH: '/app/start-match',
  SEND_ROOM_READY: '/app/room-ready',
  SEND_GAME_ACTION: '/app/game-action',
  SEND_LEAVE_ROOM: '/app/leave-room',
  
  // Client รอรับจาก Server (เปลี่ยน /topic เป็น Broker Prefix ใน Backend)
  RECV_GAME_UPDATE: '/topic/game_update',
  RECV_ROOM_LIST: '/topic/room-list',
  // ... อาจจะต้องทำเป็น Dynamic path เช่น `/topic/room/${roomCode}` ขึ้นอยู่กับ Backend
};

export const DEFAULT_CONFIG = {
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