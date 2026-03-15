import { ASTNode, parseStrategy } from './parser';
import { Config, Direction, GameState, Minion, PlayerState } from './types';

export class GameEngine {
  state: GameState;

  constructor(config: Config, mode: 'duel' | 'auto' | 'pvp') {
    this.state = {
      config,
      mode,
      players: [
        { id: 0, isBot: mode === 'auto', budget: config.init_budget, spawnsLeft: config.max_spawns, turnCount: 0, globals: {}, spawnableHexes: [] },
        { id: 1, isBot: mode === 'duel' || mode === 'auto', budget: config.init_budget, spawnsLeft: config.max_spawns, turnCount: 0, globals: {}, spawnableHexes: [] }
      ],
      minions: [],
      hexes: Array(8).fill(null).map((_, r) => Array(8).fill(null).map((_, c) => ({ row: r, col: c }))),
      currentTurnPlayer: 0,
      status: 'setup',
      minionKinds: [[], []],
      logs: []
    };
    this.initSpawnAreas();
  }

  log(msg: string) {
    this.state.logs.unshift(`[Turn ${this.state.players[0].turnCount + this.state.players[1].turnCount}] ${msg}`);
    if (this.state.logs.length > 50) this.state.logs.pop();
  }

  initSpawnAreas() {
    // Player 1: Top-left 5 hexes
    const p1Hexes = [[0,0], [0,1], [1,0], [0,2], [1,1]];
    p1Hexes.forEach(([r, c]) => {
      this.state.hexes[r][c].owner = 0;
      this.state.players[0].spawnableHexes.push({ row: r, col: c });
    });

    // Player 2: Bottom-right 5 hexes
    const p2Hexes = [[7,7], [7,6], [6,7], [7,5], [6,6]];
    p2Hexes.forEach(([r, c]) => {
      this.state.hexes[r][c].owner = 1;
      this.state.players[1].spawnableHexes.push({ row: r, col: c });
    });
  }

  getHex(row: number, col: number) {
    if (row >= 0 && row < 8 && col >= 0 && col < 8) return this.state.hexes[row][col];
    return null;
  }

  getAdjacentHexes(row: number, col: number) {
    const dirs: Direction[] = ['up', 'down', 'upleft', 'upright', 'downleft', 'downright'];
    return dirs.map(d => this.getHexInDir(row, col, d)).filter(h => h !== null);
  }

  getHexInDir(row: number, col: number, dir: Direction) {
    let r = row, c = col;
    const isEvenCol = col % 2 === 0;
    switch (dir) {
      case 'up': r -= 1; break;
      case 'down': r += 1; break;
      case 'upleft': r -= isEvenCol ? 0 : 1; c -= 1; break;
      case 'upright': r -= isEvenCol ? 0 : 1; c += 1; break;
      case 'downleft': r += isEvenCol ? 1 : 0; c -= 1; break;
      case 'downright': r += isEvenCol ? 1 : 0; c += 1; break;
    }
    return this.getHex(r, c);
  }

  getAxial(row: number, col: number) {
    return {
      q: col,
      r: row - Math.floor((col + 1) / 2)
    };
  }

  distance(r1: number, c1: number, r2: number, c2: number) {
    const a1 = this.getAxial(r1, c1);
    const a2 = this.getAxial(r2, c2);
    return (Math.abs(a1.q - a2.q) + Math.abs(a1.q + a1.r - a2.q - a2.r) + Math.abs(a1.r - a2.r)) / 2;
  }

  // Returns 1-6 if (r2,c2) is in a straight line from (r1,c1), otherwise 0
  getStraightLineDirection(r1: number, c1: number, r2: number, c2: number): number {
    if (r1 === r2 && c1 === c2) return 0;
    const a1 = this.getAxial(r1, c1);
    const a2 = this.getAxial(r2, c2);
    const dq = a2.q - a1.q;
    const dr = a2.r - a1.r;
    
    if (dq === 0 && dr < 0) return 1; // Up
    if (dq > 0 && dq === -dr) return 2; // UpRight
    if (dq > 0 && dr === 0) return 3; // DownRight
    if (dq === 0 && dr > 0) return 4; // Down
    if (dq < 0 && dq === -dr) return 5; // DownLeft
    if (dq < 0 && dr === 0) return 6; // UpLeft
    
    return 0; // Not in a straight line
  }

  startTurn() {
    if (this.state.status === 'ended') return;
    
    const player = this.state.players[this.state.currentTurnPlayer];
    player.turnCount++;
    
    // Add turn budget
    player.budget += this.state.config.turn_budget;
    
    // Add interest
    if (player.budget >= 1) {
      const b = this.state.config.interest_pct;
      const m = player.budget;
      const t = player.turnCount;
      const r = b * Math.log10(m) * Math.log(t);
      if (r > 0) {
        player.budget += Math.floor(m * r / 100);
      }
    }
    
    // Cap budget
    if (player.budget > this.state.config.max_budget) {
      player.budget = this.state.config.max_budget;
    }

    this.log(`Player ${player.id + 1} turn started. Budget: ${player.budget}`);

    if (player.isBot) {
      this.executeBotTurn();
    }
  }

  executeBotTurn() {
    const player = this.state.players[this.state.currentTurnPlayer];
    const opponentId = player.id === 0 ? 1 : 0;
    const myMinions = this.state.minions.filter(m => m.owner === player.id);
    const opponentMinions = this.state.minions.filter(m => m.owner === opponentId);
    
    // Adaptive aggression: spend more if losing or have huge surplus
    const isLosing = myMinions.length < opponentMinions.length || player.budget < this.state.players[opponentId].budget / 2;
    const aggression = isLosing ? 0.9 : 0.6; 
    const reserve = Math.max(200, player.budget * (1 - aggression));

    // 1. Strategic Expansion
    // Buy hexes that lead towards the enemy or center
    let expansionAttempts = 0;
    const maxExpansionAttempts = player.budget > 5000 ? 3 : 1;
    
    while (expansionAttempts < maxExpansionAttempts && player.budget >= this.state.config.hex_purchase_cost + reserve) {
      let bestHexToBuy = null;
      let minScore = Infinity;
      
      for (const sh of player.spawnableHexes) {
        const adj = this.getAdjacentHexes(sh.row, sh.col);
        for (const a of adj) {
          if (a.owner === undefined) {
            let score = 0;
            if (opponentMinions.length > 0) {
              // Target the average position of enemy minions
              score = opponentMinions.reduce((sum, m) => sum + this.distance(a.row, a.col, m.row, m.col), 0) / opponentMinions.length;
            } else {
              // Target enemy base corner
              const targetR = opponentId === 0 ? 0 : 7;
              const targetC = opponentId === 0 ? 0 : 7;
              score = this.distance(a.row, a.col, targetR, targetC);
            }
            
            if (score < minScore) {
              minScore = score;
              bestHexToBuy = a;
            }
          }
        }
      }
      
      if (bestHexToBuy) {
        if (!this.purchaseHex(player.id, bestHexToBuy.row, bestHexToBuy.col)) break;
      } else {
        break;
      }
      expansionAttempts++;
    }

    // 2. Adaptive Spawning
    // Prioritize spawning if we have fewer minions or plenty of budget
    while (player.spawnsLeft > 0 && player.budget >= this.state.config.spawn_cost + reserve) {
      const emptySpawnables = player.spawnableHexes.filter(h => !this.getHex(h.row, h.col)?.occupant);
      if (emptySpawnables.length === 0) break;
      
      // Pick spawn location closest to frontlines
      let bestSpawnHex = emptySpawnables[0];
      let minSpawnScore = Infinity;
      for (const h of emptySpawnables) {
        let score = 0;
        if (opponentMinions.length > 0) {
          score = Math.min(...opponentMinions.map(m => this.distance(h.row, h.col, m.row, m.col)));
        } else {
          const targetR = opponentId === 0 ? 0 : 7;
          const targetC = opponentId === 0 ? 0 : 7;
          score = this.distance(h.row, h.col, targetR, targetC);
        }
        if (score < minSpawnScore) {
          minSpawnScore = score;
          bestSpawnHex = h;
        }
      }
      
      const kinds = this.state.minionKinds[player.id];
      if (kinds.length === 0) break;
      
      // Select minion based on distance to enemy
      let bestKind = kinds[0];
      if (minSpawnScore < 3) {
        // Defensive choice: highest defense when enemies are close
        bestKind = [...kinds].sort((a, b) => b.defense - a.defense)[0];
      } else {
        // Offensive/Balanced choice: random for variety
        bestKind = kinds[Math.floor(Math.random() * kinds.length)];
      }
      
      if (!this.spawnMinion(player.id, bestKind.id, bestSpawnHex.row, bestSpawnHex.col)) break;
    }
    
    this.endTurn();
  }

  purchaseHex(playerId: number, row: number, col: number) {
    const player = this.state.players[playerId];
    if (player.budget < this.state.config.hex_purchase_cost) return false;
    
    const hex = this.getHex(row, col);
    if (!hex || hex.owner !== undefined) return false;

    // Must be adjacent to existing spawnable
    const adj = this.getAdjacentHexes(row, col);
    if (!adj.some(a => a.owner === playerId)) return false;

    player.budget -= this.state.config.hex_purchase_cost;
    hex.owner = playerId;
    player.spawnableHexes.push({ row, col });
    this.log(`Player ${playerId + 1} purchased hex (${row},${col})`);
    return true;
  }

  getPurchasableHexes(playerId: number) {
    const player = this.state.players[playerId];
    if (player.budget < this.state.config.hex_purchase_cost) return [];
    
    const purchasable: { row: number, col: number }[] = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const hex = this.state.hexes[r][c];
        if (hex.owner === undefined) {
          const adj = this.getAdjacentHexes(r, c);
          if (adj.some(a => a.owner === playerId)) {
            purchasable.push({ row: r, col: c });
          }
        }
      }
    }
    return purchasable;
  }

  getSpawnableHexes(playerId: number) {
    return this.state.players[playerId].spawnableHexes.filter(h => !this.getHex(h.row, h.col)?.occupant);
  }

  spawnMinion(playerId: number, kindId: string, row: number, col: number, isFree = false) {
    const player = this.state.players[playerId];
    if (!isFree && player.budget < this.state.config.spawn_cost) return false;
    if (!isFree && player.spawnsLeft <= 0) return false;

    const hex = this.getHex(row, col);
    if (!hex || hex.owner !== playerId || hex.occupant) return false;

    const kind = this.state.minionKinds[playerId].find(k => k.id === kindId);
    if (!kind) return false;

    if (!isFree) {
      player.budget -= this.state.config.spawn_cost;
      player.spawnsLeft--;
    }

    const minion: Minion = {
      id: Math.random().toString(36).substring(7),
      owner: playerId,
      kind,
      hp: kind.hp,
      row,
      col,
      locals: {},
      age: Date.now() // Simple way to track age
    };

    this.state.minions.push(minion);
    hex.occupant = minion;
    this.log(`Player ${playerId + 1} spawned ${kind.name} at (${row},${col})`);
    return true;
  }

  endTurn() {
    if (this.state.status === 'ended') return;

    // Execute minion strategies
    const playerMinions = this.state.minions
      .filter(m => m.owner === this.state.currentTurnPlayer)
      .sort((a, b) => a.age - b.age);

    for (const minion of playerMinions) {
      if (minion.hp > 0) {
        this.executeStrategy(minion);
      }
    }

    this.checkEndgame();

    if ((this.state.status as string) !== 'ended') {
      this.state.currentTurnPlayer = this.state.currentTurnPlayer === 0 ? 1 : 0;
      this.startTurn();
    }
  }

  executeStrategy(minion: Minion) {
    if (!minion.kind.ast) {
      try {
        minion.kind.ast = parseStrategy(minion.kind.strategy);
      } catch (e) {
        this.log(`Parse error for ${minion.kind.name}: ${e}`);
        return;
      }
    }

    const player = this.state.players[minion.owner];
    let isDone = false;

    const evaluate = (node: ASTNode): number => {
      if (isDone) return 0;

      switch (node.type) {
        case 'Program':
        case 'Block':
          for (const stmt of node.statements) {
            evaluate(stmt);
            if (isDone) break;
          }
          return 0;
        case 'Assign':
          const val = evaluate(node.expr);
          if (['row', 'col', 'Budget', 'Int', 'MaxBudget', 'SpawnsLeft', 'random'].includes(node.id)) {
            // Read-only, no-op
          } else if (node.id[0] === node.id[0].toUpperCase()) {
            player.globals[node.id] = val;
          } else {
            minion.locals[node.id] = val;
          }
          return 0;
        case 'Action':
          if (node.action === 'done') {
            isDone = true;
          } else if (node.action === 'move') {
            if (player.budget >= 1) {
              player.budget -= 1;
              const targetHex = this.getHexInDir(minion.row, minion.col, node.dir);
              if (targetHex && !targetHex.occupant) {
                const currentHex = this.getHex(minion.row, minion.col);
                if (currentHex) currentHex.occupant = undefined;
                targetHex.occupant = minion;
                minion.row = targetHex.row;
                minion.col = targetHex.col;
              }
            } else {
              isDone = true;
            }
          } else if (node.action === 'shoot') {
            const exp = evaluate(node.expr!);
            if (player.budget >= exp + 1) {
              player.budget -= (exp + 1);
              const targetHex = this.getHexInDir(minion.row, minion.col, node.dir);
              if (targetHex && targetHex.occupant) {
                const targetMinion = targetHex.occupant;
                const damage = Math.max(1, exp - targetMinion.kind.defense);
                targetMinion.hp = Math.max(0, targetMinion.hp - damage);
                if (targetMinion.hp === 0) {
                  targetHex.occupant = undefined;
                  this.state.minions = this.state.minions.filter(m => m.id !== targetMinion.id);
                  this.log(`${minion.kind.name} destroyed a minion!`);
                }
              }
            }
          }
          return 0;
        case 'If':
          if (evaluate(node.cond) > 0) {
            evaluate(node.thenStmt);
          } else {
            evaluate(node.elseStmt);
          }
          return 0;
        case 'While':
          let iters = 0;
          while (evaluate(node.cond) > 0 && iters < 10000 && !isDone) {
            evaluate(node.stmt);
            iters++;
          }
          return 0;
        case 'BinaryOp':
          const l = evaluate(node.left);
          const r = evaluate(node.right);
          switch (node.op) {
            case '+': return l + r;
            case '-': return l - r;
            case '*': return l * r;
            case '/': 
              if (r === 0) { isDone = true; return 0; }
              return Math.trunc(l / r);
            case '%': 
              if (r === 0) { isDone = true; return 0; }
              return l % r;
            case '^': return Math.pow(l, r);
            case '==': return l === r ? 1 : 0;
            case '!=': return l !== r ? 1 : 0;
            case '<=': return l <= r ? 1 : 0;
            case '>=': return l >= r ? 1 : 0;
            case '&&': return (l > 0 && r > 0) ? 1 : 0;
            case '||': return (l > 0 || r > 0) ? 1 : 0;
          }
          return 0;
        case 'Number':
          return node.value;
        case 'Variable':
          if (node.name === 'row') return minion.row;
          if (node.name === 'col') return minion.col;
          if (node.name === 'Budget') return player.budget;
          if (node.name === 'Int') {
             const b = this.state.config.interest_pct;
             const m = player.budget;
             const t = player.turnCount;
             if (m < 1) return 0;
             return Math.floor(b * Math.log10(m) * Math.log(t));
          }
          if (node.name === 'MaxBudget') return this.state.config.max_budget;
          if (node.name === 'SpawnsLeft') return player.spawnsLeft;
          if (node.name === 'random') return Math.floor(Math.random() * 1000);
          
          if (node.name[0] === node.name[0].toUpperCase()) {
            return player.globals[node.name] || 0;
          }
          return minion.locals[node.name] || 0;
        case 'Info':
          if (node.info === 'ally' || node.info === 'opponent') {
            const isAlly = node.info === 'ally';
            let closestDist = Infinity;
            let closestDir = 7;
            
            for (const other of this.state.minions) {
              if (other.id === minion.id) continue;
              if ((isAlly && other.owner === minion.owner) || (!isAlly && other.owner !== minion.owner)) {
                const dir = this.getStraightLineDirection(minion.row, minion.col, other.row, other.col);
                if (dir > 0) { // Only consider if in a straight line
                  const dist = this.distance(minion.row, minion.col, other.row, other.col);
                  if (dist < closestDist) {
                    closestDist = dist;
                    closestDir = dir;
                  } else if (dist === closestDist && dir < closestDir) {
                    closestDir = dir;
                  }
                }
              }
            }
            if (closestDist === Infinity) return 0;
            return closestDir + closestDist * 10;
          }
          if (node.info === 'nearby') {
            const targetHex = this.getHexInDir(minion.row, minion.col, node.dir!);
            if (targetHex && targetHex.occupant) {
              const other = targetHex.occupant;
              const x = other.hp.toString().length;
              const y = other.kind.defense.toString().length;
              const z = 1; // Distance is always 1 for nearby
              const val = 100 * x + 10 * y + z;
              return other.owner === minion.owner ? -val : val;
            }
            return 0;
          }
          return 0;
      }
      return 0;
    };

    try {
      evaluate(minion.kind.ast);
    } catch (e) {
      this.log(`Runtime error for ${minion.kind.name}: ${e}`);
    }
  }

  checkEndgame() {
    const p1Minions = this.state.minions.filter(m => m.owner === 0);
    const p2Minions = this.state.minions.filter(m => m.owner === 1);

    if (p1Minions.length === 0 && p2Minions.length > 0) {
      this.state.status = 'ended';
      this.state.winner = 1;
      this.log("Player 2 wins! Player 1 has no minions left.");
      return;
    }
    if (p2Minions.length === 0 && p1Minions.length > 0) {
      this.state.status = 'ended';
      this.state.winner = 0;
      this.log("Player 1 wins! Player 2 has no minions left.");
      return;
    }

    if (this.state.players[0].turnCount >= this.state.config.max_turns && 
        this.state.players[1].turnCount >= this.state.config.max_turns) {
      this.state.status = 'ended';
      
      if (p1Minions.length > p2Minions.length) this.state.winner = 0;
      else if (p2Minions.length > p1Minions.length) this.state.winner = 1;
      else {
        const p1Hp = p1Minions.reduce((sum, m) => sum + m.hp, 0);
        const p2Hp = p2Minions.reduce((sum, m) => sum + m.hp, 0);
        if (p1Hp > p2Hp) this.state.winner = 0;
        else if (p2Hp > p1Hp) this.state.winner = 1;
        else {
          if (this.state.players[0].budget > this.state.players[1].budget) this.state.winner = 0;
          else if (this.state.players[1].budget > this.state.players[0].budget) this.state.winner = 1;
          else this.state.winner = 'tie';
        }
      }
      this.log(`Game ended by max turns. Winner: ${this.state.winner === 'tie' ? 'Tie' : 'Player ' + (this.state.winner as number + 1)}`);
    }
  }

  surrender(playerId: number) {
    if (this.state.status === 'ended') return;
    this.state.status = 'ended';
    this.state.winner = playerId === 0 ? 1 : 0;
    this.log(`Player ${playerId + 1} surrendered. Player ${this.state.winner + 1} wins!`);
  }
}
