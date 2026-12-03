export type Token = 'ETH' | 'WETH';
export type BridgeState = 'idle' | 'pending' | 'done';

export type TokenMeta = {
  glyph: string;
  badgeClass: string;
  badgeTextClass: string;
  balance: number;
};

export const TOKEN_META: Record<Token, TokenMeta> = {
  ETH: {
    glyph: 'Ξ',
    badgeClass: 'bg-surface-container-lowest',
    badgeTextClass: 'text-primary',
    balance: 32.4,
  },
  WETH: {
    glyph: '◎',
    badgeClass: 'bg-secondary-container',
    badgeTextClass: 'text-on-secondary',
    balance: 12.4962,
  },
};

export const USD_PRICE = 3470;
export const RATE: Record<Token, number> = { ETH: 0.9996, WETH: 1.0004 };

export const formatUsd = (value: number) =>
  `$${value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
