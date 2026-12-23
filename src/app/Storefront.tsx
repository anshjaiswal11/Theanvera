"use client";


import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowRight, ChevronDown, Gift, Heart, Menu, Search, ShoppingBasket, Layers,
  Image as ImageIcon, Minus, Pause, Play, Plus, RotateCcw,
  ShoppingBag, Sparkles, Truck, Upload, UserRound, X,
} from "lucide-react";
import {
  formatNailsPrice, nailSets, nailsAssets, nailsDelivery, nailsFilters, startingPrice,
  nailPhoto, relatedSets, type NailFilter, type NailSet,
} from "@/data/anvera-nails";
import Image from "next/image";
import { LaunchPrice } from "./LaunchPrice";
import { offer, regularPrices } from "@/lib/offers";
import { bagStorageKey, orderItems, readBag, type Bag } from "@/lib/shop";
import { request } from "@/lib/client";
import { NailGallery } from "./NailGallery";
import { Rating, Reviews, type Summary } from "./Reviews";
import { ShopFooter } from "./ShopFooter";
import { collectionPath, collections, productPath } from "@/data/collections";
import styles from "./storefront.module.css";

type Panel = { type: "product"; product: NailSet; review?: boolean } | { type: "bag" | "menu" | "search" };

const covers = ["ribbon-rose", "velvet-vow", "cherry-dots", "wild-truffle", "ballet-bloom", "buttercream-french", "solar-muse", "espresso-stars"];
const featured = ["ribbon-rose", "velvet-vow", "espresso-stars", "ballet-bloom", "buttercream-french", "ruby-garland", "cherry-dots", "solar-muse"];
const priority = (id: string) => featured.includes(id) ? featured.indexOf(id) : featured.length;
const favouriteKey = "anvera-favourites";
function cover(id: string) {
  const product = nailSets.find(p => p.id === id) || nailSets[0];
  return nailPhoto((product.photos[1] || product.photos[0]).file);
}

function Film() {
  const video = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState<"ready" | "playing" | "paused" | "ended" | "unavailable">("ready");

  useEffect(() => {
    const player = video.current;
    if (!player || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { void player.play().catch(() => {}); observer.disconnect(); }
    });
    observer.observe(player);
    return () => observer.disconnect();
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
        preload="none"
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
        <div className={styles.detailPrice}><LaunchPrice price={product.price} /></div>
        <p>{product.description}</p>
        <a className={styles.textLink} href={productPath(product.id)}>View product page</a>
        <p className={styles.detailDelivery}><Truck size={18} /> Estimated delivery in {nailsDelivery}</p>
        <button type="button" className={styles.primary} onClick={() => add(product.id)}>Add to bag <ShoppingBag size={17} /></button>
        <div className={styles.detailLinks}>
          <a href={"/custom-nails?set=" + product.id}>Customise this set</a>
          <a href="/blog/press-on-nail-size-guide">Size guide</a>
        </div>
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
  const [saved, setSaved] = useState<string[]>([]);
  const [onlySaved, setOnlySaved] = useState(false);
  const [sort, setSort] = useState("Featured");
  const [query, setQuery] = useState("");
  const [bag, setBag] = useState<Bag>({});
  const [bagLoaded, setBagLoaded] = useState(false);
  const [ratings, setRatings] = useState<Record<string, Summary>>({});
  const [panel, setPanel] = useState<Panel | null>(null);

  useEffect(() => {
    void request<Record<string, Summary>>("reviews").then(setRatings).catch(() => {});
    try {
      const ids = JSON.parse(localStorage.getItem(favouriteKey) || "[]");
      if (Array.isArray(ids)) setSaved(nailSets.filter(p => ids.includes(p.id)).map(p => p.id));
    } catch {}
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

  function showCollection(savedOnly = false, term = "") {
    setPanel(null);
    setFilter("All sets");
    setQuery(term);
    setOnlySaved(savedOnly);
    requestAnimationFrame(() => document.getElementById("anvera-collection")?.scrollIntoView());
  }

  function save(id: string) {
    const next = saved.includes(id) ? saved.filter(v => v !== id) : [...saved, id];
    setSaved(next);
    try { localStorage.setItem(favouriteKey, JSON.stringify(next)); } catch {}
  }

  const products = nailSets.filter(p => (!onlySaved || saved.includes(p.id)) &&
    (filter === "All sets" || p.styles.includes(filter)) &&
    [p.name, p.finish, p.description, ...p.styles].join(" ").toLowerCase().includes(query.toLowerCase()))
    .sort((a,b) => sort === "Lowest price" ? a.price - b.price : sort === "Highest price" ? b.price - a.price :
      sort === "Name" ? a.name.localeCompare(b.name) : priority(a.id) - priority(b.id));
  const bagItems = orderItems(bag);
  const itemCount = bagItems.reduce((total, item) => total + item.quantity, 0);
  const { gross, subtotal, discount, percent } = offer(bagItems);
  const firstSet = nailSets.find(p => p.id === bagItems[0]?.id);
  const pairings = firstSet && itemCount < 3
    ? relatedSets(firstSet, filter).matches.filter(p => !bag[p.id]).slice(0, 2) : [];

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
      <div className={styles.announcement}><Sparkles size={13} aria-hidden /> Launch offer · 30% off <span /> Free shipping in India <Sparkles size={13} aria-hidden /></div>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <nav className={styles.nav} aria-label="Anvéra Nails">
            <button aria-label="Open menu" className={styles.mobileMenu} onClick={() => setPanel({type:"menu"})}><Menu /></button>
            <button aria-label="Search nail sets" className={styles.mobileMenu} onClick={() => setPanel({type:"search"})}><Search /></button>
            <a href="#anvera-collection" onClick={() => showCollection()}>Shop nails</a>
            <a href="/custom-nails">Custom nails</a>
            <a href="/blog/press-on-nail-size-guide">Size guide</a>
            <a href="/tracking">Track order</a>
          </nav>
          <a href="#anvera-top" className={styles.wordmark} aria-label="Anvéra Nails home"><img src="/logo.jpeg" width="1600" height="950" alt="The Anvéra’s Nail" /></a>
          <div className={styles.headerActions}>
            <button className={styles.desktopSearch} onClick={() => setPanel({type:"search"})} aria-label="Search nail sets"><Search /></button>
            <a href="/account" className={styles.accountLink} aria-label="My account or sign in"><UserRound /></a>
            <button onClick={() => showCollection(true)} aria-label={"Wishlist, " + saved.length + " sets"}><Heart fill={saved.length ? "currentColor" : "none"} /></button>
            <button type="button" className={styles.bagButton} onClick={() => setPanel({ type: "bag" })} aria-label={`Open bag, ${itemCount} items`}>
              <ShoppingBag size={19} aria-hidden="true" /><span>{itemCount}</span>
            </button>
          </div>
        </div>
      </header>

      <main>
        <section className={styles.campaign} aria-labelledby="anvera-heading">
          <Image className={styles.campaignPhoto} src={cover("ribbon-rose")} alt="Anvéra Ribbon Rosé manicure with gold bows and pink shimmer" width={1254} height={1254} sizes="(max-width:700px) 100vw, 60vw" priority quality={90} />
          <div className={styles.campaignCopy}>
            <p className={styles.eyebrow}>The launch collection</p>
            <h1 id="anvera-heading">Luxury at your<br /><em>fingertips.</em></h1>
            <p>Premium press-on nails from <strong>{startingPrice}</strong></p>
            <div className={styles.campaignLinks}>
              <button onClick={() => showCollection()} className={styles.primary}>Shop all nails <ArrowRight size={17} /></button>
              <a href="/custom-nails">Create your own</a>
            </div>
          </div>
          <a className={styles.shopLook} href={productPath("ribbon-rose")}><ShoppingBag size={16}/> Shop Ribbon Rosé <ArrowRight size={15}/></a>
        </section>
        <div className={styles.perks}>
          <a href="#anvera-offers" onClick={() => document.getElementById("anvera-offers")?.setAttribute("open","")}><Gift /><span><b>First order · 5% off</b><small>Use ANVERA5</small></span></a>
          <a href="#anvera-collection"><Layers /><span><b>Buy 2 · 10% off</b><small>Auto-applied</small></span></a>
          <a href="#anvera-collection"><ShoppingBasket /><span><b>Buy 3+ · 20% off</b><small>Auto-applied</small></span></a>
        </div>

        <section className={styles.collection} id="anvera-collection" aria-labelledby="collection-heading">
          <div className={styles.collectionHeading}>
            <h2 id="collection-heading">Shop by <em>style</em></h2>
          </div>
          <div className={styles.stylesRail} role="group" aria-label="Filter nail sets">
            {nailsFilters.map((name, i) => (
              <button key={name} type="button" aria-pressed={filter === name && !onlySaved && !query}
                onClick={() => {setFilter(name); setOnlySaved(false); setQuery("");}}>
                <Image src={cover(covers[i])} alt="" width={120} height={120} sizes="110px" />{name}
              </button>
            ))}
          </div>
          <div className={styles.toolbar}>
            <div aria-live="polite"><strong>{onlySaved ? "Wishlist" : query ? "“" + query + "”" : filter}</strong> ({products.length})
              {(onlySaved || query || filter !== "All sets") && <button onClick={() => showCollection()} aria-label="Clear filters"><X size={16}/></button>}
            </div>
            <label>Sort by <select value={sort} onChange={e => setSort(e.target.value)}>{["Featured","Lowest price","Highest price","Name"].map(o => <option key={o}>{o}</option>)}</select></label>
          </div>
          {!products.length && <div className={styles.empty}><p>{onlySaved ? "Tap the heart on a set to save it here." : "No designs found. Try a colour or finish."}</p><button className={styles.primary} onClick={() => showCollection()}>View all sets</button></div>}
          <div className={styles.grid} aria-label={`${products.length} nail sets`}>
            {products.map((product) => (
              <article key={product.id} className={styles.card}>
                <button className={styles.favourite} aria-label={"Save " + product.name} aria-pressed={saved.includes(product.id)} onClick={() => save(product.id)}><Heart size={18} fill={saved.includes(product.id) ? "currentColor" : "none"} /></button>
                <a className={styles.cardLink} href={productPath(product.id)} onClick={event => {
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                  event.preventDefault();
                  setPanel({ type: "product", product });
                }} aria-label={`View ${product.name} details`}>
                  <span className={styles.cardImage}>
                    <Image sizes="(max-width:760px) 47vw, (max-width:1100px) 31vw, 295px" src={nailPhoto(product.photos[0].file)} alt={product.photos[0].alt} loading="lazy" width="640" height="640" />
                    {product.photos.length > 1 && (
                      <>
                        <Image sizes="(max-width:760px) 47vw, 295px" className={styles.cardAlternate} src={nailPhoto(product.photos[1].file)} alt="" loading="lazy" width="640" height="640" />
                        <span className={styles.photoCount}><ImageIcon size={13} aria-hidden="true" /> {product.photos.length} photos</span>
                      </>
                    )}
                    {regularPrices[product.price] && <span className={styles.ribbon}>30% off</span>}
                  </span>
                  <h3>{product.name}</h3>
                  <span className={styles.finish}>{product.finish}</span>
                  <Rating summary={ratings[product.id]} />
                </a>
                <div className={styles.cardBottom}>
                  <LaunchPrice price={product.price} compact />
                  <button type="button" onClick={() => addToBag(product.id)} aria-label={`Add ${product.name} to bag`}>Add to bag <Plus size={15} aria-hidden="true" /></button>
                </div>
              </article>
            ))}
          </div>
        </section>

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
          <Film />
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
            <details open id="anvera-offers">
              <summary>How do the launch offers work? <ChevronDown size={17} /></summary>
              <p>Catalogue sets are 30% off the planned post-launch prices, rounded to whole rupees. Get an extra 5% off one set on your first order with ANVERA5 at checkout. Two sets save 10% automatically and three or more save 20%. One extra offer per order. Custom quotes are separate.</p>
            </details>
            <details>
              <summary>When will my nails arrive? <ChevronDown size={17} aria-hidden="true" /></summary>
              <p>Shipping within India is included in the price of every catalogue set. Estimated delivery is {nailsDelivery} after payment confirmation.</p>
            </details>
            <details>
              <summary>How do I place my order? <ChevronDown size={17} aria-hidden="true" /></summary>
              <p>Sign in at checkout, add your delivery address and review your sets. Select Pay with Razorpay and complete payment to confirm your order.</p>
            </details>
          </div>
        </section>
      </main>

      <ShopFooter />
      {!!itemCount && !panel && <button className={styles.floatingBag} onClick={() => setPanel({type:"bag"})}><ShoppingBag size={17}/> View bag ({itemCount}) · {formatNailsPrice(subtotal)} <ArrowRight size={16}/></button>}
      {panel?.type === "menu" && <ShopDialog title="Menu" drawer close={() => setPanel(null)}>
        <nav className={styles.menu}>
          <button onClick={() => showCollection()}>Shop all nails</button><a href="/custom-nails">Custom nails</a>
          <button onClick={() => showCollection(true)}>Wishlist ({saved.length})</button>
          <a href="/blog/press-on-nail-size-guide">Size guide</a><a href="/account">My account</a>
          <a href="/tracking">Track order</a><a href="/blog">Nail journal</a><a href="/contact">Contact Anvéra</a>
        </nav>
      </ShopDialog>}
      {panel?.type === "search" && <ShopDialog title="Search" close={() => setPanel(null)}>
        <form className={styles.menu} onSubmit={e => {e.preventDefault(); showCollection(false, String(new FormData(e.currentTarget).get("term") || "").trim());}}>
          <label htmlFor="term">Find your set</label>
          <input id="term" name="term" type="search" autoFocus maxLength={45} defaultValue={query} placeholder="Try pink, French or bridal…" />
          <button className={styles.primary}>Search nails <Search size={17} /></button>
        </form>
      </ShopDialog>}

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
                <div className={styles.progress} role="status">
                  {itemCount === 1 ? "First order? Apply ANVERA5 for 5% off at checkout." : percent + "% bundle discount applied"}
                  <progress value={Math.min(itemCount,3)} max="3" aria-label="Bundle progress" />
                  {itemCount < 3 && <button onClick={() => showCollection()}>Add one more set for {itemCount === 1 ? 10 : 20}% off <ArrowRight size={15}/></button>}
                </div>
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
                {pairings.length > 0 && <section className={styles.pairings}>
                  <h3>Pairs beautifully with</h3>
                  {pairings.map(set => {
                    const next = offer([...bagItems, { price: set.price, quantity: 1 }]);
                    return <div key={set.id}>
                      <button onClick={() => setPanel({type:"product",product:set})}>
                        <Image src={cover(set.id)} width={52} height={52} alt="" />
                        <span>{set.name}<small>New bag total {formatNailsPrice(next.subtotal)}</small></span>
                      </button>
                      <button aria-label={"Add matching " + set.name} onClick={() => addToBag(set.id)}><Plus size={16}/> Add</button>
                    </div>;
                  })}
                </section>}
                <div className={styles.bagSummary}>
                  {discount > 0 && <><p>Sets <b>{formatNailsPrice(gross)}</b></p><p>Bundle · {percent}% off <b>−{formatNailsPrice(discount)}</b></p></>}
                  <p><strong>Subtotal</strong><strong>{formatNailsPrice(subtotal)}</strong></p>
                  <p><Truck size={16} /> Free shipping · Delivery in {nailsDelivery}</p>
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
