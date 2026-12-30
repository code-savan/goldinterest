type P = { className?: string };
const base = { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

export const SearchIcon = (p: P) => (<svg {...base} {...p}><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></svg>);
export const AccountIcon = (p: P) => (<svg {...base} {...p}><circle cx="12" cy="8" r="3.8" /><path d="M4.5 20.5c.9-3.9 3.9-6 7.5-6s6.6 2.1 7.5 6" /></svg>);
export const BagIcon = (p: P) => (<svg {...base} {...p}><path d="M5 8h14l1 12.5H4L5 8Z" /><path d="M8.5 10.5V7a3.5 3.5 0 0 1 7 0v3.5" /></svg>);
export const HeartIcon = ({ filled, ...p }: P & { filled?: boolean }) => (<svg {...base} {...p} fill={filled ? "currentColor" : "none"}><path d="M12 20.5s-7.8-4.6-8.7-10.2C2.700 6.800 5 4.500 7.700 4.500c1.900 0 3.500 1.100 4.300 2.700.8-1.600 2.400-2.700 4.300-2.700 2.700 0 5 2.300 4.400 5.800-.9 5.600-8.700 10.200-8.700 10.200Z" /></svg>);
export const HomeIcon = (p: P) => (<svg {...base} {...p}><path d="M4 10.5 12 4l8 6.500V20h-5.500v-5.500h-5V20H4v-9.500Z" /></svg>);
export const GridIcon = (p: P) => (<svg {...base} {...p}><rect x="4" y="4" width="6.500" height="6.500" rx="1.500" /><rect x="13.500" y="4" width="6.500" height="6.500" rx="1.500" /><rect x="4" y="13.500" width="6.500" height="6.500" rx="1.500" /><rect x="13.500" y="13.500" width="6.500" height="6.500" rx="1.500" /></svg>);
export const SparkIcon = (p: P) => (<svg {...base} {...p}><path d="M12 3.500c.8 5 3.500 7.700 8.500 8.500-5 .8-7.700 3.500-8.500 8.500-.8-5-3.500-7.700-8.500-8.500 5-.8 7.700-3.500 8.500-8.500Z" /></svg>);
export const MenuIcon = (p: P) => (<svg {...base} {...p}><path d="M3.500 7h17M3.500 12h17M3.500 17h17" /></svg>);
export const CloseIcon = (p: P) => (<svg {...base} {...p}><path d="m5.500 5.500 13 13M18.500 5.500l-13 13" /></svg>);
export const ChevronIcon = ({ dir = "down", ...p }: P & { dir?: "down" | "left" | "right" | "up" }) => (
  <svg {...base} {...p} width={18} height={18}><path d={{ down: "m6 9 6 6 6-6", up: "m6 15 6-6 6 6", left: "m15 6-6 6 6 6", right: "m9 6 6 6-6 6" }[dir]} /></svg>
);
export const FilterIcon = (p: P) => (<svg {...base} {...p} width={18} height={18}><path d="M4 7h9M17 7h3M4 17h3M11 17h9" /><circle cx="15" cy="7" r="2" /><circle cx="9" cy="17" r="2" /></svg>);
