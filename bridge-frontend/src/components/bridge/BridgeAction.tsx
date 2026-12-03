import { ArrowRight, BadgeCheck, Check, ShieldCheck } from 'lucide-react';
import type { BridgeState } from '../../lib/bridge';

type BridgeActionProps = {
  bridgeState: BridgeState;
  disabled: boolean;
  onClick: () => void;
};

export default function BridgeAction({
  bridgeState,
  disabled,
  onClick,
}: BridgeActionProps) {
  return (
    <>
      <button
        className="leather-cta w-full mt-4 py-3.5 px-4 rounded-xl text-on-primary font-headline-md text-[15px] font-semibold tracking-tight active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
        onClick={onClick}
        disabled={disabled}
      >
        <span>
          {bridgeState === 'pending'
            ? 'Bridging…'
            : bridgeState === 'done'
              ? 'Bridge Again'
              : 'Bridge Assets'}
        </span>
        {bridgeState === 'done' ? (
          <Check className="w-[17px] h-[17px]" aria-hidden="true" />
        ) : (
          <ArrowRight className="w-[17px] h-[17px]" aria-hidden="true" />
        )}
      </button>

      <div className="mt-3 flex items-center justify-center gap-1.5 text-center font-label-code-sm text-[11px] text-outline">
        {bridgeState === 'done' ? (
          <BadgeCheck
            className="w-[13px] h-[13px] text-tertiary-fixed"
            aria-hidden="true"
          />
        ) : (
          <ShieldCheck
            className="w-[13px] h-[13px] text-tertiary-fixed"
            aria-hidden="true"
          />
        )}
      </div>
    </>
  );
}
