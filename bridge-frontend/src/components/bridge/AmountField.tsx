import type { ReactNode } from 'react';
import { formatUsd, type Token, type TokenMeta } from '../../lib/bridge';
import TokenBadge from './TokenBadge';

type AmountFieldProps = {
  label: string;
  token: Token;
  meta: TokenMeta;
  amount: ReactNode;
  headerNote: ReactNode;
  usd: number;
  onTokenClick: () => void;
  heavyBadge?: boolean;
};

export default function AmountField({
  label,
  token,
  meta,
  amount,
  headerNote,
  usd,
  onTokenClick,
  heavyBadge = false,
}: AmountFieldProps) {
  return (
    <div className="leather-field rounded-xl p-4 border transition-colors">
      <div className="flex items-center justify-between text-body-sm text-on-surface-variant mb-2">
        <span className="font-medium text-[12px] text-outline uppercase tracking-wider">
          {label}
        </span>
        {headerNote}
      </div>
      <div className="flex items-center justify-between gap-3">
        {amount}
        <TokenBadge
          token={token}
          meta={meta}
          onClick={onTokenClick}
          heavy={heavyBadge}
        />
      </div>
      <div className="mt-2 text-outline font-label-code-sm text-[12px]">
        ≈ {formatUsd(usd)} USD
      </div>
    </div>
  );
}
