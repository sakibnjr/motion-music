export type TokenType =
  | 'keyword'
  | 'func'
  | 'param'
  | 'string'
  | 'plain'
  | 'comment';

export interface CodeToken {
  text: string;
  type: TokenType;
}

export interface InlinePill {
  text: string;
  icon: 'heart' | 'warn' | 'spark';
  appearSec: number;
  underlineTokenIndex?: number;
}

export interface CodeLine {
  lineNumber: number;
  indent: number;
  tokens: CodeToken[];
  startSec: number;
  endSec: number;
  preTyped?: boolean;
  isBlank?: boolean;
  pill?: InlinePill;
}

export const BEAT_DROP_SEC = 14.6;
export const TOTAL_DURATION_SEC = 29.5;
export const FPS = 30;

export const CODE_LINES: CodeLine[] = [
  {
    lineNumber: 1,
    indent: 0,
    preTyped: true,
    startSec: 0,
    endSec: 0,
    tokens: [
      { text: 'def ', type: 'keyword' },
      { text: 'your_eyes', type: 'func' },
      { text: '(', type: 'plain' },
      { text: 'you', type: 'param' },
      { text: '):', type: 'plain' },
    ],
  },
  {
    lineNumber: 2,
    indent: 1,
    startSec: 0.2,
    endSec: 2.05,
    tokens: [
      { text: 'eyes.', type: 'plain' },
      { text: 'got', type: 'func' },
      { text: '(', type: 'plain' },
      { text: '"my heart"', type: 'string' },
      { text: ')', type: 'plain' },
    ],
    pill: {
      text: 'captured',
      icon: 'heart',
      appearSec: 1.95,
    },
  },
  {
    lineNumber: 3,
    indent: 1,
    startSec: 2.15,
    endSec: 3.5,
    tokens: [
      { text: 'falling', type: 'plain' },
      { text: ' = ', type: 'plain' },
      { text: '"for you"', type: 'string' },
    ],
  },
  {
    lineNumber: 4,
    indent: 0,
    isBlank: true,
    startSec: 3.55,
    endSec: 3.65,
    tokens: [],
  },
  {
    lineNumber: 5,
    indent: 1,
    startSec: 3.7,
    endSec: 5.7,
    tokens: [
      { text: 'with ', type: 'keyword' },
      { text: 'messing', type: 'func' },
      { text: '(', type: 'plain' },
      { text: '"my heart"', type: 'string' },
      { text: '):', type: 'plain' },
    ],
  },
  {
    lineNumber: 6,
    indent: 2,
    startSec: 5.85,
    endSec: 7.55,
    tokens: [
      { text: 'i.', type: 'plain' },
      { text: 'still_love', type: 'func' },
      { text: '(', type: 'plain' },
      { text: 'you', type: 'param' },
      { text: ')', type: 'plain' },
    ],
  },
  {
    lineNumber: 7,
    indent: 0,
    isBlank: true,
    startSec: 7.6,
    endSec: 7.7,
    tokens: [],
  },
  {
    lineNumber: 8,
    indent: 1,
    startSec: 7.75,
    endSec: 9.35,
    tokens: [
      { text: 'spend', type: 'func' },
      { text: '(', type: 'plain' },
      { text: '"my life"', type: 'string' },
      { text: ')', type: 'plain' },
    ],
  },
  {
    lineNumber: 9,
    indent: 1,
    startSec: 9.45,
    endSec: 11.15,
    tokens: [
      { text: 'drown_in', type: 'func' },
      { text: '(', type: 'plain' },
      { text: '"your eyes"', type: 'string' },
      { text: ')', type: 'plain' },
    ],
  },
  {
    lineNumber: 10,
    indent: 1,
    startSec: 11.25,
    endSec: 13.25,
    tokens: [
      { text: 'prayer', type: 'plain' },
      { text: ' = ', type: 'plain' },
      { text: '"only you"', type: 'string' },
    ],
  },
  {
    lineNumber: 11,
    indent: 0,
    isBlank: true,
    startSec: 13.35,
    endSec: 13.5,
    tokens: [],
  },
  {
    lineNumber: 12,
    indent: 1,
    startSec: 13.85,
    endSec: 14.45,
    tokens: [{ text: '# yeah...', type: 'comment' }],
  },
  // --- BEAT DROP @ 14.60s (OBSIDIAN ROSE-NOIR MODE) ---
  {
    lineNumber: 13,
    indent: 1,
    startSec: 14.6,
    endSec: 16.45,
    tokens: [
      { text: 'if ', type: 'keyword' },
      { text: 'eyes.', type: 'plain' },
      { text: 'got', type: 'func' },
      { text: '(', type: 'plain' },
      { text: 'my_heart', type: 'param' },
      { text: '):', type: 'plain' },
    ],
  },
  {
    lineNumber: 14,
    indent: 2,
    startSec: 16.55,
    endSec: 18.05,
    tokens: [
      { text: 'i.', type: 'plain' },
      { text: 'fall', type: 'func' },
      { text: '(', type: 'plain' },
      { text: '"for you"', type: 'string' },
      { text: ')', type: 'plain' },
    ],
  },
  {
    lineNumber: 15,
    indent: 0,
    isBlank: true,
    startSec: 18.1,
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
      { text: 'you.', type: 'plain' },
      { text: 'mess_with', type: 'func' },
      { text: '(', type: 'plain' },
      { text: 'heart', type: 'param' },
      { text: '):', type: 'plain' },
    ],
    pill: {
      text: 'LoopError: True',
      icon: 'warn',
      appearSec: 19.95,
      underlineTokenIndex: 2,
    },
  },
  {
    lineNumber: 17,
    indent: 2,
    startSec: 20.4,
    endSec: 22.1,
    tokens: [
      { text: 'i.', type: 'plain' },
      { text: 'still_love', type: 'func' },
      { text: '(', type: 'plain' },
      { text: 'you', type: 'param' },
      { text: ')', type: 'plain' },
    ],
  },
  {
    lineNumber: 18,
    indent: 0,
    isBlank: true,
    startSec: 22.15,
    endSec: 22.22,
    tokens: [],
  },
  {
    lineNumber: 19,
    indent: 1,
    startSec: 22.25,
    endSec: 23.95,
    tokens: [
      { text: 'for ', type: 'keyword' },
      { text: 'life ', type: 'plain' },
      { text: 'in ', type: 'keyword' },
      { text: 'forever', type: 'param' },
      { text: ':', type: 'plain' },
    ],
  },
  {
    lineNumber: 20,
    indent: 2,
    startSec: 24.05,
    endSec: 25.75,
    tokens: [
      { text: 'drown_in', type: 'func' },
      { text: '(', type: 'plain' },
      { text: 'your_eyes', type: 'param' },
      { text: ')', type: 'plain' },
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
    endSec: 28.1,
    tokens: [
      { text: 'return ', type: 'keyword' },
      { text: '"my only prayer"', type: 'string' },
    ],
    pill: {
      text: 'resolved',
      icon: 'spark',
      appearSec: 28.05,
    },
  },
];
