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

> Agência de presença digital local sediada em São Paulo — SP, Brasil. Especialista certificada pelo Google em Google Meu Negócio e fotografia 360° (Google Street View) — não parceira oficial do Google.

## Contato Oficial
- Site: ${SITE_URL}
- E-mail: contato@orbee360.com.br
- WhatsApp: +55 11 99531-3856
- Instagram: https://www.instagram.com/orbee360
- Facebook: https://www.facebook.com/orbee360?locale=pt_BR
- LinkedIn: https://www.linkedin.com/company/orbee-360/

## Área Atendida
- Tour Virtual 360°: somente São Paulo capital.
- Perfil no Google, Gestão de Avaliações, SEO Local, Sites, Cardápio Digital QR Code e Google Ads: atendimento remoto para todo o Brasil.

## Serviços e Preços Oficiais
- [Google Meu Negócio](${SITE_URL}/google-meu-negocio.html): Análise completa (R$ 140 único, com cartilha), Otimização completa (R$ 350 único, prazo 2–3 dias úteis), Gestão de Avaliações (R$ 190/mês), Gestão Essencial (R$ 350/mês, sem postagens), Gestão Completo (R$ 500/mês, com 3 atualizações/dia, vitrine e SEO do site).
- [Sites de Alta Conversão](${SITE_URL}/sites-alta-conversao.html): Básico (a partir de R$ 650), Padrão/Institucional (R$ 1.300), Premium (R$ 2.600). Loja virtual, redesign e plataforma sob consulta. Manutenção técnica: R$ 200/mês (sem SEO). Pacotes: Essencial + manutenção R$ 550/mês; Completo + manutenção R$ 700/mês.
- [Cardápio Digital com QR Code](${SITE_URL}/sites-alta-conversao.html#cardapio-digital): Atualizado pela Orbee360 (R$ 300 + R$ 90/mês) ou autogerenciável pelo cliente (R$ 650 pagamento único).
- [SEO Local](${SITE_URL}/seo-local.html): Diagnóstico de SEO Local (R$ 190 único), Essencial (R$ 350/mês), Completo (R$ 500/mês).
- [Gestão de Avaliações](${SITE_URL}/gestao-de-avaliacoes.html): Respostas profissionais às avaliações, estratégia para pedir avaliações e relatório — R$ 190/mês (só avaliações), R$ 350/mês (Essencial) e R$ 500/mês (Completo).
- [Tour Virtual 360°](${SITE_URL}/tour-virtual-360.html): R$ 650 por unidade; 2 unidades por R$ 550 cada (R$ 1.100). Somente São Paulo capital, sessão 20–30 min, entrega em até 1 semana com cortesias (fotos da sessão, 2 vídeos horizontal e vertical, análise do perfil e Drive por 1 ano).
- Google Ads / Tráfego Pago: Campanha curta/sazonal (setup R$ 300); gestão contínua (R$ 350 a R$ 500/mês). Verba de mídia separada do cliente.

## Condições de Pagamento
- Valores únicos: Pix ou cartão em até 12x (com juros).
- Mensalidades: Pix mensal antecipado, sem fidelidade.

## Ferramentas Gratuitas
- [Análise de SEO de Página](${SITE_URL}/analise-seo.html): Pré-análise técnica gratuita de SEO on-page com pontuação de 0 a 100.
- [Análise do Perfil no Google](${SITE_URL}/analise-perfil-google.html): Diagnóstico guiado gratuito para descobrir a pontuação do perfil da sua empresa no Google.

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
