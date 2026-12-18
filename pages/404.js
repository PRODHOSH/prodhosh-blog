import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import SEO from "../components/SEO";
import BlogCard from "../components/BlogCard";
import { getAllTags, getSortedPostsData } from "../lib/posts";
import { suggestPost } from "../lib/utils";
import styles from "../styles/Error.module.css";

export async function getStaticProps() {
  const all = await getSortedPostsData();
  return {
    props: {
      latest: all.slice(0, 3),
      index: all.map((p) => ({ slug: p.slug, title: p.title })),
      tags: (await getAllTags(all)).map((t) => ({ name: t.name, slug: t.slug, count: t.count })),
    },
    revalidate: 600, // keep the suggested posts fresh
  };
}

// Closest topic to a mistyped /tags/... URL: a prefix match first, then the fewest edits.
function suggestTag(path, tags) {
  const m = /^\/tags\/([^/]+)/.exec(path);
  if (!m) return null;
  const q = m[1].toLowerCase();
  if (q.length < 3) return null;
  const dist = (a, b) => {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++)
      for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  };
  const best = tags
    .map((t) => ({ t, score: t.slug.startsWith(q) || q.startsWith(t.slug) ? 0 : dist(q, t.slug) }))
    .sort((x, y) => x.score - y.score || y.t.count - x.t.count)[0];
  return best && best.score <= Math.max(2, Math.floor(q.length / 3)) ? best.t : null;
}

export default function Custom404({ latest, index, tags }) {
  const { asPath } = useRouter();
  const [suggestion, setSuggestion] = useState(null);
  const [guess, setGuess] = useState("");

  // Runs in the browser, where the real (broken) URL is known.
  useEffect(() => {
    const path = decodeURIComponent(window.location.pathname);
    const tag = suggestTag(path, tags);
    setSuggestion(tag ? { href: `/tags/${tag.slug}`, title: `Topic: ${tag.name}` } : (() => { const p = suggestPost(path, index); return p ? { href: `/blog/${p.slug}`, title: p.title } : null; })());
    const last = path.split("/").filter(Boolean).pop() || "";
    setGuess(last.replace(/\.\w+$/, "").replace(/[-_]+/g, " ").trim());
  }, [asPath, index, tags]);

  return (
    <>
      <SEO title="Page not found" description="This page doesn't exist or has moved." path="/404" noindex />

      <div className={`container ${styles.container}`}>
        <section className={styles.hero}>
          <div className={styles.text}>
            <p className={styles.eyebrow}>Error 404</p>
            <h1 className={styles.title}>
              This page <span className="serif">wandered off.</span>
            </h1>
            <p className={styles.sub}>
              The link may be mistyped, or the article was moved or unpublished. Here&apos;s how to get back on track.
            </p>

            {suggestion && (
              <Link href={suggestion.href} className={styles.suggest}>
                <span className={styles.suggestLabel}>Did you mean</span>
                <span className={styles.suggestTitle}>{suggestion.title}</span>
                <span aria-hidden="true">→</span>
              </Link>
            )}

            {/* Plain GET form: works without JavaScript and lands on the archive search. */}
            <form action="/blog" method="get" role="search" className={styles.search}>
              <input
                type="search"
                name="q"
                defaultValue={guess}
                key={guess}
                placeholder="Search the articles…"
                aria-label="Search articles"
                className={styles.searchInput}
              />
              <button type="submit" className="main-button">
                Search
              </button>
            </form>

            <div className={styles.actions}>
              <Link href="/" className="ghost-button">
                Go home
              </Link>
              <Link href="/blog" className="ghost-button">
                All articles
              </Link>
            </div>
          </div>

          {/* The clay Prodhosh hunting through the topic shelf,  */}
          <div className={styles.art} aria-hidden="true">
            <span className={styles.disc} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/topics-dev.webp" alt="" width="900" height="828" />
          </div>
        </section>

        {latest.length > 0 && (
          <section className={styles.section} aria-labelledby="latest-h">
            <h2 id="latest-h" className={styles.sectionTitle}>
              Latest articles
            </h2>
            <div className={styles.grid}>
              {latest.map((p) => (
                <BlogCard key={p.slug} post={p} />
              ))}
            </div>
          </section>
        )}

        {tags.length > 0 && (
          <section className={styles.section} aria-labelledby="topics-h">
            <h2 id="topics-h" className={styles.sectionTitle}>
              Browse by topic
            </h2>
            <div className={styles.topics}>
              {tags.slice(0, 8).map((t) => (
                <Link key={t.slug} href={`/tags/${t.slug}`} className="chip">
                  {t.name}
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
