import { formatNailsPrice } from "@/data/anvera-nails";
import { regularPrices } from "@/lib/offers";

export function LaunchPrice({ price, compact = false }: { price: number; compact?: boolean }) {
  const regular = regularPrices[price];
  return <span className="launch-price">
    <b>{formatNailsPrice(price)}</b>
    {regular && <><small>After launch <s>{formatNailsPrice(regular)}</s></small>
      {!compact && <em>30% off</em>}</>}
  </span>;
}
