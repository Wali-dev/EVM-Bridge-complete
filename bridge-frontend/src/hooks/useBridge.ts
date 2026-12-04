import { useEffect, useState } from 'react';
import {
  RATE,
  TOKEN_META,
  type BridgeState,
  type Token,
} from '../lib/bridge';
import { useApproveToken } from './useApproveToken';
import { redeemOnCelo } from '../api/api';
import { useAccount } from 'wagmi';

export function useBridge() {
  const [fromToken, setFromToken] = useState<Token>('CORN');
  const [toToken, setToToken] = useState<Token>('CCORN');
  const [amount, setAmountState] = useState<string>('');
  const [bridgeState, setBridgeState] = useState<BridgeState>('idle');

  const [isCelo, setIsCelo] = useState<boolean>(false);

  const numericAmount = Number.parseFloat(amount) || 0;
  const rate = RATE[fromToken];
  const toAmount = numericAmount * rate;

  const { approve, isSuccess } = useApproveToken(isCelo);
  const { address } = useAccount();


  const setAmount = (value: string) => {
    setAmountState(value);
    setBridgeState('idle');
  };

  const swapTokens = () => {
    setFromToken(toToken);
    setToToken(fromToken);
    setIsCelo(!isCelo);
    setBridgeState('idle');
  };

  const handleBridge = async () => {
    setBridgeState("pending");

    approve(
      import.meta.env.VITE_CONTRACT_OWNER_ADDRESS,
      amount.toString()
    );
  };

  useEffect(() => {
    if (!isSuccess) return;

    if (!address) return;

    const redeem = async () => {
      const res = await redeemOnCelo(address, toAmount.toString());

      if (res?.status === 200) {
        setBridgeState("done");
      }
    };

    redeem();
  }, [isSuccess, address, toAmount]);

  return {
    fromToken,
    toToken,
    amount,
    bridgeState,
    rate,
    toAmount,
    fromMeta: TOKEN_META[fromToken],
    toMeta: TOKEN_META[toToken],
    numericAmount,
    setAmount,
    swapTokens,
    handleBridge,
  };
}
