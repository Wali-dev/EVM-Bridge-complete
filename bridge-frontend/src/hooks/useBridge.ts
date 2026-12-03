import { useEffect, useState } from 'react';
import {
  RATE,
  TOKEN_META,
  USD_PRICE,
  type BridgeState,
  type Token,
} from '../lib/bridge';

export function useBridge() {
  const [fromToken, setFromToken] = useState<Token>('ETH');
  const [toToken, setToToken] = useState<Token>('WETH');
  const [amount, setAmountState] = useState('12.50');
  const [bridgeState, setBridgeState] = useState<BridgeState>('idle');

  const numericAmount = Number.parseFloat(amount) || 0;
  const rate = RATE[fromToken];
  const toAmount = numericAmount * rate;

  useEffect(() => {
    if (bridgeState !== 'pending') return;
    const timer = window.setTimeout(() => setBridgeState('done'), 1400);
    return () => window.clearTimeout(timer);
  }, [bridgeState]);

  const setAmount = (value: string) => {
    setAmountState(value);
    setBridgeState('idle');
  };

  const swapTokens = () => {
    setFromToken(toToken);
    setToToken(fromToken);
    setBridgeState('idle');
  };

  const handleBridge = () => {
    if (numericAmount <= 0) return;
    if (bridgeState === 'done') {
      setBridgeState('idle');
      return;
    }
    setBridgeState('pending');
  };

  return {
    fromToken,
    toToken,
    amount,
    bridgeState,
    rate,
    toAmount,
    fromUsd: numericAmount * USD_PRICE,
    toUsd: toAmount * USD_PRICE,
    fromMeta: TOKEN_META[fromToken],
    toMeta: TOKEN_META[toToken],
    numericAmount,
    setAmount,
    swapTokens,
    handleBridge,
  };
}
