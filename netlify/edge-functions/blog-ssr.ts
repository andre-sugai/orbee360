import type { Config, Context } from "@netlify/edge-functions";

const DEFAULT_SUPABASE_URL = "https://wxmollyrruawhnafgmyo.supabase.co";
const DEFAULT_SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind4bW9sbHlycnVhd2huYWZnbXlvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY2MTE1MjgsImV4cCI6MjA4MjE4NzUyOH0.xGn-3MDCIjPj0SurvqLOwAWjIlUB3LptRtdupj-NrHI";
const SITE_URL = "https://orbee360.com.br";

function escapeHtml(text: unknown): string {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeHtml(html: string): string {
  return String(html || "")
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, "")
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "");
}

function slugifyId(value: string): string {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

function injectToc(rawHtml: string): { html: string; toc: Array<{ id: string; text: string; level: number }> } {
  const toc: Array<{ id: string; text: string; level: number }> = [];
  const used = new Map<string, number>();

  const html = rawHtml.replace(/<(h[23])([^>]*)>([\s\S]*?)<\/\1>/gi, (match, tag, attrs, inner) => {
    const plain = inner.replace(/<[^>]+>/g, "").trim();
    if (!plain) return match;
    let id = slugifyId(plain) || `secao-${toc.length + 1}`;
    const count = used.get(id) || 0;
    used.set(id, count + 1);
    if (count > 0) id = `${id}-${count + 1}`;
    toc.push({ id, text: plain, level: tag.toLowerCase() === "h2" ? 2 : 3 });
    if (/\sid\s*=/.test(attrs)) return match;
    return `<${tag}${attrs} id="${escapeHtml(id)}">${inner}</${tag}>`;
  });

  return { html, toc };
}

function formatDatePt(iso?: string | null): string {
  if (!iso) return "";
  try {
    return new Intl.DateTimeFormat("pt-BR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      timeZone: "America/Sao_Paulo",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

function renderNotFound(): Response {
  const html = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>Artigo não encontrado — Blog Orbee360</title>
  <meta name="robots" content="noindex, follow">
  <link rel="stylesheet" href="/assets/css/style.css">
  <link rel="stylesheet" href="/assets/css/blog.css">
</head>
<body>
  <main class="blog-not-found container">
    <span class="blog-badge">404</span>
    <h1>Artigo não encontrado</h1>
    <p>O conteúdo que você procura pode ter sido movido ou ainda não foi publicado.</p>
    <a href="/blog/" class="btn btn-flip"><span class="btn-wrap"><span class="text-one">Voltar ao Blog</span><span class="text-two">Voltar ao Blog</span></span></a>
  </main>
</body>
</html>`;
  return new Response(html, {
    status: 404,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

export default async (request: Request, context: Context) => {
  const url = new URL(request.url);
  const rawSlug = url.pathname.replace(/^\/blog\//, "").replace(/\/$/, "");
  if (!rawSlug || rawSlug === "index.html" || rawSlug === "post.html") {
    return;
  }

  const slug = decodeURIComponent(rawSlug).trim();
  const supabaseUrl = Netlify.env.get("SUPABASE_URL") || DEFAULT_SUPABASE_URL;
  const supabaseKey = Netlify.env.get("SUPABASE_ANON_KEY") || DEFAULT_SUPABASE_ANON_KEY;

  const headers = {
    apikey: supabaseKey,
    Authorization: `Bearer ${supabaseKey}`,
  };

  const nowIso = new Date().toISOString();
  const postRes = await fetch(
    `${supabaseUrl}/rest/v1/blog_posts?slug=eq.${encodeURIComponent(slug)}&select=*&limit=1`,
    { headers },
  );

  if (!postRes.ok) {
    return renderNotFound();
  }

  const rows = await postRes.json();
  const post = Array.isArray(rows) ? rows[0] : null;
  if (!post) {
    return renderNotFound();
  }

  // Contabiliza visualização em background (apenas humanos)
  const ua = request.headers.get("user-agent") || "";
  if (!/bot|crawler|spider|preview|lighthouse|gptbot|claudebot|perplexity/i.test(ua)) {
    context.waitUntil(
      fetch(`${supabaseUrl}/rest/v1/rpc/increment_blog_view`, {
        method: "POST",
        headers: { ...headers, "content-type": "application/json" },
        body: JSON.stringify({ post_slug: slug }),
      }).catch(() => {}),
    );
  }

  // Artigos relacionados
  let related: Array<Record<string, unknown>> = [];
  try {
    const relRes = await fetch(
      `${supabaseUrl}/rest/v1/blog_posts?slug=neq.${encodeURIComponent(slug)}&or=(status.eq.published,and(status.eq.scheduled,published_at.lte.${encodeURIComponent(nowIso)}))&order=published_at.desc.nullslast&limit=3`,
      { headers },
    );
    if (relRes.ok) {
      related = await relRes.json();
    }
  } catch {
    related = [];
  }

  const metaTitle = post.meta_title || `${post.title} | Blog Orbee360`;
  const metaDesc = post.meta_description || post.excerpt || post.tldr || "";
  const ogTitle = post.og_title || post.title;
  const ogDesc = post.og_description || metaDesc;
  const ogImage = post.og_image_url || post.featured_image_url || `${SITE_URL}/assets/img/logo.webp`;
  const canonical = post.canonical_url || `${SITE_URL}/blog/${encodeURIComponent(post.slug)}`;
  const robots = post.robots_directive || "index, follow";
  const schemaType = ["BlogPosting", "Article", "HowTo"].includes(post.schema_type) ? post.schema_type : "BlogPosting";

  const { html: proseHtml, toc } = injectToc(sanitizeHtml(post.content_html || ""));
  const takeaways: string[] = Array.isArray(post.key_takeaways) ? post.key_takeaways : [];
  const faqs: Array<{ question: string; answer: string }> = Array.isArray(post.faq_items) ? post.faq_items : [];
  const refs: Array<{ label: string; url: string }> = Array.isArray(post.references_list) ? post.references_list : [];
  const tags: string[] = Array.isArray(post.tags) ? post.tags : [];

  const graph: Array<Record<string, unknown>> = [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Orbee360",
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/assets/img/logo.webp`,
      },
    },
    {
      "@type": "Person",
      name: post.author_name || "André Sugai",
      jobTitle: post.author_role || "Especialista em Presença Digital Local",
      description: post.author_bio || "",
      worksFor: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Início", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog/` },
        { "@type": "ListItem", position: 3, name: post.title, item: canonical },
      ],
    },
    {
      "@type": schemaType,
      headline: post.title,
      description: metaDesc,
      image: ogImage ? [ogImage] : undefined,
      datePublished: post.published_at || post.created_at,
      dateModified: post.updated_at || post.published_at || post.created_at,
      mainEntityOfPage: canonical,
      author: {
        "@type": "Person",
        name: post.author_name || "André Sugai",
      },
      publisher: { "@id": `${SITE_URL}/#organization` },
      articleSection: post.category_name || "Marketing Local",
      keywords: [post.focus_keyword, ...(Array.isArray(post.secondary_keywords) ? post.secondary_keywords : []), ...tags]
        .filter(Boolean)
        .join(", "),
      wordCount: Number(post.word_count) || undefined,
      inLanguage: "pt-BR",
      contentLocation: post.geo_region ? { "@type": "Place", name: post.geo_region } : undefined,
    },
  ];

  if (faqs.length > 0) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: faqs
        .filter((f) => f.question && f.answer)
        .map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: f.answer,
          },
        })),
    });
  }

  const jsonLd = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
  const serviceMap: Record<string, { label: string; href: string }> = {
    "google-meu-negocio.html": { label: "Google Meu Negócio", href: "/google-meu-negocio.html" },
    "sites-alta-conversao.html": { label: "Sites de Alta Conversão", href: "/sites-alta-conversao.html" },
    "seo-local.html": { label: "SEO Local", href: "/seo-local.html" },
    "gestao-de-avaliacoes.html": { label: "Gestão de Avaliações", href: "/gestao-de-avaliacoes.html" },
    "reputacao-avaliacoes.html": { label: "Gestão de Avaliações", href: "/gestao-de-avaliacoes.html" },
    "tour-virtual-360.html": { label: "Tour Virtual 360°", href: "/tour-virtual-360.html" },
  };
  const relService = serviceMap[post.related_service_slug || ""];

  const html = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${escapeHtml(metaTitle)}</title>
  <meta name="description" content="${escapeHtml(metaDesc)}">
  <meta name="robots" content="${escapeHtml(robots)}">
  <link rel="canonical" href="${escapeHtml(canonical)}">
  <meta name="theme-color" content="#0d0d0d">

  <meta property="og:type" content="article">
  <meta property="og:locale" content="pt_BR">
  <meta property="og:site_name" content="Orbee360">
  <meta property="og:title" content="${escapeHtml(ogTitle)}">
  <meta property="og:description" content="${escapeHtml(ogDesc)}">
  <meta property="og:url" content="${escapeHtml(canonical)}">
  <meta property="og:image" content="${escapeHtml(ogImage)}">
  <meta property="article:published_time" content="${escapeHtml(post.published_at || post.created_at)}">
  <meta property="article:modified_time" content="${escapeHtml(post.updated_at || post.published_at || post.created_at)}">

  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(ogTitle)}">
  <meta name="twitter:description" content="${escapeHtml(ogDesc)}">
  <meta name="twitter:image" content="${escapeHtml(ogImage)}">

  <script type="application/ld+json">${jsonLd}</script>

  <link rel="icon" type="image/png" sizes="32x32" href="/assets/img/favicon.png">
  <link rel="icon" type="image/webp" href="/assets/img/favicon.webp">
  <link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300..700&family=Instrument+Sans:wght@400..700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/assets/css/style.css">
  <link rel="stylesheet" href="/assets/css/blog.css">
</head>
<body>
  <header class="header sticky" id="header">
    <div class="container header-inner">
      <a href="/index.html" class="logo" aria-label="Orbee360 — início"><span class="logo-mark"></span>orbee360</a>
      <nav class="main-nav" aria-label="Principal">
        <ul>
          <li><a href="/index.html">Início</a></li>
          <li><a href="/index.html#sobre">Sobre</a></li>
          <li class="has-dropdown">
            <a href="/index.html#servicos">Serviços</a>
            <ul class="submenu">
              <li><a href="/google-meu-negocio.html">Google Meu Negócio</a></li>
              <li><a href="/sites-alta-conversao.html">Sites de alta conversão</a></li>
              <li><a href="/seo-local.html">SEO Local</a></li>
              <li><a href="/gestao-de-avaliacoes.html">Gestão de Avaliações</a></li>
              <li><a href="/tour-virtual-360.html">Tour Virtual 360</a></li>
            </ul>
          </li>
          <li class="has-dropdown">
            <a href="/index.html#ferramentas">Ferramentas</a>
            <ul class="submenu">
              <li><a href="/analise-seo.html">Análise de SEO</a></li>
              <li><a href="/analise-perfil-google.html">Pontuação do Perfil no Google</a></li>
            </ul>
          </li>
          <li><a href="/blog/" aria-current="page">Blog</a></li>
          <li><a href="/index.html#contato">Contato</a></li>
        </ul>
      </nav>
      <a href="https://wa.me/5511995313856?text=${encodeURIComponent(`Olá! Li o artigo "${post.title}" no blog da Orbee360 e quero conversar.`)}" target="_blank" rel="noopener noreferrer" class="btn btn-flip header-btn">
        <span class="btn-wrap"><span class="text-one">Vamos conversar</span><span class="text-two">Vamos conversar</span></span>
      </a>
      <button class="side-toggle" aria-label="Abrir menu" aria-controls="offcanvas" aria-expanded="false"><span></span><span></span><span></span></button>
    </div>
  </header>

  <aside class="offcanvas" id="offcanvas" aria-hidden="true">
    <div class="offcanvas-head">
      <a href="/index.html" class="logo"><span class="logo-mark"></span>orbee360</a>
      <button class="offcanvas-close" aria-label="Fechar menu">✕</button>
    </div>
    <nav class="offcanvas-nav" aria-label="Mobile">
      <a href="/index.html">Início</a>
      <a href="/google-meu-negocio.html">Google Meu Negócio</a>
      <a href="/sites-alta-conversao.html">Sites de Alta Conversão</a>
      <a href="/seo-local.html">SEO Local</a>
      <a href="/gestao-de-avaliacoes.html">Gestão de Avaliações</a>
      <a href="/tour-virtual-360.html">Tour Virtual 360</a>
      <a href="/analise-seo.html">Análise de SEO</a>
      <a href="/analise-perfil-google.html">Pontuação do Perfil no Google</a>
      <a href="/blog/">Blog</a>
      <a href="/index.html#contato">Contato</a>
    </nav>
  </aside>
  <div class="offcanvas-overlay"></div>

  <main id="main-content" class="blog-article-page">
    <article class="container blog-article-wrap">
      <nav class="page-breadcrumb" aria-label="Breadcrumb">
        <a href="/index.html">Início</a><span class="sep">/</span>
        <a href="/blog/">Blog</a><span class="sep">/</span>
        <span class="current">${escapeHtml(post.category_name || "Artigo")}</span>
      </nav>

      <header class="blog-article-head">
        <div class="blog-meta-row">
          <span class="blog-cat-pill">${escapeHtml(post.category_name || "Marketing Local")}</span>
          ${post.geo_region ? `<span class="blog-meta-item">${escapeHtml(post.geo_region)}</span>` : ""}
          <span class="blog-meta-item">${Number(post.reading_time_min) || 3} min de leitura</span>
        </div>
        <h1 class="blog-article-title">${escapeHtml(post.title)}</h1>
        ${post.excerpt ? `<p class="blog-article-excerpt">${escapeHtml(post.excerpt)}</p>` : ""}
        <div class="blog-author-line">
          <strong>${escapeHtml(post.author_name || "André Sugai")}</strong>
          <span>• Publicado em ${escapeHtml(formatDatePt(post.published_at || post.created_at))}</span>
          ${post.updated_at && post.updated_at !== post.published_at ? `<span>• Atualizado em ${escapeHtml(formatDatePt(post.updated_at))}</span>` : ""}
        </div>
      </header>

      ${post.featured_image_url ? `<figure class="blog-featured-figure"><img src="${escapeHtml(post.featured_image_url)}" alt="${escapeHtml(post.featured_image_alt || post.title)}" width="1200" height="630" loading="eager">${post.featured_image_caption ? `<figcaption>${escapeHtml(post.featured_image_caption)}</figcaption>` : ""}</figure>` : ""}

      ${(post.tldr || takeaways.length > 0) ? `<section class="blog-tldr-box" aria-label="Resumo rápido">
        <span class="blog-tldr-label">Resposta Direta (Resumo)</span>
        ${post.tldr ? `<p>${escapeHtml(post.tldr)}</p>` : ""}
        ${takeaways.length > 0 ? `<ul>${takeaways.map((t) => `<li>${escapeHtml(t)}</li>`).join("")}</ul>` : ""}
      </section>` : ""}

      ${toc.length >= 2 ? `<nav class="blog-toc" aria-label="Sumário do artigo">
        <strong>Neste artigo</strong>
        <ul>${toc.map((item) => `<li class="toc-lv-${item.level}"><a href="#${escapeHtml(item.id)}">${escapeHtml(item.text)}</a></li>`).join("")}</ul>
      </nav>` : ""}

      <div class="blog-prose">${proseHtml}</div>

      ${relService ? `<div class="blog-related-service"><span>Serviço relacionado:</span> <a href="${relService.href}">${escapeHtml(relService.label)} →</a></div>` : ""}

      ${faqs.length > 0 ? `<section class="blog-faq-section" aria-label="Perguntas frequentes">
        <h2>Perguntas Frequentes</h2>
        <div class="blog-faq-list">
          ${faqs.filter((f) => f.question && f.answer).map((f) => `<details class="blog-faq-item"><summary>${escapeHtml(f.question)}</summary><p>${escapeHtml(f.answer)}</p></details>`).join("")}
        </div>
      </section>` : ""}

      ${refs.length > 0 ? `<section class="blog-refs-section" aria-label="Fontes e referências">
        <h2>Fontes e Referências</h2>
        <ul>${refs.filter((r) => r.label && r.url).map((r) => `<li><a href="${escapeHtml(r.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(r.label)}</a></li>`).join("")}</ul>
      </section>` : ""}

      ${tags.length > 0 ? `<div class="blog-tags-row">${tags.map((t) => `<span class="blog-tag-chip">#${escapeHtml(t)}</span>`).join("")}</div>` : ""}

      <aside class="blog-author-card">
        <div class="blog-author-avatar">${escapeHtml((post.author_name || "A").slice(0, 1).toUpperCase())}</div>
        <div>
          <h3>${escapeHtml(post.author_name || "André Sugai")}</h3>
          <span class="blog-author-role">${escapeHtml(post.author_role || "Especialista Orbee360")}</span>
          <p>${escapeHtml(post.author_bio || "")}</p>
        </div>
      </aside>

      ${related.length > 0 ? `<section class="blog-related-section">
        <h2>Continue lendo</h2>
        <div class="blog-grid">
          ${related.map((r) => `<a class="blog-card" href="/blog/${encodeURIComponent(String(r.slug || ""))}">
            ${r.featured_image_url ? `<div class="blog-card-img"><img src="${escapeHtml(r.featured_image_url)}" alt="${escapeHtml(r.featured_image_alt || r.title)}" loading="lazy"></div>` : ""}
            <div class="blog-card-body">
              <span class="blog-cat-pill">${escapeHtml(r.category_name || "Marketing Local")}</span>
              <h3>${escapeHtml(r.title)}</h3>
              <p>${escapeHtml(r.excerpt || "")}</p>
            </div>
          </a>`).join("")}
        </div>
      </section>` : ""}
    </article>
  </main>

  <footer class="footer">
    <div class="container">
      <div class="footer-bottom">
        <p>© ${new Date().getFullYear()} Orbee360. Todos os direitos reservados. • <a href="/blog/">Blog</a> • <a href="/politica-de-privacidade.html">Política de Privacidade</a></p>
      </div>
    </div>
  </footer>

  <script src="/assets/js/main.js"></script>
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "public, max-age=60",
      "netlify-cdn-cache-control": "public, s-maxage=300, stale-while-revalidate=3600",
      "x-robots-tag": robots,
    },
  });
};

export const config: Config = {
  path: "/blog/*",
  excludedPath: ["/blog/", "/blog/index.html", "/blog/post.html"],
  cache: "manual",
};
