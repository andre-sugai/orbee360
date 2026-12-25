/* =========================================================
   Orbee360 — Ferramentas Gratuitas: Análise SEO & Perfil Google
   ========================================================= */
(() => {
  'use strict';

  const WA_NUMBER = '5511995313856';
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const GAUGE_CIRCUMFERENCE = 2 * Math.PI * 60; // r = 60

  const esc = (v) => String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

  const statusLabel = (s) => (s === 'ok' ? 'OK' : s === 'warn' ? 'Atenção' : 'Crítico');

  function applyGauge(svgEl, scoreEl, score) {
    const safeScore = Math.max(0, Math.min(100, Math.round(Number(score) || 0)));
    const offset = GAUGE_CIRCUMFERENCE * (1 - safeScore / 100);
    const fill = svgEl.querySelector('.score-gauge-fill');
    if (fill) {
      fill.style.strokeDasharray = `${GAUGE_CIRCUMFERENCE}`;
      fill.style.strokeDashoffset = `${offset}`;
      fill.style.stroke = safeScore >= 75 ? '#4ade80' : safeScore >= 50 ? '#facc15' : '#f87171';
    }
    if (scoreEl) scoreEl.textContent = String(safeScore);
  }

  function gradeClass(score) {
    if (score >= 75) return 'is-good';
    if (score >= 50) return 'is-warn';
    return 'is-bad';
  }

  function getGradeLabel(score) {
    if (score >= 85) return 'Ótimo';
    if (score >= 65) return 'Bom, com melhorias';
    if (score >= 45) return 'Atenção';
    return 'Crítico';
  }

  function applyPhoneMask(input) {
    if (!input) return;
    input.addEventListener('input', (e) => {
      let v = e.target.value.replace(/\D/g, '').slice(0, 11);
      if (v.length > 6) e.target.value = `(${v.slice(0, 2)}) ${v.slice(2, 7)}-${v.slice(7)}`;
      else if (v.length > 2) e.target.value = `(${v.slice(0, 2)}) ${v.slice(2)}`;
      else if (v.length > 0) e.target.value = `(${v}`;
    });
  }

  async function saveLeadSafely(payload) {
    if (window.OrbeeSupabase && typeof window.OrbeeSupabase.saveToolLead === 'function') {
      try {
        return await window.OrbeeSupabase.saveToolLead(payload);
      } catch (err) {
        console.warn('[OrbeeTools] Falha ao salvar lead:', err);
        return false;
      }
    }
    return false;
  }

  /* =========================================================
     FERRAMENTA 1 — Análise de SEO de Página (analise-seo.html)
     ========================================================= */
  function initSeoTool() {
    const form = document.getElementById('seoAuditForm');
    if (!form) return;

    const urlInput = document.getElementById('seoUrlInput');
    const submitBtn = document.getElementById('seoSubmitBtn');
    const errorBox = document.getElementById('seoErrorBox');
    const loadingBox = document.getElementById('seoLoadingBox');
    const resultBox = document.getElementById('seoResultBox');
    const gateWrapper = document.getElementById('seoGateWrapper');
    const gateForm = document.getElementById('seoGateForm');
    const gateError = document.getElementById('seoGateError');
    const waInput = document.getElementById('seoLeadWhats');
    const printBtn = document.getElementById('seoPrintBtn');
    const waLink = document.getElementById('seoWhatsappCta');
    const resetBtn = document.getElementById('seoResetBtn');

    applyPhoneMask(waInput);

    let lastResult = null;

    const showErr = (el, msg) => {
      if (!el) return;
      el.textContent = msg;
      el.style.display = 'block';
    };

    const hideErr = (el) => {
      if (!el) return;
      el.textContent = '';
      el.style.display = 'none';
    };

    function renderSeoResult(data) {
      lastResult = data;

      applyGauge(
        document.getElementById('seoScoreSvg'),
        document.getElementById('seoScoreNumber'),
        data.score
      );

      const badge = document.getElementById('seoGradeBadge');
      badge.textContent = data.grade || getGradeLabel(data.score);
      badge.className = `score-grade-badge ${gradeClass(data.score)}`;

      document.getElementById('seoResultTitle').textContent = `Resultado para ${data.url}`;
      document.getElementById('seoResultSummary').textContent = data.summary || '';

      const stats = data.stats || {};
      document.getElementById('seoQuickStats').innerHTML = `
        <span class="score-stat-chip"><span>HTTP:</span>${esc(data.statusCode || 200)}</span>
        <span class="score-stat-chip"><span>Resposta (TTFB):</span>${esc(data.ttfbMs)} ms</span>
        <span class="score-stat-chip"><span>H1:</span>${esc(stats.h1Count ?? 0)}</span>
        <span class="score-stat-chip"><span>H2:</span>${esc(stats.h2Count ?? 0)}</span>
        <span class="score-stat-chip"><span>Imagens sem alt:</span>${esc(stats.imgMissingAlt ?? 0)}</span>
      `;

      const topAlertsEl = document.getElementById('seoTopAlerts');
      const alerts = Array.isArray(data.topAlerts) && data.topAlerts.length > 0
        ? data.topAlerts
        : [{ label: 'Estrutura principal validada', status: 'ok', value: 'Sem alertas críticos', recommendation: 'Desbloqueie abaixo para conferir todos os 11 critérios técnicos analisados.' }];

      topAlertsEl.innerHTML = alerts.map((a) => `
        <div class="alert-card status-${esc(a.status)}">
          <div class="alert-head">
            <h4>${esc(a.label)}</h4>
            <span class="status-pill ${esc(a.status)}">${esc(statusLabel(a.status))}</span>
          </div>
          <div class="alert-val">${esc(a.value || '')}</div>
          <p>${esc(a.recommendation || '')}</p>
        </div>
      `).join('');

      const checks = Array.isArray(data.checks) ? data.checks : [];
      document.getElementById('seoChecksList').innerHTML = checks.map((c) => `
        <div class="check-row">
          <div>
            <h4>${esc(c.label)}</h4>
            <span class="check-val">${esc(c.value)} • ${esc(c.points)}/${esc(c.maxPoints)} pts</span>
          </div>
          <span class="status-pill ${esc(c.status)}">${esc(statusLabel(c.status))}</span>
          <p>${esc(c.recommendation)}</p>
        </div>
      `).join('');

      if (waLink) {
        const msg = [
          'Olá! Fiz a Análise Gratuita de SEO no site da Orbee360.',
          `- URL: ${data.url}`,
          `- Pontuação: ${data.score}/100 (${data.grade})`,
          `- Resumo: ${data.summary}`
        ].join('\n');
        waLink.href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
      }

      gateWrapper.classList.add('is-locked');
      resultBox.style.display = 'flex';
      resultBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      hideErr(errorBox);
      hideErr(gateError);

      const rawUrl = (urlInput.value || '').trim();
      if (!rawUrl || !rawUrl.includes('.')) {
        showErr(errorBox, 'Informe uma URL válida (ex.: https://suaempresa.com.br).');
        return;
      }

      loadingBox.style.display = 'flex';
      resultBox.style.display = 'none';
      submitBtn.disabled = true;

      try {
        const res = await fetch('/api/seo-audit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: rawUrl })
        });

        let data = null;
        try {
          data = await res.json();
        } catch (_) {
          data = null;
        }

        if (!res.ok || !data || !data.ok) {
          const msg = (data && data.error)
            ? data.error
            : 'O servidor de análise não está disponível neste ambiente ou a URL não respondeu. Tente novamente no site publicado.';
          showErr(errorBox, msg);
          return;
        }

        renderSeoResult(data);
      } catch (_) {
        showErr(errorBox, 'Não foi possível conectar ao analisador de SEO. Verifique sua conexão ou tente novamente em instantes.');
      } finally {
        loadingBox.style.display = 'none';
        submitBtn.disabled = false;
      }
    });

    if (gateForm) {
      gateForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        hideErr(gateError);
        if (!lastResult) return;

        const email = (document.getElementById('seoLeadEmail').value || '').trim().toLowerCase();
        const whatsapp = (waInput.value || '').trim();
        const consent = document.getElementById('seoLeadLgpd').checked;

        if (!EMAIL_RE.test(email)) {
          showErr(gateError, 'Informe um e-mail válido para desbloquear a análise completa.');
          return;
        }
        if (!consent) {
          showErr(gateError, 'Confirme o consentimento LGPD para visualizar o relatório completo.');
          return;
        }

        const btn = gateForm.querySelector('button[type="submit"]');
        const originalText = btn ? btn.textContent : '';
        if (btn) {
          btn.disabled = true;
          btn.textContent = 'Liberando relatório...';
        }

        await saveLeadSafely({
          tool_type: 'seo_audit',
          email,
          whatsapp: whatsapp || null,
          target_url: lastResult.url,
          business_name: null,
          score: lastResult.score,
          summary: lastResult.summary,
          details: {
            grade: lastResult.grade,
            statusCode: lastResult.statusCode,
            ttfbMs: lastResult.ttfbMs,
            stats: lastResult.stats,
            topAlerts: lastResult.topAlerts,
            checks: lastResult.checks
          },
          lgpd_consent: true
        });

        gateWrapper.classList.remove('is-locked');
        if (btn) {
          btn.disabled = false;
          btn.textContent = originalText;
        }
      });
    }

    if (printBtn) {
      printBtn.addEventListener('click', () => window.print());
    }
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        resultBox.style.display = 'none';
        urlInput.focus();
      });
    }
  }

  /* =========================================================
     FERRAMENTA 2 — Pontuação do Perfil no Google
     ========================================================= */
  const GMN_QUESTIONS = [
    {
      id: 'verified_info',
      pillar: 'Base & Cadastro',
      title: 'Perfil verificado e cadastro 100% preenchido?',
      desc: 'Horários (incluindo feriados), telefone, endereço ou área atendida e atributos revisados.',
      maxPoints: 12,
      tip: 'Verifique e revise horários, feriados, telefone e endereço para evitar perda de clientes.'
    },
    {
      id: 'categories',
      pillar: 'Base & Cadastro',
      title: 'Categoria principal exata e categorias secundárias configuradas?',
      desc: 'A categoria principal deve representar exatamente o foco principal do negócio.',
      maxPoints: 10,
      tip: 'Revise a categoria principal e adicione categorias secundárias alinhadas aos seus serviços.'
    },
    {
      id: 'description',
      pillar: 'Base & Cadastro',
      title: 'Descrição otimizada com serviços e região atendida?',
      desc: 'Texto claro explicando o que você faz, diferenciais e bairros/cidades atendidos.',
      maxPoints: 8,
      tip: 'Escreva uma descrição objetiva citando seus principais serviços e região de atendimento.'
    },
    {
      id: 'gallery',
      pillar: 'Conteúdo & Vitrine',
      title: 'Galeria com fotos reais atualizadas com frequência?',
      desc: 'Foto da galeria = só imagem (fachada, ambiente, equipe, produtos ou serviços reais).',
      maxPoints: 10,
      tip: 'Adicione fotos reais e bem iluminadas na galeria — lembre-se: a galeria mostra.'
    },
    {
      id: 'showcase',
      pillar: 'Conteúdo & Vitrine',
      title: 'Vitrine de produtos/serviços com foto, descrição e preço?',
      desc: 'Catálogo organizado diretamente no perfil para facilitar a decisão do cliente.',
      maxPoints: 12,
      tip: 'Monte sua vitrine com foto, descrição e preço — a vitrine vende direto no perfil.'
    },
    {
      id: 'posts',
      pillar: 'Conteúdo & Vitrine',
      title: 'Atualizações/postagens frequentes com imagem, texto e botão?',
      desc: 'Posts comunicando novidades, ofertas ou serviços com chamada para ação.',
      maxPoints: 12,
      tip: 'Mantenha atualizações constantes com imagem, texto e botão — o post divulga seu negócio.'
    },
    {
      id: 'review_replies',
      pillar: 'Avaliações & Confiança',
      title: '100% das avaliações respondidas de forma personalizada?',
      desc: 'Respostas profissionais e cordiais tanto para elogios quanto para críticas.',
      maxPoints: 12,
      tip: 'Responda todas as avaliações com cuidado e sem mensagens genéricas repetidas.'
    },
    {
      id: 'review_frequency',
      pillar: 'Avaliações & Confiança',
      title: 'Recebe novas avaliações de clientes reais com frequência?',
      desc: 'Fluxo constante de comentários recentes reforça a confiança de quem compara empresas.',
      maxPoints: 10,
      tip: 'Crie uma rotina ética para pedir avaliações aos clientes satisfeitos após o atendimento.'
    },
    {
      id: 'website_link',
      pillar: 'Conversão & Destaque',
      title: 'Site rápido ou link direto (WhatsApp/cardápio) conectado ao perfil?',
      desc: 'Facilita o próximo passo de quem encontra sua empresa no Google Maps.',
      maxPoints: 8,
      tip: 'Conecte um site rápido, cardápio digital QR Code ou link direto de WhatsApp no perfil.'
    },
    {
      id: 'videos_360',
      pillar: 'Conversão & Destaque',
      title: 'Possui vídeos do espaço ou Tour Virtual 360° (Google Street View)?',
      desc: 'Ajuda o cliente a conhecer o espaço antes da visita. (Tour 360°: SP capital)',
      maxPoints: 6,
      tip: 'Publique vídeos curtos do espaço ou, se estiver em São Paulo capital, adicione um Tour Virtual 360°.'
    }
  ];

  function initGmnTool() {
    const container = document.getElementById('gmnQuestionsContainer');
    const calcBtn = document.getElementById('gmnCalcBtn');
    if (!container || !calcBtn) return;

    const answers = {};
    const bizInput = document.getElementById('gmnBusinessName');
    const cityInput = document.getElementById('gmnCity');
    const urlInput = document.getElementById('gmnProfileUrl');
    const errorBox = document.getElementById('gmnErrorBox');
    const resultBox = document.getElementById('gmnResultBox');
    const gateWrapper = document.getElementById('gmnGateWrapper');
    const gateForm = document.getElementById('gmnGateForm');
    const gateError = document.getElementById('gmnGateError');
    const waInput = document.getElementById('gmnLeadWhats');
    const progressFill = document.getElementById('gmnProgressFill');
    const progressText = document.getElementById('gmnProgressText');
    const printBtn = document.getElementById('gmnPrintBtn');
    const waLink = document.getElementById('gmnWhatsappCta');
    const resetBtn = document.getElementById('gmnResetBtn');

    applyPhoneMask(waInput);

    let lastResult = null;

    const showErr = (el, msg) => {
      if (!el) return;
      el.textContent = msg;
      el.style.display = 'block';
    };
    const hideErr = (el) => {
      if (!el) return;
      el.textContent = '';
      el.style.display = 'none';
    };

    const updateProgress = () => {
      const answered = Object.keys(answers).length;
      const total = GMN_QUESTIONS.length;
      const pct = Math.round((answered / total) * 100);
      if (progressFill) progressFill.style.width = `${pct}%`;
      if (progressText) progressText.textContent = `${answered} de ${total} perguntas respondidas`;
    };

    container.innerHTML = GMN_QUESTIONS.map((q, idx) => `
      <div class="gmn-q-card" data-qcard="${esc(q.id)}">
        <div class="gmn-q-head">
          <div>
            <span class="gmn-q-pillar">${idx + 1}. ${esc(q.pillar)}</span>
            <h3 class="gmn-q-title">${esc(q.title)}</h3>
          </div>
          <span class="gmn-q-pts">${q.maxPoints} pts</span>
        </div>
        <p class="gmn-q-desc">${esc(q.desc)}</p>
        <div class="gmn-q-options" role="group" aria-label="${esc(q.title)}">
          <button type="button" class="gmn-opt-btn" data-qid="${esc(q.id)}" data-val="sim">Sim</button>
          <button type="button" class="gmn-opt-btn" data-qid="${esc(q.id)}" data-val="parcial">Parcial</button>
          <button type="button" class="gmn-opt-btn" data-qid="${esc(q.id)}" data-val="nao">Não</button>
        </div>
      </div>
    `).join('');

    container.querySelectorAll('.gmn-opt-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const qid = btn.dataset.qid;
        const val = btn.dataset.val;
        answers[qid] = val;

        const card = container.querySelector(`[data-qcard="${qid}"]`);
        if (card) {
          card.classList.add('is-answered');
          card.querySelectorAll('.gmn-opt-btn').forEach((b) => b.classList.remove('is-selected'));
        }
        btn.classList.add('is-selected');
        updateProgress();
      });
    });

    updateProgress();

    const computeResult = () => {
      const bizName = (bizInput.value || '').trim();
      const city = (cityInput.value || '').trim();
      const profileUrl = (urlInput.value || '').trim();

      if (!bizName) {
        showErr(errorBox, 'Informe o nome da sua empresa.');
        bizInput.focus();
        return null;
      }
      if (!city) {
        showErr(errorBox, 'Informe a cidade ou bairro onde a empresa atende.');
        cityInput.focus();
        return null;
      }
      const unanswered = GMN_QUESTIONS.filter((q) => !answers[q.id]);
      if (unanswered.length > 0) {
        showErr(errorBox, `Responda todas as 10 perguntas (faltam ${unanswered.length}) para calcular sua pontuação.`);
        return null;
      }

      const pillarMap = {};
      const items = GMN_QUESTIONS.map((q) => {
        const ans = answers[q.id];
        const factor = ans === 'sim' ? 1 : ans === 'parcial' ? 0.5 : 0;
        const pts = Math.round(q.maxPoints * factor);
        if (!pillarMap[q.pillar]) pillarMap[q.pillar] = { name: q.pillar, pts: 0, max: 0 };
        pillarMap[q.pillar].pts += pts;
        pillarMap[q.pillar].max += q.maxPoints;
        return {
          id: q.id,
          pillar: q.pillar,
          label: q.title,
          answer: ans === 'sim' ? 'Sim' : ans === 'parcial' ? 'Parcial' : 'Não',
          status: ans === 'sim' ? 'ok' : ans === 'parcial' ? 'warn' : 'error',
          points: pts,
          maxPoints: q.maxPoints,
          recommendation: ans === 'sim' ? 'Excelente! Mantenha esse pilar atualizado continuamente.' : q.tip
        };
      });

      const score = Math.max(0, Math.min(100, items.reduce((s, it) => s + it.points, 0)));
      const grade = getGradeLabel(score);
      const topAlerts = [...items]
        .filter((it) => it.status !== 'ok')
        .sort((a, b) => (b.maxPoints - b.points) - (a.maxPoints - a.points))
        .slice(0, 2);

      const uniquePillars = [...new Set(topAlerts.map((a) => a.pillar))];
      const summary = uniquePillars.length > 0
        ? `Nota ${score}/100 (${grade}). Principais oportunidades: ${uniquePillars.join(' e ')}.`
        : `Nota ${score}/100 (${grade}). Perfil muito bem estruturado!`;

      return {
        bizName,
        city,
        profileUrl,
        score,
        grade,
        summary,
        pillars: Object.values(pillarMap),
        topAlerts,
        items
      };
    };

    calcBtn.addEventListener('click', () => {
      hideErr(errorBox);
      hideErr(gateError);
      const data = computeResult();
      if (!data) return;

      lastResult = data;

      applyGauge(
        document.getElementById('gmnScoreSvg'),
        document.getElementById('gmnScoreNumber'),
        data.score
      );

      const badge = document.getElementById('gmnGradeBadge');
      badge.textContent = data.grade;
      badge.className = `score-grade-badge ${gradeClass(data.score)}`;

      document.getElementById('gmnResultTitle').textContent = `${data.bizName} — ${data.city}`;
      document.getElementById('gmnResultSummary').textContent = data.summary;

      document.getElementById('gmnPillarBars').innerHTML = data.pillars.map((p) => {
        const pct = Math.round((p.pts / p.max) * 100);
        return `
          <div class="pillar-bar-item">
            <div class="pillar-bar-top">
              <span>${esc(p.name)}</span>
              <span>${pct}% (${p.pts}/${p.max})</span>
            </div>
            <div class="pillar-bar-track">
              <div class="pillar-bar-fill" style="width:${pct}%; background:${pct >= 75 ? '#4ade80' : pct >= 50 ? '#facc15' : '#f87171'};"></div>
            </div>
          </div>
        `;
      }).join('');

      const alerts = data.topAlerts.length > 0
        ? data.topAlerts
        : [{ label: 'Perfil bem equilibrado', status: 'ok', answer: 'Sim', recommendation: 'Desbloqueie abaixo para conferir o checklist completo dos 10 pilares.' }];

      document.getElementById('gmnTopAlerts').innerHTML = alerts.map((a) => `
        <div class="alert-card status-${esc(a.status)}">
          <div class="alert-head">
            <h4>${esc(a.label)}</h4>
            <span class="status-pill ${esc(a.status)}">${esc(statusLabel(a.status))}</span>
          </div>
          <div class="alert-val">Resposta: ${esc(a.answer || '')}</div>
          <p>${esc(a.recommendation)}</p>
        </div>
      `).join('');

      document.getElementById('gmnChecksList').innerHTML = data.items.map((it) => `
        <div class="check-row">
          <div>
            <h4>${esc(it.label)}</h4>
            <span class="check-val">${esc(it.pillar)} • Resposta: ${esc(it.answer)} • ${it.points}/${it.maxPoints} pts</span>
          </div>
          <span class="status-pill ${esc(it.status)}">${esc(statusLabel(it.status))}</span>
          <p>${esc(it.recommendation)}</p>
        </div>
      `).join('');

      if (waLink) {
        const msg = [
          'Olá! Fiz a Análise Gratuita do Perfil no Google no site da Orbee360.',
          `- Empresa: ${data.bizName} (${data.city})`,
          `- Pontuação: ${data.score}/100 (${data.grade})`,
          data.profileUrl ? `- Perfil: ${data.profileUrl}` : ''
        ].filter(Boolean).join('\n');
        waLink.href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
      }

      gateWrapper.classList.add('is-locked');
      resultBox.style.display = 'flex';
      resultBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    if (gateForm) {
      gateForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        hideErr(gateError);
        if (!lastResult) return;

        const email = (document.getElementById('gmnLeadEmail').value || '').trim().toLowerCase();
        const whatsapp = (waInput.value || '').trim();
        const consent = document.getElementById('gmnLeadLgpd').checked;

        if (!EMAIL_RE.test(email)) {
          showErr(gateError, 'Informe um e-mail válido para desbloquear o plano completo.');
          return;
        }
        if (!consent) {
          showErr(gateError, 'Confirme o consentimento LGPD para visualizar o diagnóstico completo.');
          return;
        }

        const btn = gateForm.querySelector('button[type="submit"]');
        const originalText = btn ? btn.textContent : '';
        if (btn) {
          btn.disabled = true;
          btn.textContent = 'Liberando diagnóstico...';
        }

        await saveLeadSafely({
          tool_type: 'gmn_score',
          email,
          whatsapp: whatsapp || null,
          target_url: lastResult.profileUrl || null,
          business_name: `${lastResult.bizName} (${lastResult.city})`,
          score: lastResult.score,
          summary: lastResult.summary,
          details: {
            grade: lastResult.grade,
            city: lastResult.city,
            pillars: lastResult.pillars,
            topAlerts: lastResult.topAlerts,
            items: lastResult.items
          },
          lgpd_consent: true
        });

        gateWrapper.classList.remove('is-locked');
        if (btn) {
          btn.disabled = false;
          btn.textContent = originalText;
        }
      });
    }

    if (printBtn) printBtn.addEventListener('click', () => window.print());
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        resultBox.style.display = 'none';
        bizInput.focus();
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    initSeoTool();
    initGmnTool();
  });
})();
