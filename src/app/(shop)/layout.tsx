import { ArrowLeft, ShoppingBag, UserRound } from "lucide-react";
import { startingPrice } from "@/data/anvera-nails";
import { ShopFooter } from "../ShopFooter";
import styles from "../storefront.module.css";
import "./shop.css";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.store}>
      <div className={styles.announcement}>Sets from {startingPrice} <span /> Delivery in 7–10 days</div>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <nav className={styles.nav}><a className="inline" href="/#anvera-collection"><ArrowLeft size={16} /> Shop</a><a href="/blog">Nail journal</a><a href="/tracking">Track order</a></nav>
          <a className={styles.wordmark} href="/"><img src="/logo.jpeg" alt="The Anvéra’s Nail" width="1600" height="950" /></a>
          <div className={styles.headerActions}>
            <a href="/account" className={styles.accountLink} aria-label="My account"><UserRound size={19} /><span>My account</span></a>
            <a className={styles.bagButton} href="/#bag" aria-label="Open bag"><ShoppingBag size={19} /></a>
          </div>
        </div>
      </header>
      <main className="shop-page">{children}</main>
      <ShopFooter />
    </div>
  );
}
