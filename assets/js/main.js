/* =========================================================
   Orbee360 — Script Principal (Vanilla JS Otimizado & Nativo)
   Sem dependências pesadas de terceiros (Zero GSAP / Zero Lenis)
   ========================================================= */
(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = window.matchMedia('(hover: hover)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  document.body.classList.add('is-loading');

  // Ano dinâmico no footer
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- 1. Marquee: Duplicação de nós para loop contínuo ---------- */
  const track = $('.marquee-track');
  if (track && track.children.length) {
    const clone = track.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    track.parentElement.appendChild(clone);
  }

  /* ---------- 2. Header Sticky & Progresso de Scroll ---------- */
  const header = $('#header');
  const progressWrap = $('.progress-wrap');
  const progressPath = progressWrap ? $('path', progressWrap) : null;
  let pathLength = 0;

  if (progressPath) {
    pathLength = progressPath.getTotalLength();
    progressPath.style.strokeDasharray = `${pathLength} ${pathLength}`;
  }

  const isReducedMotion = () => reduceMotion || document.documentElement.getAttribute('data-a11y-motion') === 'reduce';

  let ticking = false;
  const handleScroll = () => {
    const scrollY = window.scrollY || window.pageYOffset;

    // Header sticky
    if (header) {
      header.classList.toggle('sticky', scrollY > 150);
    }

    // Progresso circular e botão voltar ao topo
    if (progressWrap) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? scrollY / max : 0;
      if (progressPath) {
        progressPath.style.strokeDashoffset = pathLength - p * pathLength;
      }
      progressWrap.classList.toggle('active', scrollY > 200);
    }

    // Movimento do Big Text (ORBEE360) atrelado ao scroll do mouse
    const bigText = $('.big-text');
    if (bigText && !isReducedMotion()) {
      // Começa 60% para baixo no topo e sobe até 0% conforme rola
      // Mantém-se na posição do centro da tela a partir de ~340px de scroll
      const targetScroll = 340;
      const progress = Math.min(1, Math.max(0, scrollY / targetScroll));
      const easedProgress = 1 - Math.pow(1 - progress, 2);
      const currentOffset = (1 - easedProgress) * 60;
      bigText.style.transform = `translate3d(0, ${currentOffset.toFixed(2)}%, 0)`;
    } else if (bigText && isReducedMotion()) {
      bigText.style.transform = 'none';
    }

    // Zoom, desfoque e fade no texto "Vamos conversar" (.cta-title) ao ultrapassar o centro da tela
    if (!isReducedMotion()) {
      const screenCenter = window.innerHeight / 2;
      $$('.cta-title').forEach(ctaTitle => {
        const rect = ctaTitle.getBoundingClientRect();
        const elemCenter = rect.top + rect.height / 2;

        if (elemCenter <= screenCenter) {
          // Quando estiver no centro e continuar descendo no scroll
          const distanceFromCenter = screenCenter - elemCenter;
          const zoomRange = Math.max(280, window.innerHeight * 0.5);
          const progress = Math.min(1, Math.max(0, distanceFromCenter / zoomRange));

          const scale = 1 + Math.pow(progress, 1.25) * 1.8;
          const blur = (Math.pow(progress, 1.3) * 22).toFixed(1);
          const opacity = Math.max(0, 1 - Math.pow(progress, 1.15)).toFixed(3);

          ctaTitle.style.transform = `scale3d(${scale.toFixed(3)}, ${scale.toFixed(3)}, 1)`;
          ctaTitle.style.filter = `blur(${blur}px)`;
          ctaTitle.style.opacity = opacity;
          ctaTitle.style.pointerEvents = progress > 0.8 ? 'none' : 'auto';
        } else {
          // Antes do centro ou voltando no scroll
          ctaTitle.style.transform = 'scale3d(1, 1, 1)';
          ctaTitle.style.filter = 'blur(0px)';
          ctaTitle.style.opacity = '1';
          ctaTitle.style.pointerEvents = 'auto';
        }
      });
    }

    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(handleScroll);
      ticking = true;
    }
  }, { passive: true });
  handleScroll();

  if (progressWrap) {
    progressWrap.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- 3. Offcanvas Mobile Navigation ---------- */
  const offcanvas = $('#offcanvas');
  const overlay = $('.offcanvas-overlay');
  const toggle = $('.side-toggle');

  if (offcanvas && toggle) {
    const setMenu = (open) => {
      offcanvas.classList.toggle('open', open);
      if (overlay) overlay.classList.toggle('open', open);
      offcanvas.setAttribute('aria-hidden', String(!open));
      toggle.setAttribute('aria-expanded', String(open));
      if (open) {
        const closeBtn = $('.offcanvas-close', offcanvas);
        if (closeBtn) closeBtn.focus();
      }
    };

    toggle.addEventListener('click', () => setMenu(true));
    const closeBtn = $('.offcanvas-close', offcanvas);
    if (closeBtn) closeBtn.addEventListener('click', () => setMenu(false));
    if (overlay) overlay.addEventListener('click', () => setMenu(false));
    $$('.offcanvas a').forEach(a => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && offcanvas.classList.contains('open')) setMenu(false);
    });
  }

  /* ---------- 4. Cursor Suave "Ver projeto" ---------- */
  if (canHover) {
    const cursor = $('.cursor');
    const cursorText = $('.cursor-text');
    if (cursor && cursorText) {
      let mouseX = 0, mouseY = 0, currentX = 0, currentY = 0;
      window.addEventListener('pointermove', e => {
        mouseX = e.clientX;
        mouseY = e.clientY;
      }, { passive: true });

      const animateCursor = () => {
        currentX += (mouseX - currentX) * 0.18;
        currentY += (mouseY - currentY) * 0.18;
        cursor.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
        requestAnimationFrame(animateCursor);
      };
      animateCursor();

      $$('[data-cursor-text]').forEach(el => {
        el.addEventListener('pointerenter', () => {
          cursorText.textContent = el.dataset.cursorText;
          cursor.classList.add('active');
        });
        el.addEventListener('pointerleave', () => cursor.classList.remove('active'));
      });
    }
  }

  /* ---------- 5. IntersectionObserver Nativo (Animações CSS) ---------- */
  const initScrollAnimations = () => {
    if (reduceMotion) {
      $$('.fade-anim, .word-anim, .char-anim').forEach(el => el.classList.add('is-visible'));
      return;
    }

    // Observer para entrada de seções
    const animObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, {
      rootMargin: '0px 0px -8% 0px',
      threshold: 0.08
    });

    $$('.fade-anim, .word-anim, .char-anim').forEach(el => {
      // Se já estiver no viewport inicial, exibe imediatamente
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight) {
        el.classList.add('is-visible');
      } else {
        animObserver.observe(el);
      }
    });

    // Observer para os números na seção .facts (acender e apagar)
    const factObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        entry.target.classList.toggle('dim', !entry.isIntersecting);
      });
    }, {
      rootMargin: '-20% 0px -20% 0px',
      threshold: 0.15
    });

    $$('.fact').forEach(f => {
      f.classList.add('dim');
      factObserver.observe(f);
    });
  };

  /* ---------- 6. Física de Cápsulas (Matter.js - Somente na Home) ---------- */
  const initPhysics = () => {
    const scene = $('#clientScene');
    if (!scene || typeof window.Matter === 'undefined' || reduceMotion) return;
    const { Engine, Runner, Bodies, Composite, Mouse, MouseConstraint, Events } = Matter;
    let started = false;

    const start = () => {
      if (started) return;
      started = true;
      scene.classList.add('physics');
      const W = scene.clientWidth, H = scene.clientHeight;
      const engine = Engine.create({ gravity: { y: 1 } });
      const wall = 200;
      Composite.add(engine.world, [
        Bodies.rectangle(W / 2, H + wall / 2, W * 2, wall, { isStatic: true }),
        Bodies.rectangle(-wall / 2, H / 2, wall, H * 4, { isStatic: true }),
        Bodies.rectangle(W + wall / 2, H / 2, wall, H * 4, { isStatic: true })
      ]);

      const items = $$('.capsule', scene).map((el, i) => {
        const w = el.offsetWidth, h = el.offsetHeight;
        const body = Bodies.rectangle(
          w / 2 + Math.random() * Math.max(1, W - w), -h - i * 70, w, h,
          { chamfer: { radius: h / 2 }, restitution: 0.45, friction: 0.15, angle: (Math.random() - 0.5) * 0.6 }
        );
        Composite.add(engine.world, body);
        return { el, body, w, h };
      });

      if (canHover) {
        const mouse = Mouse.create(scene);
        ['mousewheel', 'DOMMouseScroll', 'wheel'].forEach(ev => mouse.element.removeEventListener(ev, mouse.mousewheel));
        const mc = MouseConstraint.create(engine, { mouse, constraint: { stiffness: 0.2, render: { visible: false } } });
        Composite.add(engine.world, mc);
      }

      const runner = Runner.create();
      Runner.run(runner, engine);
      Events.on(engine, 'afterUpdate', () => {
        items.forEach(({ el, body, w, h }) => {
          el.style.transform = `translate(${body.position.x - w / 2}px, ${body.position.y - h / 2}px) rotate(${body.angle}rad)`;
        });
      });
    };

    new IntersectionObserver((entries, obs) => {
      if (entries[0] && entries[0].isIntersecting) {
        start();
        obs.disconnect();
      }
    }, { threshold: 0.25 }).observe(scene);
  };

  /* ---------- 7. Máscara Telefônica & Formulários para WhatsApp ---------- */
  const applyPhoneMask = (input) => {
    input.addEventListener('input', e => {
      let v = e.target.value.replace(/\D/g, '');
      if (v.length > 11) v = v.slice(0, 11);
      if (v.length > 6) {
        e.target.value = `(${v.slice(0, 2)}) ${v.slice(2, 7)}-${v.slice(7)}`;
      } else if (v.length > 2) {
        e.target.value = `(${v.slice(0, 2)}) ${v.slice(2)}`;
      } else if (v.length > 0) {
        e.target.value = `(${v}`;
      }
    });
  };

  $$('input[type="tel"]').forEach(applyPhoneMask);

  // Formulários inline diretos da página (Hero / Seção Contato)
  $$('.direct-lead-form').forEach(leadForm => {
    leadForm.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(leadForm);
      const nome = fd.get('nome') || '';
      const empresa = fd.get('empresa') || '';
      const cidade = fd.get('cidade') || '';
      const whats = fd.get('whatsapp') || '';
      const servico = fd.get('servico') || leadForm.dataset.service || 'Site Profissional';
      const msgExtra = fd.get('mensagem') || '';

      let msg = `*Orçamento de Site — Orbee360*\n\n` +
        `- *Nome:* ${nome}\n` +
        `- *Empresa / Ramo:* ${empresa}\n`;
      if (cidade) msg += `- *Cidade:* ${cidade}\n`;
      msg += `- *WhatsApp:* ${whats}\n` +
        `- *Plano de Interesse:* ${servico}\n`;
      if (msgExtra) msg += `- *Detalhes:* ${msgExtra}\n`;
      msg += `\n_Enviado pelo site orbee360.com.br_`;

      window.open(`https://wa.me/5511995313856?text=${encodeURIComponent(msg)}`, '_blank');
      leadForm.reset();
    });
  });

  /* ---------- 8. Modal de Diagnóstico / Orçamento ---------- */
  let modalInitialized = false;
  const initModal = () => {
    if (modalInitialized) return;
    const dialog = $('#modalDiagnostico');
    if (!dialog) return;
    modalInitialized = true;

    const openModalWithPlan = (plan) => {
      if (plan) {
        const select = $('#formServico', dialog);
        if (select) {
          let matched = false;
          for (let opt of select.options) {
            if (opt.value === plan || opt.text.includes(plan)) {
              select.value = opt.value;
              matched = true;
              break;
            }
          }
          if (!matched) {
            const customOpt = document.createElement('option');
            customOpt.value = plan;
            customOpt.textContent = plan;
            customOpt.selected = true;
            select.appendChild(customOpt);
          }
        }
      }
      if (!dialog.open) {
        dialog.showModal();
      }
      const firstInput = $('input', dialog);
      if (firstInput) setTimeout(() => firstInput.focus(), 80);
    };

    // Delegação global para garantir que qualquer [data-open-modal] abra o modal imediatamente
    document.addEventListener('click', e => {
      const btn = e.target.closest('[data-open-modal]');
      if (!btn) return;
      e.preventDefault();
      openModalWithPlan(btn.dataset.plan || '');
    });

    $$('[data-close-modal]', dialog).forEach(btn => {
      btn.addEventListener('click', () => {
        if (dialog.open) dialog.close();
      });
    });

    // Fechar ao clicar fora (backdrop)
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inDialog = (
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.width + rect.left
      );
      if (!inDialog && dialog.open) dialog.close();
    });

    // Submissão do modal -> WhatsApp
    const form = $('#diagnosticoForm');
    if (form) {
      form.addEventListener('submit', e => {
        e.preventDefault();
        const fd = new FormData(form);
        const nome = fd.get('nome') || '';
        const empresa = fd.get('empresa') || '';
        const cidade = fd.get('cidade') || '';
        const whats = fd.get('whatsapp') || '';
        const servico = fd.get('servico') || '';

        const msg = `*Solicitação de Diagnóstico — Orbee360*\n\n` +
          `- *Nome:* ${nome}\n` +
          `- *Empresa:* ${empresa}\n` +
          `- *Cidade/Bairro:* ${cidade}\n` +
          `- *WhatsApp:* ${whats}\n` +
          `- *Objetivo:* ${servico}\n\n` +
          `_Enviado pelo site orbee360.com.br_`;

        window.open(`https://wa.me/5511995313856?text=${encodeURIComponent(msg)}`, '_blank');
        form.reset();
        if (dialog.open) dialog.close();
      });
    }
  };

  // Inicializa o modal imediatamente sem depender do preloader/window.load
  initModal();

  /* ---------- 9. Preloader Cinematográfico (Abertura de Portas) ---------- */
  let preloaderFinished = false;
  const finishLoading = () => {
    if (preloaderFinished) return;
    preloaderFinished = true;
    const pre = $('#preloader');
    if (pre) {
      pre.classList.add('loaded');
      setTimeout(() => {
        if (pre.parentNode) pre.remove();
      }, 1200);
    }
    document.body.classList.remove('is-loading');

    // Iniciar animações de scroll e componentes
    initScrollAnimations();
    initPhysics();
    initModal();
    initConciergeChat();
  };

  /* ---------- 10. Chat Concierge (Especialista Online + Ponte WhatsApp + Filtro) ---------- */
  const initConciergeChat = () => {
    const waFloat = $('.whatsapp-float');
    if (!waFloat || $('.orbee-chat')) return;

    const WA_NUMBER = '5511995313856';
    const STORAGE_SHOWN = 'orbee_chat_auto_shown';
    const STORAGE_DISMISSED = 'orbee_chat_dismissed';

    const SERVICES = [
      {
        id: 'gmn',
        label: 'Google Meu Negócio',
        name: 'Google Meu Negócio',
        summary: 'Melhoramos o posicionamento da sua empresa nas <strong>buscas do Google e no Google Maps</strong>. Análise completa: <strong>R$ 140</strong> (único, com cartilha). Otimização completa: <strong>R$ 350</strong> (2–3 dias úteis). Gestão mensal: Avaliações <strong>R$ 190/mês</strong>, Essencial <strong>R$ 350/mês</strong> (sem postagens) e Completo <strong>R$ 500/mês</strong> (3 atualizações/dia + vitrine + SEO do site).'
      },
      {
        id: 'sites',
        label: 'Sites & Cardápio QR Code',
        name: 'Sites e Cardápio Digital',
        summary: 'Sites sob medida: <strong>Básico a partir de R$ 650</strong>, <strong>Padrão/Institucional R$ 1.300</strong> e <strong>Premium R$ 2.600</strong> (loja virtual e redesign sob consulta). Manutenção técnica: <strong>R$ 200/mês</strong>. Cardápio Digital com QR Code: <strong>R$ 300 + R$ 90/mês</strong> (atualizado pela Orbee360) ou <strong>R$ 650</strong> (cliente atualiza sozinho).'
      },
      {
        id: 'seo',
        label: 'SEO Local',
        name: 'SEO Local',
        summary: 'Otimização orgânica para buscas da sua cidade: <strong>Diagnóstico de SEO Local R$ 190</strong> (único), <strong>Essencial R$ 350/mês</strong> e <strong>Completo R$ 500/mês</strong>. Atendimento remoto para todo o Brasil.'
      },
      {
        id: 'avaliacoes',
        label: 'Gestão de Avaliações',
        name: 'Gestão de Avaliações',
        summary: 'Respostas profissionais às avaliações novas e estratégia para pedir avaliações aos clientes: <strong>R$ 190/mês</strong> (só avaliações), ou incluído nos planos <strong>Essencial (R$ 350/mês)</strong> e <strong>Completo (R$ 500/mês)</strong> do Perfil no Google.'
      },
      {
        id: 'tour360',
        label: 'Tour Virtual 360° (SP)',
        name: 'Tour Virtual 360°',
        summary: '<strong>R$ 650 por unidade</strong> (ou 2 unidades por <strong>R$ 550 cada — R$ 1.100</strong>). Exclusivo para <strong>São Paulo capital</strong>. Sessão de 20–30 min, entrega em até 1 semana com fotos, 2 vídeos, análise do perfil e Drive por 1 ano.'
      },
      {
        id: 'ads',
        label: 'Google Ads / Tráfego Pago',
        name: 'Google Ads / Tráfego Pago',
        summary: 'Campanha curta ou sazonal com <strong>setup de R$ 300</strong> ou gestão contínua de <strong>R$ 350 a R$ 500/mês</strong>. A verba de mídia é separada, paga diretamente ao Google.'
      }
    ];

    const PAGE_LABELS = {
      'index.html': 'Início',
      'google-meu-negocio.html': 'Google Meu Negócio',
      'sites-alta-conversao.html': 'Sites de Alta Conversão',
      'seo-local.html': 'SEO Local',
      'gestao-de-avaliacoes.html': 'Gestão de Avaliações',
      'tour-virtual-360.html': 'Tour Virtual 360°',
      'analise-seo.html': 'Análise de SEO Gratuita',
      'analise-perfil-google.html': 'Pontuação do Perfil no Google',
      'politica-de-privacidade.html': 'Política de Privacidade'
    };

    const getPageLabel = () => {
      const file = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
      return PAGE_LABELS[file] || 'Site Orbee360';
    };

    const getGreeting = () => {
      const h = new Date().getHours();
      if (h >= 5 && h < 12) return 'Bom dia';
      if (h >= 12 && h < 18) return 'Boa tarde';
      return 'Boa noite';
    };

    const buildWaUrl = (userMessage = '') => {
      const subject = selectedService || 'Atendimento / Diagnóstico';
      const lines = [
        'Olá! Vim pelo chat do site da Orbee360.',
        '',
        `- *Assunto:* ${subject}`,
        `- *Página:* ${getPageLabel()}`
      ];
      if (userMessage) {
        lines.push(`- *Mensagem:* ${userMessage}`);
      }
      return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
    };

    const stripAccents = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const toLeetDecoded = (s) => s
      .replace(/0/g, 'o')
      .replace(/1/g, 'i')
      .replace(/3/g, 'e')
      .replace(/4/g, 'a')
      .replace(/5/g, 's')
      .replace(/7/g, 't')
      .replace(/@/g, 'a')
      .replace(/\$/g, 's');
    const collapseRepeats = (s) => s.replace(/(.)\1{2,}/g, '$1');

    // Filtro inteligente em 3 camadas: (1) Baixo calão, (2) Spam/inválido, (3) Fora de escopo
    const PROFANITY_RE = /\b(porr+a|caralh+o|krl|c[uú]z?a?o|p[uú]t[ao]s?|pqp|fdp|filh[ao]\s+da\s+puta|merd+a|bost+a|arrombad[oa]s?|otari[oa]s?|babac+a|imbe+cil|cretin+o|idiot+a|desgrac+a|vai\s+se\s+foder|vsf|vtnc|tnc|tomar\s+no\s+cu|fod[ae]-?se|foder|fodid[oa]|bucet+a|xoxot+a|pau\s+no\s+cu|piroca|punhet+a|cacete|corno|vagabund[ao]|piranha|biscat+e|viad+o|bich+a|fuck\w*|shit\w*|bitch\w*|asshole\w*)\b/i;

    const SPAM_RE = /(https?:\/\/|www\.|bit\.ly|tinyurl\.com|t\.me\/|wa\.me\/|tigrinho|cassin+o|casin+o|blaze|pix\s+premiado|ganhe\s+dinheiro\s+facil|renda\s+extra\s+garantida|forex|cripto\s+garantid|aposta\s+esportiva)/i;

    const ON_TOPIC_RE = /\b(site|sites|google|maps|gmn|perfil|seo|avaliac\w*|estrela\w*|reputac\w*|tour|360|street\s*view|cardapio|qr\s*code|ads|manutencao|vitrine|galeria|postagem|postagens|orcamento|preco|valor|valores|plano|planos|empresa|negocio|loja|clinica|consultorio|restaurante|barbearia|salao|academia|oficina|escritorio|advogad\w*|dentist\w*|medic\w*|arquitet\w*|agencia|cliente\w*|venda\w*|whatsapp|landing|pagina\w*|redesign|diagnostico|divulgar|aparecer|ranque\w*|busca\w*|trafego|anuncio\w*|lead\w*|contato|ajud\w*|servic\w*|duvida\w*|falar|atendimento|especialista|contrat\w*|quanto\s+custa|quero|preciso|gostaria|tenho\s+um)\b/i;

    const OFF_TOPIC_RE = /\b(receita|bolo|brigadeiro|feijoada|macarrao|pizza\s+caseira|futebol|flamengo|corinthians|palmeiras|sao\s+paulo\s+fc|brasileirao|copa\s+do\s+mundo|loteria|mega[\s-]?sena|jogo\s+do\s+bicho|bet365|dever\s+de\s+casa|enem|redacao|trabalho\s+escolar|resumo\s+de\s+livro|equacao|bhaskara|politica|eleicao|eleicoes|presidente|deputado|partido|piada|namorar|namorad\w*|horoscopo|signo|emprestimo|financiamento|curriculo|vaga\s+de\s+emprego|vendo\s+carro|vendo\s+moto|alugo\s+apartamento|previsao\s+do\s+tempo|clima\s+hoje)\b/i;

    const analyzeMessage = (raw) => {
      const trimmed = raw.trim();
      const plain = stripAccents(trimmed);
      const leet = toLeetDecoded(plain);
      const decoded = collapseRepeats(leet);
      const decodedDouble = leet.replace(/(.)\1{2,}/g, '$1$1');
      const compact = plain.replace(/[^a-z0-9]/g, '');

      // Camada 1: Baixo calão / ofensas (limites de palavra para evitar falsos positivos)
      if (PROFANITY_RE.test(plain) || PROFANITY_RE.test(decoded) || PROFANITY_RE.test(decodedDouble)) {
        return 'profanity';
      }

      // Camada 2: Spam, links suspeitos ou texto sem sentido
      const lettersOnly = plain.replace(/[^a-z]/g, '');
      const isRepeatedChars = lettersOnly.length >= 4 && /^([a-z])\1+$/.test(lettersOnly);
      const isLaughSpam = /^(k|h|a|e|r|s){4,}$/.test(lettersOnly) && /(kk|hh|rs|haha|hehe|kaka)/.test(lettersOnly);
      const hasLongConsonantRun = /[bcdfghjklmnpqrstvwxyz]{7,}/.test(plain);

      if (
        trimmed.length < 3 ||
        lettersOnly.length < 2 ||
        compact.length < 3 ||
        isRepeatedChars ||
        isLaughSpam ||
        hasLongConsonantRun ||
        SPAM_RE.test(plain)
      ) {
        return 'invalid';
      }

      // Camada 3: Assunto fora do escopo (só bloqueia se NÃO tiver termos dos nossos serviços)
      if (!ON_TOPIC_RE.test(plain) && OFF_TOPIC_RE.test(plain)) {
        return 'off_topic';
      }

      return 'ok';
    };

    // Estado interno
    let isOpen = false;
    let initialized = false;
    let selectedService = null;
    let scrollSteps = 0;
    let lastStepY = window.scrollY || window.pageYOffset || 0;
    let lastStepTime = 0;

    // Badge de não lido no botão flutuante
    const unreadBadge = document.createElement('span');
    unreadBadge.className = 'whatsapp-unread-badge';
    unreadBadge.setAttribute('aria-hidden', 'true');
    unreadBadge.textContent = '1';
    waFloat.appendChild(unreadBadge);

    // Teaser discreto (exibido no mobile)
    const teaser = document.createElement('div');
    teaser.className = 'whatsapp-teaser';
    teaser.setAttribute('role', 'status');
    teaser.innerHTML = `
      <button type="button" class="whatsapp-teaser-btn">
        <strong>Especialista Orbee360</strong><br>
        ${getGreeting()}! Posso ajudar? 👋
      </button>
      <button type="button" class="whatsapp-teaser-close" aria-label="Fechar aviso">✕</button>
    `;
    document.body.appendChild(teaser);

    // Janela do Chat
    const chat = document.createElement('aside');
    chat.className = 'orbee-chat';
    chat.id = 'orbeeChat';
    chat.setAttribute('role', 'dialog');
    chat.setAttribute('aria-label', 'Chat com especialista da Orbee360');
    chat.setAttribute('aria-hidden', 'true');
    chat.innerHTML = `
      <div class="orbee-chat-head">
        <div class="orbee-chat-identity">
          <span class="orbee-chat-avatar" aria-hidden="true"></span>
          <div class="orbee-chat-meta">
            <strong>Especialista Orbee360</strong>
            <span class="orbee-chat-status">Online agora</span>
          </div>
        </div>
        <button type="button" class="orbee-chat-close" aria-label="Fechar chat">✕</button>
      </div>
      <div class="orbee-chat-body" id="orbeeChatBody"></div>
      <form class="orbee-chat-form" id="orbeeChatForm" autocomplete="off">
        <input
          type="text"
          class="orbee-chat-input"
          id="orbeeChatInput"
          placeholder="Digite como podemos ajudar..."
          maxlength="350"
          aria-label="Digite sua mensagem"
        >
        <button type="submit" class="orbee-chat-send" aria-label="Enviar mensagem">➔</button>
      </form>
    `;
    document.body.appendChild(chat);

    const body = $('#orbeeChatBody', chat);
    const form = $('#orbeeChatForm', chat);
    const input = $('#orbeeChatInput', chat);
    const closeBtn = $('.orbee-chat-close', chat);
    const statusEl = $('.orbee-chat-status', chat);
    const teaserBtn = $('.whatsapp-teaser-btn', teaser);
    const teaserClose = $('.whatsapp-teaser-close', teaser);

    const scrollToBottom = () => {
      body.scrollTop = body.scrollHeight;
    };

    const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    const organicMs = (base) => Math.max(200, base + Math.round((Math.random() - 0.5) * 200));

    let botQueue = Promise.resolve();
    const enqueueBotSequence = (steps) => {
      botQueue = botQueue.then(async () => {
        try {
          for (const step of steps) {
            const preDelay = step.preDelay ?? 280;
            const typingMs = step.typingMs ?? 1000;
            if (preDelay > 0) await wait(preDelay);

            let typing = null;
            if (typingMs > 0) {
              if (statusEl) statusEl.textContent = 'Digitando...';
              typing = document.createElement('div');
              typing.className = 'chat-typing';
              typing.setAttribute('aria-label', 'Digitando...');
              typing.innerHTML = '<span></span><span></span><span></span>';
              body.appendChild(typing);
              scrollToBottom();
              await wait(organicMs(typingMs));
              if (typing.parentNode) typing.remove();
            }

            step.action();
            scrollToBottom();
          }
        } finally {
          if (statusEl) statusEl.textContent = 'Online agora';
        }
      });
      return botQueue;
    };

    const addBotHtml = (html, extraClass = '') => {
      const msg = document.createElement('div');
      msg.className = `chat-msg bot${extraClass ? ' ' + extraClass : ''}`;
      msg.innerHTML = html;
      body.appendChild(msg);
      scrollToBottom();
      return msg;
    };

    const addUserText = (text) => {
      const msg = document.createElement('div');
      msg.className = 'chat-msg user';
      msg.textContent = text;
      body.appendChild(msg);
      scrollToBottom();
      return msg;
    };

    const renderServiceChips = () => {
      const wrap = document.createElement('div');
      wrap.className = 'chat-chips';
      SERVICES.forEach((srv) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'chat-chip';
        btn.textContent = srv.label;
        btn.addEventListener('click', () => handleServiceClick(srv, wrap));
        wrap.appendChild(btn);
      });
      body.appendChild(wrap);
      scrollToBottom();
    };

    const renderWhatsAppCta = (label, url, includeBack = false) => {
      const wrap = document.createElement('div');
      wrap.className = 'chat-wa-wrap';

      const a = document.createElement('a');
      a.className = 'chat-wa-cta';
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = label;
      wrap.appendChild(a);

      if (includeBack) {
        const back = document.createElement('button');
        back.type = 'button';
        back.className = 'chat-chip secondary';
        back.textContent = '↩ Ver outros serviços';
        back.addEventListener('click', () => {
          selectedService = null;
          addUserText('Ver outros serviços');
          enqueueBotSequence([
            {
              preDelay: 280,
              typingMs: 850,
              action: () => {
                addBotHtml('Claro! Sobre qual outra solução da <strong>Orbee360</strong> você quer saber mais?');
                renderServiceChips();
              }
            }
          ]);
        });
        wrap.appendChild(back);
      }

      body.appendChild(wrap);
      scrollToBottom();
    };

    const handleServiceClick = (srv, chipsWrap) => {
      if (chipsWrap && chipsWrap.parentNode) {
        chipsWrap.remove();
      }
      selectedService = srv.name;
      addUserText(srv.name);
      enqueueBotSequence([
        {
          preDelay: 350,
          typingMs: 1250,
          action: () => {
            addBotHtml(srv.summary);
          }
        },
        {
          preDelay: 300,
          typingMs: 950,
          action: () => {
            addBotHtml('Quer conversar direto com o especialista no <strong>WhatsApp</strong> sobre isso, ou prefere me contar rapidinho o que você precisa aqui abaixo?');
            renderWhatsAppCta('💬 Falar no WhatsApp sobre isso ➔', buildWaUrl(), true);
          }
        }
      ]);
    };

    const startConversation = () => {
      if (initialized) return;
      initialized = true;
      enqueueBotSequence([
        {
          preDelay: 250,
          typingMs: 0,
          action: () => {
            addBotHtml(`${getGreeting()}! 👋 Tudo bem?`);
          }
        },
        {
          preDelay: 320,
          typingMs: 1150,
          action: () => {
            addBotHtml('Sou da equipe de especialistas da <strong>Orbee360</strong>. Ajudamos empresas a melhorar seu posicionamento no Google e no Google Maps para atrair mais clientes todos os dias.');
          }
        },
        {
          preDelay: 280,
          typingMs: 950,
          action: () => {
            addBotHtml('Como posso ajudar o seu negócio hoje? Escolha um serviço abaixo ou me escreva direto:');
            renderServiceChips();
          }
        }
      ]);
    };

    const hideTeaser = () => {
      teaser.classList.remove('is-visible');
      unreadBadge.classList.remove('is-visible');
    };

    const openChat = () => {
      hideTeaser();
      isOpen = true;
      chat.classList.add('is-open');
      chat.setAttribute('aria-hidden', 'false');
      startConversation();
    };

    const closeChat = (markDismissed = true) => {
      isOpen = false;
      chat.classList.remove('is-open');
      chat.setAttribute('aria-hidden', 'true');
      if (markDismissed) {
        try { sessionStorage.setItem(STORAGE_DISMISSED, '1'); } catch (_) {}
      }
    };

    // Intercepta clique do botão flutuante verde para abrir/fechar o chat
    waFloat.addEventListener('click', (e) => {
      e.preventDefault();
      if (isOpen) {
        closeChat(true);
      } else {
        openChat();
      }
    });

    closeBtn.addEventListener('click', () => closeChat(true));
    teaserBtn.addEventListener('click', () => openChat());
    teaserClose.addEventListener('click', () => {
      hideTeaser();
      try { sessionStorage.setItem(STORAGE_DISMISSED, '1'); } catch (_) {}
    });

    // Fecha com ESC
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen) closeChat(true);
    });

    // Envio de mensagem digitada com filtro em 3 camadas + ponte WhatsApp (Opção 1)
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) return;
      input.value = '';

      addUserText(text);
      const status = analyzeMessage(text);

      if (status === 'profanity') {
        enqueueBotSequence([
          {
            preDelay: 320,
            typingMs: 950,
            action: () => {
              addBotHtml('Por aqui atendemos apenas com respeito e foco nos serviços da <strong>Orbee360</strong>. Quando quiser falar sobre Google Meu Negócio, sites ou SEO, é só escolher uma opção abaixo.', 'notice');
              renderServiceChips();
            }
          }
        ]);
        return;
      }

      if (status === 'invalid') {
        enqueueBotSequence([
          {
            preDelay: 320,
            typingMs: 950,
            action: () => {
              addBotHtml('Não consegui entender sua mensagem. 😅 Pode escrever em poucas palavras como podemos ajudar sua empresa ou escolher um dos serviços abaixo?', 'notice');
              renderServiceChips();
            }
          }
        ]);
        return;
      }

      if (status === 'off_topic') {
        enqueueBotSequence([
          {
            preDelay: 320,
            typingMs: 950,
            action: () => {
              addBotHtml('Eu ajudo especificamente com <strong>Google Meu Negócio, Sites de Alta Conversão, SEO Local, Reputação e Tour Virtual 360°</strong>. Se quiser alavancar sua empresa no Google, escolha uma opção abaixo:', 'notice');
              renderServiceChips();
            }
          }
        ]);
        return;
      }

      // Opção 1: Ponte Direta Inteligente para o WhatsApp
      enqueueBotSequence([
        {
          preDelay: 400,
          typingMs: 1150,
          action: () => {
            addBotHtml('Perfeito, entendi o que você precisa! 😊');
          }
        },
        {
          preDelay: 280,
          typingMs: 1150,
          action: () => {
            addBotHtml('Para te passar uma análise certeira e valores sob medida, vou te conectar agora direto com o nosso especialista no <strong>WhatsApp</strong> — já deixei o resumo pronto lá para você não precisar repetir nada! 👇');
            renderWhatsAppCta('💬 Continuar no WhatsApp ➔', buildWaUrl(text), false);
          }
        }
      ]);
    });

    // Gatilho automático após 2 rolagens para baixo (1 vez por sessão)
    const isModalOpen = () => {
      const dlg = $('#modalDiagnostico');
      return Boolean(dlg && dlg.open);
    };

    const onChatScroll = () => {
      try {
        if (sessionStorage.getItem(STORAGE_SHOWN) === '1' || sessionStorage.getItem(STORAGE_DISMISSED) === '1') {
          window.removeEventListener('scroll', onChatScroll);
          return;
        }
      } catch (_) {}

      const y = window.scrollY || window.pageYOffset || 0;
      const now = Date.now();

      if (y - lastStepY >= 120 && now - lastStepTime >= 250) {
        scrollSteps += 1;
        lastStepY = y;
        lastStepTime = now;
      } else if (y < lastStepY) {
        lastStepY = y;
      }

      if (scrollSteps >= 2 && !isOpen && !isModalOpen()) {
        window.removeEventListener('scroll', onChatScroll);
        try { sessionStorage.setItem(STORAGE_SHOWN, '1'); } catch (_) {}

        if (window.innerWidth > 767) {
          openChat();
        } else {
          unreadBadge.classList.add('is-visible');
          teaser.classList.add('is-visible');
        }
      }
    };

    window.addEventListener('scroll', onChatScroll, { passive: true });
  };

  /* ---------- Acessibilidade Visual (Alto Contraste & Baixa Visão) ---------- */
  const initAccessibilityWidget = () => {
    const STORAGE_KEY = 'orbee360_a11y_prefs';
    const FONT_SCALES = [100, 115, 130, 145];
    const DEFAULT_PREFS = {
      contrast: 'default', // 'default' | 'high-dark' | 'high-light'
      fontScale: 100,
      spacing: 'default',  // 'default' | 'wide'
      highlightLinks: false,
      reduceMotion: false
    };

    const loadPrefs = () => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return { ...DEFAULT_PREFS };
        const parsed = JSON.parse(raw);
        return {
          contrast: ['default', 'high-dark', 'high-light'].includes(parsed.contrast) ? parsed.contrast : 'default',
          fontScale: FONT_SCALES.includes(Number(parsed.fontScale)) ? Number(parsed.fontScale) : 100,
          spacing: parsed.spacing === 'wide' ? 'wide' : 'default',
          highlightLinks: Boolean(parsed.highlightLinks),
          reduceMotion: Boolean(parsed.reduceMotion)
        };
      } catch (_) {
        return { ...DEFAULT_PREFS };
      }
    };

    const savePrefs = (prefs) => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
      } catch (_) {}
    };

    let prefs = loadPrefs();

    const applyAttrs = (p) => {
      const root = document.documentElement;
      if (p.contrast !== 'default') root.setAttribute('data-a11y-contrast', p.contrast);
      else root.removeAttribute('data-a11y-contrast');

      if (p.fontScale !== 100) root.setAttribute('data-a11y-font', String(p.fontScale));
      else root.removeAttribute('data-a11y-font');

      if (p.spacing === 'wide') root.setAttribute('data-a11y-spacing', 'wide');
      else root.removeAttribute('data-a11y-spacing');

      if (p.highlightLinks) root.setAttribute('data-a11y-links', 'highlight');
      else root.removeAttribute('data-a11y-links');

      if (p.reduceMotion) {
        root.setAttribute('data-a11y-motion', 'reduce');
        $$('.cta-title').forEach(el => {
          el.style.transform = 'none';
          el.style.filter = 'none';
          el.style.opacity = '1';
          el.style.pointerEvents = 'auto';
        });
      } else {
        root.removeAttribute('data-a11y-motion');
      }
    };

    // Aplica imediatamente para evitar flash visual
    applyAttrs(prefs);

    if (document.getElementById('orbeeA11yFab')) return;

    // Skip link para navegação por teclado
    const mainTarget = $('main') || $('section');
    if (mainTarget) {
      if (!mainTarget.id) mainTarget.id = 'main-content';
      if (!mainTarget.hasAttribute('tabindex')) mainTarget.setAttribute('tabindex', '-1');
      if (!$('.skip-link')) {
        const skip = document.createElement('a');
        skip.href = `#${mainTarget.id}`;
        skip.className = 'skip-link';
        skip.textContent = 'Pular para o conteúdo principal';
        document.body.prepend(skip);
      }
    }

    const fab = document.createElement('button');
    fab.type = 'button';
    fab.id = 'orbeeA11yFab';
    fab.className = 'a11y-fab';
    fab.setAttribute('aria-label', 'Acessibilidade e alto contraste');
    fab.setAttribute('aria-expanded', 'false');
    fab.setAttribute('aria-controls', 'orbeeA11yPanel');
    fab.innerHTML = `
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="10"></circle>
        <path d="M12 2a10 10 0 0 1 0 20V2z" fill="currentColor" stroke="none"></path>
      </svg>
    `;

    const panel = document.createElement('div');
    panel.id = 'orbeeA11yPanel';
    panel.className = 'a11y-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'false');
    panel.setAttribute('aria-labelledby', 'orbeeA11yTitle');
    panel.hidden = true;
    panel.innerHTML = `
      <div class="a11y-panel-head">
        <div>
          <h2 id="orbeeA11yTitle" class="a11y-panel-title">Acessibilidade Visual</h2>
          <p class="a11y-panel-sub">Ajuste contraste e leitura</p>
        </div>
        <button type="button" class="a11y-close" id="orbeeA11yClose" aria-label="Fechar painel de acessibilidade">✕</button>
      </div>

      <button type="button" class="a11y-lowvision-btn" id="orbeeA11yLowVision" aria-pressed="false">
        <span class="a11y-lv-label">
          <strong>Modo Baixa Visão</strong>
          <span>Contraste + texto 130% + leitura ampla</span>
        </span>
        <span class="a11y-lv-state" id="orbeeA11yLvState">Ativar</span>
      </button>

      <div class="a11y-group">
        <span class="a11y-group-label" id="orbeeContrastLabel">Contraste</span>
        <div class="a11y-segmented" role="group" aria-labelledby="orbeeContrastLabel">
          <button type="button" class="a11y-seg-btn" data-a11y-set-contrast="default" aria-pressed="true">Padrão</button>
          <button type="button" class="a11y-seg-btn" data-a11y-set-contrast="high-dark" aria-pressed="false">Alto Escuro</button>
          <button type="button" class="a11y-seg-btn" data-a11y-set-contrast="high-light" aria-pressed="false">Alto Claro</button>
        </div>
      </div>

      <div class="a11y-group">
        <span class="a11y-group-label" id="orbeeFontLabel">Tamanho do texto</span>
        <div class="a11y-font-row" role="group" aria-labelledby="orbeeFontLabel">
          <button type="button" class="a11y-step-btn" id="orbeeA11yFontDec" aria-label="Diminuir tamanho do texto">A−</button>
          <span class="a11y-font-value" id="orbeeA11yFontVal" aria-live="polite">100%</span>
          <button type="button" class="a11y-step-btn" id="orbeeA11yFontInc" aria-label="Aumentar tamanho do texto">A+</button>
        </div>
      </div>

      <div class="a11y-toggles">
        <button type="button" class="a11y-toggle-btn" id="orbeeA11ySpacing" aria-pressed="false">
          <span>Espaçamento amplo de leitura</span>
          <span class="a11y-pill">Off</span>
        </button>
        <button type="button" class="a11y-toggle-btn" id="orbeeA11yLinks" aria-pressed="false">
          <span>Destacar links e botões</span>
          <span class="a11y-pill">Off</span>
        </button>
        <button type="button" class="a11y-toggle-btn" id="orbeeA11yMotion" aria-pressed="false">
          <span>Pausar animações</span>
          <span class="a11y-pill">Off</span>
        </button>
      </div>

      <button type="button" class="a11y-reset-btn" id="orbeeA11yReset">Restaurar padrão</button>
      <div class="sr-only" id="orbeeA11yAnnouncer" aria-live="polite"></div>
    `;

    document.body.appendChild(fab);
    document.body.appendChild(panel);

    const closeBtn = $('#orbeeA11yClose', panel);
    const lowVisionBtn = $('#orbeeA11yLowVision', panel);
    const lvState = $('#orbeeA11yLvState', panel);
    const fontDec = $('#orbeeA11yFontDec', panel);
    const fontInc = $('#orbeeA11yFontInc', panel);
    const fontVal = $('#orbeeA11yFontVal', panel);
    const spacingBtn = $('#orbeeA11ySpacing', panel);
    const linksBtn = $('#orbeeA11yLinks', panel);
    const motionBtn = $('#orbeeA11yMotion', panel);
    const resetBtn = $('#orbeeA11yReset', panel);
    const announcer = $('#orbeeA11yAnnouncer', panel);

    const announce = (msg) => {
      if (!announcer) return;
      announcer.textContent = '';
      setTimeout(() => { announcer.textContent = msg; }, 40);
    };

    const isLowVisionOn = () => (
      prefs.contrast !== 'default' &&
      prefs.fontScale >= 130 &&
      prefs.spacing === 'wide' &&
      prefs.highlightLinks &&
      prefs.reduceMotion
    );

    const hasAnyActive = () => (
      prefs.contrast !== 'default' ||
      prefs.fontScale !== 100 ||
      prefs.spacing === 'wide' ||
      prefs.highlightLinks ||
      prefs.reduceMotion
    );

    const syncUI = () => {
      fab.classList.toggle('has-active', hasAnyActive());
      const lv = isLowVisionOn();
      lowVisionBtn.setAttribute('aria-pressed', String(lv));
      lowVisionBtn.classList.toggle('is-active', lv);
      lvState.textContent = lv ? 'Ativo' : 'Ativar';

      $$('[data-a11y-set-contrast]', panel).forEach(btn => {
        const active = btn.getAttribute('data-a11y-set-contrast') === prefs.contrast;
        btn.setAttribute('aria-pressed', String(active));
        btn.classList.toggle('is-active', active);
      });

      fontVal.textContent = `${prefs.fontScale}%`;
      const idx = FONT_SCALES.indexOf(prefs.fontScale);
      fontDec.disabled = idx <= 0;
      fontInc.disabled = idx >= FONT_SCALES.length - 1;

      const setToggle = (btn, active) => {
        btn.setAttribute('aria-pressed', String(active));
        btn.classList.toggle('is-active', active);
        const pill = $('.a11y-pill', btn);
        if (pill) pill.textContent = active ? 'On' : 'Off';
      };

      setToggle(spacingBtn, prefs.spacing === 'wide');
      setToggle(linksBtn, prefs.highlightLinks);
      setToggle(motionBtn, prefs.reduceMotion);
    };

    const updatePrefs = (patch, announcement) => {
      prefs = { ...prefs, ...patch };
      applyAttrs(prefs);
      savePrefs(prefs);
      syncUI();
      if (announcement) announce(announcement);
    };

    const setOpen = (open) => {
      panel.hidden = !open;
      fab.setAttribute('aria-expanded', String(open));
      if (open) {
        lowVisionBtn.focus();
      }
    };

    fab.addEventListener('click', (e) => {
      e.stopPropagation();
      setOpen(panel.hidden);
    });
    closeBtn.addEventListener('click', () => {
      setOpen(false);
      fab.focus();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !panel.hidden) {
        setOpen(false);
        fab.focus();
      }
    });

    document.addEventListener('click', (e) => {
      if (!panel.hidden && !panel.contains(e.target) && !fab.contains(e.target)) {
        setOpen(false);
      }
    });

    lowVisionBtn.addEventListener('click', () => {
      if (isLowVisionOn()) {
        updatePrefs({ ...DEFAULT_PREFS }, 'Modo Baixa Visão desativado. Visual padrão restaurado.');
      } else {
        updatePrefs({
          contrast: prefs.contrast === 'high-light' ? 'high-light' : 'high-dark',
          fontScale: 130,
          spacing: 'wide',
          highlightLinks: true,
          reduceMotion: true
        }, 'Modo Baixa Visão ativado: alto contraste, texto em 130%, espaçamento amplo e animações pausadas.');
      }
    });

    $$('[data-a11y-set-contrast]', panel).forEach(btn => {
      btn.addEventListener('click', () => {
        const val = btn.getAttribute('data-a11y-set-contrast');
        const label = val === 'high-dark' ? 'Alto contraste escuro ativado.' : (val === 'high-light' ? 'Alto contraste claro ativado.' : 'Contraste padrão restaurado.');
        updatePrefs({ contrast: val }, label);
      });
    });

    fontDec.addEventListener('click', () => {
      const idx = FONT_SCALES.indexOf(prefs.fontScale);
      if (idx > 0) {
        const next = FONT_SCALES[idx - 1];
        updatePrefs({ fontScale: next }, `Tamanho do texto ajustado para ${next}%.`);
      }
    });

    fontInc.addEventListener('click', () => {
      const idx = FONT_SCALES.indexOf(prefs.fontScale);
      if (idx < FONT_SCALES.length - 1) {
        const next = FONT_SCALES[idx + 1];
        updatePrefs({ fontScale: next }, `Tamanho do texto ajustado para ${next}%.`);
      }
    });

    spacingBtn.addEventListener('click', () => {
      const next = prefs.spacing === 'wide' ? 'default' : 'wide';
      updatePrefs({ spacing: next }, next === 'wide' ? 'Espaçamento amplo ativado.' : 'Espaçamento padrão restaurado.');
    });

    linksBtn.addEventListener('click', () => {
      const next = !prefs.highlightLinks;
      updatePrefs({ highlightLinks: next }, next ? 'Destaque de links e botões ativado.' : 'Destaque de links desativado.');
    });

    motionBtn.addEventListener('click', () => {
      const next = !prefs.reduceMotion;
      updatePrefs({ reduceMotion: next }, next ? 'Animações pausadas.' : 'Animações reativadas.');
    });

    resetBtn.addEventListener('click', () => {
      updatePrefs({ ...DEFAULT_PREFS }, 'Preferências de acessibilidade restauradas para o padrão.');
    });

    syncUI();
  };

  initAccessibilityWidget();

  // Garante o tempo ideal de percepção da abertura das portas ao carregar ou mudar de página
  if (document.readyState === 'complete') {
    setTimeout(finishLoading, 180);
  } else {
    window.addEventListener('load', () => setTimeout(finishLoading, 180), { once: true });
  }
  // Garantia de segurança para nunca travar a tela
  setTimeout(finishLoading, 2500);
})();
