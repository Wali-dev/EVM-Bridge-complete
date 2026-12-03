import { ArrowLeftRight, SlidersHorizontal } from 'lucide-react';
import { useBridge } from '../../hooks/useBridge';
import AmountField from './AmountField';
import BridgeAction from './BridgeAction';
import SwapButton from './SwapButton';
import TransactionSummary from './TransactionSummary';

export default function BridgeCard() {
  const {
    fromToken,
    toToken,
    amount,
    bridgeState,
    rate,
    toAmount,
    fromUsd,
    toUsd,
    fromMeta,
    toMeta,
    numericAmount,
    setAmount,
    swapTokens,
    handleBridge,
  } = useBridge();

  return (
    <div className="leather-chassis border rounded-2xl p-6 sm:p-7 backdrop-blur-2xl relative">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-primary">
            <ArrowLeftRight className="w-[18px] h-[18px]" aria-hidden="true" />
          </div>
          <h1 className="font-headline-md text-[19px] font-semibold text-primary tracking-tight">
            Bridge
          </h1>
        </div>
        <button
          aria-label="Transaction Settings"
          className="w-8 h-8 rounded-lg text-outline hover:text-primary hover:bg-surface-container transition-all flex items-center justify-center"
        >
          <SlidersHorizontal className="w-[18px] h-[18px]" aria-hidden="true" />
        </button>
      </div>

      <div className="flex flex-col gap-1.5">
        <AmountField
          label="From"
          token={fromToken}
          meta={fromMeta}
          amount={
            <input
              className="bg-transparent font-display-hero text-[34px] leading-tight text-primary font-bold focus:outline-none w-full min-w-0"
              placeholder="0.0"
              type="number"
              inputMode="decimal"
              aria-label="Amount to bridge"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
            />
          }
          headerNote={
            <div className="flex items-center gap-1 font-label-code-sm text-body-sm">
              <span className="text-outline">Balance:</span>{' '}
              <span className="text-on-surface font-medium">
                {fromMeta.balance.toFixed(2)} {fromToken}
              </span>{' '}
              <button
                className="text-tertiary-fixed ml-1 font-semibold hover:underline text-[11px]"
                onClick={() => setAmount(String(fromMeta.balance))}
              >
                MAX
              </button>
            </div>
          }
          usd={fromUsd}
          onTokenClick={swapTokens}
        />

        <SwapButton onClick={swapTokens} />

        <AmountField
          label="To"
          token={toToken}
          meta={toMeta}
          amount={
            <span className="font-display-hero text-[34px] leading-tight text-primary font-bold min-w-0 truncate">
              {toAmount.toFixed(4)}
            </span>
          }
          headerNote={
            <div className="flex items-center gap-1 text-[11px] font-label-code-sm text-tertiary-fixed-dim">
              <span className="w-1.5 h-1.5 rounded-full bg-tertiary-fixed"></span>
              <span>Fast Finality (~38s)</span>
            </div>
          }
          usd={toUsd}
          onTokenClick={swapTokens}
          heavyBadge
        />

        <TransactionSummary
          fromToken={fromToken}
          toToken={toToken}
          rate={rate}
        />

        <BridgeAction
          bridgeState={bridgeState}
          disabled={numericAmount <= 0 || bridgeState === 'pending'}
          onClick={handleBridge}
        />
      </div>
    </div>
  );
}
