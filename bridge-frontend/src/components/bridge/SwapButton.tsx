import { ArrowDownUp } from 'lucide-react';

export default function SwapButton({ onClick }: { onClick: () => void }) {
  return (
    <div className="relative flex items-center justify-center my-[-10px] z-10">
      <button
        aria-label="Switch Direction"
        className="leather-switch w-9 h-9 rounded-full border text-primary active:scale-95 transition-all flex items-center justify-center group"
        onClick={onClick}
      >
        <ArrowDownUp className="w-[17px] h-[17px] transition-transform duration-300 group-hover:rotate-180" aria-hidden="true" />
      </button>
    </div>
  );
}
