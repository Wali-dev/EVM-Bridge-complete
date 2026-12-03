import { useEffect, useState } from 'react';
import { ConnectWallet } from './bridge/ConnectWallet';

export default function Header() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 backdrop-blur-xl border-b transition-[background-color,border-color,box-shadow] duration-300 ${scrolled
        ? 'bg-surface/95 border-outline-variant/40 shadow-[0_8px_30px_rgba(0,0,0,0.45)]'
        : 'bg-surface/85 border-outline-variant/20'
        }`}
    >
      <div className="relative h-16 max-w-[1280px] mx-auto px-6 lg:px-10 flex items-center justify-end gap-4">
        <ConnectWallet />
      </div>
    </header>
  );
}
