"use client";

import dynamic from "next/dynamic";

/** Loads after the page is ready, so it never slows the first view. */
export const DealPopup = dynamic(() => import("@/components/deal-popup").then((m) => m.DealPopup), { ssr: false });
