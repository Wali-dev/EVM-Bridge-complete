type TransactionSummaryProps = {
  fromToken: string;
  toToken: string;
  rate: number;
};

export default function TransactionSummary({
  fromToken,
  toToken,
  rate,
}: TransactionSummaryProps) {
  return (
    <div className="leather-summary mt-4 p-3.5 rounded-xl border flex flex-col gap-2 font-label-code-sm text-body-sm">
      <div className="flex items-center justify-between text-on-surface-variant">
        <span className="text-outline text-[12px]">Exchange Rate</span>
        <span className="text-on-surface text-[12px] font-mono">
          1 {fromToken} = {rate.toFixed(4)} {toToken}
        </span>
      </div>
      <div className="flex items-center justify-between text-on-surface-variant">
        <span className="text-outline text-[12px]">Network Protocol Fee</span>
        <span className="text-tertiary-fixed font-medium text-[12px] font-mono">
          $0.00 <span className="text-outline font-normal">(Free)</span>
        </span>
      </div>
      <div className="flex items-center justify-between text-on-surface-variant">
        <span className="text-outline text-[12px]">Estimated Time</span>
        <span className="text-on-surface text-[12px] font-mono">
          ~38 seconds
        </span>
      </div>
    </div>
  );
}
