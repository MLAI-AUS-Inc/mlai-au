import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { Window } from "happy-dom";
import catalog from "../../app/articles/published.json";
import { ROUTER_PUBLIC_DOCUMENTS, documentAssetPath, publishedArticleRoute } from "../../app/lib/public-documents";
import { PERMANENT_PATH_REDIRECTS } from "../../app/lib/url-normalization";

const origin = "https://mlai.au";

type PublishedArticle = {
  slug: string;
  title: string;
  date: string;
  description?: string;
  author?: string;
  image?: string;
  imageAlt?: string;
};

function escape(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function safeImage(value?: string) {
  if (!value) return "";
  const url = new URL(value, origin);
  if (url.protocol !== "https:" || url.username || url.password) throw new Error("Invalid article hero image URL");
  return url.href;
}

async function loadArticles(rows: PublishedArticle[]) {
  const seen = new Set<string>();
  return Promise.all(rows.map(async (article) => {
    const { slug, title, date } = article;
    if (typeof slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || !title?.trim() || !Number.isFinite(Date.parse(date))) {
      throw new Error(`Invalid article slug, title or date: ${slug}`);
    }
    const route = publishedArticleRoute(slug);
    if (seen.has(route) || ROUTER_PUBLIC_DOCUMENTS.has(route) || PERMANENT_PATH_REDIRECTS[route]) {
      throw new Error(`Article URL already in use: ${route}`);
    }
    seen.add(route);
    const body = await readFile(`app/articles/content/published/${slug}.html`, "utf8");
    if (!body.trim()) throw new Error(`Missing article body: ${route}`);
    return { ...article, route, body, date: new Date(date).toISOString().slice(0, 10), image: safeImage(article.image) };
  }));
}

type LoadedArticle = Awaited<ReturnType<typeof loadArticles>>[number];

// The ready HTML fragment comes from reviewed repository content. Metadata is
// plain text and is escaped separately for article and listing markup.
function articleMarkup(article: LoadedArticle) {
  const title = escape(article.title);
  const summary = article.description ? `<section class="bg-[#ff3d00] rounded-2xl p-6 sm:p-8 text-white"><h2 class="text-sm font-bold uppercase tracking-wider mb-3">Summary</h2><p>${escape(article.description)}</p></section>` : "";
  const photo = article.image ? `<div class="rounded-2xl overflow-hidden"><img class="w-full h-full object-cover min-h-[280px]" src="${escape(article.image)}" alt="${escape(article.imageAlt ?? "")}" width="800" height="500"></div>` : "";
  return `<main class="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-12">
<article>
  <header class="bg-[#00ffd7] rounded-2xl px-6 py-8 sm:px-10 sm:py-12 lg:px-14 lg:py-16 text-black">
    <nav aria-label="Breadcrumb" class="mb-4 pl-8 lg:pl-0 text-sm font-medium"><a href="/">Home</a> / <a href="/articles">Articles</a></nav>
    <h1 class="break-words text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight tracking-tight" style="font-family:Georgia,'Times New Roman',serif">${title}</h1>
  </header>
  ${summary || photo ? `<div class="grid grid-cols-1 ${summary && photo ? "lg:grid-cols-2 " : ""}gap-4 mt-4">${summary}${photo}</div>` : ""}
  <p class="mt-8 text-sm text-zinc-600">${article.author ? `By ${escape(article.author)} · ` : ""}<time datetime="${article.date}">${article.date}</time></p>
  <div class="prose prose-zinc max-w-none mt-8 overflow-x-auto" data-article-content>${article.body}</div>
  <nav aria-label="Article navigation" class="mt-12 text-sm"><a class="underline" href="/articles">← Back to Articles</a></nav>
</article>
</main>`;
}

function directoryMarkup(articles: LoadedArticle[]) {
  return `<section id="published-articles" class="lg:pl-[220px] bg-[var(--brutalist-beige)] pb-12" aria-labelledby="published-articles-heading">
<div class="mx-auto max-w-6xl px-4 lg:px-6">
  <h2 id="published-articles-heading" class="text-2xl font-semibold tracking-tight text-zinc-900 mb-4">Latest additions</h2>
  <ul class="list-none space-y-4 rounded-3xl bg-white/70 p-6 shadow-sm sm:p-8">
${[...articles].sort((a, b) => b.date.localeCompare(a.date)).map(article => `<li><a class="group block rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:border-indigo-200 focus-visible:outline-2 focus-visible:outline-indigo-500" href="${article.route}">
  <time class="text-xs font-medium uppercase tracking-wide text-zinc-500" datetime="${article.date}">${article.date}</time>
  <h3 class="mt-2 text-lg font-semibold text-zinc-900 group-hover:text-[#1028E0]">${escape(article.title)}</h3>
  ${article.description ? `<p class="mt-2 text-sm leading-6 text-zinc-600">${escape(article.description)}</p>` : ""}
  <p class="mt-3 text-sm font-medium text-[#1028E0]">Read article <span aria-hidden="true">›</span></p>
</a></li>`).join("\n")}
  </ul>
</div>
</section>`;
}

export async function buildPublishedArticleDocuments(publicRoot: string) {
  const articles = await loadArticles(catalog.articles);
  if (!articles.length) return;

  const listingFile = path.join(publicRoot, documentAssetPath("/articles"));
  const listing = await readFile(listingFile, "utf8");
  const browser = new Window({ settings: { disableJavaScriptEvaluation: true, disableJavaScriptFileLoading: true, disableCSSFileLoading: true, disableIframePageLoading: true } });
  const parser = new browser.DOMParser();
  try {
    for (const article of articles) {
      // Reuse the compiled document's chrome and CSS, not its route-specific
      // hydration scripts or metadata. The new document is readable as HTML.
      const document = parser.parseFromString(listing, "text/html");
      const main = document.querySelector('main[data-cf-slot="directory-container"]');
      if (!main) throw new Error("Could not find the main article directory slot");
      // Serialize only the existing shell. Keep the escaped metadata and raw
      // article fragment out of the DOM serializer to preserve their bytes.
      const contentMarker = "mlai-published-article-content";
      main.replaceWith(document.createComment(contentMarker));
      document.querySelectorAll('head script, body > script, link[rel="modulepreload"], link[as="script"]').forEach(node => node.remove());
      document.querySelectorAll('meta[name="description"], meta[name="author"], meta[name="robots"], meta[name^="twitter:"], meta[property^="og:"], meta[property^="article:"], link[rel="canonical"]').forEach(node => node.remove());
      document.querySelectorAll("head title").forEach(node => node.remove());
      const title = article.title.length <= 63 ? `${article.title} | MLAI` : article.title;
      const canonical = origin + article.route;
      const metadata = `<title>${escape(title)}</title>
<link rel="canonical" href="${canonical}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="description" content="${escape(article.description ?? "")}">
${article.author ? `<meta name="author" content="${escape(article.author)}">` : ""}
<meta property="og:type" content="article">
<meta property="og:site_name" content="MLAI">
<meta property="og:url" content="${canonical}">
<meta property="og:title" content="${escape(article.title)}">
<meta property="og:description" content="${escape(article.description ?? "")}">
<meta property="article:published_time" content="${article.date}">
${article.image ? `<meta property="og:image" content="${escape(article.image)}"><meta property="og:image:alt" content="${escape(article.imageAlt ?? "")}">` : ""}`;
      // On static pages the shared JS menu cannot open. Keep the mobile entry
      // point useful by linking to the complete interactive article directory.
      const toggle = [...document.querySelectorAll("body > div > button")].find(button => button.textContent?.trim() === "Open main menu");
      if (toggle) {
        const link = document.createElement("a");
        link.href = "/articles";
        link.className = toggle.className;
        link.textContent = "Articles";
        toggle.replaceWith(link);
      }
      const output = path.join(publicRoot, documentAssetPath(article.route));
      await mkdir(path.dirname(output), { recursive: true });
      const html = document.documentElement.outerHTML
        .replace("</head>", () => `${metadata}</head>`)
        .replace(`<!--${contentMarker}-->`, () => articleMarkup(article));
      await writeFile(output, "<!DOCTYPE html>" + html, { flag: "wx" });
    }
  } finally {
    await browser.happyDOM.close();
  }

  // Keep the native archive and its hydration tree unchanged. Insert the static
  // supplement as a body sibling immediately before the shared footer wrapper.
  const footer = '<div class="bg-[var(--brutalist-beige)] lg:pl-[220px] p-2 lg:p-3"><footer';
  const at = listing.indexOf(footer);
  if (at < 0 || listing.indexOf(footer, at + footer.length) >= 0) throw new Error("Could not identify the shared footer wrapper");
  const visibility = '<style>body:not(:has(main[data-cf-slot="directory-container"]))>#published-articles,body:has(main[data-cf-slot="directory-container"] a[aria-current="page"][href^="/articles?page="])>#published-articles{display:none}</style>';
  await writeFile(listingFile, listing.slice(0, at) + directoryMarkup(articles) + listing.slice(at).replace("</body>", visibility + "</body>"));
}
