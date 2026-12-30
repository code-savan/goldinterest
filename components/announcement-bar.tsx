export function AnnouncementBar({ text }: { text?: string }) {
  return (
    <div className="bg-charcoal text-white text-center text-[12px] leading-5 px-4 pb-2 pt-[max(8px,env(safe-area-inset-top))]">
      {text || "Free shipping to the US, UK, Canada and the rest of the world"}
    </div>
  );
}
