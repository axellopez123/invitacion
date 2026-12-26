import {
  apiRequest,
  clearAdminToken,
  getAdminToken,
  getApiOrigin,
  resolveMediaUrl,
  setAdminToken,
  setApiOrigin,
  type FamilyAdminApi,
  type SongSuggestionApi,
  type WeddingSettingsApi,
} from './api';
import { buildInviteWhatsappMessage } from './whatsappTemplates';

interface AdminUser {
  id: string;
  email: string;
  full_name: string;
  role: string;
  is_active: boolean;
  created_at: string;
}

interface DashboardSummary {
  total_families: number;
  families_confirmed: number;
  families_partial: number;
  families_declined: number;
  families_pending: number;
  families_sent: number;
  families_opened: number;
  total_assigned_tickets: number;
  total_confirmed_tickets: number;
  total_declined_tickets: number;
  total_pending_tickets: number;
  total_registered_members: number;
  confirmed_children_count: number;
  attendance_rate_percent: number;
  response_rate_percent: number;
  breakdown_by_side: Array<{
    side: string;
    total_families: number;
    responded_families: number;
    assigned_tickets: number;
    confirmed_tickets: number;
  }>;
  recent_rsvps: Array<{
    family_id: string;
    slug: string;
    family_name: string;
    assigned_tickets: number;
    confirmed_tickets: number;
    rsvp_status: string;
    rsvp_note: string | null;
    rsvp_responded_at: string;
  }>;
}

const SIDE_LABELS: Record<string, string> = {
  novia: 'Lado Novia',
  novio: 'Lado Novio',
  ambos: 'Ambos',
  amigos: 'Amigos',
};

const ICON_OPTIONS = [
  { value: 'welcome', label: 'Bienvenida' },
  { value: 'rings', label: 'Anillos / Ceremonia' },
  { value: 'arch', label: 'Entrada / Arco' },
  { value: 'dinner', label: 'Banquete / Cena' },
  { value: 'waltz', label: 'Vals / Baile' },
  { value: 'cocktail', label: 'Brindis / Fiesta' },
];

function esc(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getNested(obj: Record<string, any>, path: string): any {
  return path.split('.').reduce((acc, key) => (acc ? acc[key] : undefined), obj);
}

function setNested(obj: Record<string, any>, path: string, value: any): void {
  const keys = path.split('.');
  let cur = obj;
  for (let i = 0; i < keys.length - 1; i += 1) {
    if (!cur[keys[i]] || typeof cur[keys[i]] !== 'object') {
      cur[keys[i]] = {};
    }
    cur = cur[keys[i]];
  }
  cur[keys[keys.length - 1]] = value;
}

let toastTimer: number | null = null;
function showToast(message: string, isError = false) {
  const wrap = document.getElementById('admin-toast');
  const inner = document.getElementById('admin-toast-inner');
  if (!wrap || !inner) return;
  inner.textContent = message;
  inner.className = isError
    ? 'rounded-full border border-[#d8897e] bg-[#7c261d]/95 px-5 py-2.5 font-sans text-[12px] tracking-wide text-[#fff7f5] shadow-xl backdrop-blur-md'
    : 'rounded-full border border-[#d6b77d] bg-[#3f3023]/95 px-5 py-2.5 font-sans text-[12px] tracking-wide text-[#fff8e7] shadow-xl backdrop-blur-md';
  wrap.classList.remove('opacity-0', 'translate-y-4');
  wrap.classList.add('opacity-100', 'translate-y-0');
  if (toastTimer !== null) clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    wrap.classList.add('opacity-0', 'translate-y-4');
    wrap.classList.remove('opacity-100', 'translate-y-0');
  }, 3000);
}

export function initAdminPanel() {
  const authScreen = document.getElementById('auth-screen');
  const adminShell = document.getElementById('admin-shell');
  const authError = document.getElementById('auth-error');

  let currentUser: AdminUser | null = null;
  let familiesCache: FamilyAdminApi[] = [];
  let settingsConfig: Record<string, any> = {};
  let activeTab = 'summary';

  // -------------------------------------------------------------------------
  // API Origin Configurator
  // -------------------------------------------------------------------------
  const apiOriginInput = document.getElementById('api-origin-input') as HTMLInputElement | null;
  if (apiOriginInput) apiOriginInput.value = getApiOrigin();
  document.getElementById('save-api-origin-btn')?.addEventListener('click', () => {
    if (!apiOriginInput) return;
    setApiOrigin(apiOriginInput.value);
    showToast(`Servidor API actualizado: ${getApiOrigin()}`);
  });

  // -------------------------------------------------------------------------
  // Auth Screen Switcher & Submissions
  // -------------------------------------------------------------------------
  const tabLogin = document.getElementById('auth-tab-login');
  const tabRegister = document.getElementById('auth-tab-register');
  const loginForm = document.getElementById('admin-login-form') as HTMLFormElement | null;
  const registerForm = document.getElementById('admin-register-form') as HTMLFormElement | null;

  function setAuthMode(mode: 'login' | 'register') {
    const activeCls = ['bg-gradient-to-r', 'from-[#c9a35c]', 'to-[#b58c44]', 'text-[#fffdf9]'];
    const inactiveCls = ['text-[#8a6a35]', 'hover:bg-[#efe4cf]/70'];
    authError?.classList.add('hidden');
    if (mode === 'login') {
      loginForm?.classList.remove('hidden');
      registerForm?.classList.add('hidden');
      tabLogin?.classList.add(...activeCls);
      tabLogin?.classList.remove(...inactiveCls);
      tabRegister?.classList.remove(...activeCls);
      tabRegister?.classList.add(...inactiveCls);
    } else {
      registerForm?.classList.remove('hidden');
      loginForm?.classList.add('hidden');
      tabRegister?.classList.add(...activeCls);
      tabRegister?.classList.remove(...inactiveCls);
      tabLogin?.classList.remove(...activeCls);
      tabLogin?.classList.add(...inactiveCls);
    }
  }

  tabLogin?.addEventListener('click', () => setAuthMode('login'));
  tabRegister?.addEventListener('click', () => setAuthMode('register'));

  function showAuthError(msg: string) {
    if (!authError) return;
    authError.textContent = msg;
    authError.classList.remove('hidden');
  }

  async function performLogin(email: string, password: string) {
    const formBody = new URLSearchParams();
    formBody.set('username', email.trim());
    formBody.set('password', password);
    const tokenRes = await apiRequest<{ access_token: string }>('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: formBody,
    });
    setAdminToken(tokenRes.access_token);
    await enterAuthenticatedApp();
  }

  loginForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    authError?.classList.add('hidden');
    const email = (document.getElementById('login-email') as HTMLInputElement).value;
    const password = (document.getElementById('login-password') as HTMLInputElement).value;
    const btn = document.getElementById('login-submit-btn') as HTMLButtonElement;
    btn.disabled = true;
    btn.textContent = 'Verificando...';
    try {
      await performLogin(email, password);
    } catch (err: any) {
      showAuthError(err?.message || 'No se pudo conectar con el servidor.');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Entrar al Panel';
    }
  });

  registerForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    authError?.classList.add('hidden');
    const full_name = (document.getElementById('reg-name') as HTMLInputElement).value.trim();
    const email = (document.getElementById('reg-email') as HTMLInputElement).value.trim();
    const password = (document.getElementById('reg-password') as HTMLInputElement).value;
    const btn = document.getElementById('reg-submit-btn') as HTMLButtonElement;
    btn.disabled = true;
    btn.textContent = 'Creando cuenta...';
    try {
      await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ full_name, email, password, role: 'admin' }),
      });
      showToast('Administrador inicial creado. Iniciando sesión...');
      await performLogin(email, password);
    } catch (err: any) {
      showAuthError(err?.message || 'No se pudo crear el administrador.');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Crear Primer Administrador';
    }
  });

  // -------------------------------------------------------------------------
  // Navigation Tabs
  // -------------------------------------------------------------------------
  function selectTab(tabName: string) {
    activeTab = tabName;
    document.querySelectorAll<HTMLButtonElement>('.admin-tab-btn').forEach((btn) => {
      const isActive = btn.dataset.adminTab === tabName;
      btn.className = isActive
        ? 'admin-tab-btn shrink-0 cursor-pointer rounded-full px-4 py-2 font-sans text-[11px] font-medium uppercase tracking-[0.15em] transition bg-gradient-to-r from-[#c9a35c] to-[#b58c44] text-[#fffdf9] shadow-xs'
        : 'admin-tab-btn shrink-0 cursor-pointer rounded-full px-4 py-2 font-sans text-[11px] font-medium uppercase tracking-[0.15em] transition border border-[#e3cda3] bg-[#fbf6ec] text-[#7c5d2c] hover:bg-[#f2e4c7]';
    });
    document.querySelectorAll<HTMLElement>('[data-tab-panel]').forEach((panel) => {
      panel.classList.toggle('hidden', panel.dataset.tabPanel !== tabName);
    });
  }

  document.querySelectorAll<HTMLButtonElement>('.admin-tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.adminTab) selectTab(btn.dataset.adminTab);
    });
  });

  document.getElementById('logout-btn')?.addEventListener('click', () => {
    clearAdminToken();
    currentUser = null;
    adminShell?.classList.add('hidden');
    authScreen?.classList.remove('hidden');
    showToast('Sesión cerrada.');
  });

  document.getElementById('refresh-all-btn')?.addEventListener('click', async () => {
    await refreshAllData();
    showToast('Datos actualizados.');
  });

  // -------------------------------------------------------------------------
  // TAB 1: DASHBOARD SUMMARY
  // -------------------------------------------------------------------------
  function renderStatusBadge(status: string, confirmed: number, assigned: number): string {
    if (status === 'confirmed') {
      return `<span class="rounded-full border border-[#9dc39e] bg-[#ecf7ec] px-2.5 py-0.5 font-sans text-[10px] font-medium uppercase tracking-[0.12em] text-[#2d6a32]">✓ Confirmó ${confirmed}/${assigned}</span>`;
    }
    if (status === 'partial') {
      return `<span class="rounded-full border border-[#d6b77d] bg-[#fbf3df] px-2.5 py-0.5 font-sans text-[10px] font-medium uppercase tracking-[0.12em] text-[#8a601b]">◐ Parcial ${confirmed}/${assigned}</span>`;
    }
    if (status === 'declined') {
      return `<span class="rounded-full border border-[#dfb1ab] bg-[#fbeee9] px-2.5 py-0.5 font-sans text-[10px] font-medium uppercase tracking-[0.12em] text-[#9b3f33]">✕ No asiste</span>`;
    }
    return `<span class="rounded-full border border-[#ddd1bc] bg-[#f7f2e8] px-2.5 py-0.5 font-sans text-[10px] font-medium uppercase tracking-[0.12em] text-[#7c6952]">◷ Pendiente (0/${assigned})</span>`;
  }

  async function loadDashboard() {
    const data = await apiRequest<DashboardSummary>('/dashboard', { auth: true });

    const kpiGrid = document.getElementById('kpi-grid');
    if (kpiGrid) {
      const kpis = [
        {
          label: 'Personas Confirmadas',
          value: String(data.total_confirmed_tickets),
          sub: `de ${data.total_assigned_tickets} boletos asignados`,
          accent: 'text-[#2d6a32]',
        },
        {
          label: 'Familias Invitadas',
          value: String(data.total_families),
          sub: `${data.families_confirmed + data.families_partial + data.families_declined} ya respondieron`,
          accent: 'text-gold-foil',
        },
        {
          label: 'Boletos Pendientes',
          value: String(data.total_pending_tickets),
          sub: `${data.families_pending} familias sin responder`,
          accent: 'text-[#8d6b34]',
        },
        {
          label: 'Boletos Declinados',
          value: String(data.total_declined_tickets),
          sub: `${data.families_declined} familias no asisten`,
          accent: 'text-[#9b3f33]',
        },
      ];
      kpiGrid.innerHTML = kpis
        .map(
          (k) => `
          <div class="rounded-[20px] border border-[#e3cda3]/80 bg-[#fffdf9]/95 p-4 sm:p-5 shadow-xs">
            <p class="font-sans text-[10px] uppercase tracking-[0.18em] text-[#967642]">${esc(k.label)}</p>
            <p class="mt-1.5 font-serif text-[38px] sm:text-[44px] font-semibold leading-none ${k.accent}">${esc(k.value)}</p>
            <p class="mt-1.5 font-serif italic text-[14.5px] text-[#7a6550]">${esc(k.sub)}</p>
          </div>`
        )
        .join('');
    }

    const progressWrap = document.getElementById('progress-bars-wrap');
    if (progressWrap) {
      progressWrap.innerHTML = `
        <div>
          <div class="flex justify-between font-sans text-[10.5px] uppercase tracking-[0.16em] text-[#7c6449]">
            <span>Tasa de respuesta familiar</span>
            <span>${data.response_rate_percent}%</span>
          </div>
          <div class="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#efe4ce]">
            <div class="h-full rounded-full bg-gradient-to-r from-[#d2ae66] to-[#a97d34]" style="width:${Math.min(100, data.response_rate_percent)}%"></div>
          </div>
        </div>
        <div>
          <div class="flex justify-between font-sans text-[10.5px] uppercase tracking-[0.16em] text-[#7c6449]">
            <span>Asistencia confirmada (boletos)</span>
            <span>${data.attendance_rate_percent}%</span>
          </div>
          <div class="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#efe4ce]">
            <div class="h-full rounded-full bg-gradient-to-r from-[#7ea67f] to-[#4a7c4e]" style="width:${Math.min(100, data.attendance_rate_percent)}%"></div>
          </div>
        </div>
        <div class="flex flex-wrap gap-3 pt-1 font-serif text-[16px] text-[#6d5844]">
          <span>✉ Invitaciones enviadas: <strong>${data.families_sent}/${data.total_families}</strong></span>
          <span>·</span>
          <span>👁 Enlaces abiertos: <strong>${data.families_opened}/${data.total_families}</strong></span>
        </div>
      `;
    }

    const sideWrap = document.getElementById('side-breakdown-wrap');
    if (sideWrap) {
      sideWrap.innerHTML =
        data.breakdown_by_side.length === 0
          ? `<p class="font-serif italic text-[16px] text-[#8d745a]">Aún no hay familias registradas.</p>`
          : data.breakdown_by_side
              .map(
                (s) => `
            <div class="flex items-center justify-between rounded-xl border border-[#ead9ba] bg-[#fbf7ee] px-3.5 py-2.5">
              <div>
                <p class="font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-[#7c5d2c]">${esc(SIDE_LABELS[s.side] || s.side)}</p>
                <p class="font-serif text-[15px] text-[#7a6550]">${s.total_families} familias (${s.responded_families} respondieron)</p>
              </div>
              <div class="text-right">
                <p class="font-serif text-[22px] font-semibold text-[#463629] leading-none">${s.confirmed_tickets} <span class="text-[14px] font-normal text-[#8d7458]">/ ${s.assigned_tickets}</span></p>
                <p class="font-sans text-[9.5px] uppercase tracking-[0.14em] text-[#9b7c4a]">confirmados</p>
              </div>
            </div>`
              )
              .join('');
    }

    const recentWrap = document.getElementById('recent-rsvps-wrap');
    if (recentWrap) {
      recentWrap.innerHTML =
        data.recent_rsvps.length === 0
          ? `<p class="font-serif italic text-[17px] text-[#8d745a]">Todavía ninguna familia ha confirmado asistencia.</p>`
          : data.recent_rsvps
              .map((r) => {
                const dateStr = new Date(r.rsvp_responded_at).toLocaleString('es-MX', {
                  day: '2-digit',
                  month: 'short',
                  hour: '2-digit',
                  minute: '2-digit',
                });
                return `
                  <div class="rounded-2xl border border-[#ead9ba] bg-[#fbf7ee] p-3.5">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                      <p class="font-serif text-[20px] font-semibold text-[#463629]">${esc(r.family_name)}</p>
                      ${renderStatusBadge(r.rsvp_status, r.confirmed_tickets, r.assigned_tickets)}
                    </div>
                    ${r.rsvp_note ? `<p class="mt-1.5 font-serif italic text-[16px] text-[#5c4a3a]">“${esc(r.rsvp_note)}”</p>` : ''}
                    <p class="mt-1 font-sans text-[10px] uppercase tracking-[0.14em] text-[#9b7c4a]">${esc(dateStr)}</p>
                  </div>`;
              })
              .join('');
    }
  }

  // -------------------------------------------------------------------------
  // TAB 2: FAMILIES & GUESTS CRUD
  // -------------------------------------------------------------------------
  const searchInput = document.getElementById('guest-filter-search') as HTMLInputElement | null;
  const statusSelect = document.getElementById('guest-filter-status') as HTMLSelectElement | null;
  const sideSelect = document.getElementById('guest-filter-side') as HTMLSelectElement | null;

  async function loadFamilies() {
    const params = new URLSearchParams();
    if (searchInput?.value.trim()) params.set('search', searchInput.value.trim());
    if (statusSelect?.value) params.set('rsvp_status', statusSelect.value);
    if (sideSelect?.value) params.set('side', sideSelect.value);

    const qs = params.toString() ? `?${params.toString()}` : '';
    familiesCache = await apiRequest<FamilyAdminApi[]>(`/families${qs}`, { auth: true });
    renderFamiliesList();
  }

  function renderFamiliesList() {
    const listEl = document.getElementById('families-admin-list');
    const countEl = document.getElementById('families-count-label');
    if (!listEl) return;

    const totalAssigned = familiesCache.reduce((sum, f) => sum + f.assigned_tickets, 0);
    const totalConfirmed = familiesCache.reduce((sum, f) => sum + f.confirmed_tickets, 0);
    if (countEl) {
      countEl.textContent = `${familiesCache.length} familias mostradas · ${totalConfirmed} confirmados de ${totalAssigned} boletos`;
    }

    if (familiesCache.length === 0) {
      listEl.innerHTML = `<div class="rounded-2xl border border-dashed border-[#dec391] p-8 text-center font-serif italic text-[18px] text-[#8d745a]">No se encontraron familias con estos filtros.</div>`;
      return;
    }

    const origin = window.location.origin;
    listEl.innerHTML = familiesCache
      .map((f) => {
        const shareUrl = `${origin}/invitacion?familia=${encodeURIComponent(f.slug)}`;
        const membersHtml =
          f.members.length > 0
            ? f.members
                .map((m) => {
                  const icon = m.is_attending === true ? '✓ ' : m.is_attending === false ? '✕ ' : '';
                  const diet = m.dietary_restrictions ? ` (${m.dietary_restrictions})` : '';
                  return `<span class="inline-block rounded-full border border-[#e8d8b8] bg-[#fffdf9] px-2.5 py-0.5 font-serif text-[14.5px] text-[#5c4a3a]">${esc(icon + m.full_name + diet)}</span>`;
                })
                .join(' ')
            : `<span class="font-serif italic text-[15px] text-[#9b846b]">Sin integrantes detallados</span>`;

        return `
          <article class="rounded-2xl border border-[#e3cda3]/90 bg-[#fbf8f2] p-4 sm:p-5 transition hover:border-[#c9a35d]">
            <div class="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
              <div class="space-y-1.5 min-w-0">
                <div class="flex flex-wrap items-center gap-2">
                  <h3 class="font-serif text-[24px] font-semibold text-[#463629] leading-tight">${esc(f.family_name)}</h3>
                  ${renderStatusBadge(f.rsvp_status, f.confirmed_tickets, f.assigned_tickets)}
                  <span class="rounded-full border border-[#e3cfa9] bg-[#fffdf9] px-2.5 py-0.5 font-sans text-[9.5px] uppercase tracking-[0.14em] text-[#8d6b34]">${esc(SIDE_LABELS[f.side] || f.side)}</span>
                  ${f.table_number ? `<span class="rounded-full border border-[#e3cfa9] bg-[#fffdf9] px-2.5 py-0.5 font-sans text-[9.5px] uppercase tracking-[0.14em] text-[#6d5844]">Mesa: ${esc(f.table_number)}</span>` : ''}
                  <button
                    type="button"
                    data-action="toggle-sent"
                    data-id="${esc(f.id)}"
                    class="cursor-pointer rounded-full border px-2.5 py-0.5 font-sans text-[9.5px] uppercase tracking-[0.12em] ${
                      f.invitation_sent
                        ? 'border-[#a7c6a8] bg-[#eef7ee] text-[#2e6933]'
                        : 'border-[#dfd2bd] bg-[#fffdf9] text-[#8a755c]'
                    }"
                  >${f.invitation_sent ? '✉ Enviada' : '✉ Sin enviar'}</button>
                  ${f.invitation_opened_at ? `<span class="font-sans text-[9.5px] uppercase tracking-[0.12em] text-[#7c6449]">👁 Vista</span>` : ''}
                </div>

                <div class="flex flex-wrap gap-1.5 pt-1">${membersHtml}</div>

                ${f.rsvp_note ? `<p class="font-serif italic text-[16px] text-[#5a4532]">Nota RSVP: “${esc(f.rsvp_note)}”</p>` : ''}
                ${f.internal_notes ? `<p class="font-sans text-[11px] text-[#8d7458]">Nota interna: ${esc(f.internal_notes)}</p>` : ''}
                <p class="font-mono text-[11.5px] text-[#9b7c4a] break-all">${esc(shareUrl)}</p>
              </div>

              <div class="flex flex-wrap items-center gap-1.5 shrink-0">
                <button type="button" data-action="copy-link" data-url="${esc(shareUrl)}" class="btn-gold cursor-pointer rounded-full px-3 py-1.5 font-sans text-[10px] font-medium uppercase tracking-[0.14em]">
                  Copiar Link
                </button>
                <button type="button" data-action="whatsapp" data-id="${esc(f.id)}" data-url="${esc(shareUrl)}" class="cursor-pointer rounded-full border border-[#c6a05b]/70 bg-[#fffdf9] px-3 py-1.5 font-sans text-[10px] font-medium uppercase tracking-[0.14em] text-[#7c5d2c] hover:bg-[#f2e4c7]">
                  WhatsApp
                </button>
                <button type="button" data-action="rsvp" data-id="${esc(f.id)}" class="btn-gold-outline cursor-pointer rounded-full px-3 py-1.5 font-sans text-[10px] font-medium uppercase tracking-[0.14em]">
                  RSVP
                </button>
                <button type="button" data-action="edit" data-id="${esc(f.id)}" class="cursor-pointer rounded-full border border-[#d8c4a0] bg-[#fffdf9] px-3 py-1.5 font-sans text-[10px] font-medium uppercase tracking-[0.14em] text-[#5a4634] hover:bg-[#f3ead8]">
                  Editar
                </button>
                <button type="button" data-action="delete" data-id="${esc(f.id)}" class="cursor-pointer rounded-full border border-[#dfb1ab] bg-[#fdf5f3] px-3 py-1.5 font-sans text-[10px] font-medium uppercase tracking-[0.14em] text-[#9b3f33] hover:bg-[#fae6e2]">
                  Eliminar
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  let searchDebounce: number | null = null;
  searchInput?.addEventListener('input', () => {
    if (searchDebounce !== null) clearTimeout(searchDebounce);
    searchDebounce = window.setTimeout(() => loadFamilies(), 250);
  });
  statusSelect?.addEventListener('change', () => loadFamilies());
  sideSelect?.addEventListener('change', () => loadFamilies());

  // Family Card Action Delegation
  document.getElementById('families-admin-list')?.addEventListener('click', async (e) => {
    const btn = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    const id = btn.dataset.id || '';
    const family = familiesCache.find((f) => f.id === id);

    if (action === 'copy-link') {
      const url = btn.dataset.url || '';
      try {
        await navigator.clipboard.writeText(url);
        showToast('Enlace único copiado al portapapeles.');
      } catch {
        window.prompt('Copia este enlace único:', url);
      }
      return;
    }

    if (!family) return;

    if (action === 'toggle-sent') {
      try {
        await apiRequest(`/families/${family.id}`, {
          method: 'PATCH',
          auth: true,
          body: JSON.stringify({ invitation_sent: !family.invitation_sent }),
        });
        await Promise.all([loadFamilies(), loadDashboard()]);
        showToast(family.invitation_sent ? 'Marcada como sin enviar.' : 'Marcada como enviada.');
      } catch (err: any) {
        showToast(err?.message || 'Error al actualizar envío.', true);
      }
      return;
    }

    if (action === 'whatsapp') {
      const url = btn.dataset.url || '';
      const msg = buildInviteWhatsappMessage({
        familyName: family.family_name,
        tickets: family.assigned_tickets,
        url,
        coupleNames: settingsConfig?.couple?.fullNames,
        deadline: settingsConfig?.rsvp?.deadline,
        template: settingsConfig?.rsvp?.whatsappInviteMessage,
      });
      const cleanPhone = (family.contact_phone || '').replace(/\D+/g, '');
      const waUrl = cleanPhone
        ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`
        : `https://wa.me/?text=${encodeURIComponent(msg)}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');

      if (!family.invitation_sent) {
        apiRequest(`/families/${family.id}`, {
          method: 'PATCH',
          auth: true,
          body: JSON.stringify({ invitation_sent: true }),
        })
          .then(() => Promise.all([loadFamilies(), loadDashboard()]))
          .catch(() => {});
      }
      return;
    }

    if (action === 'edit') {
      openFamilyModal(family);
      return;
    }

    if (action === 'rsvp') {
      openRsvpModal(family);
      return;
    }

    if (action === 'delete') {
      if (!window.confirm(`¿Eliminar a "${family.family_name}" y todos sus integrantes?`)) return;
      try {
        await apiRequest(`/families/${family.id}`, { method: 'DELETE', auth: true });
        await Promise.all([loadFamilies(), loadDashboard()]);
        showToast('Familia eliminada.');
      } catch (err: any) {
        showToast(err?.message || 'No se pudo eliminar.', true);
      }
    }
  });

  // -------------------------------------------------------------------------
  // MODAL: ADD / EDIT FAMILY
  // -------------------------------------------------------------------------
  const familyModal = document.getElementById('family-modal');
  const familyForm = document.getElementById('family-form') as HTMLFormElement | null;

  function openFamilyModal(family?: FamilyAdminApi) {
    const title = document.getElementById('family-modal-title');
    if (title) title.textContent = family ? `Editar ${family.family_name}` : 'Nueva Familia Invitada';

    (document.getElementById('fam-id') as HTMLInputElement).value = family?.id || '';
    (document.getElementById('fam-name') as HTMLInputElement).value = family?.family_name || '';
    (document.getElementById('fam-tickets') as HTMLInputElement).value = String(family?.assigned_tickets ?? 2);
    (document.getElementById('fam-side') as HTMLSelectElement).value = family?.side || 'ambos';
    (document.getElementById('fam-table') as HTMLInputElement).value = family?.table_number || '';
    (document.getElementById('fam-phone') as HTMLInputElement).value = family?.contact_phone || '';
    (document.getElementById('fam-members') as HTMLTextAreaElement).value =
      family?.members.map((m) => m.full_name).join('\n') || '';
    (document.getElementById('fam-personal-msg') as HTMLTextAreaElement).value =
      family?.personal_message || '';
    (document.getElementById('fam-internal-notes') as HTMLInputElement).value =
      family?.internal_notes || '';
    (document.getElementById('fam-sent') as HTMLInputElement).checked = Boolean(family?.invitation_sent);

    familyModal?.classList.remove('hidden');
  }

  function closeFamilyModal() {
    familyModal?.classList.add('hidden');
  }

  document.getElementById('open-add-family-btn')?.addEventListener('click', () => openFamilyModal());
  document.getElementById('close-family-modal-btn')?.addEventListener('click', closeFamilyModal);
  document.getElementById('cancel-family-modal-btn')?.addEventListener('click', closeFamilyModal);

  // Export guest list & RSVP responses to Excel-compatible UTF-8 BOM CSV
  document.getElementById('export-csv-btn')?.addEventListener('click', () => {
    if (familiesCache.length === 0) {
      showToast('No hay familias para exportar.', true);
      return;
    }
    const origin = window.location.origin;
    const csvCell = (val: unknown) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const headers = [
      'Familia',
      'Lado',
      'Mesa',
      'Boletos Asignados',
      'Confirmados',
      'Estado RSVP',
      'Integrantes',
      'Asistentes Marcados',
      'Nota RSVP',
      'Teléfono',
      'Enviada',
      'Vista',
      'Notas Internas',
      'Enlace Personalizado',
    ];
    const rows = familiesCache.map((f) => {
      const membersList = f.members.map((m) => m.full_name).join(' | ');
      const attendingList = f.members
        .filter((m) => m.is_attending === true)
        .map((m) => m.full_name)
        .join(' | ');
      return [
        f.family_name,
        SIDE_LABELS[f.side] || f.side,
        f.table_number || '',
        f.assigned_tickets,
        f.confirmed_tickets,
        f.rsvp_status,
        membersList,
        attendingList,
        f.rsvp_note || '',
        f.contact_phone || '',
        f.invitation_sent ? 'Sí' : 'No',
        f.invitation_opened_at ? 'Sí' : 'No',
        f.internal_notes || '',
        `${origin}/invitacion?familia=${encodeURIComponent(f.slug)}`,
      ]
        .map(csvCell)
        .join(',');
    });

    const csvContent = '\uFEFF' + [headers.map(csvCell).join(','), ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `invitados-boda-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Lista exportada a CSV (compatible con Excel).');
  });

  familyForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = (document.getElementById('fam-id') as HTMLInputElement).value;
    const membersRaw = (document.getElementById('fam-members') as HTMLTextAreaElement).value;
    const members = membersRaw
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    const payload = {
      family_name: (document.getElementById('fam-name') as HTMLInputElement).value.trim(),
      assigned_tickets: Number((document.getElementById('fam-tickets') as HTMLInputElement).value),
      side: (document.getElementById('fam-side') as HTMLSelectElement).value,
      table_number: (document.getElementById('fam-table') as HTMLInputElement).value.trim() || null,
      contact_phone: (document.getElementById('fam-phone') as HTMLInputElement).value.trim() || null,
      personal_message: (document.getElementById('fam-personal-msg') as HTMLTextAreaElement).value.trim() || null,
      internal_notes: (document.getElementById('fam-internal-notes') as HTMLInputElement).value.trim() || null,
      invitation_sent: (document.getElementById('fam-sent') as HTMLInputElement).checked,
      members,
    };

    try {
      if (id) {
        await apiRequest(`/families/${id}`, {
          method: 'PATCH',
          auth: true,
          body: JSON.stringify(payload),
        });
        showToast('Familia actualizada correctamente.');
      } else {
        await apiRequest('/families', {
          method: 'POST',
          auth: true,
          body: JSON.stringify(payload),
        });
        showToast('Familia agregada correctamente.');
      }
      closeFamilyModal();
      await Promise.all([loadFamilies(), loadDashboard()]);
    } catch (err: any) {
      showToast(err?.message || 'Error al guardar familia.', true);
    }
  });

  // -------------------------------------------------------------------------
  // MODAL: MANUAL ADMIN RSVP OVERRIDE
  // -------------------------------------------------------------------------
  const rsvpModal = document.getElementById('rsvp-modal');
  const rsvpAdminForm = document.getElementById('admin-rsvp-form') as HTMLFormElement | null;

  function openRsvpModal(family: FamilyAdminApi) {
    const title = document.getElementById('rsvp-modal-title');
    if (title) title.textContent = `RSVP · ${family.family_name}`;
    (document.getElementById('rsvp-fam-id') as HTMLInputElement).value = family.id;
    const sel = document.getElementById('rsvp-confirmed-select') as HTMLSelectElement;
    sel.innerHTML = '';
    for (let n = family.assigned_tickets; n >= 1; n -= 1) {
      const opt = document.createElement('option');
      opt.value = String(n);
      opt.textContent = `Sí asisten — ${n} ${n === 1 ? 'persona' : 'personas'}`;
      sel.appendChild(opt);
    }
    const zeroOpt = document.createElement('option');
    zeroOpt.value = '0';
    zeroOpt.textContent = 'No asistirán (0 personas)';
    sel.appendChild(zeroOpt);

    if (family.rsvp_status !== 'pending') {
      sel.value = String(family.confirmed_tickets);
    }
    (document.getElementById('rsvp-admin-note') as HTMLInputElement).value = family.rsvp_note || '';
    rsvpModal?.classList.remove('hidden');
  }

  function closeRsvpModal() {
    rsvpModal?.classList.add('hidden');
  }

  document.getElementById('close-rsvp-modal-btn')?.addEventListener('click', closeRsvpModal);

  rsvpAdminForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = (document.getElementById('rsvp-fam-id') as HTMLInputElement).value;
    const confirmed_tickets = Number((document.getElementById('rsvp-confirmed-select') as HTMLSelectElement).value);
    const rsvp_note = (document.getElementById('rsvp-admin-note') as HTMLInputElement).value.trim() || null;

    try {
      await apiRequest(`/families/${id}/rsvp`, {
        method: 'PATCH',
        auth: true,
        body: JSON.stringify({ confirmed_tickets, rsvp_note }),
      });
      closeRsvpModal();
      await Promise.all([loadFamilies(), loadDashboard()]);
      showToast('Confirmación RSVP guardada.');
    } catch (err: any) {
      showToast(err?.message || 'Error al guardar RSVP.', true);
    }
  });

  document.getElementById('rsvp-reset-pending-btn')?.addEventListener('click', async () => {
    const id = (document.getElementById('rsvp-fam-id') as HTMLInputElement).value;
    try {
      await apiRequest(`/families/${id}/rsvp`, {
        method: 'PATCH',
        auth: true,
        body: JSON.stringify({ reset_to_pending: true }),
      });
      closeRsvpModal();
      await Promise.all([loadFamilies(), loadDashboard()]);
      showToast('Familia reiniciada a estado Pendiente.');
    } catch (err: any) {
      showToast(err?.message || 'No se pudo reiniciar RSVP.', true);
    }
  });

  // -------------------------------------------------------------------------
  // TAB 3: MUSIC & COLLABORATIVE SONGS
  // -------------------------------------------------------------------------
  function renderStarterSongsEditor() {
    const wrap = document.getElementById('starter-songs-editor');
    if (!wrap) return;
    const starters: Array<Record<string, string>> = Array.isArray(
      settingsConfig.playlist?.starterSongs
    )
      ? settingsConfig.playlist.starterSongs
      : [];

    if (starters.length === 0) {
      wrap.innerHTML = `<p class="font-serif italic text-[15px] text-[#8d745a]">Sin canciones base (solo se mostrarán las sugeridas por invitados).</p>`;
      return;
    }

    wrap.innerHTML = starters
      .map(
        (s, idx) => `
        <div class="starter-song-row grid grid-cols-1 sm:grid-cols-12 gap-1.5 rounded-xl border border-[#e7d6b8] bg-[#fffdf9] p-2">
          <input data-ss="title" type="text" value="${esc(s.title)}" placeholder="Canción *" class="cms-input sm:col-span-4" />
          <input data-ss="artist" type="text" value="${esc(s.artist || '')}" placeholder="Artista" class="cms-input sm:col-span-4" />
          <input data-ss="suggestedBy" type="text" value="${esc(s.suggestedBy || '')}" placeholder="Dedicatoria" class="cms-input sm:col-span-3" />
          <button type="button" data-remove-starter="${idx}" class="cursor-pointer rounded-xl border border-[#dfb1ab] bg-[#fdf5f3] px-2 py-1.5 font-sans text-[10px] text-[#9b3f33] sm:col-span-1">✕</button>
        </div>`
      )
      .join('');
  }

  function readStarterSongsFromEditor(): Array<{ title: string; artist: string; suggestedBy: string }> {
    return Array.from(document.querySelectorAll<HTMLElement>('.starter-song-row'))
      .map((row) => ({
        title: (row.querySelector('[data-ss="title"]') as HTMLInputElement).value.trim(),
        artist: (row.querySelector('[data-ss="artist"]') as HTMLInputElement).value.trim(),
        suggestedBy: (row.querySelector('[data-ss="suggestedBy"]') as HTMLInputElement).value.trim(),
      }))
      .filter((s) => Boolean(s.title));
  }

  function renderMusicSection() {
    const music = settingsConfig.music || {};
    const playlist = settingsConfig.playlist || {};
    const resolvedSrc = resolveMediaUrl(music.src || '/audio/a-sky-full-of-stars.mp3');

    const titleInput = document.getElementById('music-title-input') as HTMLInputElement | null;
    const artistInput = document.getElementById('music-artist-input') as HTMLInputElement | null;
    const srcInput = document.getElementById('music-src-input') as HTMLInputElement | null;
    const previewAudio = document.getElementById('admin-music-preview') as HTMLAudioElement | null;
    const srcLabel = document.getElementById('music-current-src');
    const badge = document.getElementById('music-source-badge');

    if (titleInput) titleInput.value = music.title || '';
    if (artistInput) artistInput.value = music.artist || '';
    if (srcInput) srcInput.value = music.src || '';
    if (previewAudio) previewAudio.src = resolvedSrc;
    if (srcLabel) srcLabel.textContent = resolvedSrc;
    if (badge) badge.textContent = music.isCustomUploaded ? 'Audio subido al servidor' : 'Ruta / URL personalizada';

    const plEnabled = document.getElementById('pl-enabled-input') as HTMLInputElement | null;
    const plAllow = document.getElementById('pl-allow-suggestions-input') as HTMLInputElement | null;
    const plShowSpot = document.getElementById('pl-show-spotify-input') as HTMLInputElement | null;
    const plBadge = document.getElementById('pl-badge-input') as HTMLInputElement | null;
    const plTitle = document.getElementById('pl-title-input') as HTMLInputElement | null;
    const plSubtitle = document.getElementById('pl-subtitle-input') as HTMLInputElement | null;
    const plQueueTitle = document.getElementById('pl-queue-title-input') as HTMLInputElement | null;
    const spotifyInput = document.getElementById('spotify-playlist-url-input') as HTMLInputElement | null;

    if (plEnabled) plEnabled.checked = playlist.enabled !== false;
    if (plAllow) plAllow.checked = playlist.allowSuggestions !== false;
    if (plShowSpot) plShowSpot.checked = playlist.showSpotifyButton !== false;
    if (plBadge) plBadge.value = playlist.badge || '¡A Bailar Toda la Noche!';
    if (plTitle) plTitle.value = playlist.title || 'Playlist Colaborativa';
    if (plSubtitle) plSubtitle.value = playlist.subtitle || '';
    if (plQueueTitle) plQueueTitle.value = playlist.queueTitle || 'Canciones en la pista';
    if (spotifyInput) spotifyInput.value = playlist.spotifyPlaylistUrl || '';

    renderStarterSongsEditor();
  }

  document.getElementById('music-upload-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fileInput = document.getElementById('music-file-input') as HTMLInputElement;
    const file = fileInput.files?.[0];
    if (!file) {
      showToast('Selecciona un archivo de audio (MP3, M4A, OGG o WAV).', true);
      return;
    }

    const title = (document.getElementById('music-title-input') as HTMLInputElement).value.trim();
    const artist = (document.getElementById('music-artist-input') as HTMLInputElement).value.trim();
    const fd = new FormData();
    fd.append('file', file);
    if (title) fd.append('title', title);
    if (artist) fd.append('artist', artist);

    const btn = document.getElementById('music-upload-btn') as HTMLButtonElement;
    btn.disabled = true;
    btn.textContent = 'Subiendo canción...';
    try {
      const res = await apiRequest<WeddingSettingsApi>('/settings/music/upload', {
        method: 'POST',
        auth: true,
        body: fd,
      });
      settingsConfig = res.config;
      renderMusicSection();
      fileInput.value = '';
      showToast('¡Canción subida y activada en la invitación!');
    } catch (err: any) {
      showToast(err?.message || 'Error al subir el audio.', true);
    } finally {
      btn.disabled = false;
      btn.textContent = 'Subir y Activar Canción';
    }
  });

  document.getElementById('music-meta-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = (document.getElementById('music-title-input') as HTMLInputElement).value.trim();
    const artist = (document.getElementById('music-artist-input') as HTMLInputElement).value.trim();
    const src = (document.getElementById('music-src-input') as HTMLInputElement).value.trim();
    try {
      const res = await apiRequest<WeddingSettingsApi>('/settings', {
        method: 'PATCH',
        auth: true,
        body: JSON.stringify({
          config: {
            music: {
              title: title || 'A Sky Full of Stars',
              artist: artist || '',
              src: src || '/audio/a-sky-full-of-stars.mp3',
            },
          },
        }),
      });
      settingsConfig = res.config;
      renderMusicSection();
      showToast('Datos de la canción actualizados.');
    } catch (err: any) {
      showToast(err?.message || 'Error al guardar canción.', true);
    }
  });

  document.getElementById('music-reset-btn')?.addEventListener('click', async () => {
    if (!window.confirm('¿Quitar el archivo de audio subido y restaurar la melodía por defecto?')) return;
    try {
      const res = await apiRequest<WeddingSettingsApi>('/settings/music', {
        method: 'DELETE',
        auth: true,
      });
      settingsConfig = res.config;
      renderMusicSection();
      showToast('Audio personalizado eliminado.');
    } catch (err: any) {
      showToast(err?.message || 'Error al quitar el audio.', true);
    }
  });

  document.getElementById('add-starter-song-btn')?.addEventListener('click', () => {
    settingsConfig.playlist = settingsConfig.playlist || {};
    settingsConfig.playlist.starterSongs = readStarterSongsFromEditor();
    settingsConfig.playlist.starterSongs.push({
      title: '',
      artist: '',
      suggestedBy: settingsConfig.couple?.fullNames || 'Alejandra & Axel',
    });
    renderStarterSongsEditor();
  });

  document.getElementById('starter-songs-editor')?.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>('[data-remove-starter]');
    if (!btn) return;
    settingsConfig.playlist = settingsConfig.playlist || {};
    const list = readStarterSongsFromEditor();
    list.splice(Number(btn.dataset.removeStarter), 1);
    settingsConfig.playlist.starterSongs = list;
    renderStarterSongsEditor();
  });

  document.getElementById('playlist-config-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const playlistPayload = {
      enabled: (document.getElementById('pl-enabled-input') as HTMLInputElement).checked,
      allowSuggestions: (document.getElementById('pl-allow-suggestions-input') as HTMLInputElement).checked,
      showSpotifyButton: (document.getElementById('pl-show-spotify-input') as HTMLInputElement).checked,
      badge: (document.getElementById('pl-badge-input') as HTMLInputElement).value.trim(),
      title: (document.getElementById('pl-title-input') as HTMLInputElement).value.trim(),
      subtitle: (document.getElementById('pl-subtitle-input') as HTMLInputElement).value.trim(),
      queueTitle: (document.getElementById('pl-queue-title-input') as HTMLInputElement).value.trim(),
      spotifyPlaylistUrl: (document.getElementById('spotify-playlist-url-input') as HTMLInputElement).value.trim(),
      starterSongs: readStarterSongsFromEditor(),
    };

    try {
      const res = await apiRequest<WeddingSettingsApi>('/settings', {
        method: 'PATCH',
        auth: true,
        body: JSON.stringify({ config: { playlist: playlistPayload } }),
      });
      settingsConfig = res.config;
      renderMusicSection();
      showToast('Configuración de canciones en la pista guardada.');
    } catch (err: any) {
      showToast(err?.message || 'Error al guardar configuración de playlist.', true);
    }
  });

  document.getElementById('admin-add-song-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = (document.getElementById('admin-song-title') as HTMLInputElement).value.trim();
    const artist = (document.getElementById('admin-song-artist') as HTMLInputElement).value.trim();
    const suggestedBy =
      (document.getElementById('admin-song-by') as HTMLInputElement).value.trim() ||
      settingsConfig.couple?.fullNames ||
      'Novios';
    if (!title) return;

    try {
      await apiRequest('/songs', {
        method: 'POST',
        body: JSON.stringify({ title, artist, suggested_by: suggestedBy }),
      });
      (document.getElementById('admin-add-song-form') as HTMLFormElement).reset();
      await loadSongs();
      showToast('Canción agregada a la pista.');
    } catch (err: any) {
      showToast(err?.message || 'No se pudo agregar la canción.', true);
    }
  });

  async function loadSongs() {
    const songs = await apiRequest<SongSuggestionApi[]>('/songs');
    const listEl = document.getElementById('admin-songs-list');
    const countEl = document.getElementById('admin-songs-count');
    if (countEl) countEl.textContent = `${songs.length} ${songs.length === 1 ? 'canción' : 'canciones'}`;
    if (!listEl) return;

    if (songs.length === 0) {
      listEl.innerHTML = `<li class="rounded-xl border border-dashed border-[#dec391] p-5 text-center font-serif italic text-[16.5px] text-[#8d745a]">Aún no hay canciones sugeridas por invitados.</li>`;
      return;
    }

    listEl.innerHTML = songs
      .map(
        (s) => `
        <li class="flex items-center justify-between gap-3 rounded-xl border border-[#e6d4b4] bg-[#fbf7ee] px-3.5 py-2.5">
          <div class="min-w-0">
            <p class="truncate font-serif text-[17.5px] font-semibold text-[#463629]">${esc(s.title)}</p>
            <p class="truncate font-serif italic text-[14.5px] text-[#7a6550]">${esc([s.artist, `por ${s.suggested_by}`].filter(Boolean).join(' · '))}</p>
          </div>
          <button
            type="button"
            data-delete-song="${esc(s.id)}"
            class="shrink-0 cursor-pointer rounded-full border border-[#dfb1ab] bg-[#fdf5f3] px-3 py-1 font-sans text-[9.5px] uppercase tracking-[0.14em] text-[#9b3f33] hover:bg-[#fae6e2]"
          >
            Eliminar
          </button>
        </li>`
      )
      .join('');
  }

  document.getElementById('admin-songs-list')?.addEventListener('click', async (e) => {
    const btn = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>('[data-delete-song]');
    if (!btn) return;
    const songId = btn.dataset.deleteSong;
    if (!songId) return;
    try {
      await apiRequest(`/songs/${songId}`, { method: 'DELETE', auth: true });
      await loadSongs();
      showToast('Canción eliminada de la playlist.');
    } catch (err: any) {
      showToast(err?.message || 'No se pudo eliminar la canción.', true);
    }
  });

  // -------------------------------------------------------------------------
  // TAB 4: FULL INVITATION CONTENT EDITOR (CMS)
  // -------------------------------------------------------------------------
  function renderTimelineEditor() {
    const wrap = document.getElementById('cms-timeline-editor');
    if (!wrap) return;
    const events: Array<Record<string, string>> = Array.isArray(settingsConfig.timeline)
      ? settingsConfig.timeline
      : [];

    wrap.innerHTML = events
      .map(
        (ev, idx) => `
        <div class="timeline-editor-row grid grid-cols-1 gap-2 rounded-2xl border border-[#ead9ba] bg-[#fbf7ee] p-3.5 sm:grid-cols-12">
          <input data-tl="time" type="text" value="${esc(ev.time)}" placeholder="5:30 PM" class="cms-input sm:col-span-2" />
          <input data-tl="title" type="text" value="${esc(ev.title)}" placeholder="Título" class="cms-input sm:col-span-3" />
          <input data-tl="subtitle" type="text" value="${esc(ev.subtitle)}" placeholder="Descripción" class="cms-input sm:col-span-4" />
          <select data-tl="icon" class="cms-input sm:col-span-2">
            ${ICON_OPTIONS.map((o) => `<option value="${o.value}" ${ev.icon === o.value ? 'selected' : ''}>${o.label}</option>`).join('')}
          </select>
          <button type="button" data-remove-tl="${idx}" class="cursor-pointer rounded-xl border border-[#dfb1ab] bg-[#fdf5f3] px-2 py-2 font-sans text-[11px] text-[#9b3f33] sm:col-span-1">✕</button>
        </div>`
      )
      .join('');
  }

  function renderStoresEditor() {
    const wrap = document.getElementById('cms-stores-editor');
    if (!wrap) return;
    const stores: Array<Record<string, string>> = Array.isArray(settingsConfig.gifts?.stores)
      ? settingsConfig.gifts.stores
      : [];

    wrap.innerHTML = stores
      .map(
        (st, idx) => `
        <div class="store-editor-row grid grid-cols-1 gap-2 rounded-2xl border border-[#ead9ba] bg-[#fbf7ee] p-3.5 sm:grid-cols-2">
          <input data-st="name" type="text" value="${esc(st.name)}" placeholder="Nombre (ej. Liverpool)" class="cms-input" />
          <input data-st="eventNumber" type="text" value="${esc(st.eventNumber || '')}" placeholder="Número de evento (opcional)" class="cms-input" />
          <input data-st="description" type="text" value="${esc(st.description)}" placeholder="Descripción" class="cms-input sm:col-span-2" />
          <input data-st="url" type="url" value="${esc(st.url)}" placeholder="https://..." class="cms-input font-mono text-[13px]" />
          <div class="flex gap-2">
            <input data-st="buttonLabel" type="text" value="${esc(st.buttonLabel)}" placeholder="Texto del botón" class="cms-input flex-1" />
            <button type="button" data-remove-store="${idx}" class="cursor-pointer rounded-xl border border-[#dfb1ab] bg-[#fdf5f3] px-3 font-sans text-[11px] text-[#9b3f33]">✕</button>
          </div>
        </div>`
      )
      .join('');
  }

  function renderGalleryEditor() {
    const wrap = document.getElementById('cms-gallery-editor');
    if (!wrap) return;
    const photos: Array<Record<string, any>> = Array.isArray(settingsConfig.gallery)
      ? settingsConfig.gallery
      : [];

    wrap.innerHTML = photos
      .map(
        (ph, idx) => `
        <div class="gallery-editor-row grid grid-cols-1 gap-2 rounded-2xl border border-[#ead9ba] bg-[#fbf7ee] p-3.5 sm:grid-cols-12 items-center">
          <div class="sm:col-span-2 flex justify-center">
            <img src="${esc(resolveMediaUrl(ph.src))}" alt="" class="h-16 w-14 rounded-xl border border-[#dec391] object-cover bg-[#efe6d8]" />
          </div>
          <div class="sm:col-span-9 grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div class="sm:col-span-2 flex gap-2">
              <input data-gal="src" type="text" value="${esc(ph.src)}" placeholder="/images/gallery-1.jpg o URL" class="cms-input font-mono text-[12.5px] flex-1" />
              <label class="btn-gold-outline inline-flex shrink-0 cursor-pointer items-center justify-center rounded-xl px-3 py-1.5 font-sans text-[10px] font-medium uppercase tracking-[0.14em]">
                Subir
                <input type="file" accept="image/jpeg,image/png,image/webp" class="hidden" data-upload-gallery="${idx}" />
              </label>
            </div>
            <input data-gal="caption" type="text" value="${esc(ph.caption)}" placeholder="Pie de foto" class="cms-input" />
            <select data-gal="aspect" class="cms-input">
              <option value="arch" ${ph.aspect === 'arch' ? 'selected' : ''}>Marco en Arco</option>
              <option value="portrait" ${ph.aspect !== 'arch' ? 'selected' : ''}>Marco Curvo</option>
            </select>
          </div>
          <div class="sm:col-span-1 flex justify-end">
            <button type="button" data-remove-gallery="${idx}" class="cursor-pointer rounded-xl border border-[#dfb1ab] bg-[#fdf5f3] px-3 py-2 font-sans text-[11px] text-[#9b3f33]">✕</button>
          </div>
        </div>`
      )
      .join('');
  }

  function syncDynamicEditorsIntoConfig() {
    const tlRows = Array.from(document.querySelectorAll<HTMLElement>('.timeline-editor-row'));
    if (tlRows.length > 0) {
      settingsConfig.timeline = tlRows.map((row) => ({
        time: (row.querySelector('[data-tl="time"]') as HTMLInputElement).value.trim(),
        title: (row.querySelector('[data-tl="title"]') as HTMLInputElement).value.trim(),
        subtitle: (row.querySelector('[data-tl="subtitle"]') as HTMLInputElement).value.trim(),
        icon: (row.querySelector('[data-tl="icon"]') as HTMLSelectElement).value,
      }));
    }

    const stRows = Array.from(document.querySelectorAll<HTMLElement>('.store-editor-row'));
    settingsConfig.gifts = settingsConfig.gifts || {};
    settingsConfig.gifts.stores = stRows.map((row) => ({
      name: (row.querySelector('[data-st="name"]') as HTMLInputElement).value.trim(),
      eventNumber: (row.querySelector('[data-st="eventNumber"]') as HTMLInputElement).value.trim(),
      description: (row.querySelector('[data-st="description"]') as HTMLInputElement).value.trim(),
      url: (row.querySelector('[data-st="url"]') as HTMLInputElement).value.trim(),
      buttonLabel: (row.querySelector('[data-st="buttonLabel"]') as HTMLInputElement).value.trim() || 'Ver Mesa',
    }));

    const galRows = Array.from(document.querySelectorAll<HTMLElement>('.gallery-editor-row'));
    if (galRows.length > 0 || Array.isArray(settingsConfig.gallery)) {
      settingsConfig.gallery = galRows
        .map((row, idx) => {
          const src = (row.querySelector('[data-gal="src"]') as HTMLInputElement).value.trim();
          const caption = (row.querySelector('[data-gal="caption"]') as HTMLInputElement).value.trim();
          const aspect = (row.querySelector('[data-gal="aspect"]') as HTMLSelectElement).value;
          return {
            src,
            alt: caption || `Fotografía de boda ${idx + 1}`,
            caption,
            aspect,
            parallaxSpeed: idx % 2 === 0 ? -20 : 24,
          };
        })
        .filter((p) => Boolean(p.src));
    }

    if (document.getElementById('starter-songs-editor')) {
      settingsConfig.playlist = settingsConfig.playlist || {};
      settingsConfig.playlist.starterSongs = readStarterSongsFromEditor();
    }
  }

  function updateWhatsappInvitePreview() {
    const previewEl = document.getElementById('wa-invite-preview');
    const tplInput = document.querySelector<HTMLTextAreaElement>(
      '[data-cfg="rsvp.whatsappInviteMessage"]'
    );
    if (!previewEl || !tplInput) return;
    previewEl.textContent = buildInviteWhatsappMessage({
      familyName: 'Familia Ejemplo',
      tickets: 4,
      url: `${window.location.origin}/invitacion?familia=familia-ejemplo`,
      coupleNames: settingsConfig?.couple?.fullNames,
      deadline: settingsConfig?.rsvp?.deadline,
      template: tplInput.value,
    });
  }

  document
    .querySelector<HTMLTextAreaElement>('[data-cfg="rsvp.whatsappInviteMessage"]')
    ?.addEventListener('input', updateWhatsappInvitePreview);

  function populateCmsForm() {
    document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('[data-cfg]').forEach((el) => {
      const path = el.dataset.cfg!;
      const val = getNested(settingsConfig, path);
      el.value = val !== undefined && val !== null ? String(val) : '';
    });
    document.querySelectorAll<HTMLInputElement>('[data-cfg-bool]').forEach((el) => {
      const path = el.dataset.cfgBool!;
      el.checked = Boolean(getNested(settingsConfig, path));
    });
    renderTimelineEditor();
    renderStoresEditor();
    renderGalleryEditor();
    renderMusicSection();
    updateWhatsappInvitePreview();
  }

  // Upload helper for hero/venue images and gallery photos
  async function uploadImageFile(file: File): Promise<string> {
    const fd = new FormData();
    fd.append('file', file);
    const res = await apiRequest<{ url: string }>('/settings/image/upload', {
      method: 'POST',
      auth: true,
      body: fd,
    });
    return res.url;
  }

  document.getElementById('cms-full-form')?.addEventListener('change', async (e) => {
    const input = e.target as HTMLInputElement | null;
    if (!input || input.type !== 'file') return;
    const file = input.files?.[0];
    if (!file) return;

    const targetPath = input.dataset.uploadTarget;
    const galleryIdx = input.dataset.uploadGallery;

    try {
      showToast('Subiendo imagen...');
      const uploadedUrl = await uploadImageFile(file);
      if (targetPath) {
        const textInput = document.querySelector<HTMLInputElement>(`[data-cfg="${targetPath}"]`);
        if (textInput) textInput.value = uploadedUrl;
        setNested(settingsConfig, targetPath, uploadedUrl);
        showToast('Imagen subida. Pulsa "Guardar Todo" para publicarla.');
      } else if (galleryIdx !== undefined) {
        syncDynamicEditorsIntoConfig();
        const idx = Number(galleryIdx);
        if (settingsConfig.gallery?.[idx]) {
          settingsConfig.gallery[idx].src = uploadedUrl;
          renderGalleryEditor();
        }
        showToast('Foto de galería subida. Pulsa "Guardar Todo" para publicarla.');
      }
    } catch (err: any) {
      showToast(err?.message || 'Error al subir la imagen.', true);
    } finally {
      input.value = '';
    }
  });

  document.getElementById('cms-add-gallery-btn')?.addEventListener('click', () => {
    syncDynamicEditorsIntoConfig();
    settingsConfig.gallery = settingsConfig.gallery || [];
    settingsConfig.gallery.push({
      src: '/images/gallery-1.jpg',
      alt: 'Nueva foto de boda',
      caption: 'Un momento inolvidable',
      aspect: settingsConfig.gallery.length % 2 === 0 ? 'arch' : 'portrait',
      parallaxSpeed: settingsConfig.gallery.length % 2 === 0 ? -20 : 24,
    });
    renderGalleryEditor();
  });

  document.getElementById('cms-gallery-editor')?.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>('[data-remove-gallery]');
    if (!btn) return;
    syncDynamicEditorsIntoConfig();
    settingsConfig.gallery.splice(Number(btn.dataset.removeGallery), 1);
    renderGalleryEditor();
  });

  document.getElementById('cms-add-timeline-btn')?.addEventListener('click', () => {
    syncDynamicEditorsIntoConfig();
    settingsConfig.timeline = settingsConfig.timeline || [];
    settingsConfig.timeline.push({ time: '9:00 PM', title: 'Nuevo momento', subtitle: '', icon: 'welcome' });
    renderTimelineEditor();
  });

  document.getElementById('cms-timeline-editor')?.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>('[data-remove-tl]');
    if (!btn) return;
    syncDynamicEditorsIntoConfig();
    settingsConfig.timeline.splice(Number(btn.dataset.removeTl), 1);
    renderTimelineEditor();
  });

  document.getElementById('cms-add-store-btn')?.addEventListener('click', () => {
    syncDynamicEditorsIntoConfig();
    settingsConfig.gifts = settingsConfig.gifts || {};
    settingsConfig.gifts.stores = settingsConfig.gifts.stores || [];
    settingsConfig.gifts.stores.push({
      name: 'Nueva Tienda',
      eventNumber: '',
      description: '',
      url: 'https://',
      buttonLabel: 'Ver Lista',
    });
    renderStoresEditor();
  });

  document.getElementById('cms-stores-editor')?.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>('[data-remove-store]');
    if (!btn) return;
    syncDynamicEditorsIntoConfig();
    settingsConfig.gifts.stores.splice(Number(btn.dataset.removeStore), 1);
    renderStoresEditor();
  });

  document.getElementById('cms-full-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('[data-cfg]').forEach((el) => {
      setNested(settingsConfig, el.dataset.cfg!, el.value.trim());
    });
    document.querySelectorAll<HTMLInputElement>('[data-cfg-bool]').forEach((el) => {
      setNested(settingsConfig, el.dataset.cfgBool!, el.checked);
    });
    syncDynamicEditorsIntoConfig();

    const bride = settingsConfig.couple?.bride || '';
    const groom = settingsConfig.couple?.groom || '';
    if (bride && groom) {
      settingsConfig.couple.fullNames = `${bride} & ${groom}`;
    }

    const btn = document.getElementById('cms-save-btn') as HTMLButtonElement;
    btn.disabled = true;
    btn.textContent = 'Guardando...';
    try {
      const res = await apiRequest<WeddingSettingsApi>('/settings', {
        method: 'PUT',
        auth: true,
        body: JSON.stringify({ config: settingsConfig }),
      });
      settingsConfig = res.config;
      populateCmsForm();
      showToast('¡Cambios guardados y publicados en la invitación!');
    } catch (err: any) {
      showToast(err?.message || 'Error al guardar cambios.', true);
    } finally {
      btn.disabled = false;
      btn.textContent = 'Guardar Todo';
    }
  });

  document.getElementById('cms-reset-btn')?.addEventListener('click', async () => {
    if (!window.confirm('¿Restaurar todo el contenido de la invitación a sus valores iniciales?')) return;
    try {
      const res = await apiRequest<WeddingSettingsApi>('/settings/reset', {
        method: 'POST',
        auth: true,
      });
      settingsConfig = res.config;
      populateCmsForm();
      showToast('Configuración restaurada a valores por defecto.');
    } catch (err: any) {
      showToast(err?.message || 'Error al restaurar.', true);
    }
  });

  async function loadSettings() {
    const res = await apiRequest<WeddingSettingsApi>('/settings');
    settingsConfig = res.config;
    populateCmsForm();
  }

  // -------------------------------------------------------------------------
  // TAB 5: ADMINISTRATORS
  // -------------------------------------------------------------------------
  async function loadAdmins() {
    const users = await apiRequest<AdminUser[]>('/users', { auth: true });
    const listEl = document.getElementById('admins-list');
    if (!listEl) return;
    listEl.innerHTML = users
      .map(
        (u) => `
        <li class="flex items-center justify-between gap-2 rounded-xl border border-[#e6d4b4] bg-[#fbf7ee] px-4 py-3">
          <div>
            <p class="font-serif text-[19px] font-semibold text-[#463629]">${esc(u.full_name)}</p>
            <p class="font-mono text-[12px] text-[#8d7458]">${esc(u.email)}</p>
          </div>
          <span class="rounded-full border border-[#dec38e] bg-[#fffdf9] px-3 py-0.5 font-sans text-[10px] uppercase tracking-[0.14em] text-[#8d6b34]">${esc(u.role)}</span>
        </li>`
      )
      .join('');
  }

  document.getElementById('create-admin-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const full_name = (document.getElementById('new-admin-name') as HTMLInputElement).value.trim();
    const email = (document.getElementById('new-admin-email') as HTMLInputElement).value.trim();
    const password = (document.getElementById('new-admin-password') as HTMLInputElement).value;
    const role = (document.getElementById('new-admin-role') as HTMLSelectElement).value;

    try {
      await apiRequest('/users', {
        method: 'POST',
        auth: true,
        body: JSON.stringify({ full_name, email, password, role }),
      });
      (document.getElementById('create-admin-form') as HTMLFormElement).reset();
      await loadAdmins();
      showToast('Nuevo administrador creado.');
    } catch (err: any) {
      showToast(err?.message || 'Error al crear administrador.', true);
    }
  });

  // -------------------------------------------------------------------------
  // BOOTSTRAP AUTHENTICATED SESSION
  // -------------------------------------------------------------------------
  async function refreshAllData() {
    await Promise.all([
      loadDashboard(),
      loadFamilies(),
      loadSettings(),
      loadSongs(),
      loadAdmins(),
    ]);
  }

  async function enterAuthenticatedApp() {
    currentUser = await apiRequest<AdminUser>('/auth/me', { auth: true });
    const label = document.getElementById('admin-user-label');
    if (label) label.textContent = `Conectado como ${currentUser.full_name} (${currentUser.email})`;
    authScreen?.classList.add('hidden');
    adminShell?.classList.remove('hidden');
    selectTab(activeTab);
    await refreshAllData();
  }

  // Initial check
  (async () => {
    if (getAdminToken()) {
      try {
        await enterAuthenticatedApp();
        return;
      } catch {
        clearAdminToken();
      }
    }
    authScreen?.classList.remove('hidden');
    adminShell?.classList.add('hidden');
  })();
}
