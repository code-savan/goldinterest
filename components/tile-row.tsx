import Link from "next/link";
import { sized } from "@/lib/product-utils";
import type { Tile } from "@/lib/tiles";

/** Round picture shortcuts: a swipeable row on phones, centred on desktop. */
export function TileRow({ tiles, label }: { tiles: Tile[]; label: string }) {
  return (
    <nav aria-label={label} className="relative overflow-x-auto no-scrollbar">
      <ul className="w-max mx-auto flex gap-1.5 sm:gap-4 lg:gap-7 px-3 sm:px-6">
        {tiles.map((t) => (
          <li key={t.href} className="w-[76px] lg:w-[104px]">
            <Link href={t.href} className="group flex flex-col items-center">
              <TilePic image={t.image} />
              <span className="mt-2 text-[12px] lg:text-[14px] leading-4 text-center group-hover:underline underline-offset-4">{t.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function TilePic({ image, on }: { image: string; on?: boolean }) {
  return (
    <span className={`block w-[66px] h-[66px] lg:w-[92px] lg:h-[92px] rounded-full overflow-hidden bg-stone ${on ? "ring-2 ring-charcoal ring-offset-2 ring-offset-background" : ""}`}>
      <img src={sized(image, 300)} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover" />
    </span>
  );
}
