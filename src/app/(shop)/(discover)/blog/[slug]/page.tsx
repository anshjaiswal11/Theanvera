import { notFound } from "next/navigation";
import { collections, collectionPath, findSet, guidePath, productPath } from "@/data/collections";
import { guides } from "@/data/guides";
import { absolute, brand, Crumbs, meta, organization, photo, Schema } from "@/app/seo";
import { Buy, Sizing } from "../../Actions";
import { JournalCard, Photo } from "../../Cards";

type Props = { params: { slug: string } };
export const generateStaticParams = () => guides.map(({slug}) => ({slug}));
function article(slug: string) {
  return guides.find(g => g.slug === slug) ?? notFound();
}
export function generateMetadata({ params }: Props) {
  const g = article(params.slug);
  return meta(guidePath(g.slug), g.title, g.description, findSet(g.cover), true);
}

export default function GuidePage({ params }: Props) {
  const g = article(params.slug);
  const cover = findSet(g.cover);
  const category = collections.find(c => c.slug === g.collection)!;
  const url = guidePath(g.slug);
  const sizing = g.slug === "press-on-nail-size-guide";
  return <>
    <Schema data={{ "@type": "BlogPosting", headline: g.headline, description: g.description,
      author: { "@type":"Organization", name: brand, url: absolute("/") }, publisher: organization,
      datePublished: "2026-12-22", mainEntityOfPage: absolute(url), image: photo(cover), inLanguage: "en-IN" }} />
    <Crumbs links={[[ "Nail journal", "/blog" ], [g.title, url]]} />
    <article>
      <header className="lead">
        <div className="stack">
          <p className="kicker">{g.category}</p>
          <h1>{g.headline}</h1>
          <p className="byline">By Anvéra Nails · <time dateTime="2026-12-22">22 December 2026</time></p>
          <p>{g.intro}</p>
          <a className="action" href={sizing ? "#measure" : "#looks"}>{sizing ? "Open the size chart" : "Shop the looks"} ↓</a>
        </div>
        <a className="lead-photo" href={productPath(cover.id)}><Photo set={cover} eager /><span>View {cover.name} ↗</span></a>
      </header>
      <div id="looks" className={sizing ? "instructions" : "looks"}>
        {g.sections.map((s,i) => {
          const set = s.set && findSet(s.set);
          return <section key={s.title} className="look">
            {set && <a href={productPath(set.id)}><Photo set={set} /></a>}
            <div className="stack">
              <p className="kicker">{sizing ? "Step" : "Look"} 0{i+1}</p>
              <h2>{s.title}</h2><p>{s.text}</p>
              {set && <div className="shop-look">
                <a href={productPath(set.id)}>View {set.name} ↗</a><Buy set={set} />
              </div>}
            </div>
          </section>;
        })}
        {sizing && <div id="measure"><Sizing />
          <div className="shop-look"><a href={productPath(cover.id)}>View {cover.name} ↗</a><Buy set={cover} /></div>
        </div>}
      </div>
      <section className="end-note stack">
        <h2>{g.closing}</h2><p>{g.takeaway}</p>
        <a className="action" href="/custom-nails">Request custom nails →</a>
        <a href={collectionPath(category.slug)}>Shop {category.title.toLowerCase()}</a>
      </section>
    </article>
    <section className="more"><h2>Keep reading</h2>
      <div className="journal-grid">{guides.filter(a => a !== g).slice(0,2).map(a => <JournalCard key={a.slug} guide={a} />)}</div>
    </section>
  </>;
}
