/**
 * Gold Interest marks. The G is an open ring and the I stands in its opening.
 * "ring" is the one in use; "tile" and "word" are the alternatives shown to the owner.
 */
export type LogoStyle = "ring" | "tile" | "word";
export const LOGO: LogoStyle = "ring";

export function LogoMark({ className = "w-8 h-8", onDark = false, style = LOGO }: { className?: string; onDark?: boolean; style?: LogoStyle }) {
  const ink = onDark ? "#FFFFFF" : "#3A2A2C";
  if (style === "tile")
    return (
      <svg viewBox="0 0 48 48" className={className} aria-hidden>
        <rect width="48" height="48" rx="14" fill="#EFD3CB" />
        <g fill="none" stroke="#3A2A2C" strokeWidth="4.4" strokeLinecap="round">
          <circle cx="19" cy="22" r="7.8" /><path d="M26.800 14.500v17.500a7.800 7.800 0 0 1-14.600 3.800" /><path d="M36 22v14.500" />
        </g>
        <circle cx="36" cy="13.800" r="3" fill="#B98A3E" />
      </svg>
    );
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <path d="M36.300 11.100A18 18 0 1 0 36.300 36.900" fill="none" stroke={ink} strokeWidth="5" strokeLinecap="round" />
      <path d="M36.300 22.500v14.400M26 24h10.300" fill="none" stroke={ink} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="36.300" cy="11.100" r="3.900" fill="#C79A4B" />
    </svg>
  );
}

export function Logo({ className = "", onDark = false, style = LOGO }: { className?: string; onDark?: boolean; style?: LogoStyle }) {
  const text = onDark ? "text-white" : "text-cocoa";
  if (style === "word")
    return <span className={`font-editorial text-[23px] leading-none tracking-[-0.01em] whitespace-nowrap ${text} ${className}`}>gold <em>interest</em></span>;
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <LogoMark onDark={onDark} style={style} />
      <span className={`font-head font-bold text-[17px] lg:text-[19px] leading-none tracking-[-0.03em] whitespace-nowrap ${text}`}>Gold Interest</span>
    </span>
  );
}
