/* =========================================================
   Orbee360 — Script Público do Blog (Listagem + Artigo + Preview)
   ========================================================= */
(() => {
  'use strict';

  const SITE_URL = 'https://orbee360.com.br';
  const isLocal = () => {
    const h = window.location.hostname;
    return h === '127.0.0.1' || h === 'localhost' || window.location.protocol === 'file:';
  };

  const getPostUrl = (slug) => {
    const safe = encodeURIComponent(String(slug || ''));
    return isLocal() ? `post.html?slug=${safe}` : `/blog/${safe}`;
  };

  const esc = (text) => String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

  const sanitizeHtml = (html) => String(html || '')
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript:/gi, '');

  const formatDate = (iso) => {
    if (!iso) return '';
    try {
      return new Intl.DateTimeFormat('pt-BR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        timeZone: 'America/Sao_Paulo'
      }).format(new Date(iso));
    } catch (_) {
      return '';
    }
  };

  const slugify = (v) => String(v || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);

  const SERVICE_MAP = {
    'google-meu-negocio.html': { label: 'Google Meu Negócio', href: '../google-meu-negocio.html' },
    'sites-alta-conversao.html': { label: 'Sites de Alta Conversão', href: '../sites-alta-conversao.html' },
    'seo-local.html': { label: 'SEO Local', href: '../seo-local.html' },
    'gestao-de-avaliacoes.html': { label: 'Gestão de Avaliações', href: '../gestao-de-avaliacoes.html' },
    'reputacao-avaliacoes.html': { label: 'Gestão de Avaliações', href: '../gestao-de-avaliacoes.html' },
    'tour-virtual-360.html': { label: 'Tour Virtual 360°', href: '../tour-virtual-360.html' }
  };

  /* ---------- Listagem (/blog/index.html) ---------- */
  async function initBlogListPage() {
    const featuredEl = document.getElementById('blogFeaturedContainer');
    const gridEl = document.getElementById('blogPostsGrid');
    const catsEl = document.getElementById('blogCategoryFilters');
    const searchEl = document.getElementById('blogSearchInput');
    const countEl = document.getElementById('blogResultsCount');
    if (!gridEl || !window.OrbeeSupabase) return;

    let allPosts = [];
    let selectedCat = 'all';

    const render = () => {
      const term = (searchEl ? searchEl.value : '').trim().toLowerCase();
      const filtered = allPosts.filter(p => {
        if (selectedCat !== 'all' && p.category_id !== selectedCat && p.category_name !== selectedCat) return false;
        if (term) {
          const hay = `${p.title || ''} ${p.excerpt || ''} ${p.tldr || ''} ${p.category_name || ''} ${(Array.isArray(p.tags) ? p.tags.join(' ') : '')}`.toLowerCase();
          if (!hay.includes(term)) return false;
        }
        return true;
      });

      if (countEl) {
        countEl.textContent = `${filtered.length} ${filtered.length === 1 ? 'artigo encontrado' : 'artigos encontrados'}`;
      }

      const showFeatured = selectedCat === 'all' && !term && filtered.length > 0;
      const featured = showFeatured ? (filtered.find(p => p.is_featured) || filtered[0]) : null;
      const list = featured ? filtered.filter(p => p.id !== featured.id) : filtered;

      if (featuredEl) {
        if (featured) {
          featuredEl.innerHTML = `
            <a href="${esc(getPostUrl(featured.slug))}" class="blog-featured-card">
              <div class="blog-featured-media">
                ${featured.featured_image_url ? `<img src="${esc(featured.featured_image_url)}" alt="${esc(featured.featured_image_alt || featured.title)}" loading="eager">` : ''}
              </div>
              <div class="blog-featured-body">
                <div class="blog-meta-row">
                  <span class="blog-cat-pill">★ Destaque • ${esc(featured.category_name || 'Marketing Local')}</span>
                  <span class="blog-meta-item">${Number(featured.reading_time_min) || 3} min de leitura</span>
                </div>
                <h2>${esc(featured.title)}</h2>
                <p>${esc(featured.excerpt || featured.tldr || '')}</p>
                <span class="blog-read-more">Ler artigo completo →</span>
              </div>
            </a>
          `;
          featuredEl.style.display = 'block';
        } else {
          featuredEl.innerHTML = '';
          featuredEl.style.display = 'none';
        }
      }

      if (filtered.length === 0) {
        gridEl.innerHTML = `<div class="blog-empty">Nenhum artigo encontrado para este filtro. Tente buscar por outro termo.</div>`;
        return;
      }

      const cardsToRender = list.length > 0 ? list : (featured ? [] : filtered);
      if (cardsToRender.length === 0 && featured) {
        gridEl.innerHTML = '';
        return;
      }

      gridEl.innerHTML = cardsToRender.map(p => `
        <a href="${esc(getPostUrl(p.slug))}" class="blog-card">
          ${p.featured_image_url ? `<div class="blog-card-img"><img src="${esc(p.featured_image_url)}" alt="${esc(p.featured_image_alt || p.title)}" loading="lazy"></div>` : ''}
          <div class="blog-card-body">
            <span class="blog-cat-pill">${esc(p.category_name || 'Marketing Local')}</span>
            <h3>${esc(p.title)}</h3>
            <p>${esc(p.excerpt || p.tldr || '')}</p>
            <div class="blog-card-footer">
              <span>${esc(formatDate(p.published_at || p.created_at))}</span>
              <span>${Number(p.reading_time_min) || 3} min</span>
            </div>
          </div>
        </a>
      `).join('');
    };

    try {
      const [categories, posts] = await Promise.all([
        window.OrbeeSupabase.fetchBlogCategories().catch(() => []),
        window.OrbeeSupabase.fetchBlogPosts({ includeAll: false, limit: 100 }).catch(() => [])
      ]);

      allPosts = Array.isArray(posts) ? posts : [];

      if (catsEl && Array.isArray(categories)) {
        const chips = [`<button type="button" class="blog-filter-chip active" data-blog-cat="all">Todos</button>`];
        categories.forEach(c => {
          chips.push(`<button type="button" class="blog-filter-chip" data-blog-cat="${esc(c.id)}">${esc(c.name)}</button>`);
        });
        catsEl.innerHTML = chips.join('');
        catsEl.querySelectorAll('[data-blog-cat]').forEach(btn => {
          btn.addEventListener('click', () => {
            catsEl.querySelectorAll('[data-blog-cat]').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            selectedCat = btn.getAttribute('data-blog-cat') || 'all';
            render();
          });
        });
      }

      if (searchEl) searchEl.addEventListener('input', render);
      render();
    } catch (err) {
      gridEl.innerHTML = `<div class="blog-empty">Não foi possível carregar os artigos agora. Tente novamente em instantes.</div>`;
    }
  }

  /* ---------- Artigo Individual (/blog/post.html) ---------- */
  function injectHeadSeo(post) {
    const metaTitle = post.meta_title || `${post.title} | Blog Orbee360`;
    const metaDesc = post.meta_description || post.excerpt || post.tldr || '';
    const canonical = post.canonical_url || `${SITE_URL}/blog/${encodeURIComponent(post.slug || '')}`;
    const ogImage = post.og_image_url || post.featured_image_url || `${SITE_URL}/assets/img/logo.webp`;

    document.title = metaTitle;
    const setMeta = (selector, attr, val) => {
      if (!val) return;
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement('meta');
        if (selector.includes('property=')) el.setAttribute('property', selector.match(/property="([^"]+)"/)[1]);
        else el.setAttribute('name', selector.match(/name="([^"]+)"/)[1]);
        document.head.appendChild(el);
      }
      el.setAttribute(attr, val);
    };

    setMeta('meta[name="description"]', 'content', metaDesc);
    setMeta('meta[name="robots"]', 'content', post.robots_directive || 'index, follow');
    setMeta('meta[property="og:title"]', 'content', post.og_title || post.title);
    setMeta('meta[property="og:description"]', 'content', post.og_description || metaDesc);
    setMeta('meta[property="og:image"]', 'content', ogImage);

    let canEl = document.querySelector('link[rel="canonical"]');
    if (!canEl) {
      canEl = document.createElement('link');
      canEl.setAttribute('rel', 'canonical');
      document.head.appendChild(canEl);
    }
    canEl.setAttribute('href', canonical);

    const faqs = Array.isArray(post.faq_items) ? post.faq_items.filter(f => f.question && f.answer) : [];
    const graph = [
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: 'Orbee360',
        url: SITE_URL,
        logo: { '@type': 'ImageObject', url: `${SITE_URL}/assets/img/logo.webp` }
      },
      {
        '@type': 'Person',
        name: post.author_name || 'André Sugai',
        jobTitle: post.author_role || 'Especialista Orbee360',
        description: post.author_bio || ''
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Início', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/blog/` },
          { '@type': 'ListItem', position: 3, name: post.title, item: canonical }
        ]
      },
      {
        '@type': ['BlogPosting', 'Article', 'HowTo'].includes(post.schema_type) ? post.schema_type : 'BlogPosting',
        headline: post.title,
        description: metaDesc,
        image: ogImage ? [ogImage] : undefined,
        datePublished: post.published_at || post.created_at || new Date().toISOString(),
        dateModified: post.updated_at || post.published_at || new Date().toISOString(),
        mainEntityOfPage: canonical,
        author: { '@type': 'Person', name: post.author_name || 'André Sugai' },
        publisher: { '@id': `${SITE_URL}/#organization` },
        articleSection: post.category_name || 'Marketing Local',
        inLanguage: 'pt-BR'
      }
    ];

    if (faqs.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: faqs.map(f => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: { '@type': 'Answer', text: f.answer }
        }))
      });
    }

    let ld = document.getElementById('blogJsonLd');
    if (!ld) {
      ld = document.createElement('script');
      ld.id = 'blogJsonLd';
      ld.type = 'application/ld+json';
      document.head.appendChild(ld);
    }
    ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
  }

  function renderArticle(container, post, related, isPreview = false) {
    const rawHtml = sanitizeHtml(post.content_html || '');
    const toc = [];
    const used = new Map();
    const proseHtml = rawHtml.replace(/<(h[23])([^>]*)>([\s\S]*?)<\/\1>/gi, (match, tag, attrs, inner) => {
      const plain = inner.replace(/<[^>]+>/g, '').trim();
      if (!plain) return match;
      let id = slugify(plain) || `secao-${toc.length + 1}`;
      const c = used.get(id) || 0;
      used.set(id, c + 1);
      if (c > 0) id = `${id}-${c + 1}`;
      toc.push({ id, text: plain, level: tag.toLowerCase() === 'h2' ? 2 : 3 });
      if (/\sid\s*=/.test(attrs)) return match;
      return `<${tag}${attrs} id="${esc(id)}">${inner}</${tag}>`;
    });

    const takeaways = Array.isArray(post.key_takeaways) ? post.key_takeaways.filter(Boolean) : [];
    const faqs = Array.isArray(post.faq_items) ? post.faq_items.filter(f => f.question && f.answer) : [];
    const refs = Array.isArray(post.references_list) ? post.references_list.filter(r => r.label && r.url) : [];
    const tags = Array.isArray(post.tags) ? post.tags.filter(Boolean) : [];
    const relService = SERVICE_MAP[post.related_service_slug || ''];

    container.innerHTML = `
      ${isPreview ? `<div class="blog-preview-banner">Modo Pré-visualização — este artigo pode ainda não estar publicado no site.</div>` : ''}
      <nav class="page-breadcrumb" aria-label="Breadcrumb">
        <a href="../index.html">Início</a><span class="sep">/</span>
        <a href="index.html">Blog</a><span class="sep">/</span>
        <span class="current">${esc(post.category_name || 'Artigo')}</span>
      </nav>

      <header class="blog-article-head">
        <div class="blog-meta-row">
          <span class="blog-cat-pill">${esc(post.category_name || 'Marketing Local')}</span>
          ${post.geo_region ? `<span class="blog-meta-item">${esc(post.geo_region)}</span>` : ''}
          <span class="blog-meta-item">${Number(post.reading_time_min) || 3} min de leitura</span>
        </div>
        <h1 class="blog-article-title">${esc(post.title)}</h1>
        ${post.excerpt ? `<p class="blog-article-excerpt">${esc(post.excerpt)}</p>` : ''}
        <div class="blog-author-line">
          <strong>${esc(post.author_name || 'André Sugai')}</strong>
          <span>• Publicado em ${esc(formatDate(post.published_at || post.created_at || new Date().toISOString()))}</span>
          ${post.updated_at && post.updated_at !== post.published_at ? `<span>• Atualizado em ${esc(formatDate(post.updated_at))}</span>` : ''}
        </div>
      </header>

      ${post.featured_image_url ? `<figure class="blog-featured-figure"><img src="${esc(post.featured_image_url)}" alt="${esc(post.featured_image_alt || post.title)}" width="1200" height="630" loading="eager">${post.featured_image_caption ? `<figcaption>${esc(post.featured_image_caption)}</figcaption>` : ''}</figure>` : ''}

      ${(post.tldr || takeaways.length > 0) ? `<section class="blog-tldr-box" aria-label="Resumo rápido">
        <span class="blog-tldr-label">Resposta Direta (Resumo)</span>
        ${post.tldr ? `<p>${esc(post.tldr)}</p>` : ''}
        ${takeaways.length > 0 ? `<ul>${takeaways.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
      </section>` : ''}

      ${toc.length >= 2 ? `<nav class="blog-toc" aria-label="Sumário do artigo">
        <strong>Neste artigo</strong>
        <ul>${toc.map(item => `<li class="toc-lv-${item.level}"><a href="#${esc(item.id)}">${esc(item.text)}</a></li>`).join('')}</ul>
      </nav>` : ''}

      <div class="blog-prose">${proseHtml}</div>

      ${relService ? `<div class="blog-related-service"><span>Serviço relacionado:</span> <a href="${relService.href}">${esc(relService.label)} →</a></div>` : ''}

      ${faqs.length > 0 ? `<section class="blog-faq-section" aria-label="Perguntas frequentes">
        <h2>Perguntas Frequentes</h2>
        <div class="blog-faq-list">
          ${faqs.map(f => `<details class="blog-faq-item"><summary>${esc(f.question)}</summary><p>${esc(f.answer)}</p></details>`).join('')}
        </div>
      </section>` : ''}

      ${refs.length > 0 ? `<section class="blog-refs-section" aria-label="Fontes e referências">
        <h2>Fontes e Referências</h2>
        <ul>${refs.map(r => `<li><a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.label)}</a></li>`).join('')}</ul>
      </section>` : ''}

      ${tags.length > 0 ? `<div class="blog-tags-row">${tags.map(t => `<span class="blog-tag-chip">#${esc(t)}</span>`).join('')}</div>` : ''}

      <aside class="blog-author-card">
        <div class="blog-author-avatar">${esc((post.author_name || 'A').slice(0, 1).toUpperCase())}</div>
        <div>
          <h3>${esc(post.author_name || 'André Sugai')}</h3>
          <span class="blog-author-role">${esc(post.author_role || 'Especialista Orbee360')}</span>
          <p>${esc(post.author_bio || '')}</p>
        </div>
      </aside>

      ${Array.isArray(related) && related.length > 0 ? `<section class="blog-related-section">
        <h2>Continue lendo</h2>
        <div class="blog-grid">
          ${related.map(r => `<a class="blog-card" href="${esc(getPostUrl(r.slug))}">
            ${r.featured_image_url ? `<div class="blog-card-img"><img src="${esc(r.featured_image_url)}" alt="${esc(r.featured_image_alt || r.title)}" loading="lazy"></div>` : ''}
            <div class="blog-card-body">
              <span class="blog-cat-pill">${esc(r.category_name || 'Marketing Local')}</span>
              <h3>${esc(r.title)}</h3>
              <p>${esc(r.excerpt || '')}</p>
            </div>
          </a>`).join('')}
        </div>
      </section>` : ''}
    `;

    injectHeadSeo(post);
  }

  async function initBlogPostPage() {
    const container = document.getElementById('blogArticleContainer');
    if (!container) return;

    const params = new URLSearchParams(window.location.search);
    if (params.get('preview') === '1') {
      try {
        const raw = sessionStorage.getItem('orbee_blog_preview');
        if (raw) {
          const previewPost = JSON.parse(raw);
          renderArticle(container, previewPost, [], true);
          return;
        }
      } catch (_) {}
    }

    const slug = params.get('slug');
    if (!slug || !window.OrbeeSupabase) {
      container.innerHTML = `<div class="blog-empty"><h1>Artigo não encontrado</h1><p>Retorne ao <a href="index.html">Blog da Orbee360</a>.</p></div>`;
      return;
    }

    try {
      const post = await window.OrbeeSupabase.fetchBlogPostBySlug(slug);
      if (!post) {
        container.innerHTML = `<div class="blog-empty"><h1>Artigo não encontrado</h1><p>Este conteúdo pode ter sido removido ou ainda não está publicado.</p><p><a href="index.html">← Voltar ao Blog</a></p></div>`;
        return;
      }

      window.OrbeeSupabase.incrementBlogView(slug);
      const all = await window.OrbeeSupabase.fetchBlogPosts({ includeAll: false, limit: 6 }).catch(() => []);
      const related = (all || []).filter(p => p.slug !== post.slug).slice(0, 3);
      renderArticle(container, post, related, false);
    } catch (err) {
      container.innerHTML = `<div class="blog-empty">Erro ao carregar o artigo. Tente novamente em instantes.</div>`;
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    initBlogListPage();
    initBlogPostPage();
  });
})();
