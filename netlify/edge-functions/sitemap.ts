import type { Config } from "@netlify/edge-functions";

const DEFAULT_SUPABASE_URL = "https://wxmollyrruawhnafgmyo.supabase.co";
const DEFAULT_SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind4bW9sbHlycnVhd2huYWZnbXlvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY2MTE1MjgsImV4cCI6MjA4MjE4NzUyOH0.xGn-3MDCIjPj0SurvqLOwAWjIlUB3LptRtdupj-NrHI";
const SITE_URL = "https://orbee360.com.br";

const STATIC_PAGES = [
  "/",
  "/google-meu-negocio.html",
  "/sites-alta-conversao.html",
  "/seo-local.html",
  "/reputacao-avaliacoes.html",
  "/tour-virtual-360.html",
  "/site-express-ia.html",
  "/landing-page.html",
  "/site-institucional-pro.html",
  "/redesign-plataforma.html",
  "/politica-de-privacidade.html",
  "/blog/",
];

function escapeXml(str: string): string {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export default async () => {
  const supabaseUrl = Netlify.env.get("SUPABASE_URL") || DEFAULT_SUPABASE_URL;
  const supabaseKey = Netlify.env.get("SUPABASE_ANON_KEY") || DEFAULT_SUPABASE_ANON_KEY;
  const nowIso = new Date().toISOString();

  let postEntries = "";
  try {
    const res = await fetch(
      `${supabaseUrl}/rest/v1/blog_posts?select=slug,updated_at,published_at,robots_directive&or=(status.eq.published,and(status.eq.scheduled,published_at.lte.${encodeURIComponent(nowIso)}))&order=published_at.desc.nullslast`,
      { headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}` } },
    );
    if (res.ok) {
      const posts = await res.json();
      if (Array.isArray(posts)) {
        postEntries = posts
          .filter((p) => p.slug && !String(p.robots_directive || "").includes("noindex"))
          .map((p) => {
            const lastmod = (p.updated_at || p.published_at || nowIso).split("T")[0];
            return `  <url>\n    <loc>${escapeXml(`${SITE_URL}/blog/${encodeURIComponent(p.slug)}`)}</loc>\n    <lastmod>${escapeXml(lastmod)}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>\n  </url>`;
          })
          .join("\n");
      }
    }
  } catch {
    postEntries = "";
  }

  const staticEntries = STATIC_PAGES.map(
    (p) =>
      `  <url>\n    <loc>${escapeXml(`${SITE_URL}${p}`)}</loc>\n    <changefreq>${p === "/" || p === "/blog/" ? "weekly" : "monthly"}</changefreq>\n    <priority>${p === "/" ? "1.0" : p === "/blog/" ? "0.9" : "0.8"}</priority>\n  </url>`,
  ).join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${staticEntries}
${postEntries}
</urlset>`;

  return new Response(xml, {
    status: 200,
    headers: {
      "content-type": "application/xml; charset=utf-8",
      "cache-control": "public, max-age=300",
      "netlify-cdn-cache-control": "public, s-maxage=600, stale-while-revalidate=3600",
    },
  });
};

export const config: Config = {
  path: "/sitemap.xml",
  cache: "manual",
};
