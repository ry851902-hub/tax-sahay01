/**
 * Subtle organic SVG wave & contour topographic texture behind the hero section,
 * evoking Bengaluru's green ridge terrain and gentle garden paths.
 */
export function TopographicWaveBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-x-0 top-0 z-0 overflow-hidden h-[560px]"
    >
      <svg
        viewBox="0 0 1440 560"
        fill="none"
        preserveAspectRatio="xMidYMin slice"
        className="w-full h-full"
      >
        <path
          d="M-60 220C180 120 340 290 620 225C900 160 1120 65 1500 175V0H-60V220Z"
          fill="#EDE4D6"
          fillOpacity="0.65"
        />
        <path
          d="M-60 305C220 215 410 355 700 285C990 215 1190 140 1500 245V0H-60V305Z"
          fill="#E8EFE9"
          fillOpacity="0.35"
        />
        <path
          d="M-40 265C210 185 385 325 660 260C935 195 1170 105 1480 215"
          stroke="#14532D"
          strokeOpacity="0.18"
          strokeWidth="1.5"
        />
        <path
          d="M-40 318C240 232 430 378 710 308C990 238 1210 158 1480 268"
          stroke="#14532D"
          strokeOpacity="0.12"
          strokeWidth="1.25"
        />
        <path
          d="M-40 372C260 298 490 422 780 348C1070 274 1250 224 1480 324"
          stroke="#C2410C"
          strokeOpacity="0.15"
          strokeWidth="1.35"
        />
        <path
          d="M-20 428C290 358 560 472 860 392C1160 312 1300 288 1500 378"
          stroke="#C2410C"
          strokeOpacity="0.09"
          strokeWidth="1.1"
        />
        {/* Subtle botanical leaf line accent on far right */}
        <path
          d="M1255 58C1292 26 1348 28 1378 62C1342 96 1288 96 1255 58Z"
          stroke="#14532D"
          strokeOpacity="0.16"
          strokeWidth="1.4"
        />
        <path
          d="M1255 58C1295 60 1335 61 1378 62"
          stroke="#14532D"
          strokeOpacity="0.12"
          strokeWidth="1.1"
        />
      </svg>
    </div>
  );
}
