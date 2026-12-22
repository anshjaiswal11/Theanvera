"use client";


import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowRight, ChevronDown, Flower2,
  Image as ImageIcon, Minus, Pause, Play, Plus, RotateCcw,
  ShoppingBag, Sparkles, Truck, Upload, UserRound, X,
} from "lucide-react";
import {
  formatNailsPrice, nailSets, nailsAssets, nailsDelivery, nailsFilters, startingPrice,
  nailPhoto, relatedSets, type NailFilter, type NailSet,
} from "@/data/anvera-nails";
import { bagStorageKey, orderItems, orderSubtotal, readBag, type Bag } from "@/lib/shop";
import { request } from "@/lib/client";
import { NailGallery } from "./NailGallery";
import { Rating, Reviews, type Summary } from "./Reviews";
import { ShopFooter } from "./ShopFooter";
import { collectionPath, collections, productPath } from "@/data/collections";
import styles from "./storefront.module.css";

type Panel = { type: "product"; product: NailSet; review?: boolean } | { type: "bag" };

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

function ProductDetail({ product, filter, add, open, summary, onRated, review }: {
  product: NailSet;
  filter: NailFilter;
  add: (id: string) => void;
  open: (set: NailSet) => void;
  summary?: Summary;
  onRated: (summary: Summary) => void;
  review?: boolean;
}) {
  const { category, matches } = relatedSets(product, filter);
  return <>
    <div className={styles.productDetail}>
      <NailGallery product={product} />
      <div className={styles.detailCopy}>
        <p className={styles.eyebrow}>{category} · Press-ons</p>
        <h2>{product.name}</h2>
        <Rating summary={summary} />
        <p className={styles.detailPrice}>{formatNailsPrice(product.price)} <span>per set</span></p>
        <p>{product.description}</p>
        <a className={styles.textLink} href={productPath(product.id)}>View product page</a>
        <p className={styles.detailDelivery}><Truck size={18} /> Estimated delivery in {nailsDelivery}</p>
        <button type="button" className={styles.primary} onClick={() => add(product.id)}>Add to bag <ShoppingBag size={17} /></button>
        <Reviews id={product.id} onRated={onRated} focus={!!review} />
      </div>
    </div>
    {matches.length > 0 && <section className={styles.related} aria-label="Recommended sets">
      <p className={styles.eyebrow}>You may also like</p>
      <h3>More from {category}</h3>
      <div>
        {matches.map(set => <button type="button" key={set.id} onClick={() => open(set)} aria-label={"View " + set.name + " details"}>
          <img src={nailPhoto(set.photos[0].file)} alt={set.photos[0].alt} loading="lazy" />
          <strong>{set.name}</strong><span>{formatNailsPrice(set.price)}</span>
        </button>)}
      </div>
    </section>}
  </>;
}

export default function Storefront() {
  const [filter, setFilter] = useState<(typeof nailsFilters)[number]>("All sets");
  const [bag, setBag] = useState<Bag>({});
  const [bagLoaded, setBagLoaded] = useState(false);
  const [ratings, setRatings] = useState<Record<string, Summary>>({});
  const [panel, setPanel] = useState<Panel | null>(null);

  useEffect(() => {
    void request<Record<string, Summary>>("reviews").then(setRatings).catch(() => {});
    if (location.hash.startsWith("#review/")) {
      const product = nailSets.find(p => location.hash === "#review/" + p.id);
      if (product) setPanel({ type: "product", product, review: true });
      history.replaceState(history.state, "", location.pathname + location.search);
    }
    setBag(readBag());
    if (location.hash === "#bag") setPanel({ type: "bag" });
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) setBag(readBag());
    };
    window.addEventListener("pageshow", restore);
    setBagLoaded(true);
    return () => window.removeEventListener("pageshow", restore);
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
  const bagItems = orderItems(bag);
  const itemCount = bagItems.reduce((total, item) => total + item.quantity, 0);
  const subtotal = orderSubtotal(bagItems);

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
      <div className={styles.announcement}><Sparkles size={13} aria-hidden="true" /> Sets from {startingPrice} <span /> Delivery in {nailsDelivery}</div>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <nav className={styles.nav} aria-label="Anvéra Nails">
            <a href="#anvera-collection">Shop</a>
            <a href="/custom-nails">Custom nails</a>
            <a href="/tracking">Track order</a>
            <a href="/blog">Nail journal</a>
          </nav>
          <a href="#anvera-top" className={styles.wordmark} aria-label="Anvéra Nails home"><img src="/logo.jpeg" width="1600" height="950" alt="The Anvéra’s Nail" /></a>
          <div className={styles.headerActions}>
            <a href="/account" className={styles.accountLink} aria-label="My account or sign in"><UserRound size={19} /><span>My account</span></a>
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
            <h1 id="anvera-heading">Press-on nails<br /><em>for every look.</em></h1>
            <p className={styles.heroDescription}>Shop bridal nail art, delicate French tips and playful polka dots. Delivered across India in {nailsDelivery}.</p>
            <a href="#anvera-collection" className={styles.primary}>Shop the collection <ArrowRight size={17} /></a>
          </div>
          <Film />
        </section>

        <div className={styles.serviceBar}>
          <div><Flower2 aria-hidden="true" /><span>{nailSets.length} press-on styles</span></div>
          <div><ShoppingBag aria-hidden="true" /><span>From {startingPrice} per set</span></div>
          <a href="#anvera-delivery"><Truck aria-hidden="true" /><span>{nailsDelivery} delivery</span></a>
        </div>

        <section className={styles.custom} aria-labelledby="custom-heading">
          <div className={styles.customPhotos} aria-hidden="true">
            <img src="/anvera-nails/ribbon-rouge.webp" alt="" />
            <img src="/anvera-nails/ribbon-rouge-on-hand.webp" alt="" />
          </div>
          <div>
            <p className={styles.eyebrow}>Made for you</p>
            <h2 id="custom-heading">Your dream nails, <em>made to match.</em></h2>
            <p>Share a nail design you love and an optional outfit photo. We’ll get in touch with a custom quote.</p>
          </div>
          <a className={styles.primary} href="/custom-nails"><Upload size={16} /> Upload your design</a>
        </section>

        <section className={styles.collection} id="anvera-collection" aria-labelledby="collection-heading">
          <div className={styles.collectionHeading}>
            <p className={styles.eyebrow}>Shop Anvéra Nails</p>
            <h2 id="collection-heading">The nail edit</h2>
            <p><span aria-live="polite">{products.length} sets</span> · Tap a design for a full preview.</p>
          </div>
          <div className={styles.filters} role="group" aria-label="Filter nail sets">
            {nailsFilters.map((name) => (
              <button key={name} type="button" aria-pressed={filter === name} onClick={() => setFilter(name)}>{name}</button>
            ))}
          </div>
          <div className={styles.grid} aria-label={`${products.length} nail sets`}>
            {products.map((product) => (
              <article key={product.id} className={styles.card}>
                <a className={styles.cardLink} href={productPath(product.id)} onClick={event => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                  event.preventDefault();
                  setPanel({ type: "product", product });
                }} aria-label={`View ${product.name} details`}>
                  <span className={styles.cardImage}>
                    <img src={nailPhoto(product.photos[0].file)} alt={product.photos[0].alt} loading="lazy" width="640" height="640" />
                    {product.photos.length > 1 && (
                      <>
                        <img className={styles.cardAlternate} src={nailPhoto(product.photos[1].file)} alt="" loading="lazy" width="640" height="640" />
                        <span className={styles.photoCount}><ImageIcon size={13} aria-hidden="true" /> {product.photos.length} photos</span>
                      </>
                    )}
                  </span>
                  <h3>{product.name}</h3>
                  <span className={styles.finish}>{product.finish}</span>
                  <Rating summary={ratings[product.id]} />
                </a>
                <div className={styles.cardBottom}>
                  <span>{formatNailsPrice(product.price)}</span>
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

        <section className={styles.discover} aria-label="Explore nail designs">
          <p className={styles.eyebrow}>The nail journal</p>
          <h2>Find your wedding nails</h2>
          <p>Compare 3D flowers, crystal bands and gold details beside your mehendi and jewellery.</p>
          <a className={styles.primary} href="/blog/heavy-bridal-nail-art">Shop five bridal looks <ArrowRight size={16} /></a>
          <nav aria-label="Shop by style">{collections.map(c => <a key={c.slug} href={collectionPath(c.slug)}>{c.title}</a>)}</nav>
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
              <p>Sign in at checkout, add your delivery address and review your sets. Follow the payment instructions shown there. If shipping needs a quote, confirm the total with us on WhatsApp first.</p>
            </details>
          </div>
        </section>
      </main>

      <ShopFooter />

      {panel?.type === "product" && (
        <ShopDialog key={panel.product.id} title={panel.product.name} close={() => setPanel(null)}>
          <ProductDetail product={panel.product} add={addToBag} filter={filter} review={panel.review}
            open={product => setPanel({ type: "product", product })}
            summary={ratings[panel.product.id]}
            onRated={summary => setRatings(previous => ({ ...previous, [panel.product.id]: summary }))} />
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
                      <img src={nailPhoto(product.photo)} alt="" width="78" height="78" />
                      <div>
                        <h3>{product.name}</h3>
                        <span>{formatNailsPrice(product.price * product.quantity)}</span>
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
                  <a className={styles.primary} href="/checkout">Continue to checkout <ArrowRight size={17} /></a>
                  <small>Review your address and order before submitting.</small>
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
