import { Direction } from './types';

// AST Nodes
export type ASTNode = 
  | { type: 'Program', statements: ASTNode[] }
  | { type: 'Assign', id: string, expr: ASTNode }
  | { type: 'Action', action: 'done' }
  | { type: 'Action', action: 'move', dir: Direction }
  | { type: 'Action', action: 'shoot', dir: Direction, expr: ASTNode }
  | { type: 'Block', statements: ASTNode[] }
  | { type: 'If', cond: ASTNode, thenStmt: ASTNode, elseStmt: ASTNode }
  | { type: 'While', cond: ASTNode, stmt: ASTNode }
  | { type: 'BinaryOp', op: string, left: ASTNode, right: ASTNode }
  | { type: 'Number', value: number }
  | { type: 'Variable', name: string }
  | { type: 'Info', info: 'ally' | 'opponent' }
  | { type: 'Info', info: 'nearby', dir: Direction };

class ParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ParseError';
  }
}

export function parseStrategy(input: string): ASTNode {
  // Remove comments and tokenize
  const code = input.replace(/#.*$/gm, '');
  const tokens: string[] = [];
  const regex = /\s*(==|!=|<=|>=|&&|\|\||[+\-*/%^=(){}]|[a-zA-Z_][a-zA-Z0-9_]*|[0-9]+)\s*/g;
  let match;
  while ((match = regex.exec(code)) !== null) {
    if (match[1]) tokens.push(match[1]);
  }

  let current = 0;

  function peek() {
    return tokens[current];
  }

  function consume(expected?: string) {
    if (expected && tokens[current] !== expected) {
      throw new ParseError(`Expected '${expected}' but found '${tokens[current]}'`);
    }
    return tokens[current++];
  }

  function isDir(token: string): token is Direction {
    return ['up', 'down', 'upleft', 'upright', 'downleft', 'downright'].includes(token);
  }

  function parseProgram(): ASTNode {
    const statements: ASTNode[] = [];
    while (current < tokens.length) {
      statements.push(parseStatement());
    }
    return { type: 'Program', statements };
  }

  function parseStatement(): ASTNode {
    const token = peek();
    if (token === '{') return parseBlock();
    if (token === 'if') return parseIf();
    if (token === 'while') return parseWhile();
    if (token === 'done' || token === 'move' || token === 'shoot') return parseAction();
    
    // Assignment
    const id = consume();
    if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(id)) throw new ParseError(`Invalid identifier '${id}'`);
    consume('=');
    const expr = parseExpression();
    return { type: 'Assign', id, expr };
  }

  function parseBlock(): ASTNode {
    consume('{');
    const statements: ASTNode[] = [];
    while (peek() !== '}') {
      statements.push(parseStatement());
    }
    consume('}');
    return { type: 'Block', statements };
  }

  function parseIf(): ASTNode {
    consume('if');
    consume('(');
    const cond = parseExpression();
    consume(')');
    consume('then');
    const thenStmt = parseStatement();
    consume('else');
    const elseStmt = parseStatement();
    return { type: 'If', cond, thenStmt, elseStmt };
  }

  function parseWhile(): ASTNode {
    consume('while');
    consume('(');
    const cond = parseExpression();
    consume(')');
    const stmt = parseStatement();
    return { type: 'While', cond, stmt };
  }

  function parseAction(): ASTNode {
    const action = consume();
    if (action === 'done') return { type: 'Action', action: 'done' };
    if (action === 'move') {
      const dir = consume();
      if (!isDir(dir)) throw new ParseError(`Invalid direction '${dir}'`);
      return { type: 'Action', action: 'move', dir };
    }
    if (action === 'shoot') {
      const dir = consume();
      if (!isDir(dir)) throw new ParseError(`Invalid direction '${dir}'`);
      const expr = parseExpression();
      return { type: 'Action', action: 'shoot', dir, expr };
    }
    throw new ParseError(`Unknown action '${action}'`);
  }

  function parseExpression(): ASTNode {
    let left = parseTerm();
    while (peek() === '+' || peek() === '-') {
      const op = consume();
      const right = parseTerm();
      left = { type: 'BinaryOp', op, left, right };
    }
    return left;
  }

  function parseTerm(): ASTNode {
    let left = parseFactor();
    while (peek() === '*' || peek() === '/' || peek() === '%') {
      const op = consume();
      const right = parseFactor();
      left = { type: 'BinaryOp', op, left, right };
    }
    return left;
  }

  function parseFactor(): ASTNode {
    let left = parsePower();
    if (peek() === '^') {
      const op = consume();
      const right = parseFactor(); // Right-associative
      left = { type: 'BinaryOp', op, left, right };
    }
    return left;
  }

  function parsePower(): ASTNode {
    const token = peek();
    if (token === '(') {
      consume('(');
      const expr = parseExpression();
      consume(')');
      return expr;
    }
    if (token === 'ally' || token === 'opponent') {
      return { type: 'Info', info: consume() as 'ally' | 'opponent' };
    }
    if (token === 'nearby') {
      consume('nearby');
      const dir = consume();
      if (!isDir(dir)) throw new ParseError(`Invalid direction '${dir}'`);
      return { type: 'Info', info: 'nearby', dir };
    }
    if (/^[0-9]+$/.test(token)) {
      return { type: 'Number', value: parseInt(consume(), 10) };
    }
    if (/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(token)) {
      return { type: 'Variable', name: consume() };
    }
    throw new ParseError(`Unexpected token '${token}'`);
  }

  return parseProgram();
}
