(() => {
  // Skip inside iframe embeds used by the portfolio door transition
  if (document.documentElement.classList.contains('embed') || window.self !== window.top) return;

  const VAPI_ASSISTANT_ID = 'f0175a76-a104-47aa-b216-bec5145e848c';
  // Paste your Vapi Public API Key from https://dashboard.vapi.ai/org/api-keys
  const VAPI_PUBLIC_KEY = '056a9feb-bfd3-4170-92b8-01afb7e01d1f';

  const params = new URLSearchParams(location.search);
  const urlKey = params.get('vapiKey');
  if (urlKey) {
    try { localStorage.setItem('vapi_public_key', urlKey.trim()); } catch (e) {}
  }

  const getPublicKey = () => {
    if (VAPI_PUBLIC_KEY && VAPI_PUBLIC_KEY !== 'YOUR_VAPI_PUBLIC_KEY') return VAPI_PUBLIC_KEY;
    try { return localStorage.getItem('vapi_public_key') || ''; } catch (e) { return ''; }
  };

  const getTheme = () => (document.documentElement.dataset.mode === 'dark' ? 'dark' : 'light');

  let widgetEl = null;

  function mountVapiWidget(publicKey) {
    const existingSetup = document.getElementById('vapi-setup-launcher');
    if (existingSetup) existingSetup.remove();
    const existingModal = document.getElementById('vapi-setup-modal');
    if (existingModal) existingModal.remove();

    if (!document.querySelector('script[data-vapi-widget]')) {
      const s = document.createElement('script');
      s.src = 'https://unpkg.com/@vapi-ai/client-sdk-react/dist/embed/widget.umd.js';
      s.async = true;
      s.type = 'text/javascript';
      s.dataset.vapiWidget = '1';
      document.head.appendChild(s);
    }

    if (widgetEl) widgetEl.remove();
    const theme = getTheme();
    widgetEl = document.createElement('vapi-widget');
    widgetEl.setAttribute('public-key', publicKey);
    widgetEl.setAttribute('assistant-id', VAPI_ASSISTANT_ID);
    widgetEl.setAttribute('mode', 'hybrid');
    widgetEl.setAttribute('theme', theme);
    widgetEl.setAttribute('size', 'compact');
    widgetEl.setAttribute('accent-color', theme === 'dark' ? '#D9C6C6' : '#6B4F4F');
    widgetEl.setAttribute('cta-title', 'Ask AI');
    widgetEl.setAttribute('title', 'Abdullah Bajwa · AI Assistant');
    widgetEl.setAttribute('main-label', 'Ask about Abdullah Bajwa’s skills, experience & projects');
    widgetEl.setAttribute('start-button-text', 'Start Voice / Chat');
    widgetEl.setAttribute('end-button-text', 'End');
    widgetEl.setAttribute('assistant-overrides', JSON.stringify({
      firstMessage: "Hi! I'm Abdullah Bajwa's AI portfolio assistant. Ask me about his skills, work experience, AI/web/app projects, or how to hire him!",
      variableValues: {
        ownerName: 'Abdullah Bajwa',
        role: 'Freelance Web Developer, App Developer, UI/UX Designer, Graphic Designer, AI Developer & Photographer',
        email: 'ahsanstarn@gmail.com',
        skills: 'Web Development, iOS/App Development, AI Development (Vapi Voice Agents, LLM Workflows, RAG, AI Web Apps), UI/UX Design (Figma, Framer), Graphic Design (Adobe Illustrator), Photography',
        experience: 'Independent Freelancer (Oct 2026-Now); Graphic Designer at Himspring LLC (Jul-Sep 2026); UI/UX Designer at Quicko Pvt Ltd (Jan-Jun 2026); Graphic Designer Intern at WBT (Jan-May 2025); B.Tech Computer Science at PDEU (2022-2026)'
      }
    }));
    document.body.appendChild(widgetEl);

    new MutationObserver(() => {
      if (!widgetEl) return;
      const t = getTheme();
      widgetEl.setAttribute('theme', t);
      widgetEl.setAttribute('accent-color', t === 'dark' ? '#D9C6C6' : '#6B4F4F');
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] });
  }

  function mountSetupLauncher() {
    if (document.getElementById('vapi-setup-launcher')) return;

    const style = document.createElement('style');
    style.textContent = `
      #vapi-setup-launcher{position:fixed;right:max(18px,env(safe-area-inset-right));bottom:calc(max(20px,env(safe-area-inset-bottom)) + 64px);z-index:95;
        display:inline-flex;align-items:center;gap:9px;height:46px;padding:0 18px;border-radius:999px;border:1px solid rgba(var(--fg-rgb,26,24,24),.16);
        background:var(--fg,#1A1818);color:var(--bg,#E8E4E0);font-family:var(--font,system-ui,sans-serif);font-size:13.5px;font-weight:600;
        cursor:pointer;box-shadow:0 12px 30px -10px rgba(0,0,0,.35);transition:transform .25s cubic-bezier(.16,1,.3,1),opacity .25s}
      #vapi-setup-launcher:hover{transform:translateY(-2px)}
      #vapi-setup-launcher i{width:8px;height:8px;border-radius:50%;background:#5eead4;box-shadow:0 0 0 4px rgba(94,234,212,.2)}
      #vapi-setup-modal{position:fixed;inset:0;z-index:130;display:none;align-items:center;justify-content:center;padding:20px;
        background:rgba(10,10,10,.55);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
      #vapi-setup-modal.open{display:flex}
      #vapi-setup-box{width:100%;max-width:440px;border-radius:22px;padding:26px;background:var(--card,#F3F0EC);color:var(--fg,#1A1818);
        border:1px solid rgba(var(--fg-rgb,26,24,24),.12);box-shadow:0 30px 70px -20px rgba(0,0,0,.45);font-family:var(--font,system-ui,sans-serif)}
      #vapi-setup-box h3{font-size:20px;font-weight:600;letter-spacing:-.02em;margin-bottom:8px}
      #vapi-setup-box p{font-size:14px;line-height:1.55;opacity:.78;margin-bottom:14px}
      #vapi-setup-box code{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12px;padding:2px 6px;border-radius:6px;background:rgba(var(--fg-rgb,26,24,24),.08)}
      #vapi-setup-box input{width:100%;height:42px;padding:0 12px;border-radius:10px;border:1px solid rgba(var(--fg-rgb,26,24,24),.2);
        background:transparent;color:inherit;font-size:13.5px;margin-bottom:12px}
      #vapi-setup-actions{display:flex;gap:10px;justify-content:flex-end}
      #vapi-setup-actions button{height:38px;padding:0 16px;border-radius:999px;font-size:13px;font-weight:600;cursor:pointer;border:1px solid rgba(var(--fg-rgb,26,24,24),.16);background:transparent;color:inherit}
      #vapi-setup-actions button.primary{background:var(--fg,#1A1818);color:var(--bg,#E8E4E0);border-color:transparent}
    `;
    document.head.appendChild(style);

    const btn = document.createElement('button');
    btn.id = 'vapi-setup-launcher';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Open AI Assistant');
    btn.innerHTML = '<i></i><span>Ask AI</span>';

    const modal = document.createElement('div');
    modal.id = 'vapi-setup-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML = `
      <div id="vapi-setup-box">
        <h3>Vapi AI Assistant Ready</h3>
        <p>Assistant ID <code>${VAPI_ASSISTANT_ID}</code> is connected. Add your <strong>Vapi Public Key</strong> from Vapi Dashboard → API Keys to activate live voice &amp; chat.</p>
        <input id="vapi-key-input" type="text" placeholder="Paste Vapi Public Key to test now..." autocomplete="off" />
        <div id="vapi-setup-actions">
          <button type="button" id="vapi-setup-close">Close</button>
          <button type="button" class="primary" id="vapi-setup-save">Activate AI</button>
        </div>
      </div>
    `;

    btn.addEventListener('click', () => modal.classList.add('open'));
    modal.addEventListener('click', e => { if (e.target === modal) modal.classList.remove('open'); });
    modal.querySelector('#vapi-setup-close').addEventListener('click', () => modal.classList.remove('open'));
    modal.querySelector('#vapi-setup-save').addEventListener('click', () => {
      const val = modal.querySelector('#vapi-key-input').value.trim();
      if (!val) return;
      try { localStorage.setItem('vapi_public_key', val); } catch (e) {}
      mountVapiWidget(val);
    });

    document.body.appendChild(btn);
    document.body.appendChild(modal);
  }

  window.openVapiAssistant = () => {
    const key = getPublicKey();
    if (key) {
      const w = document.querySelector('vapi-widget');
      const shadowBtn = w?.shadowRoot?.querySelector('button');
      if (shadowBtn) shadowBtn.click();
    } else {
      document.getElementById('vapi-setup-modal')?.classList.add('open');
    }
  };

  function init() {
    const key = getPublicKey();
    if (key) mountVapiWidget(key);
    else mountSetupLauncher();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
