import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X, ZoomIn, ZoomOut } from "lucide-react";
import { nailPhoto, type NailSet } from "@/data/anvera-nails";
import styles from "./storefront.module.css";

export function NailGallery({ product }: { product: NailSet }) {
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(false);
  const viewer = useRef<HTMLDialogElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const startX = useRef<number | null>(null);
  const photos = product.photos;
  const image = photos[index];

  function move(step: number) {
    setZoom(false);
    setIndex(current => (current + step + photos.length) % photos.length);
  }

  useEffect(() => {
    const box = viewport.current;
    if (zoom && box) box.scrollTo((box.scrollWidth - box.clientWidth) / 2, (box.scrollHeight - box.clientHeight) / 2);
  }, [zoom]);

  const arrows = photos.length > 1 && <>
    <button type="button" className={styles.prev} onClick={() => move(-1)} aria-label="Previous photo"><ChevronLeft /></button>
    <button type="button" className={styles.next} onClick={() => move(1)} aria-label="Next photo"><ChevronRight /></button>
  </>;

  return <div className={styles.detailGallery}>
    <div className={styles.mainPhoto}>
      <button type="button" className={styles.enlarge} onClick={() => viewer.current?.showModal()} aria-label={"Full preview of " + product.name}>
        <img src={nailPhoto(image.file)} alt={image.alt} className={styles.detailImage} />
        <span><Expand size={15} /> Full preview</span>
      </button>
      {arrows}
    </div>
    {photos.length > 1 && <div className={styles.thumbnails} aria-label="Product photos">
      {photos.map((photo, i) => <button type="button" key={photo.file} aria-label={i ? "Show nails on hand" : "Show boxed set"}
        aria-pressed={i === index} onClick={() => setIndex(i)}>
        <img src={nailPhoto(photo.file)} alt="" />
      </button>)}
    </div>}
    <dialog ref={viewer} aria-label={product.name + " full preview"} className={styles.viewer}
      onCancel={e => { e.stopPropagation(); }}
      onClose={() => setZoom(false)}
      onKeyDown={e => {
        if (photos.length < 2 || zoom) return;
        if (e.key === "ArrowLeft") move(-1);
        if (e.key === "ArrowRight") move(1);
      }}>
      <div className={styles.toolbar}>
        <strong>{product.name}</strong>
        <span aria-live="polite">{index + 1} / {photos.length}</span>
        <button type="button" onClick={() => setZoom(!zoom)} aria-label={zoom ? "Zoom out" : "Zoom in"}>{zoom ? <ZoomOut /> : <ZoomIn />}</button>
        <button type="button" onClick={() => viewer.current?.close()} aria-label="Close full preview"><X /></button>
      </div>
      <div ref={viewport} className={styles.viewport}
        onTouchStart={e => { startX.current = e.touches.length === 1 ? e.touches[0].clientX : null; }}
        onTouchEnd={e => {
          if (zoom || startX.current === null || photos.length < 2) return;
          const dx = startX.current - e.changedTouches[0].clientX;
          if (Math.abs(dx) > 55) move(dx > 0 ? 1 : -1);
        }}>
        <button type="button" aria-label={zoom ? "Fit image" : "Enlarge image"} className={zoom ? styles.zoomed : styles.fitted} onClick={() => setZoom(!zoom)}>
          <img src={nailPhoto(image.file)} alt={image.alt} />
        </button>
      </div>
      {arrows}
    </dialog>
  </div>;
}
