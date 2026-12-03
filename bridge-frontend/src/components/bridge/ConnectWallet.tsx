import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  CircleUserRound,
  Copy,
  LogOut,
  Wallet,
  X,
} from 'lucide-react';
import { useAccount, useConnect, useDisconnect } from 'wagmi';

type WalletConnector = ReturnType<typeof useConnect>['connectors'][number];

function WalletLogo({ connector }: { connector: WalletConnector }) {
  const [failed, setFailed] = useState(false);

  if (connector.icon && !failed) {
    return (
      <img
        src={connector.icon}
        alt=""
        className="w-5 h-5 object-contain"
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <span
      className="font-headline-md text-[15px] font-bold leading-none text-tertiary-fixed"
      aria-hidden="true"
    >
      {connector.name.charAt(0).toUpperCase()}
    </span>
  );
}

export function ConnectWallet() {
  const { address } = useAccount();
  const { connectors, connectAsync, isPending, error } = useConnect();
  const { disconnect } = useDisconnect();

  const [walletOpen, setWalletOpen] = useState(false);
  const [connectOpen, setConnectOpen] = useState(false);
  const [selectedConnector, setSelectedConnector] =
    useState<WalletConnector | null>(null);
  const [copied, setCopied] = useState(false);
  const [balance] = useState(12.0);

  const walletRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copied]);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (!walletRef.current?.contains(event.target as Node)) {
        setWalletOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, []);

  const closeConnect = () => {
    setConnectOpen(false);
    setSelectedConnector(null);
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeConnect();
        setWalletOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  const copyAddress = async () => {
    if (!address) return;
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const truncatedAddress = address
    ? `${address.slice(0, 6)}...${address.slice(-4)}`
    : '';

  const handleConnect = async () => {
    if (!selectedConnector) return;
    try {
      await connectAsync({ connector: selectedConnector });
      closeConnect();
    } catch {
      // Keep the dialog open so the user can retry or pick another wallet.
    }
  };

  if (address) {
    return (
      <div ref={walletRef} className="relative">
        <button
          type="button"
          aria-label="Wallet menu"
          aria-expanded={walletOpen}
          onClick={() => setWalletOpen((open) => !open)}
          className="flex items-center gap-3 py-1.5 pl-4 pr-1.5 rounded-full bg-surface-container-lowest border border-outline-variant/30 hover:border-outline-variant/50 transition-colors"
        >
          <span className="flex flex-col items-end text-right leading-tight">
            <span className="font-headline-md text-[14px] font-semibold tracking-tight text-primary">
              {balance}
            </span>
            <span className="font-label-code-sm text-[10px] text-outline mt-0.5">
              {truncatedAddress}
            </span>
          </span>
          <span className="h-8 w-px bg-outline-variant/35" aria-hidden="true" />
          <span className="relative w-8 h-8 rounded-full bg-surface-container-high border border-outline-variant/40 flex items-center justify-center text-primary flex-shrink-0">
            <CircleUserRound className="w-4 h-4" aria-hidden="true" />
            <span
              className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-tertiary-fixed ring-2 ring-surface-container-lowest"
              aria-hidden="true"
            />
          </span>
        </button>

        {walletOpen && (
          <div className="absolute right-0 top-full mt-2 w-64 rounded-xl bg-surface-container-lowest border border-outline-variant/30 shadow-[0_16px_40px_rgba(0,0,0,0.6)] z-50 overflow-hidden">
            <div className="p-4 flex items-center gap-3 border-b border-outline-variant/15">
              <div className="relative w-9 h-9 rounded-full bg-surface-container-high border border-outline-variant/40 flex items-center justify-center text-primary flex-shrink-0">
                <CircleUserRound className="w-[18px] h-[18px]" aria-hidden="true" />
                <span
                  className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-tertiary-fixed ring-2 ring-surface-container-lowest"
                  aria-hidden="true"
                />
              </div>
              <div className="min-w-0 flex flex-col gap-1">
                <div className="font-headline-md text-[14px] font-semibold tracking-tight text-primary">
                  {balance}
                </div>
                <div className="font-label-code-sm text-[10px] text-outline truncate">
                  {truncatedAddress}
                </div>
              </div>
            </div>
            <div className="p-1.5 flex flex-col">
              <button
                type="button"
                onClick={copyAddress}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-body-sm text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors"
              >
                <Copy className="w-4 h-4 text-outline" aria-hidden="true" />
                <span className="font-label-code-sm flex-1 text-left">
                  {copied ? 'Address copied' : 'Copy address'}
                </span>
                {copied && (
                  <Check
                    className="w-3.5 h-3.5 text-tertiary-fixed"
                    aria-hidden="true"
                  />
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setWalletOpen(false);
                  disconnect();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-body-sm text-error hover:bg-error-container/10 transition-colors"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span className="font-label-code-sm flex-1 text-left">
                  Disconnect
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        aria-label="Connect Wallet"
        aria-expanded={connectOpen}
        onClick={() => setConnectOpen(true)}
        className="leather-token flex items-center gap-2 px-4 py-2 rounded-full border font-headline-md text-body-sm font-semibold text-primary transition-colors"
      >
        <Wallet className="w-4 h-4 text-tertiary-fixed" aria-hidden="true" />
        <span>Connect Wallet</span>
      </button>

      {connectOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[60] flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Connect a wallet"
          >
            <div
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
              onClick={closeConnect}
            />
            <div className="leather-chassis relative w-full max-w-sm rounded-2xl border p-5 sm:p-6 shadow-[0_24px_60px_rgba(0,0,0,0.8)]">
              <div className="flex items-start justify-between gap-4 mb-5">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-surface-container flex items-center justify-center text-tertiary-fixed">
                    <Wallet className="w-[18px] h-[18px]" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="font-headline-md text-[17px] font-semibold tracking-tight text-primary">
                      Connect Wallet
                    </h2>
                    <p className="font-label-code-sm text-[10px] text-outline mt-0.5">
                      Select a wallet to continue
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close wallet selector"
                  onClick={closeConnect}
                  className="w-8 h-8 rounded-lg text-outline hover:text-primary hover:bg-surface-container transition-colors flex items-center justify-center"
                >
                  <X className="w-[18px] h-[18px]" aria-hidden="true" />
                </button>
              </div>

              <div className="flex flex-col gap-2" role="listbox" aria-label="Available wallets">
                {connectors.length === 0 && (
                  <p className="font-label-code-sm text-[11px] text-on-surface-variant">
                    No wallets detected in this browser.
                  </p>
                )}
                {connectors.map((connector) => {
                  const selected = selectedConnector?.uid === connector.uid;
                  return (
                    <button
                      key={connector.uid}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onClick={() => setSelectedConnector(connector)}
                      className={`leather-summary w-full flex items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition-all hover:border-outline-variant/50 ${
                        selected
                          ? 'border-tertiary-fixed/60 bg-tertiary-fixed/[0.06]'
                          : ''
                      }`}
                    >
                      <span className="w-9 h-9 rounded-lg bg-surface-container flex items-center justify-center flex-shrink-0">
                        <WalletLogo connector={connector} />
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="block font-headline-md text-body-sm font-semibold text-primary">
                          {connector.name}
                        </span>
                        <span className="block font-label-code-sm text-[10px] text-outline mt-0.5">
                          {selected ? 'Selected' : 'Browser wallet'}
                        </span>
                      </span>
                      <span
                        className={`w-5 h-5 rounded-full border flex items-center justify-center flex-shrink-0 transition-colors ${
                          selected
                            ? 'bg-tertiary-fixed border-tertiary-fixed text-on-tertiary-fixed'
                            : 'border-outline-variant/50 text-transparent'
                        }`}
                      >
                        <Check className="w-3 h-3" aria-hidden="true" />
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleConnect}
                disabled={!selectedConnector || isPending}
                className="leather-cta mt-4 w-full py-3 px-4 rounded-xl text-on-primary font-headline-md text-[15px] font-semibold tracking-tight active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isPending
                  ? 'Connecting…'
                  : selectedConnector
                    ? `Connect ${selectedConnector.name}`
                    : 'Select a wallet'}
              </button>

              {error && (
                <p className="mt-3 font-label-code-sm text-[11px] text-error">
                  {error.message}
                </p>
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
