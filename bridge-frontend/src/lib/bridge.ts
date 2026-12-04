export type Token = 'CORN' | 'CCORN';
export type BridgeState = 'idle' | 'pending' | 'done';

export type TokenMeta = {
  glyph: string;
  badgeClass: string;
  badgeTextClass: string;

};

export const TOKEN_META: Record<Token, TokenMeta> = {
  CORN: {
    glyph: 'Ξ',
    badgeClass: 'bg-surface-container-lowest',
    badgeTextClass: 'text-primary',

  },
  CCORN: {
    glyph: '◎',
    badgeClass: 'bg-secondary-container',
    badgeTextClass: 'text-on-secondary',

  },
};

export const RATE: Record<Token, number> = { CORN: 0.9996, CCORN: 1.0004 };

export const formatUsd = (value: number) =>
  `$${value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
