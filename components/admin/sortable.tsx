"use client";

import { Reorder, useDragControls } from "framer-motion";
import type { KeyboardEvent, ReactNode } from "react";

export const moveBy = (ids: string[], id: string, by: number) => {
  const from = ids.indexOf(id), to = from + by;
  if (from < 0 || to < 0 || to >= ids.length) return ids;
  const next = [...ids];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
};

/** A list the owner rearranges by dragging the dotted handle, or with the arrow keys while it is focused. */
export function SortList({ ids, onChange, children, className, axis = "y", label }: { ids: string[]; onChange: (ids: string[]) => void; children: (id: string, handle: ReactNode) => ReactNode; className?: string; axis?: "x" | "y"; label: (id: string) => string }) {
  return (
    <Reorder.Group axis={axis} values={ids} onReorder={onChange} className={className}>
      {ids.map((id) => <Item key={id} id={id} axis={axis} label={label(id)} onMove={(by) => onChange(moveBy(ids, id, by))}>{(handle) => children(id, handle)}</Item>)}
    </Reorder.Group>
  );
}

function Item({ id, axis, label, onMove, children }: { id: string; axis: "x" | "y"; label: string; onMove: (by: number) => void; children: (handle: ReactNode) => ReactNode }) {
  const controls = useDragControls();
  const onKey = (e: KeyboardEvent) => {
    const by = ["ArrowUp", "ArrowLeft"].includes(e.key) ? -1 : ["ArrowDown", "ArrowRight"].includes(e.key) ? 1 : 0;
    if (!by) return;
    e.preventDefault();
    onMove(by);
  };
  return (
    <Reorder.Item
      value={id}
      drag={axis}
      dragListener={false}
      dragControls={controls}
      layout="position"
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      whileDrag={{ scale: 1.015, boxShadow: "0 14px 34px rgba(19,19,21,0.22)", zIndex: 20 }}
      className="relative list-none rounded-xl"
    >
      {children(
        <button
          type="button"
          data-handle
          aria-label={`Move ${label}. Drag it, or use the arrow keys.`}
          title="Drag to move"
          onPointerDown={(e) => { if (e.button === 0) controls.start(e); }}
          onKeyDown={onKey}
          onClick={(e) => e.stopPropagation()}
          className="w-11 h-11 shrink-0 inline-flex items-center justify-center rounded-lg text-[#6E6E73] hover:text-[#131315] hover:bg-black/[0.05] cursor-grab active:cursor-grabbing select-none"
          style={{ touchAction: "none" }}
        >
          <svg width="14" height="18" viewBox="0 0 14 18" fill="currentColor" aria-hidden="true">{[3, 9, 15].flatMap((y) => [4, 10].map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.6" />))}</svg>
        </button>
      )}
    </Reorder.Item>
  );
}
