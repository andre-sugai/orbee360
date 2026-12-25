export const config = {
  path: "/api/seo-audit",
  method: ["POST"],
};

const MAX_HTML_BYTES = 1_500_000;
const FETCH_TIMEOUT_MS = 10_000;

type CheckStatus = "ok" | "warn" | "error";

interface SeoCheck {
  id: string;
  label: string;
  status: CheckStatus;
  points: number;
  maxPoints: number;
  value: string;
  recommendation: string;
}

function isBlockedHostname(rawHost: string): boolean {
  const host = rawHost.toLowerCase().replace(/^\[|\]$/g, "");
  if (!host || host === "localhost" || host === "0.0.0.0" || host === "::1" || host === "::") {
    return true;
  }
  if (host.endsWith(".local") || host.endsWith(".internal") || host.endsWith(".localhost")) {
    return true;
  }
  // IPv4 private / loopback / link-local / metadata ranges
  const ipv4 = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4) {
    const [a, b] = [Number(ipv4[1]), Number(ipv4[2])];
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 192 && b === 168) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
  }
  // IPv6 loopback / unique local / link local
  if (host.includes(":") && (host.startsWith("fc") || host.startsWith("fd") || host.startsWith("fe80") || host.startsWith("::ffff:127."))) {
    return true;
  }
  return false;
}

function normalizeUrl(input: string): URL | null {
  const trimmed = String(input || "").trim();
  if (!trimmed) return null;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    if (!parsed.hostname || !parsed.hostname.includes(".")) return null;
    if (isBlockedHostname(parsed.hostname)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function decodeEntities(str: string): string {
  return str
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&nbsp;/gi, " ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/\s+/g, " ")
    .trim();
}

function stripTags(html: string): string {
  return decodeEntities(html.replace(/<[^>]+>/g, " "));
}

function getAttr(tag: string, name: string): string {
  const re = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i");
  const m = tag.match(re);
  return m ? decodeEntities(m[1] ?? m[2] ?? m[3] ?? "") : "";
}

function extractMetaContent(html: string, attrName: "name" | "property", targetVal: string): string {
  const metaTags = html.match(/<meta\b[^>]*>/gi) || [];
  const lower = targetVal.toLowerCase();
  for (const tag of metaTags) {
    if (getAttr(tag, attrName).toLowerCase() === lower) {
      return getAttr(tag, "content");
    }
  }
  return "";
}

export function analyzeHtml(
  html: string,
  finalUrl: string,
  statusCode: number,
  ttfbMs: number,
  xRobotsTag: string,
) {
  const parsedFinal = new URL(finalUrl);
  const checks: SeoCheck[] = [];

  // 1. HTTPS (10 pts)
  const isHttps = parsedFinal.protocol === "https:";
  checks.push({
    id: "https",
    label: "Conexão segura (HTTPS)",
    status: isHttps ? "ok" : "error",
    points: isHttps ? 10 : 0,
    maxPoints: 10,
    value: isHttps ? "Ativo (HTTPS)" : "Inseguro (HTTP)",
    recommendation: isHttps
      ? "Excelente! A página carrega sob protocolo seguro HTTPS."
      : "Ative um certificado SSL para servir o site via HTTPS e evitar alertas de insegurança no navegador e no Google.",
  });

  // 2. TTFB / Tempo de resposta inicial (10 pts)
  const ttfbPoints = ttfbMs < 800 ? 10 : ttfbMs < 1800 ? 6 : 2;
  const ttfbStatus: CheckStatus = ttfbMs < 800 ? "ok" : ttfbMs < 1800 ? "warn" : "error";
  checks.push({
    id: "ttfb",
    label: "Velocidade de resposta (TTFB)",
    status: ttfbStatus,
    points: ttfbPoints,
    maxPoints: 10,
    value: `${ttfbMs} ms`,
    recommendation:
      ttfbStatus === "ok"
        ? "Ótimo tempo de resposta inicial do servidor."
        : ttfbStatus === "warn"
          ? "Resposta moderada. Considere cache de página, CDN ou otimização do servidor para melhorar a experiência no celular."
          : "Resposta lenta do servidor. Isso aumenta o abandono de visitantes e prejudica o rastreamento pelo Google.",
  });

  // 3. Title (15 pts)
  const titleMatch = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? decodeEntities(stripTags(titleMatch[1])) : "";
  const titleLen = title.length;
  let titlePts = 0;
  let titleStatus: CheckStatus = "error";
  let titleRec = "Adicione uma tag <title> única e clara (ideal entre 30 e 65 caracteres) contendo o serviço e a cidade.";
  if (titleLen >= 30 && titleLen <= 65) {
    titlePts = 15;
    titleStatus = "ok";
    titleRec = "Tamanho ideal para exibição nos resultados do Google.";
  } else if (titleLen > 0) {
    titlePts = 9;
    titleStatus = "warn";
    titleRec =
      titleLen < 30
        ? `Título muito curto (${titleLen} caracteres). Aproveite para incluir seu principal serviço e região (30–65 caracteres).`
        : `Título longo (${titleLen} caracteres). O Google pode cortar parte dele nos resultados (ideal: 30–65 caracteres).`;
  }
  checks.push({
    id: "title",
    label: "Título SEO (<title>)",
    status: titleStatus,
    points: titlePts,
    maxPoints: 15,
    value: titleLen > 0 ? `${titleLen} caracteres` : "Ausente",
    recommendation: titleRec,
  });

  // 4. Meta Description (12 pts)
  const metaDesc = extractMetaContent(html, "name", "description");
  const descLen = metaDesc.length;
  let descPts = 0;
  let descStatus: CheckStatus = "error";
  let descRec = "Inclua uma meta description persuasiva (110–165 caracteres) com chamada para ação e palavras-chave locais.";
  if (descLen >= 110 && descLen <= 165) {
    descPts = 12;
    descStatus = "ok";
    descRec = "Comprimento ideal para gerar mais cliques no Google.";
  } else if (descLen > 0) {
    descPts = 7;
    descStatus = "warn";
    descRec =
      descLen < 110
        ? `Descrição curta (${descLen} caracteres). Expanda para 110–165 caracteres explicando o valor da empresa.`
        : `Descrição extensa (${descLen} caracteres). Enxugue para 110–165 caracteres para evitar cortes no snippet.`;
  }
  checks.push({
    id: "meta_description",
    label: "Meta Description",
    status: descStatus,
    points: descPts,
    maxPoints: 12,
    value: descLen > 0 ? `${descLen} caracteres` : "Ausente",
    recommendation: descRec,
  });

  // 5. Headings H1 / H2 (12 pts)
  const h1Matches = (html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi) || []).filter((h) => stripTags(h).length > 0);
  const h2Matches = (html.match(/<h2\b[^>]*>[\s\S]*?<\/h2>/gi) || []).filter((h) => stripTags(h).length > 0);
  const h1Count = h1Matches.length;
  const h2Count = h2Matches.length;
  let headPts = 0;
  let headStatus: CheckStatus = "error";
  let headRec = "Crie exatamente 1 título principal (<h1>) claro e subtítulos (<h2>) organizando o conteúdo da página.";
  if (h1Count === 1 && h2Count >= 1) {
    headPts = 12;
    headStatus = "ok";
    headRec = "Hierarquia bem estruturada com um único H1 e subtítulos H2.";
  } else if (h1Count >= 1) {
    headPts = 7;
    headStatus = "warn";
    headRec =
      h1Count > 1
        ? `Foram encontrados ${h1Count} H1. Mantenha apenas 1 H1 principal e use H2/H3 para seções.`
        : "Adicione subtítulos H2 para facilitar a leitura do usuário e a compreensão semântica pelo Google.";
  }
  checks.push({
    id: "headings",
    label: "Hierarquia de Títulos (H1 / H2)",
    status: headStatus,
    points: headPts,
    maxPoints: 12,
    value: `${h1Count} H1 • ${h2Count} H2`,
    recommendation: headRec,
  });

  // 6. Canonical (8 pts)
  const linkTags = html.match(/<link\b[^>]*>/gi) || [];
  const hasCanonical = linkTags.some((t) => getAttr(t, "rel").toLowerCase().split(/\s+/).includes("canonical") && getAttr(t, "href").length > 0);
  checks.push({
    id: "canonical",
    label: "URL Canônica (canonical)",
    status: hasCanonical ? "ok" : "warn",
    points: hasCanonical ? 8 : 0,
    maxPoints: 8,
    value: hasCanonical ? "Configurada" : "Ausente",
    recommendation: hasCanonical
      ? "Tag canonical presente, ajudando a evitar conteúdo duplicado."
      : "Adicione <link rel=\"canonical\"> apontando para a URL oficial desta página.",
  });

  // 7. Robots / Indexação (10 pts)
  const metaRobots = extractMetaContent(html, "name", "robots").toLowerCase();
  const isNoindex = metaRobots.includes("noindex") || xRobotsTag.toLowerCase().includes("noindex");
  checks.push({
    id: "robots",
    label: "Indexação no Google (robots)",
    status: isNoindex ? "error" : "ok",
    points: isNoindex ? 0 : 10,
    maxPoints: 10,
    value: isNoindex ? "Bloqueada (noindex)" : "Liberada para indexação",
    recommendation: isNoindex
      ? "ALERTA CRÍTICO: esta página possui diretiva noindex e está impedindo o Google de exibi-la nas buscas."
      : "Sem bloqueios de indexação encontrados em meta robots ou cabeçalho HTTP.",
  });

  // 8. Viewport Mobile (8 pts)
  const hasViewport = extractMetaContent(html, "name", "viewport").toLowerCase().includes("width=device-width");
  checks.push({
    id: "viewport",
    label: "Adaptação para celular (viewport)",
    status: hasViewport ? "ok" : "error",
    points: hasViewport ? 8 : 0,
    maxPoints: 8,
    value: hasViewport ? "Responsivo (viewport ativo)" : "Ausente",
    recommendation: hasViewport
      ? "Meta viewport configurada corretamente para telas de celular."
      : "Adicione <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"> para evitar layout quebrado no mobile.",
  });

  // 9. Open Graph (5 pts)
  const ogTitle = extractMetaContent(html, "property", "og:title");
  const ogDesc = extractMetaContent(html, "property", "og:description");
  const ogImage = extractMetaContent(html, "property", "og:image");
  const ogCount = [ogTitle, ogDesc, ogImage].filter(Boolean).length;
  const ogPts = ogCount === 3 ? 5 : ogCount >= 1 ? 3 : 0;
  const ogStatus: CheckStatus = ogCount === 3 ? "ok" : ogCount >= 1 ? "warn" : "error";
  checks.push({
    id: "open_graph",
    label: "Open Graph (compartilhamento WhatsApp/redes)",
    status: ogStatus,
    points: ogPts,
    maxPoints: 5,
    value: ogCount === 3 ? "Completo (3/3)" : `${ogCount}/3 tags`,
    recommendation:
      ogCount === 3
        ? "Links compartilhados no WhatsApp, Instagram e LinkedIn exibem prévia completa."
        : "Configure og:title, og:description e og:image para melhorar a aparência do link ao compartilhar.",
  });

  // 10. Schema.org JSON-LD (5 pts)
  const hasSchema = /<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/i.test(html);
  checks.push({
    id: "schema",
    label: "Dados estruturados (Schema JSON-LD)",
    status: hasSchema ? "ok" : "warn",
    points: hasSchema ? 5 : 0,
    maxPoints: 5,
    value: hasSchema ? "Presente" : "Ausente",
    recommendation: hasSchema
      ? "Ótimo! Dados estruturados ajudam buscadores e IAs a entenderem seu negócio."
      : "Inclua Schema LocalBusiness / ProfessionalService em JSON-LD para reforçar autoridade e contexto local.",
  });

  // 11. Imagens (alt) + Idioma HTML (5 pts)
  const htmlTagMatch = html.match(/<html\b[^>]*>/i);
  const lang = htmlTagMatch ? getAttr(htmlTagMatch[0], "lang") : "";
  const imgTags = html.match(/<img\b[^>]*>/gi) || [];
  const imgCount = imgTags.length;
  const imgMissingAlt = imgTags.filter((tag) => getAttr(tag, "alt").length === 0).length;
  const altRatio = imgCount > 0 ? (imgCount - imgMissingAlt) / imgCount : 1;
  let imgPts = 0;
  let imgStatus: CheckStatus = "warn";
  if (lang && altRatio >= 0.85) {
    imgPts = 5;
    imgStatus = "ok";
  } else if (lang || altRatio >= 0.5) {
    imgPts = 3;
    imgStatus = "warn";
  }
  checks.push({
    id: "images_and_lang",
    label: "Atributo alt em imagens e idioma",
    status: imgStatus,
    points: imgPts,
    maxPoints: 5,
    value: `${lang || "sem lang"} • ${imgCount > 0 ? `${imgCount - imgMissingAlt}/${imgCount} alt` : "sem imagens"}`,
    recommendation:
      imgStatus === "ok"
        ? "Idioma da página declarado e maioria das imagens com texto alternativo."
        : "Defina lang=\"pt-BR\" na tag <html> e adicione descrições alt úteis em todas as imagens relevantes.",
  });

  // Links stats
  const anchorTags = html.match(/<a\b[^>]*>/gi) || [];
  let internalLinks = 0;
  let externalLinks = 0;
  for (const a of anchorTags) {
    const href = getAttr(a, "href");
    if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:") || href.startsWith("javascript:")) {
      continue;
    }
    try {
      const linkUrl = new URL(href, parsedFinal.href);
      if (linkUrl.hostname === parsedFinal.hostname) internalLinks++;
      else externalLinks++;
    } catch {
      internalLinks++;
    }
  }

  const score = Math.max(0, Math.min(100, checks.reduce((sum, c) => sum + c.points, 0)));
  const grade =
    score >= 85 ? "Ótimo" : score >= 65 ? "Bom, com melhorias" : score >= 45 ? "Atenção" : "Crítico";

  const prioritized = [...checks]
    .filter((c) => c.status !== "ok")
    .sort((a, b) => {
      if (a.status !== b.status) return a.status === "error" ? -1 : 1;
      return (b.maxPoints - b.points) - (a.maxPoints - a.points);
    });

  const topAlerts = prioritized.slice(0, 2).map((c) => ({
    id: c.id,
    label: c.label,
    status: c.status,
    value: c.value,
    recommendation: c.recommendation,
  }));

  const summary =
    topAlerts.length > 0
      ? `Nota ${score}/100 (${grade}). Principais alertas: ${topAlerts.map((a) => a.label).join(" e ")}.`
      : `Nota ${score}/100 (${grade}). Base técnica de SEO on-page bem configurada.`;

  return {
    ok: true,
    url: finalUrl,
    statusCode,
    ttfbMs,
    score,
    grade,
    summary,
    topAlerts,
    checks,
    stats: {
      title,
      titleLength: titleLen,
      descriptionLength: descLen,
      h1Count,
      h2Count,
      imgCount,
      imgMissingAlt,
      internalLinks,
      externalLinks,
      hasSchema,
      hasOpenGraph: ogCount === 3,
      lang,
    },
  };
}

export default async (req: Request) => {
  try {
    let body: { url?: string } = {};
    try {
      body = await req.json();
    } catch {
      return Response.json(
        { ok: false, error: "Envie um JSON válido contendo o campo 'url'." },
        { status: 400 },
      );
    }

    const targetUrl = normalizeUrl(body.url || "");
    if (!targetUrl) {
      return Response.json(
        { ok: false, error: "Informe uma URL pública válida (ex.: https://suaempresa.com.br)." },
        { status: 400 },
      );
    }

    const t0 = Date.now();
    let res: Response;
    try {
      res = await fetch(targetUrl.href, {
        method: "GET",
        redirect: "follow",
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
        headers: {
          "User-Agent": "Orbee360-SEO-Audit/1.0 (+https://orbee360.com.br)",
          Accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.5",
          "Accept-Language": "pt-BR,pt;q=0.9,en;q=0.5",
        },
      });
    } catch (err) {
      const msg = err instanceof Error && err.name === "TimeoutError"
        ? "O site demorou mais de 10 segundos para responder."
        : "Não foi possível acessar essa URL. Verifique se o endereço está correto e online.";
      return Response.json({ ok: false, error: msg }, { status: 502 });
    }

    const ttfbMs = Date.now() - t0;

    // Validate final URL after redirects against SSRF
    const finalParsed = normalizeUrl(res.url || targetUrl.href);
    if (!finalParsed) {
      return Response.json(
        { ok: false, error: "A URL de destino redirecionou para um endereço não permitido." },
        { status: 400 },
      );
    }

    const contentType = res.headers.get("content-type") || "";
    if (!contentType.includes("text/html") && !contentType.includes("application/xhtml+xml") && contentType !== "") {
      return Response.json(
        { ok: false, error: "A URL informada não retornou uma página HTML." },
        { status: 422 },
      );
    }

    const reader = res.body?.getReader();
    let html = "";
    if (reader) {
      const decoder = new TextDecoder("utf-8", { fatal: false });
      let received = 0;
      while (received < MAX_HTML_BYTES) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          received += value.byteLength;
          html += decoder.decode(value, { stream: true });
        }
      }
      html += decoder.decode();
      try { await reader.cancel(); } catch { /* ignore */ }
    } else {
      html = (await res.text()).slice(0, MAX_HTML_BYTES);
    }

    const xRobotsTag = res.headers.get("x-robots-tag") || "";
    const result = analyzeHtml(html, finalParsed.href, res.status, ttfbMs, xRobotsTag);

    return Response.json(result, {
      status: 200,
      headers: {
        "cache-control": "no-store",
      },
    });
  } catch {
    return Response.json(
      { ok: false, error: "Erro interno ao executar a auditoria de SEO. Tente novamente em instantes." },
      { status: 500 },
    );
  }
};
