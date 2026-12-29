"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCart } from "@/components/cart-context";

export default function CheckoutSuccessPage() {
  return (
    <Suspense>
      <SuccessInner />
    </Suspense>
  );
}

function SuccessInner() {
  const params = useSearchParams();
  const orderId = params.get("order") || "";
  const { clearCart } = useCart();
  const [status, setStatus] = useState("checking");
  const [total, setTotal] = useState<string | null>(null);
  const cleared = useRef(false);

  useEffect(() => {
    if (!orderId) {
      setStatus("missing");
      return;
    }
    let tries = 0;
    const poll = async () => {
      tries += 1;
      try {
        const res = await fetch(`/api/orders/${orderId}`);
        const data = await res.json().catch(() => ({}));
        if (res.ok) {
          setStatus(data.status);
          setTotal(Number(data.total).toFixed(2));
          if (["paid", "preparing", "shipped", "delivered"].includes(data.status) && !cleared.current) {
            cleared.current = true;
            clearCart();
          }
          if (["paid", "preparing", "shipped", "delivered", "failed", "refunded", "cancelled"].includes(data.status)) return;
        }
      } catch {}
      if (tries < 40) setTimeout(poll, 2500);
      else setStatus((s) => (s === "checking" || s === "pending" ? "slow" : s));
    };
    poll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]);

  const paid = ["paid", "preparing", "shipped", "delivered"].includes(status);

  return (
    <div className="mx-auto max-w-[700px] px-6 lg:px-8 py-16 text-center">
      {paid ? (
        <>
          <div className="w-12 h-12 mx-auto rounded-full bg-[#292725] flex items-center justify-center text-white text-xl">✓</div>
          <h1 className="font-head text-3xl font-semibold tracking-tight mt-4">Order confirmed</h1>
          <p className="text-base leading-7 text-[#6A625C] mt-3 max-w-[480px] mx-auto">
            Thank you. Your payment{total ? ` of $${total}` : ""} went through. Your receipt comes by email.
          </p>
          <div className="mt-6 border border-[#E8E4DE] bg-[#F1EEE9] p-6 text-left text-sm">
            <p className="font-medium">Order number</p>
            <p className="mt-1 break-all font-mono text-sm select-all">{orderId}</p>
            <p className="mt-3 text-sm leading-6 text-muted">Keep this number. You can check your order any time on the <Link href="/account" className="underline underline-offset-4">Your orders</Link> page, or <Link href="/contact" className="underline underline-offset-4">contact us</Link> with a question.</p>
          </div>
        </>
      ) : status === "failed" ? (
        <>
          <h1 className="font-head text-3xl font-semibold tracking-tight mt-4">Payment did not go through</h1>
          <p className="text-base leading-7 text-[#6A625C] mt-3">No charge was made. Please try checkout again.</p>
        </>
      ) : status === "missing" ? (
        <>
          <h1 className="font-head text-3xl font-semibold tracking-tight mt-4">No order found</h1>
          <p className="text-base leading-7 text-[#6A625C] mt-3">This confirmation link is missing its order reference.</p>
        </>
      ) : (
        <>
          <div className="w-12 h-12 mx-auto rounded-full border border-[#E8E4DE] flex items-center justify-center">
            <span className="w-4 h-4 rounded-full border-2 border-[#292725] border-t-transparent animate-spin" />
          </div>
          <h1 className="font-head text-3xl font-semibold tracking-tight mt-4">Confirming your payment</h1>
          <p className="text-base leading-7 text-[#6A625C] mt-3 max-w-[480px] mx-auto">
            {status === "slow"
              ? "This is taking longer than usual. Your payment may still confirm, check your email or contact us with your order reference."
              : "Give us a moment while Whop confirms your payment."}
          </p>
          {orderId && <div className="text-sm text-muted mt-2 break-all">Order {orderId}</div>}
        </>
      )}
      <Link href="/shop" className="inline-block mt-8 bg-ink text-white px-8 py-4 text-sm font-medium">
        Continue shopping
      </Link>
    </div>
  );
}
