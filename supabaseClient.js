/**
 * Orbee 360 - Supabase Client Configuration & Utilities
 * Connects the website and dashboard to the Supabase Cloud Backend
 * Project: orbee360@gmail.com's Project (wxmollyrruawhnafgmyo)
 */

(function (root, factory) {
  if (typeof define === 'function' && define.amd) {
    define([], factory);
  } else if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.OrbeeSupabase = factory();
    // Also attach to window for convenient direct access
    root.supabaseClient = root.OrbeeSupabase;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const SUPABASE_CONFIG = {
    url: 'https://wxmollyrruawhnafgmyo.supabase.co',
    anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind4bW9sbHlycnVhd2huYWZnbXlvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY2MTE1MjgsImV4cCI6MjA4MjE4NzUyOH0.xGn-3MDCIjPj0SurvqLOwAWjIlUB3LptRtdupj-NrHI',
    projectId: 'wxmollyrruawhnafgmyo',
    projectName: 'Orbee 360'
  };

  let clientInstance = null;

  /**
   * Initializes and returns the Supabase client instance.
   */
  function getClient() {
    if (clientInstance) return clientInstance;

    if (typeof window !== 'undefined' && window.supabase && typeof window.supabase.createClient === 'function') {
      try {
        clientInstance = window.supabase.createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey, {
          auth: {
            persistSession: true,
            autoRefreshToken: true
          }
        });
        return clientInstance;
      } catch (err) {
        console.warn('[OrbeeSupabase] Falha ao instanciar o cliente Supabase:', err);
        return null;
      }
    } else {
      console.warn('[OrbeeSupabase] SDK do Supabase não detectado no window.supabase. Verifique a importação do script.');
      return null;
    }
  }

  /**
   * Tests real-time connectivity with the Supabase API and database.
   * @returns {Promise<{online: boolean, latencyMs: number, error?: string}>}
   */
  async function checkHealth() {
    const startTime = performance.now();
    const client = getClient();

    if (!client) {
      return { online: false, latencyMs: 0, error: 'SDK do Supabase não carregado' };
    }

    try {
      // Secure RPC ping that does not expose any table data
      const { data, error } = await client.rpc('keepalive_ping');

      const latencyMs = Math.round(performance.now() - startTime);

      if (error) {
        return { online: false, latencyMs, error: error.message };
      }

      return { online: true, latencyMs, project: SUPABASE_CONFIG.projectName };
    } catch (err) {
      const latencyMs = Math.round(performance.now() - startTime);
      return { online: false, latencyMs, error: err.message || 'Erro de rede' };
    }
  }

  /**
   * Fetches all prospecting templates from Supabase.
   */
  async function fetchTemplates() {
    const client = getClient();
    if (!client) return null;

    try {
      const { data, error } = await client
        .from('prospect_templates')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.warn('[OrbeeSupabase] Erro ao buscar templates:', error);
        return null;
      }

      return data;
    } catch (err) {
      console.warn('[OrbeeSupabase] Falha ao comunicar com Supabase:', err);
      return null;
    }
  }

  /**
   * Saves or updates a prospecting template in Supabase.
   */
  async function saveTemplate(template) {
    const client = getClient();
    if (!client) return false;

    try {
      const payload = {
        id: template.id,
        title: template.title,
        channel: template.channel,
        category: template.category,
        body: template.body,
        updated_at: new Date().toISOString()
      };

      const { data, error } = await client
        .from('prospect_templates')
        .upsert(payload, { onConflict: 'id' });

      if (error) {
        console.warn('[OrbeeSupabase] Erro ao salvar template:', error);
        return false;
      }

      return true;
    } catch (err) {
      console.warn('[OrbeeSupabase] Falha ao salvar template:', err);
      return false;
    }
  }

  /**
   * Deletes a prospecting template from Supabase.
   */
  async function deleteTemplate(id) {
    const client = getClient();
    if (!client) return false;

    try {
      const { error } = await client
        .from('prospect_templates')
        .delete()
        .eq('id', id);

      if (error) {
        console.warn('[OrbeeSupabase] Erro ao excluir template:', error);
        return false;
      }

      return true;
    } catch (err) {
      console.warn('[OrbeeSupabase] Falha ao excluir template:', err);
      return false;
    }
  }

  /**
   * Captures a new lead / contact inquiry in Supabase.
   */
  async function createLead(leadData) {
    const client = getClient();
    if (!client) return false;

    try {
      const { data, error } = await client
        .from('leads')
        .insert([leadData]);

      if (error) {
        console.warn('[OrbeeSupabase] Erro ao cadastrar lead:', error);
        return false;
      }

      return true;
    } catch (err) {
      console.warn('[OrbeeSupabase] Falha ao enviar lead:', err);
      return false;
    }
  }

  /**
   * Fetches all important links from Supabase.
   */
  async function fetchImportantLinks() {
    const client = getClient();
    if (!client) return null;

    try {
      const { data, error } = await client
        .from('important_links')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.warn('[OrbeeSupabase] Erro ao buscar links importantes:', error);
        return null;
      }

      return data;
    } catch (err) {
      console.warn('[OrbeeSupabase] Falha ao comunicar com Supabase:', err);
      return null;
    }
  }

  /**
   * Saves or updates an important link in Supabase.
   */
  async function saveImportantLink(linkData) {
    const client = getClient();
    if (!client) return false;

    try {
      const payload = {
        id: linkData.id,
        title: linkData.title,
        url: linkData.url,
        category: linkData.category || 'Geral',
        description: linkData.description || '',
        updated_at: new Date().toISOString()
      };

      const { data, error } = await client
        .from('important_links')
        .upsert(payload, { onConflict: 'id' });

      if (error) {
        console.warn('[OrbeeSupabase] Erro ao salvar link:', error);
        return false;
      }

      return true;
    } catch (err) {
      console.warn('[OrbeeSupabase] Falha ao salvar link:', err);
      return false;
    }
  }

  /**
   * Deletes an important link from Supabase.
   */
  async function deleteImportantLink(id) {
    const client = getClient();
    if (!client) return false;

    try {
      const { error } = await client
        .from('important_links')
        .delete()
        .eq('id', id);

      if (error) {
        console.warn('[OrbeeSupabase] Erro ao excluir link:', error);
        return false;
      }

      return true;
    } catch (err) {
      console.warn('[OrbeeSupabase] Falha ao excluir link:', err);
      return false;
    }
  }

  /**
   * Fetches all registered clients from Supabase.
   */
  async function fetchRegisteredClients() {
    const client = getClient();
    if (!client) return null;

    try {
      const { data, error } = await client
        .from('registered_clients')
        .select('*')
        .order('join_date', { ascending: false });

      if (error) {
        console.warn('[OrbeeSupabase] Erro ao buscar clientes cadastrados:', error);
        return null;
      }

      return data;
    } catch (err) {
      console.warn('[OrbeeSupabase] Falha ao comunicar com Supabase:', err);
      return null;
    }
  }

  /**
   * Saves or updates a registered client in Supabase.
   */
  async function saveRegisteredClient(clientData) {
    const client = getClient();
    if (!client) return false;

    try {
      const payload = {
        id: clientData.id,
        name: clientData.name,
        join_date: clientData.join_date || new Date().toISOString().split('T')[0],
        service: clientData.service || 'Redesign de Site',
        status: clientData.status || 'ativo',
        contact: clientData.contact || '',
        value: Number(clientData.value) || 0,
        notes: clientData.notes || '',
        updated_at: new Date().toISOString()
      };

      const { data, error } = await client
        .from('registered_clients')
        .upsert(payload, { onConflict: 'id' });

      if (error) {
        console.warn('[OrbeeSupabase] Erro ao salvar cliente cadastrado:', error);
        return false;
      }

      return true;
    } catch (err) {
      console.warn('[OrbeeSupabase] Falha ao salvar cliente cadastrado:', err);
      return false;
    }
  }

  /**
   * Deletes a registered client from Supabase.
   */
  async function deleteRegisteredClient(id) {
    const client = getClient();
    if (!client) return false;

    try {
      const { error } = await client
        .from('registered_clients')
        .delete()
        .eq('id', id);

      if (error) {
        console.warn('[OrbeeSupabase] Erro ao excluir cliente cadastrado:', error);
        return false;
      }

      return true;
    } catch (err) {
      console.warn('[OrbeeSupabase] Falha ao excluir cliente cadastrado:', err);
      return false;
    }
  }

  /* ==========================================================================
     Portal Auth, Profiles, Credentials Vault & PDF Reports
     ========================================================================== */

  async function signIn(email, password) {
    const client = getClient();
    if (!client) throw new Error('Supabase não inicializado.');
    const { data, error } = await client.auth.signInWithPassword({
      email: String(email || '').trim().toLowerCase(),
      password: String(password || '')
    });
    if (error) throw error;
    return data;
  }

  async function signOut() {
    const client = getClient();
    if (!client) return;
    const { error } = await client.auth.signOut();
    if (error) throw error;
  }

  async function getSession() {
    const client = getClient();
    if (!client) return null;
    const { data, error } = await client.auth.getSession();
    if (error) {
      console.warn('[OrbeeSupabase] Erro ao obter sessão:', error);
      return null;
    }
    return data?.session || null;
  }

  async function getCurrentPortalProfile() {
    const client = getClient();
    if (!client) return null;
    const session = await getSession();
    if (!session?.user) return null;

    const { data, error } = await client
      .from('portal_profiles')
      .select('*')
      .eq('user_id', session.user.id)
      .maybeSingle();

    if (error) {
      console.warn('[OrbeeSupabase] Erro ao carregar perfil do portal:', error);
      return null;
    }
    return data;
  }

  async function adminInvoke(payload) {
    const session = await getSession();
    if (!session?.access_token) {
      throw new Error('Sessão expirada. Faça login novamente.');
    }

    const res = await fetch(`${SUPABASE_CONFIG.url}/functions/v1/portal-admin-users`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_CONFIG.anonKey,
        Authorization: `Bearer ${session.access_token}`
      },
      body: JSON.stringify(payload)
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data?.error || `Falha na operação (${res.status}).`);
    }
    return data;
  }

  async function fetchPortalClientsWithVault() {
    const client = getClient();
    if (!client) return [];

    const [profRes, vaultRes, repRes] = await Promise.all([
      client
        .from('portal_profiles')
        .select('*')
        .eq('role', 'client')
        .order('created_at', { ascending: true }),
      client
        .from('portal_credentials_vault')
        .select('user_id, login_email, access_password, updated_at'),
      client
        .from('portal_reports')
        .select('id, client_user_id')
    ]);

    if (profRes.error) {
      throw profRes.error;
    }

    const vaultMap = new Map();
    if (Array.isArray(vaultRes.data)) {
      vaultRes.data.forEach(v => vaultMap.set(v.user_id, v));
    }

    const reportCounts = new Map();
    if (Array.isArray(repRes.data)) {
      repRes.data.forEach(r => {
        reportCounts.set(r.client_user_id, (reportCounts.get(r.client_user_id) || 0) + 1);
      });
    }

    return (profRes.data || []).map(p => ({
      ...p,
      vault: vaultMap.get(p.user_id) || null,
      reports_count: reportCounts.get(p.user_id) || 0
    }));
  }

  async function createPortalClient(payload) {
    return adminInvoke({ action: 'create_user', ...payload });
  }

  async function updatePortalClientCredentials(userId, email, password) {
    return adminInvoke({
      action: 'update_credentials',
      user_id: userId,
      email: email || undefined,
      password: password || undefined
    });
  }

  async function deletePortalClient(userId) {
    return adminInvoke({ action: 'delete_user', user_id: userId });
  }

  async function updatePortalClientProfile(userId, updates) {
    const client = getClient();
    if (!client) throw new Error('Supabase não inicializado.');

    const payload = {
      ...updates,
      updated_at: new Date().toISOString()
    };

    const { data, error } = await client
      .from('portal_profiles')
      .update(payload)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async function fetchClientReports(clientUserId) {
    const client = getClient();
    if (!client) return [];

    let query = client
      .from('portal_reports')
      .select('*')
      .order('created_at', { ascending: false });

    if (clientUserId) {
      query = query.eq('client_user_id', clientUserId);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  }

  async function uploadClientReport(clientUserId, file, meta = {}) {
    const client = getClient();
    if (!client) throw new Error('Supabase não inicializado.');
    if (!file) throw new Error('Selecione um arquivo PDF.');
    const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name || '');
    if (!isPdf) throw new Error('Apenas arquivos PDF são permitidos.');
    if (file.size > 20 * 1024 * 1024) throw new Error('O PDF deve ter no máximo 20 MB.');

    const safeName = String(file.name || 'relatorio.pdf')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9._-]+/g, '-')
      .replace(/-+/g, '-');
    const filePath = `${clientUserId}/${Date.now()}-${safeName}`;

    const { error: uploadErr } = await client.storage
      .from('client-reports')
      .upload(filePath, file, {
        contentType: 'application/pdf',
        upsert: false
      });

    if (uploadErr) throw uploadErr;

    const { data: inserted, error: dbErr } = await client
      .from('portal_reports')
      .insert({
        client_user_id: clientUserId,
        title: String(meta.title || file.name.replace(/\.pdf$/i, '')).trim(),
        reference_month: String(meta.reference_month || '').trim(),
        summary: String(meta.summary || '').trim(),
        file_path: filePath,
        file_name: file.name || safeName,
        file_size: Number(file.size) || 0
      })
      .select()
      .single();

    if (dbErr) {
      await client.storage.from('client-reports').remove([filePath]);
      throw dbErr;
    }

    return inserted;
  }

  async function deleteClientReport(report) {
    const client = getClient();
    if (!client) throw new Error('Supabase não inicializado.');

    if (report?.file_path) {
      await client.storage.from('client-reports').remove([report.file_path]);
    }

    const { error } = await client
      .from('portal_reports')
      .delete()
      .eq('id', report.id);

    if (error) throw error;
    return true;
  }

  async function getReportSignedUrl(filePath, downloadName) {
    const client = getClient();
    if (!client) throw new Error('Supabase não inicializado.');

    const options = downloadName ? { download: downloadName } : undefined;
    const { data, error } = await client.storage
      .from('client-reports')
      .createSignedUrl(filePath, 120, options);

    if (error) throw error;
    return data?.signedUrl || null;
  }

  /* ==========================================================================
     Portal Activity Logs (Client writes own events; Master reads & clears)
     ========================================================================== */

  async function logPortalActivity(entry) {
    const client = getClient();
    if (!client) return false;
    if (!entry || !entry.user_id || !entry.event_type || !entry.action_label) {
      return false;
    }

    try {
      const payload = {
        user_id: entry.user_id,
        company_name: String(entry.company_name || '').slice(0, 160),
        event_type: String(entry.event_type).slice(0, 60),
        action_label: String(entry.action_label).slice(0, 320),
        section: String(entry.section || '').slice(0, 120),
        target_id: String(entry.target_id || '').slice(0, 160),
        metadata: (entry.metadata && typeof entry.metadata === 'object') ? entry.metadata : {}
      };

      const { error } = await client
        .from('portal_activity_logs')
        .insert(payload);

      if (error) {
        console.warn('[OrbeeSupabase] Erro ao registrar atividade:', error);
        return false;
      }

      return true;
    } catch (err) {
      console.warn('[OrbeeSupabase] Falha ao registrar atividade:', err);
      return false;
    }
  }

  async function fetchPortalActivityLogs(options = {}) {
    const client = getClient();
    if (!client) return [];

    const limit = Number(options.limit) > 0 ? Math.min(Number(options.limit), 1000) : 300;
    let query = client
      .from('portal_activity_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (options.userId && options.userId !== 'all') {
      query = query.eq('user_id', options.userId);
    }

    if (options.eventType && options.eventType !== 'all') {
      if (options.eventType === 'pdf') {
        query = query.in('event_type', ['download_pdf', 'view_pdf']);
      } else {
        query = query.eq('event_type', options.eventType);
      }
    }

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  }

  async function clearPortalActivityLogs(userId = null) {
    const client = getClient();
    if (!client) throw new Error('Supabase não inicializado.');

    let query = client.from('portal_activity_logs').delete();
    if (userId && userId !== 'all') {
      query = query.eq('user_id', userId);
    } else {
      query = query.neq('id', '00000000-0000-0000-0000-000000000000');
    }

    const { error } = await query;
    if (error) throw error;
    return true;
  }

  /* ==========================================================================
     Blog CMS (Public reads published posts; Master manages posts & media)
     ========================================================================== */

  async function fetchBlogCategories() {
    const client = getClient();
    if (!client) return [];

    const { data, error } = await client
      .from('blog_categories')
      .select('*')
      .order('name', { ascending: true });

    if (error) throw error;
    return data || [];
  }

  function slugifyText(value) {
    return String(value || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 90);
  }

  async function createBlogCategory(name, description = '') {
    const client = getClient();
    if (!client) throw new Error('Supabase não inicializado.');
    const cleanName = String(name || '').trim();
    if (!cleanName) throw new Error('Informe o nome da categoria.');
    const slug = slugifyText(cleanName);

    const { data, error } = await client
      .from('blog_categories')
      .insert({ name: cleanName, slug, description: String(description || '').trim() })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async function deleteBlogCategory(id) {
    const client = getClient();
    if (!client) throw new Error('Supabase não inicializado.');
    const { error } = await client.from('blog_categories').delete().eq('id', id);
    if (error) throw error;
    return true;
  }

  async function fetchBlogPosts(options = {}) {
    const client = getClient();
    if (!client) return [];

    const limit = Number(options.limit) > 0 ? Math.min(Number(options.limit), 200) : 100;
    let query = client
      .from('blog_posts')
      .select('*')
      .order('is_featured', { ascending: false })
      .order('published_at', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: false })
      .limit(limit);

    if (!options.includeAll) {
      query = query.or(`status.eq.published,and(status.eq.scheduled,published_at.lte.${new Date().toISOString()})`);
    } else if (options.status && options.status !== 'all') {
      query = query.eq('status', options.status);
    }

    if (options.categoryId && options.categoryId !== 'all') {
      query = query.eq('category_id', options.categoryId);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  }

  async function fetchBlogPostBySlug(slug) {
    const client = getClient();
    if (!client || !slug) return null;

    const { data, error } = await client
      .from('blog_posts')
      .select('*')
      .eq('slug', String(slug).trim())
      .maybeSingle();

    if (error) throw error;
    return data || null;
  }

  async function saveBlogPost(postData) {
    const client = getClient();
    if (!client) throw new Error('Supabase não inicializado.');

    const payload = {
      ...postData,
      updated_at: new Date().toISOString()
    };

    if (payload.id) {
      const id = payload.id;
      delete payload.id;
      const { data, error } = await client
        .from('blog_posts')
        .update(payload)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    }

    delete payload.id;
    const { data, error } = await client
      .from('blog_posts')
      .insert(payload)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async function deleteBlogPost(id) {
    const client = getClient();
    if (!client) throw new Error('Supabase não inicializado.');
    const { error } = await client.from('blog_posts').delete().eq('id', id);
    if (error) throw error;
    return true;
  }

  async function incrementBlogView(slug) {
    const client = getClient();
    if (!client || !slug) return;
    try {
      await client.rpc('increment_blog_view', { post_slug: String(slug) });
    } catch (_) {}
  }

  function convertImageToWebP(file, maxWidth = 1400, quality = 0.82) {
    return new Promise((resolve) => {
      if (!file || !file.type || !file.type.startsWith('image/') || file.type === 'image/webp' || file.type === 'image/svg+xml') {
        resolve({ blob: file, ext: (file?.name?.split('.').pop() || 'webp').toLowerCase(), mime: file?.type || 'image/webp' });
        return;
      }

      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const scale = img.width > maxWidth ? maxWidth / img.width : 1;
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve({ blob: file, ext: 'jpg', mime: file.type });
            return;
          }
          ctx.drawImage(img, 0, 0, w, h);
          canvas.toBlob((blob) => {
            if (blob && blob.type === 'image/webp') {
              resolve({ blob, ext: 'webp', mime: 'image/webp' });
            } else {
              resolve({ blob: file, ext: (file.name.split('.').pop() || 'jpg').toLowerCase(), mime: file.type });
            }
          }, 'image/webp', quality);
        };
        img.onerror = () => resolve({ blob: file, ext: 'jpg', mime: file.type });
        img.src = ev.target.result;
      };
      reader.onerror = () => resolve({ blob: file, ext: 'jpg', mime: file.type });
      reader.readAsDataURL(file);
    });
  }

  async function uploadBlogImage(file, prefix = 'post') {
    const client = getClient();
    if (!client) throw new Error('Supabase não inicializado.');
    if (!file) throw new Error('Selecione uma imagem.');
    if (!file.type || !file.type.startsWith('image/')) {
      throw new Error('Envie apenas imagens (WebP, JPG, PNG ou AVIF).');
    }

    const converted = await convertImageToWebP(file);
    if (converted.blob.size > 5 * 1024 * 1024) {
      throw new Error('A imagem deve ter no máximo 5 MB.');
    }

    const safePrefix = slugifyText(prefix) || 'post';
    const filePath = `${safePrefix}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${converted.ext}`;

    const { error: uploadErr } = await client.storage
      .from('blog-media')
      .upload(filePath, converted.blob, {
        contentType: converted.mime,
        cacheControl: '31536000',
        upsert: false
      });

    if (uploadErr) throw uploadErr;

    const { data } = client.storage.from('blog-media').getPublicUrl(filePath);
    return { publicUrl: data?.publicUrl || '', path: filePath, mime: converted.mime };
  }

  /* ---------- Tool Leads (Análise de SEO & Perfil no Google) ---------- */
  async function saveToolLead(payload) {
    const client = getClient();
    if (!client) return false;

    try {
      const row = {
        tool_type: payload.tool_type,
        email: String(payload.email || '').trim().toLowerCase(),
        whatsapp: payload.whatsapp ? String(payload.whatsapp).trim() : null,
        target_url: payload.target_url ? String(payload.target_url).trim() : null,
        business_name: payload.business_name ? String(payload.business_name).trim() : null,
        score: Math.max(0, Math.min(100, Math.round(Number(payload.score) || 0))),
        summary: payload.summary ? String(payload.summary).trim() : null,
        details: payload.details && typeof payload.details === 'object' ? payload.details : {},
        lgpd_consent: payload.lgpd_consent === true
      };

      const { error } = await client.from('tool_leads').insert([row]);
      if (error) {
        console.warn('[OrbeeSupabase] Erro ao salvar lead da ferramenta:', error);
        return false;
      }
      return true;
    } catch (err) {
      console.warn('[OrbeeSupabase] Falha ao enviar lead da ferramenta:', err);
      return false;
    }
  }

  async function fetchToolLeads({ toolType = 'all', status = 'all', limit = 300 } = {}) {
    const client = getClient();
    if (!client) throw new Error('Supabase não inicializado.');

    let query = client
      .from('tool_leads')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (toolType && toolType !== 'all') {
      query = query.eq('tool_type', toolType);
    }
    if (status && status !== 'all') {
      query = query.eq('status', status);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  }

  async function updateToolLeadStatus(id, status) {
    const client = getClient();
    if (!client) throw new Error('Supabase não inicializado.');
    const { data, error } = await client
      .from('tool_leads')
      .update({ status })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async function deleteToolLead(id) {
    const client = getClient();
    if (!client) throw new Error('Supabase não inicializado.');
    const { error } = await client
      .from('tool_leads')
      .delete()
      .eq('id', id);
    if (error) throw error;
    return true;
  }

  return {
    config: SUPABASE_CONFIG,
    getClient,
    checkHealth,
    fetchTemplates,
    saveTemplate,
    deleteTemplate,
    createLead,
    fetchImportantLinks,
    saveImportantLink,
    deleteImportantLink,
    fetchRegisteredClients,
    saveRegisteredClient,
    deleteRegisteredClient,
    signIn,
    signOut,
    getSession,
    getCurrentPortalProfile,
    adminInvoke,
    fetchPortalClientsWithVault,
    createPortalClient,
    updatePortalClientCredentials,
    deletePortalClient,
    updatePortalClientProfile,
    fetchClientReports,
    uploadClientReport,
    deleteClientReport,
    getReportSignedUrl,
    logPortalActivity,
    fetchPortalActivityLogs,
    clearPortalActivityLogs,
    fetchBlogCategories,
    createBlogCategory,
    deleteBlogCategory,
    fetchBlogPosts,
    fetchBlogPostBySlug,
    saveBlogPost,
    deleteBlogPost,
    incrementBlogView,
    uploadBlogImage,
    saveToolLead,
    fetchToolLeads,
    updateToolLeadStatus,
    deleteToolLead,
    slugifyText
  };
});
