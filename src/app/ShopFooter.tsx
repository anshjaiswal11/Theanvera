import { nailsWhatsApp } from "@/data/anvera-nails";
import styles from "./storefront.module.css";

export function ShopFooter() {
  return (
    <footer className={styles.footer}>
      <a href="/" className={styles.wordmark}><img src="/logo.jpeg" alt="The Anvéra’s Nail" width="1600" height="950" /></a>
      <nav aria-label="Customer care">
        <strong>Customer care</strong>
        <a href="/account">My account</a>
        <a href="/custom-nails">Custom nails</a>
        <a href="/blog">Nail journal</a>
        <a href="/blog/press-on-nail-size-guide">Nail size guide</a>
        <a href="/tracking">Track order</a>
        <a href="/refund">Request a refund</a>
      </nav>
      <nav aria-label="Shop policies">
        <strong>Shop policies</strong>
        <a href="/privacy-policy">Privacy policy</a>
        <a href="/terms-and-conditions">Terms &amp; conditions</a>
        <a href="/refund-policy">Refund &amp; cancellation policy</a>
        <a href="/shipping-policy">Shipping &amp; delivery</a>
      </nav>
      <nav aria-label="Contact the shop">
        <strong>Get in touch</strong>
        <a href="/contact">Contact us</a>
        <a href={nailsWhatsApp} target="_blank" rel="noreferrer">WhatsApp support ↗</a>
        <a href="tel:+919026911312">+91 90269 11312</a>
      </nav>
    </footer>
  );
}
