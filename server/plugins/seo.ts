import type { H3Event } from "h3";

// The site is a SPA (ssr: false), so link previews (WhatsApp, LinkedIn, Google...) read the
// HTML without running the app. Title, description, Open Graph and JSON-LD go in here per route.

type Lang = "pt" | "en";

type Seo = {
  lang: Lang;
  title: string;
  description: string;
  path: string;
  type: "website" | "article";
  jsonLd: Record<string, unknown>;
  /** Languages of a translated post, for hreflang */
  alternates?: Lang[];
  /** The post's own image (frontmatter `image`); without it, the one of the site */
  image?: { url: string; alt: string };
};

const SITE = "https://imrocha.dev";

const PERSON = {
  "@type": "Person",
  name: "Ícaro Rocha",
  alternateName: "Pato",
  url: SITE,
  sameAs: [
    "https://github.com/patogordo",
    "https://www.linkedin.com/in/icaromiguel/",
  ],
};

const TEXT = {
  pt: {
    title: "Ícaro Rocha (Pato) · Engenheiro de Software",
    description:
      "Engenheiro de software em fintech e meios de pagamento. Back-end com Node.js e NestJS, front-end com Vue e Nuxt e apps Android com Kotlin. Veja meus projetos.",
    jobTitle: "Engenheiro de Software",
    blogTitle: "Blog · Ícaro Rocha",
    blogDescription:
      "O que aprendo nos meus projetos e no trabalho, quase sempre sobre back-end, Nuxt e Nitro.",
    imageAlt: "Ícaro Rocha, Engenheiro de Software",
  },
  en: {
    title: "Ícaro Rocha (Pato) · Software Engineer",
    description:
      "Software engineer in fintech and payments. Back end with Node.js and NestJS, front end with Vue and Nuxt, and Android apps with Kotlin. Check out my projects.",
    jobTitle: "Software Engineer",
    blogTitle: "Blog · Ícaro Rocha",
    blogDescription:
      "What I learn in my projects and at work, mostly about back end, Nuxt and Nitro.",
    imageAlt: "Ícaro Rocha, Software Engineer",
  },
};

/** ?lang=, set by the language toggle */
function askedLang(event: H3Event): Lang | undefined {
  const { lang } = getQuery(event);
  return lang === "pt" || lang === "en" ? lang : undefined;
}

/** Same order the app uses: ?lang=, i18n cookie, then Accept-Language. Bots usually send neither of these two. */
function requestLang(event: H3Event): Lang {
  const asked = askedLang(event);
  if (asked) return asked;
  const cookie = getCookie(event, "i18n_redirected");
  if (cookie === "pt" || cookie === "en") return cookie;
  for (const part of (getRequestHeader(event, "accept-language") ?? "").split(",")) {
    const tag = part.split(";")[0].trim().toLowerCase();
    if (tag.startsWith("pt")) return "pt";
    if (tag.startsWith("en")) return "en";
  }
  return "pt";
}

async function buildSeo(event: H3Event): Promise<Seo> {
  const lang = requestLang(event);
  const text = TEXT[lang];
  const path = getRequestURL(event).pathname.replace(/\/+$/, "") || "/";

  if (path === "/blog/editor") {
    return {
      lang,
      title: lang === "pt" ? "Editor de Markdown · Ícaro Rocha" : "Markdown editor · Ícaro Rocha",
      description:
        lang === "pt"
          ? "Escreva em Markdown e veja na hora como o post fica no blog."
          : "Write Markdown and see right away how the post looks on the blog.",
      path,
      type: "website",
      jsonLd: { "@context": "https://schema.org", "@type": "WebApplication", name: "Markdown editor", url: `${SITE}${path}`, author: PERSON },
    };
  }

  if (path.startsWith("/blog/tags/")) {
    const tag = decodeURIComponent(path.slice("/blog/tags/".length));
    return {
      lang,
      title: `#${tag} · ${text.blogTitle}`,
      description: lang === "pt" ? `Posts com a tag ${tag}.` : `Posts tagged ${tag}.`,
      path,
      type: "website",
      jsonLd: { "@context": "https://schema.org", "@type": "CollectionPage", name: `#${tag}`, url: `${SITE}${path}` },
    };
  }

  if (path.startsWith("/blog/")) {
    const find = (at: string) =>
      queryCollection(event, "content")
        .path(at)
        .select("title", "description", "date", "image", "imageAlt")
        .first()
        .catch(() => null);
    // Posts are written in Portuguese; the English one, when it exists, is at /en/blog/...
    const [original, english] = await Promise.all([find(path), find(`/en${path}`)]);
    const post = lang === "en" && english ? { ...english, image: english.image ?? original?.image, imageAlt: english.imageAlt ?? original?.imageAlt } : original;
    if (post && original) {
      const postLang: Lang = post === original ? "pt" : "en";
      const image = post.image ? { url: new URL(post.image, SITE).href, alt: post.imageAlt || post.title } : undefined;
      return {
        image,
        lang: postLang,
        alternates: english ? ["pt", "en"] : undefined,
        title: `${post.title} · Ícaro Rocha`,
        description: post.description,
        path,
        type: "article",
        jsonLd: {
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title,
          description: post.description,
          datePublished: post.date,
          inLanguage: postLang === "pt" ? "pt-BR" : "en",
          author: PERSON,
          url: `${SITE}${path}`,
          ...(image ? { image: image.url } : {}),
        },
      };
    }
  }

  if (path === "/blog") {
    return {
      lang,
      title: text.blogTitle,
      description: text.blogDescription,
      path,
      type: "website",
      jsonLd: { "@context": "https://schema.org", "@type": "Blog", name: text.blogTitle, url: `${SITE}/blog`, author: PERSON },
    };
  }

  return {
    lang,
    title: text.title,
    description: text.description,
    path,
    type: "website",
    jsonLd: { "@context": "https://schema.org", ...PERSON, jobTitle: text.jobTitle },
  };
}

function esc(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function seoTags(seo: Seo, asked?: Lang) {
  const url = `${SITE}${seo.path === "/" ? "/" : seo.path}`;
  const image = seo.image?.url ?? `${SITE}/og/${seo.lang}.jpg`;
  const imageAlt = seo.image?.alt ?? TEXT[seo.lang].imageAlt;
  const type = /\.png$/i.test(image) ? "image/png" : /\.webp$/i.test(image) ? "image/webp" : "image/jpeg";
  const meta = (attr: "name" | "property", key: string, content: string) =>
    `<meta ${attr}="${key}" content="${esc(content)}">`;

  return [
    `<title>${esc(seo.title)}</title>`,
    meta("name", "description", seo.description),
    // A translated post: each language at its own address, so search engines show the right one
    `<link rel="canonical" href="${esc(seo.alternates ? `${url}?lang=${seo.lang}` : url)}">`,
    ...(seo.alternates ?? []).map((l) => `<link rel="alternate" hreflang="${l === "pt" ? "pt-BR" : "en"}" href="${esc(`${url}?lang=${l}`)}">`),
    meta("property", "og:site_name", "Ícaro Rocha"),
    meta("property", "og:type", seo.type),
    meta("property", "og:locale", seo.lang === "pt" ? "pt_BR" : "en_US"),
    meta("property", "og:title", seo.title),
    meta("property", "og:description", seo.description),
    // Scrapers read this address again, so the language asked for goes along
    meta("property", "og:url", asked ? `${url}?lang=${asked}` : url),
    meta("property", "og:image", image),
    meta("property", "og:image:type", type),
    meta("property", "og:image:width", "1200"),
    meta("property", "og:image:height", "630"),
    meta("property", "og:image:alt", imageAlt),
    meta("name", "twitter:card", "summary_large_image"),
    meta("name", "twitter:title", seo.title),
    meta("name", "twitter:description", seo.description),
    meta("name", "twitter:image", image),
    meta("name", "twitter:image:alt", imageAlt),
    `<script type="application/ld+json">${JSON.stringify(seo.jsonLd).replace(/</g, "\\u003c")}</script>`,
  ].join("");
}

export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook("render:html", async (html, { event }) => {
    try {
      const seo = await buildSeo(event);
      html.head = html.head.map((chunk) =>
        chunk.replace(/<title>[\s\S]*?<\/title>/g, "").replace(/<meta name="description"[^>]*>/g, ""),
      );
      html.head.push(seoTags(seo, askedLang(event)));
      html.htmlAttrs.push(`lang="${seo.lang === "pt" ? "pt-BR" : "en"}"`);
    } catch (err) {
      console.error("[seo] failed to build meta tags:", err);
    }
  });
});
