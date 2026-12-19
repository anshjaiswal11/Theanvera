"use client";


import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowRight, ArrowUpRight, ChevronDown, Flower2,
  Image as ImageIcon, MessageCircle, Minus, Pause, Play, Plus, RotateCcw,
  ShoppingBag, Sparkles, Star, Truck, X,
} from "lucide-react";
import {
  formatNailsPrice, nailSets, nailsAssets, nailsDelivery, nailsFilters, nailsPrice,
  nailsWhatsApp, type NailSet,
} from "@/data/anvera-nails";
import styles from "./storefront.module.css";

const bagStorageKey = "anvera-nails-bag-v1";
const setPrice = formatNailsPrice(nailsPrice);
type Bag = Record<string, number>;
type Panel = { type: "product"; product: NailSet } | { type: "bag" };

function Rating({ product }: { product: NailSet }) {
  return (
    <span className={styles.rating}>
      <Star size={12} fill="currentColor" aria-hidden="true" />
      <strong aria-label={`${product.preview.rating} out of 5`}>{product.preview.rating}</strong>
      <span>({product.preview.count} sample ratings)</span>
    </span>
  );
}

function Film() {
  const video = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState<"ready" | "playing" | "paused" | "ended" | "unavailable">("ready");

  useEffect(() => {
    const player = video.current;
    if (player && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      void player.play().catch(() => {});
    }
  }, []);

  function togglePlayback() {
    const player = video.current;
    if (!player) return;
    if (player.paused) {
      if (player.ended) player.currentTime = 0;
      void player.play().catch(() => {});
    } else {
      player.pause();
    }
  }

  const controlLabel = status === "playing" ? "Pause film" : status === "ended" ? "Replay film" : "Play film";
  return (
    <div className={styles.film} id="anvera-film">
      <video
        ref={video}
        src={`${nailsAssets}/anvera-film.mp4`}
        poster={`${nailsAssets}/film-poster.webp`}
        muted
        playsInline
        preload="metadata"
        aria-label="Anvéra Nails campaign film showing a press-on manicure"
        onPlay={() => setStatus("playing")}
        onPause={() => { if (!video.current?.ended) setStatus("paused"); }}
        onEnded={() => setStatus("ended")}
        onError={() => setStatus("unavailable")}
      />
      {status !== "unavailable" && (
        <button className={styles.filmControl} onClick={togglePlayback} aria-label={controlLabel}>
          {status === "playing" ? <Pause size={17} /> : status === "ended" ? <RotateCcw size={17} /> : <Play size={17} />}
        </button>
      )}
    </div>
  );
}

function ShopDialog({ title, drawer, close, children }: {
  title: string;
  drawer?: boolean;
  close: () => void;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    const previousOverflow = document.body.style.overflow;
    element?.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      element?.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      className={`${styles.dialog} ${drawer ? styles.drawer : ""}`}
      aria-label={title}
      onCancel={(event) => { event.preventDefault(); close(); }}
      onClick={(event) => { if (event.target === event.currentTarget) close(); }}
    >
      <div className={styles.dialogInner}>
        <button type="button" className={styles.close} onClick={close} aria-label={`Close ${title}`}><X size={22} /></button>
        {children}
      </div>
    </dialog>
  );
}

function ProductDetail({ product, add }: { product: NailSet; add: (id: string) => void }) {
  const [photoIndex, setPhotoIndex] = useState(0);
  const image = product.photos[photoIndex];

  return (
    <div className={styles.productDetail}>
      <div className={styles.detailGallery}>
        <img src={`${nailsAssets}/${image.file}`} alt={image.alt} className={styles.detailImage} />
        {product.photos.length > 1 && (
          <div className={styles.thumbnails} aria-label="Product photos">
            {product.photos.map((photo, index) => (
              <button type="button" key={photo.file} aria-label={index === 0 ? "Show boxed set" : "Show nails on hand"} aria-pressed={photoIndex === index} onClick={() => setPhotoIndex(index)}>
                <img src={`${nailsAssets}/${photo.file}`} alt="" />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className={styles.detailCopy}>
        <p className={styles.eyebrow}>Press-on nail set</p>
        <h2>{product.name}</h2>
        <Rating product={product} />
        <p className={styles.detailPrice}>{setPrice} <span>sale price</span></p>
        <p>{product.description}</p>
        <p className={styles.detailDelivery}><Truck size={18} /> Estimated delivery in {nailsDelivery}</p>
        <button type="button" className={styles.primary} onClick={() => add(product.id)}>Add to bag <ShoppingBag size={17} /></button>
        <figure className={styles.review}>
          <figcaption>Sample review</figcaption>
          <blockquote>“{product.preview.review}”</blockquote>
          <small>Illustrative rating and review for the shop preview.</small>
        </figure>
      </div>
    </div>
  );
}

export default function Storefront() {
  const [filter, setFilter] = useState<(typeof nailsFilters)[number]>("All sets");
  const [bag, setBag] = useState<Bag>({});
  const [bagLoaded, setBagLoaded] = useState(false);
  const [panel, setPanel] = useState<Panel | null>(null);

  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(bagStorageKey) ?? "{}");
      if (saved && typeof saved === "object") {
        const quantities = saved as Record<string, unknown>;
        const entries = nailSets.flatMap(({ id }) => {
          const quantity = quantities[id];
          return typeof quantity === "number" && Number.isSafeInteger(quantity) && quantity > 0 && quantity <= 99
            ? [[id, quantity] as const]
            : [];
        });
        setBag(Object.fromEntries(entries));
      }
    } catch {
      // The bag still works when browser storage is unavailable.
    }
    setBagLoaded(true);
  }, []);

  useEffect(() => {
    if (!bagLoaded) return;
    try {
      localStorage.setItem(bagStorageKey, JSON.stringify(bag));
    } catch {
      // Keep the bag usable for the current visit.
    }
  }, [bag, bagLoaded]);

  const products = nailSets.filter((product) => filter === "All sets" || product.styles.includes(filter));
  const bagItems = nailSets.filter(({ id }) => bag[id] > 0);
  const itemCount = bagItems.reduce((total, { id }) => total + bag[id], 0);
  const subtotal = itemCount * nailsPrice;
  const checkoutMessage = [
    "Hi Anvéra Nails! I’d like to order:",
    ...bagItems.map(({ id, name }) => `• ${name} × ${bag[id]} — ${formatNailsPrice(bag[id] * nailsPrice)}`),
    `Subtotal: ${formatNailsPrice(subtotal)}`,
    "Please confirm availability, shipping charges and payment details. I can share my delivery PIN code here.",
  ].join("\n");

  function changeQuantity(id: string, delta: number) {
    setBag((previous) => {
      const next = { ...previous };
      const quantity = Math.min(99, (next[id] ?? 0) + delta);
      if (quantity > 0) next[id] = quantity;
      else delete next[id];
      return next;
    });
  }

  function addToBag(id: string) {
    changeQuantity(id, 1);
    setPanel({ type: "bag" });
  }

  return (
    <div className={styles.store} id="anvera-top">
      <a className={styles.skip} href="#anvera-collection">Skip to nail sets</a>
      <div className={styles.announcement}><Sparkles size={13} aria-hidden="true" /> Collection sale · {setPrice} per set <span /> Delivery in {nailsDelivery}</div>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <nav className={styles.nav} aria-label="Anvéra Nails">
            <a href="#anvera-collection">Shop</a>
            <a href="#anvera-film">The film</a>
            <a href="#anvera-delivery">Delivery</a>
          </nav>
          <a href="#anvera-top" className={styles.wordmark} aria-label="Anvéra Nails home"><img src="/logo.jpeg" width="1600" height="950" alt="The Anvéra’s Nail" /></a>
          <div className={styles.headerActions}>
            <button type="button" className={styles.bagButton} onClick={() => setPanel({ type: "bag" })} aria-label={`Open bag, ${itemCount} items`}>
              <ShoppingBag size={19} aria-hidden="true" /><span>{itemCount}</span>
            </button>
          </div>
        </div>
      </header>

      <main>
        <section className={styles.hero} aria-labelledby="anvera-heading">
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}><Sparkles size={15} aria-hidden="true" /> The press-on collection</p>
            <h1 id="anvera-heading">Pretty at your<br /><em>fingertips.</em></h1>
            <p className={styles.heroDescription}>From dainty French tips to bows and gold shimmer. Find your next manicure at Anvéra Nails.</p>
            <a href="#anvera-collection" className={styles.primary}>Shop the collection <ArrowRight size={17} /></a>
          </div>
          <Film />
        </section>

        <div className={styles.serviceBar}>
          <div><Flower2 aria-hidden="true" /><span>Seven press-on styles</span></div>
          <div><ShoppingBag aria-hidden="true" /><span>{setPrice} per set</span></div>
          <a href="#anvera-delivery"><Truck aria-hidden="true" /><span>{nailsDelivery} delivery</span></a>
        </div>

        <section className={styles.collection} id="anvera-collection" aria-labelledby="collection-heading">
          <div className={styles.collectionHeading}>
            <p className={styles.eyebrow}>Shop Anvéra Nails</p>
            <h2 id="collection-heading">The nail edit</h2>
            <p>Pick your set. Tap a design to see its photos and details.</p>
          </div>
          <div className={styles.filters} role="group" aria-label="Filter nail sets">
            {nailsFilters.map((name) => (
              <button key={name} type="button" aria-pressed={filter === name} onClick={() => setFilter(name)}>{name}</button>
            ))}
          </div>
          <div className={styles.grid} aria-label={`${products.length} nail sets`}>
            {products.map((product) => (
              <article key={product.id} className={styles.card}>
                <button className={styles.cardLink} type="button" onClick={() => setPanel({ type: "product", product })} aria-label={`View ${product.name} details`}>
                  <span className={styles.cardImage}>
                    <img src={`${nailsAssets}/${product.photos[0].file}`} alt={product.photos[0].alt} loading="lazy" width="640" height="640" />
                    {product.photos.length > 1 && (
                      <>
                        <img className={styles.cardAlternate} src={`${nailsAssets}/${product.photos[1].file}`} alt="" loading="lazy" width="640" height="640" />
                        <span className={styles.photoCount}><ImageIcon size={13} aria-hidden="true" /> {product.photos.length} photos</span>
                      </>
                    )}
                  </span>
                  <h3>{product.name}</h3>
                  <span className={styles.finish}>{product.finish}</span>
                  <Rating product={product} />
                </button>
                <div className={styles.cardBottom}>
                  <span>{setPrice}</span>
                  <button type="button" onClick={() => addToBag(product.id)} aria-label={`Add ${product.name} to bag`}>Add to bag <Plus size={15} aria-hidden="true" /></button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.editorial} aria-labelledby="anvera-editorial">
          <div className={styles.editorialCopy}>
            <p className={styles.eyebrow}>The ribbon set</p>
            <h2 id="anvera-editorial">Meet Ribbon <em>Rosé.</em></h2>
            <p>Rosy shimmer, fine gold curves, and a bow right at your fingertips.</p>
            <button className={styles.primary} type="button" onClick={() => {
              const product = nailSets.find(({ id }) => id === "ribbon-rose");
              if (product) setPanel({ type: "product", product });
            }}>View Ribbon Rosé <ArrowRight size={17} /></button>
          </div>
          <img src={`${nailsAssets}/ribbon-rouge-on-hand.webp`} alt="Ribbon Rosé nails styled with a delicate gold ring" width="600" height="600" loading="lazy" />
        </section>

        <section className={styles.delivery} id="anvera-delivery" aria-labelledby="delivery-heading">
          <div>
            <p className={styles.eyebrow}>Ordering help</p>
            <h2 id="delivery-heading">From bag to doorstep</h2>
          </div>
          <div>
            <details open>
              <summary>When will my nails arrive? <ChevronDown size={17} aria-hidden="true" /></summary>
              <p>Estimated delivery is {nailsDelivery}. Share your PIN code on WhatsApp to confirm delivery and shipping charges.</p>
            </details>
            <details>
              <summary>How do I place my order? <ChevronDown size={17} aria-hidden="true" /></summary>
              <p>Add your sets to the bag and continue to WhatsApp. Send the prefilled message so the shop can confirm availability, payment and delivery details.</p>
            </details>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <a href="#anvera-top" className={styles.wordmark} aria-label="Anvéra Nails, back to top"><img src="/logo.jpeg" width="1600" height="950" alt="The Anvéra’s Nail" /></a>
        <a href={nailsWhatsApp} target="_blank" rel="noreferrer"><MessageCircle size={16} /> WhatsApp support <ArrowUpRight size={13} /></a>
      </footer>

      {panel?.type === "product" && (
        <ShopDialog key={panel.product.id} title={panel.product.name} close={() => setPanel(null)}>
          <ProductDetail product={panel.product} add={addToBag} />
        </ShopDialog>
      )}
      {panel?.type === "bag" && (
        <ShopDialog key="bag" title="Shopping bag" drawer close={() => setPanel(null)}>
          <div className={styles.bag}>
            <div className={styles.bagHeading}>
              <p className={styles.eyebrow}>Anvéra Nails</p>
              <h2>Your bag <span>({itemCount})</span></h2>
            </div>
            {bagItems.length ? (
              <>
                <ul className={styles.bagItems}>
                  {bagItems.map((product) => (
                    <li key={product.id}>
                      <img src={`${nailsAssets}/${product.photos[0].file}`} alt="" width="78" height="78" />
                      <div>
                        <h3>{product.name}</h3>
                        <span>{formatNailsPrice(nailsPrice * bag[product.id])}</span>
                        <div className={styles.quantity}>
                          <button type="button" aria-label={`Decrease ${product.name} quantity`} onClick={() => changeQuantity(product.id, -1)}><Minus size={15} /></button>
                          <span aria-label="Quantity">{bag[product.id]}</span>
                          <button type="button" aria-label={`Increase ${product.name} quantity`} disabled={bag[product.id] >= 99} onClick={() => changeQuantity(product.id, 1)}><Plus size={15} /></button>
                        </div>
                      </div>
                      <button type="button" className={styles.remove} onClick={() => changeQuantity(product.id, -bag[product.id])} aria-label={`Remove ${product.name} from bag`}><X size={17} /></button>
                    </li>
                  ))}
                </ul>
                <div className={styles.bagSummary}>
                  <p><strong>Subtotal</strong><strong>{formatNailsPrice(subtotal)}</strong></p>
                  <p><Truck size={16} /> Estimated delivery in {nailsDelivery}</p>
                  <a className={styles.primary} href={`${nailsWhatsApp}?text=${encodeURIComponent(checkoutMessage)}`} target="_blank" rel="noreferrer">Order on WhatsApp <ArrowUpRight size={17} /></a>
                  <small>Availability, shipping and payment are confirmed in chat.</small>
                </div>
              </>
            ) : (
              <div className={styles.empty}>
                <ShoppingBag size={38} strokeWidth={1} />
                <p>Your bag is empty.</p>
                <a href="#anvera-collection" className={styles.primary} onClick={() => setPanel(null)}>Browse nail sets <ArrowRight size={17} /></a>
              </div>
            )}
          </div>
        </ShopDialog>
      )}
    </div>
  );
}
