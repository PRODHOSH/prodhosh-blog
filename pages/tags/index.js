import { useState } from "react";
import Link from "next/link";
import SEO, { breadcrumbLd } from "../../components/SEO";
import { getAllTags } from "../../lib/posts";
import styles from "../../styles/Blog.module.css";

export async function getStaticProps() {
  return { props: { tags: await getAllTags() }, revalidate: 300 };
}

export default function Tags({ tags }) {
  const [q, setQ] = useState("");
  const needle = q.trim().toLowerCase();
  const match = (t) => !needle || t.name.toLowerCase().includes(needle);
  const popular = tags.filter((t) => t.count > 1 && match(t));
  const rest = tags.filter((t) => t.count <= 1 && match(t));
  const none = needle && popular.length + rest.length === 0;

  return (
    <>
      <SEO
        title="Topics"
        description={`Browse ${tags.length} topics across the blog: ${tags.slice(0, 6).map((t) => t.name).join(", ")} and more.`}
        keywords={tags.map((t) => t.name)}
        path="/tags"
        jsonLd={[
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Topics", path: "/tags" },
          ]),
        ]}
      />
      <div className={`container ${styles.container}`}>
        <header className="page-head page-head-center">
          <div>
            <p className="eyebrow">Topics</p>
            <h1 className={styles.pageTitle}>
              Find your <span className="serif">topic</span>
            </h1>
            <p className={styles.pageSub}>Pick a topic to see every article on it.</p>
            <label className={styles.topicSearch}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${tags.length} topics`} aria-label="Search topics" />
            </label>
          </div>
          <div className="page-head-art">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/topics-dev.webp" alt="Clay Prodhosh pulling a box off a shelf of topics" width="900" height="828" fetchpriority="high" />
          </div>
        </header>

        {popular.length > 0 && (
          <section aria-labelledby="pop-h">
            <h2 id="pop-h" className={styles.topicGroup}>
              Most written about
            </h2>
            <div className={styles.tagCloud}>
              {popular.map((t) => (
                <Link key={t.slug} href={`/tags/${t.slug}`} className={styles.tagTile}>
                  <span>{t.name}</span>
                  <span className={styles.tagTileCount}>
                    {t.count} articles
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {rest.length > 0 && (
          <section aria-labelledby="more-h">
            <h2 id="more-h" className={styles.topicGroup}>
              {popular.length ? "More topics" : "Topics"}
            </h2>
            <div className={styles.topicChips}>
              {rest.map((t) => (
                <Link key={t.slug} href={`/tags/${t.slug}`} className="chip">
                  {t.name}
                </Link>
              ))}
            </div>
          </section>
        )}

        {(tags.length === 0 || none) && <p className={styles.empty}>{none ? `No topics match "${q}".` : "No topics yet."}</p>}
      </div>
    </>
  );
}
