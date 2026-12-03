import { ChevronDown } from 'lucide-react';
import type { Token, TokenMeta } from '../../lib/bridge';

type TokenBadgeProps = {
  token: Token;
  meta: TokenMeta;
  onClick: () => void;
  heavy?: boolean;
};

export default function TokenBadge({
  token,
  meta,
  onClick,
  heavy = false,
}: TokenBadgeProps) {
  return (
    <button
      aria-label={`Change ${heavy ? 'output' : 'input'} token, currently ${token}`}
      className="leather-token flex items-center gap-2 px-3 py-1.5 rounded-full border transition-colors flex-shrink-0"
      onClick={onClick}
    >
      <div
        className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] ${heavy ? 'font-black' : 'font-bold'} ${meta.badgeClass} ${meta.badgeTextClass}`}
      >
        {meta.glyph}
      </div>
      <span className="font-headline-md text-body-sm font-semibold text-primary">
        {token}
      </span>
      <ChevronDown className="w-4 h-4 text-outline" aria-hidden="true" />
    </button>
  );
}
