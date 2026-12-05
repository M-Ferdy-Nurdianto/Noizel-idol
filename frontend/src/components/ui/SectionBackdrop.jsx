import { useId } from 'react'

/**
 * Pure-SVG / CSS editorial backdrops for public sections.
 * Decorative only: aria-hidden, pointer-events-none, must sit behind content (z-0).
 * `stroke` lets always-dark bands (e.g. Footer) override the theme stroke.
 */

const SignalTrace = ({ stroke = 'var(--pub-stroke)' }) => (
  <>
    <div className="absolute inset-0 bg-gradient-to-br from-[#9333EA]/[0.05] via-transparent to-transparent dark:from-[#9333EA]/[0.12]" />
    <svg
      aria-hidden="true"
      className="absolute inset-0 h-full w-full"
      viewBox="0 0 1200 600"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
    >
      <g className="pub-anim-signal" stroke={stroke} strokeWidth="1" strokeLinecap="square" opacity="0.45">
        <path d="M0 110 H180 L240 170 V320 L300 380 H540" />
        <path d="M1200 70 H980 L920 130 V260 L860 320 H700" />
        <path d="M1200 540 H1040 L980 480 H760 L700 540 V600" />
        <path d="M0 470 H160 L220 410 H440 L500 470" />
        <path d="M420 0 V90 L480 150 V240" />
        <path d="M840 600 V520 L780 460 V380" />
      </g>
      <g stroke={stroke} opacity="0.4" fill="none">
        <circle cx="300" cy="380" r="34" />
        <circle cx="860" cy="320" r="52" />
        <circle cx="220" cy="410" r="20" />
      </g>
      <g fill={stroke} opacity="0.5">
        <rect x="236" y="166" width="8" height="8" />
        <rect x="476" y="146" width="8" height="8" />
        <rect x="856" y="316" width="8" height="8" />
        <rect x="496" y="466" width="8" height="8" />
      </g>
    </svg>
  </>
)

const Waveform = () => (
  <>
    <div className="pub-anim-orb-a absolute -left-24 -top-24 h-[60%] w-[60%] rounded-full bg-[#9333EA]/[0.10] blur-3xl dark:bg-[#9333EA]/[0.16]" />
    <div className="pub-anim-orb-b absolute -bottom-24 -right-24 h-[60%] w-[60%] rounded-full bg-[#06B6D4]/[0.08] blur-3xl dark:bg-[#06B6D4]/[0.12]" />
    <div className="pub-drift absolute inset-[-6%]">
      <svg
        aria-hidden="true"
        className="pub-anim-wave h-full w-full"
        viewBox="0 0 1200 400"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <path d="M-150 150 Q150 70 300 150 T600 150 T900 150 T1350 150" stroke="#9333EA" strokeWidth="1.5" opacity="0.16" vectorEffect="non-scaling-stroke" />
        <path d="M-150 220 Q150 300 300 220 T600 220 T900 220 T1350 220" stroke="#06B6D4" strokeWidth="1.5" opacity="0.14" vectorEffect="non-scaling-stroke" />
        <path d="M-150 90 Q150 150 300 90 T600 90 T900 90 T1350 90" stroke="#9333EA" strokeWidth="1" opacity="0.10" vectorEffect="non-scaling-stroke" />
        <path d="M-150 290 Q150 230 300 290 T600 290 T900 290 T1350 290" stroke="#06B6D4" strokeWidth="1" opacity="0.10" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  </>
)

const SoundGrid = ({ uid }) => (
  <>
    <div className="absolute inset-0 bg-gradient-to-br from-[#9333EA] via-[#8628E0] to-[#7920D0]" />
    {/* overscanned by one 180px tile so pub-pattern-drift stays seamless */}
    <div className="pub-anim-pattern-drift absolute inset-[-180px]">
      <svg aria-hidden="true" className="h-full w-full opacity-[0.14]" fill="none">
      <defs>
        <pattern id={`nz-tile-${uid}`} width="180" height="180" patternUnits="userSpaceOnUse">
          <g stroke="#FFFFFF" strokeWidth="1" strokeLinecap="square">
            <path d="M0 0 H180 M0 90 H180 M0 0 V180 M90 0 V180" opacity="0.55" />
            {/* audio-console crosshairs at each cell centre */}
            <path d="M39 45 H51 M45 39 V51 M129 45 H141 M135 39 V51 M39 135 H51 M45 129 V141 M129 135 H141 M135 129 V141" />
            {/* NOIZE "N" 45° slash accent */}
            <path d="M30 150 L150 30" opacity="0.8" />
            {/* corner registration ticks */}
            <path d="M0 16 V0 H16 M180 164 V180 H164" opacity="0.7" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#nz-tile-${uid})`} />
    </svg>
    </div>
  </>
)

const BlueprintArcs = () => (
  <>
    <div className="pub-mm-grid absolute inset-0" />
    <svg
      aria-hidden="true"
      className="pub-anim-wave absolute inset-0 h-full w-full"
      viewBox="0 0 1200 800"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      strokeLinecap="round"
    >
      <g stroke="#9333EA" opacity="0.10">
        <path d="M-100 120 C 300 40, 700 40, 1300 200" strokeWidth="10" />
        <path d="M-100 260 C 300 180, 760 180, 1300 320" strokeWidth="1.5" />
      </g>
      <g stroke="#06B6D4" opacity="0.10">
        <path d="M-100 700 C 320 780, 720 780, 1300 640" strokeWidth="1.5" />
        <path d="M-100 560 C 300 640, 760 640, 1300 500" strokeWidth="10" />
      </g>
    </svg>
  </>
)

const SectionBackdrop = ({ variant = 'signal-trace', stroke }) => {
  const uid = useId().replace(/:/g, '')
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 z-0 pointer-events-none select-none overflow-hidden"
    >
      {variant === 'signal-trace' && <SignalTrace stroke={stroke} />}
      {variant === 'waveform' && <Waveform />}
      {variant === 'sound-grid' && <SoundGrid uid={uid} />}
      {variant === 'blueprint-arcs' && <BlueprintArcs />}
    </div>
  )
}

export default SectionBackdrop
