export default function Footer() {
  return (
    <footer className="w-full border-t border-outline-variant/15 py-4">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10 flex flex-col sm:flex-row items-center justify-between gap-2 font-label-code-sm text-[11px] text-outline">
        <div>© 2024 Zero Knowledge Protocol. All rights reserved.</div>
        <div className="flex items-center gap-4">
          <span>FIPS 140-3 Compliant</span>
          <span>•</span>
          <span>Mainnet v2.4</span>
        </div>
      </div>
    </footer>
  );
}
