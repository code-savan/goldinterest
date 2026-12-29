import { SHIPPING } from "@/lib/shipping";

export function ShippingTable() {
  return (
    <table className="w-full border-collapse text-left text-sm sm:text-base">
      <caption className="sr-only">Estimated delivery time by destination</caption>
      <thead>
        <tr className="border-b border-ink">
          <th scope="col" className="py-3 pr-4 font-semibold">Shipping to</th>
          <th scope="col" className="py-3 pr-4 font-semibold">Clothing and bags</th>
          <th scope="col" className="py-3 font-semibold">Wall art and décor</th>
        </tr>
      </thead>
      <tbody>
        {SHIPPING.zones.map((z) => (
          <tr key={z.name} className="border-b border-border align-top">
            <th scope="row" className="py-3 pr-4 font-medium">{z.name}</th>
            <td className="py-3 pr-4">{z.fashion}</td>
            <td className="py-3">{z.decor}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
