import type { Config } from "@netlify/edge-functions";

const DEFAULT_SUPABASE_URL = "https://wxmollyrruawhnafgmyo.supabase.co";
const DEFAULT_SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind4bW9sbHlycnVhd2huYWZnbXlvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY2MTE1MjgsImV4cCI6MjA4MjE4NzUyOH0.xGn-3MDCIjPj0SurvqLOwAWjIlUB3LptRtdupj-NrHI";
const SITE_URL = "https://orbee360.com.br";

export default async () => {
  const supabaseUrl = Netlify.env.get("SUPABASE_URL") || DEFAULT_SUPABASE_URL;
  const supabaseKey = Netlify.env.get("SUPABASE_ANON_KEY") || DEFAULT_SUPABASE_ANON_KEY;
  const nowIso = new Date().toISOString();

  let postsMd = "";
  try {
    const res = await fetch(
      `${supabaseUrl}/rest/v1/blog_posts?select=title,slug,category_name,tldr,excerpt,geo_region,robots_directive&or=(status.eq.published,and(status.eq.scheduled,published_at.lte.${encodeURIComponent(nowIso)}))&order=published_at.desc.nullslast&limit=50`,
      { headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}` } },
    );
    if (res.ok) {
      const posts = await res.json();
      if (Array.isArray(posts)) {
        postsMd = posts
          .filter((p) => p.slug && !String(p.robots_directive || "").includes("noindex"))
          .map(
            (p) =>
              `- [${p.title}](${SITE_URL}/blog/${encodeURIComponent(p.slug)}) (${p.category_name || "Marketing Local"} • ${p.geo_region || "Brasil"}): ${String(p.tldr || p.excerpt || "").replace(/\s+/g, " ").trim()}`,
          )
          .join("\n");
      }
    }
  } catch {
    postsMd = "";
  }

  const body = `# Orbee360

> Agência de presença digital local sediada em São Paulo — SP, Brasil. Especializada em Google Meu Negócio, SEO Local, sites de alta conversão, gestão de reputação e Tour Virtual 360°.

## Contato Oficial
- Site: ${SITE_URL}
- E-mail: contato@orbee360.com.br
- WhatsApp: +55 11 99531-3856

## Serviços Principais
- [Google Meu Negócio](${SITE_URL}/google-meu-negocio.html): Otimização completa do Perfil da Empresa no Google e Google Maps.
- [Sites de Alta Conversão](${SITE_URL}/sites-alta-conversao.html): Sites institucionais, landing pages, redesign e Site Express IA.
- [SEO Local](${SITE_URL}/seo-local.html): Estratégia para melhorar a posição de empresas locais nas buscas orgânicas.
- [Reputação & Avaliações](${SITE_URL}/reputacao-avaliacoes.html): Gestão e resposta profissional de avaliações de clientes.
- [Tour Virtual 360°](${SITE_URL}/tour-virtual-360.html): Experiência imersiva 360° integrada ao Google Street View.

## Blog Orbee360
- [Índice do Blog](${SITE_URL}/blog/)
${postsMd}
`;

  return new Response(body, {
    status: 200,
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, max-age=300",
      "netlify-cdn-cache-control": "public, s-maxage=600, stale-while-revalidate=3600",
    },
  });
};

export const config: Config = {
  path: "/llms.txt",
  cache: "manual",
};
