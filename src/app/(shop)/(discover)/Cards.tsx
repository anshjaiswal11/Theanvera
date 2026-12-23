import { LaunchPrice } from "@/app/LaunchPrice";
import { nailPhoto, type NailSet } from "@/data/anvera-nails";
import { findSet, guidePath, productPath } from "@/data/collections";
import type { Guide } from "@/data/guides";
import { Buy } from "./Actions";

export function Photo({ set, eager = false }: { set: NailSet; eager?: boolean }) {
  const image = set.photos[0];
  return <img className="set-photo" alt={image.alt} src={nailPhoto(image.file)}
    loading={eager ? "eager" : "lazy"} width={640} height={640} />;
}

export function Shelf({ sets }: { sets: NailSet[] }) {
  return <div className="shelf">{sets.map((set,i) => <div key={set.id}>
    <a className="set-link" href={productPath(set.id)}>
      <Photo set={set} eager={i<2} /><strong>{set.name}</strong><span>{set.finish}</span>
    </a>
    <Price set={set} />
    <Buy set={set} />
  </div>)}</div>;
}

export function JournalCard({ guide }: { guide: Guide }) {
  return <a className="article-card" href={guidePath(guide.slug)}>
    <Photo set={findSet(guide.cover)} /><span className="kicker">{guide.category}</span>
    <h2>{guide.headline}</h2><span>Read the guide →</span>
  </a>;
}

export function Price({ set }: { set: NailSet }) {
  return <LaunchPrice price={set.price} />;
}
