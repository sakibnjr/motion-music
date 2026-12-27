export type V2TokenType =
  | 'keyword'
  | 'func'
  | 'method'
  | 'param'
  | 'string'
  | 'pink'
  | 'plain'
  | 'comment';

export interface V2Token {
  text: string;
  type: V2TokenType;
}

export interface V2Line {
  lineNumber: number;
  indent: number;
  tokens: V2Token[];
  startSec: number;
  endSec: number;
  preTyped?: boolean;
  isBlank?: boolean;
}

export interface BurstEvent {
  sec: number;
  color: string;
  secondaryColor: string;
  rays: number;
  scale: number;
}

export const V2_BEAT_DROP_SEC = 14.6;
export const V2_TOTAL_SEC = 29.5;
export const V2_FPS = 30;

// Starburst / firework explosions synced to key musical peaks
export const BURST_EVENTS: BurstEvent[] = [
  { sec: 7.7, color: '#a78bfa', secondaryColor: '#f472b6', rays: 26, scale: 0.85 },
  { sec: 14.6, color: '#5ce1e6', secondaryColor: '#ff5ea8', rays: 42, scale: 1.35 },
  { sec: 20.35, color: '#ff6b9d', secondaryColor: '#ffd166', rays: 30, scale: 1.0 },
  { sec: 28.0, color: '#ffd166', secondaryColor: '#5ce1e6', rays: 46, scale: 1.45 },
];

export const V2_LINES: V2Line[] = [
  {
    lineNumber: 1,
    indent: 0,
    preTyped: true,
    startSec: 0,
    endSec: 0,
    tokens: [
      { text: 'async ', type: 'keyword' },
      { text: 'function ', type: 'keyword' },
      { text: 'yourEyes', type: 'func' },
      { text: '(', type: 'plain' },
      { text: 'you', type: 'param' },
      { text: ') {', type: 'plain' },
    ],
  },
  {
    lineNumber: 2,
    indent: 1,
    startSec: 0.18,
    endSec: 2.05,
    tokens: [
      { text: 'your', type: 'pink' },
      { text: '.', type: 'plain' },
      { text: 'eyes', type: 'method' },
      { text: '(', type: 'plain' },
      { text: 'my.heart', type: 'param' },
      { text: ')', type: 'plain' },
    ],
  },
  {
    lineNumber: 3,
    indent: 2,
    startSec: 2.15,
    endSec: 3.55,
    tokens: [
      { text: '.', type: 'plain' },
      { text: 'falling', type: 'method' },
      { text: '(', type: 'plain' },
      { text: '"for you"', type: 'string' },
      { text: ');', type: 'plain' },
    ],
  },
  {
    lineNumber: 4,
    indent: 0,
    isBlank: true,
    startSec: 3.6,
    endSec: 3.66,
    tokens: [],
  },
  {
    lineNumber: 5,
    indent: 1,
    startSec: 3.7,
    endSec: 5.7,
    tokens: [
      { text: 'you', type: 'pink' },
      { text: '.', type: 'plain' },
      { text: 'messWith', type: 'method' },
      { text: '(', type: 'plain' },
      { text: 'my.heart', type: 'param' },
      { text: ')', type: 'plain' },
    ],
  },
  {
    lineNumber: 6,
    indent: 2,
    startSec: 5.82,
    endSec: 7.55,
    tokens: [
      { text: '.', type: 'plain' },
      { text: 'stillWannaLove', type: 'func' },
      { text: '(', type: 'plain' },
      { text: 'you', type: 'pink' },
      { text: ');', type: 'plain' },
    ],
  },
  {
    lineNumber: 7,
    indent: 0,
    isBlank: true,
    startSec: 7.6,
    endSec: 7.68,
    tokens: [],
  },
  {
    lineNumber: 8,
    indent: 1,
    startSec: 7.72,
    endSec: 9.35,
    tokens: [
      { text: 'i', type: 'pink' },
      { text: '.', type: 'plain' },
      { text: 'spend', type: 'method' },
      { text: '(', type: 'plain' },
      { text: '"my life"', type: 'string' },
      { text: ')', type: 'plain' },
    ],
  },
  {
    lineNumber: 9,
    indent: 2,
    startSec: 9.45,
    endSec: 11.15,
    tokens: [
      { text: '.', type: 'plain' },
      { text: 'drowningIn', type: 'func' },
      { text: '(', type: 'plain' },
      { text: 'your.eyes', type: 'param' },
      { text: ');', type: 'plain' },
    ],
  },
  {
    lineNumber: 10,
    indent: 1,
    startSec: 11.25,
    endSec: 13.25,
    tokens: [
      { text: 'const ', type: 'keyword' },
      { text: 'prayer', type: 'plain' },
      { text: ' = ', type: 'plain' },
      { text: '"my only one"', type: 'string' },
      { text: ';', type: 'plain' },
    ],
  },
  {
    lineNumber: 11,
    indent: 0,
    isBlank: true,
    startSec: 13.35,
    endSec: 13.45,
    tokens: [],
  },
  {
    lineNumber: 12,
    indent: 1,
    startSec: 13.85,
    endSec: 14.42,
    tokens: [{ text: '// yeah...', type: 'comment' }],
  },
  // --- BEAT DROP @ 14.60s ---
  {
    lineNumber: 13,
    indent: 1,
    startSec: 14.6,
    endSec: 16.45,
    tokens: [
      { text: 'await ', type: 'keyword' },
      { text: 'yourEyes', type: 'func' },
      { text: '(', type: 'plain' },
      { text: 'my.heart', type: 'param' },
      { text: ')', type: 'plain' },
    ],
  },
  {
    lineNumber: 14,
    indent: 2,
    startSec: 16.55,
    endSec: 18.08,
    tokens: [
      { text: '.', type: 'plain' },
      { text: 'falling', type: 'method' },
      { text: '(', type: 'plain' },
      { text: '"for you"', type: 'string' },
      { text: ');', type: 'plain' },
    ],
  },
  {
    lineNumber: 15,
    indent: 0,
    isBlank: true,
    startSec: 18.12,
    endSec: 18.2,
    tokens: [],
  },
  {
    lineNumber: 16,
    indent: 1,
    startSec: 18.25,
    endSec: 20.25,
    tokens: [
      { text: 'while ', type: 'keyword' },
      { text: '(', type: 'plain' },
      { text: 'you', type: 'pink' },
      { text: '.', type: 'plain' },
      { text: 'messWith', type: 'method' },
      { text: '(heart)) {', type: 'plain' },
    ],
  },
  {
    lineNumber: 17,
    indent: 2,
    startSec: 20.38,
    endSec: 22.1,
    tokens: [
      { text: 'i', type: 'pink' },
      { text: '.', type: 'plain' },
      { text: 'stillLove', type: 'func' },
      { text: '(', type: 'plain' },
      { text: 'you', type: 'param' },
      { text: ');', type: 'plain' },
    ],
  },
  {
    lineNumber: 18,
    indent: 1,
    startSec: 22.12,
    endSec: 22.2,
    tokens: [{ text: '}', type: 'plain' }],
  },
  {
    lineNumber: 19,
    indent: 1,
    startSec: 22.25,
    endSec: 23.95,
    tokens: [
      { text: 'spend', type: 'method' },
      { text: '(', type: 'plain' },
      { text: '"my whole life"', type: 'string' },
      { text: ')', type: 'plain' },
    ],
  },
  {
    lineNumber: 20,
    indent: 2,
    startSec: 24.05,
    endSec: 25.75,
    tokens: [
      { text: '.', type: 'plain' },
      { text: 'drowningIn', type: 'func' },
      { text: '(', type: 'plain' },
      { text: 'your.eyes', type: 'param' },
      { text: ');', type: 'plain' },
    ],
  },
  {
    lineNumber: 21,
    indent: 0,
    isBlank: true,
    startSec: 25.8,
    endSec: 25.88,
    tokens: [],
  },
  {
    lineNumber: 22,
    indent: 1,
    startSec: 25.92,
    endSec: 28.05,
    tokens: [
      { text: 'return ', type: 'keyword' },
      { text: 'my', type: 'pink' },
      { text: '.', type: 'plain' },
      { text: 'onlyPrayer', type: 'func' },
      { text: ';', type: 'plain' },
    ],
  },
  {
    lineNumber: 23,
    indent: 0,
    preTyped: true,
    startSec: 0,
    endSec: 0,
    tokens: [{ text: '}', type: 'plain' }],
  },
];
