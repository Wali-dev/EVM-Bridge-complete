export default function AmbientBackdrop() {
  return (
    <>
      <svg className="absolute w-0 h-0 pointer-events-none" aria-hidden="true">
        <filter id="leather-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.78"
            numOctaves="4"
            stitchTiles="stitch"
            result="noise"
          />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0.12  0 0 0 0 0.13  0 0 0 0 0.14  0 0 0 0.42 0"
            in="noise"
            result="coloredNoise"
          />
          <feBlend mode="overlay" in="SourceGraphic" in2="coloredNoise" />
        </filter>
        <filter id="fine-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.9"
            numOctaves="3"
            stitchTiles="stitch"
            result="fnoise"
          />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.08 0"
            in="fnoise"
            result="lightNoise"
          />
          <feBlend mode="screen" in="SourceGraphic" in2="lightNoise" />
        </filter>
      </svg>

      <div className="absolute inset-0 max-w-4xl mx-auto pointer-events-none flex items-center justify-center">
        <div className="w-96 h-96 bg-white/[0.02] rounded-full blur-3xl" />
      </div>
    </>
  );
}
