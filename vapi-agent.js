(() => {
  // Skip inside iframe embeds used by the portfolio door transition
  if (document.documentElement.classList.contains('embed') || window.self !== window.top) return;

  // Leave '' for same-site (/ai-studio/), or set to your separate AI website URL e.g. 'https://abdullah-ai.vercel.app'
  const AI_API_BASE = '';

  const HISTORY = [
    {
      role: 'assistant',
      content: "Hi! I'm **Abdullah Bajwa's AI Assistant**. Ask me about his **skills**, **work experience**, **AI/web/app projects**, or **how to hire him**!"
    }
  ];

  function localFallback(text) {
    const q = String(text || '').toLowerCase();
    if (/\b(hire|contact|contect|email|mail|linkedin|reach|book|price|cost|quote|project|kaam|rabta|details?)\b/.test(q)) {
      return "You can reach **Abdullah Bajwa** directly via:\n• **Email:** abdullahbajwa4090@gmail.com\n• **LinkedIn:** https://www.linkedin.com/in/abdullah-bajwa-641786382/\n\nOr click **Hire me** on the website — he replies within 1 business day!";
    }
    if (/\b(ai|agent|vapi|llm|rag|bot|chatbot|voice)\b/.test(q)) {
      return "Abdullah builds **AI Voice & Chat Agents**, **LLM workflows & tool calling**, **RAG knowledge bases**, and **custom AI web apps/copilots**. Open the **AI Development** door to see 6 featured AI systems!";
    }
    if (/\b(exp|experience|work|history|story|job|intern|quicko|himspring|wbt|degree|edu|college)\b/.test(q)) {
      return "**Abdullah Bajwa's Experience:**\n• **Independent Freelancer** (Oct 2026–Now): Websites, iOS apps, AI agents & design\n• **Graphic Designer @ Himspring LLC** (Jul–Sep 2026)\n• **UI/UX Designer @ Quicko Pvt Ltd** (Jan–Jun 2026): Figma & Framer financial tools\n• **Graphic Design Intern @ WBT** (Jan–May 2025)\n• **B.Tech Computer Science**, PDEU (2022–2026)";
    }
    if (/\b(skill|skills|stack|know|kya|aata|service|services|web|app|ios|ui|ux|figma|graphic|photo)\b/.test(q)) {
      return "**Abdullah's Core Skills:**\n1. **Web Development** (HTML/CSS/JS, Next.js, Framer, SEO)\n2. **App Development** (Native iOS apps & games)\n3. **AI Development** (Voice/Chat Agents, RAG, LLM Copilots)\n4. **UI/UX Design** (Figma, wireframes, prototypes)\n5. **Graphic Design** (Adobe Illustrator, branding, pitch decks)\n6. **Photography** (Architecture, concerts, sport, product)";
    }
    return "Abdullah Bajwa is a remote-first **Web, App & AI Developer**, **UI/UX & Graphic Designer**, and **Photographer** (B.Tech CS, PDEU). Ask me about his **skills**, **experience**, **projects**, or **contact details**!";
  }

  function formatMsg(text) {
    const esc = String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    return esc
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer" style="color:inherit;text-decoration:underline">$1</a>')
      .replace(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g, '<a href="mailto:$1" style="color:inherit;text-decoration:underline">$1</a>')
      .replace(/\n/g, '<br>');
  }

  function mountWidget() {
    if (document.getElementById('ab-ai-root')) return;

    const style = document.createElement('style');
    style.textContent = `
      #ab-ai-root{--ai-bg:#FBFAF8;--ai-fg:#1A1818;--ai-muted:rgba(26,24,24,.62);--ai-border:rgba(26,24,24,.12);
        --ai-accent:#6B4F4F;--ai-user-bg:#6B4F4F;--ai-user-fg:#FBFAF8;--ai-bot-bg:#EFECE7;
        font-family:var(--font,'Onest',ui-sans-serif,system-ui,sans-serif)}
      html[data-mode="dark"] #ab-ai-root{--ai-bg:#1F1D1D;--ai-fg:#E8E4E0;--ai-muted:rgba(232,228,224,.62);--ai-border:rgba(232,228,224,.14);
        --ai-accent:#D9C6C6;--ai-user-bg:#D9C6C6;--ai-user-fg:#1A1818;--ai-bot-bg:#2B2828}
      #ab-ai-fab{position:fixed;right:max(1.25rem,env(safe-area-inset-right));bottom:max(1.25rem,env(safe-area-inset-bottom));z-index:95;
        display:inline-flex;align-items:center;gap:9px;height:48px;padding:0 18px;border-radius:999px;border:1px solid var(--ai-border);
        background:var(--fg,#1A1818);color:var(--bg,#E8E4E0);font:600 14px/1 inherit;cursor:pointer;
        box-shadow:0 14px 32px -10px rgba(0,0,0,.42);transition:transform .25s cubic-bezier(.16,1,.3,1)}
      #ab-ai-fab:hover{transform:translateY(-2px)}
      #ab-ai-fab i{width:8px;height:8px;border-radius:50%;background:#14b8a6;box-shadow:0 0 0 4px rgba(20,184,166,.22)}
      #ab-ai-panel{position:fixed;right:max(1.25rem,env(safe-area-inset-right));bottom:max(1.25rem,env(safe-area-inset-bottom));z-index:130;
        width:min(390px,calc(100vw - 24px));height:min(540px,calc(100svh - 32px));border-radius:22px;
        background:var(--ai-bg);color:var(--ai-fg);border:1px solid var(--ai-border);
        box-shadow:0 28px 70px -18px rgba(0,0,0,.45);display:none;flex-direction:column;overflow:hidden}
      #ab-ai-panel.open{display:flex;animation:abAiIn .24s cubic-bezier(.16,1,.3,1)}
      @keyframes abAiIn{from{opacity:0;transform:translateY(12px) scale(.97)}to{opacity:1;transform:none}}
      .ab-ai-head{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;border-bottom:1px solid var(--ai-border)}
      .ab-ai-title{display:flex;align-items:center;gap:10px;min-width:0}
      .ab-ai-title > div{min-width:0}
      .ab-ai-dot{width:9px;height:9px;border-radius:50%;background:#14b8a6;flex:none;overflow:hidden}
      .ab-ai-title b{display:block;font-size:14.5px;font-weight:600;line-height:1.2}
      .ab-ai-sub{display:block;font-size:12px;color:var(--ai-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .ab-ai-actions{display:flex;align-items:center;gap:6px}
      .ab-ai-icon{width:32px;height:32px;border-radius:50%;border:0;background:transparent;color:var(--ai-fg);cursor:pointer;display:grid;place-items:center;opacity:.72}
      .ab-ai-icon:hover{opacity:1;background:rgba(128,128,128,.12)}
      .ab-ai-msgs{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px;scroll-behavior:smooth}
      .ab-ai-msg{max-width:86%;padding:10px 13px;border-radius:15px;font-size:13.5px;line-height:1.5;word-wrap:break-word}
      .ab-ai-msg--bot{align-self:flex-start;background:var(--ai-bot-bg);border-bottom-left-radius:4px}
      .ab-ai-msg--user{align-self:flex-end;background:var(--ai-user-bg);color:var(--ai-user-fg);border-bottom-right-radius:4px}
      .ab-ai-chips{display:flex;flex-wrap:wrap;gap:6px;padding:0 16px 10px}
      .ab-ai-chip{border:1px solid var(--ai-border);background:transparent;color:var(--ai-fg);border-radius:999px;padding:6px 11px;font:500 12px/1 inherit;cursor:pointer;transition:background .2s}
      .ab-ai-chip:hover{background:rgba(128,128,128,.1)}
      .ab-ai-form{display:flex;gap:8px;padding:12px;border-top:1px solid var(--ai-border)}
      .ab-ai-form input{flex:1;height:40px;padding:0 13px;border-radius:999px;border:1px solid var(--ai-border);background:transparent;color:var(--ai-fg);font:400 13.5px/1 inherit;outline:none}
      .ab-ai-form input:focus{border-color:var(--ai-accent)}
      .ab-ai-send{width:40px;height:40px;border-radius:50%;border:0;background:var(--ai-user-bg);color:var(--ai-user-fg);cursor:pointer;display:grid;place-items:center;flex:none}
      .ab-ai-send:disabled{opacity:.45;cursor:default}
    `;
    document.head.appendChild(style);

    const root = document.createElement('div');
    root.id = 'ab-ai-root';
    root.innerHTML = `
      <button id="ab-ai-fab" type="button" aria-label="Open AI Assistant"><i></i><span>Ask AI</span></button>
      <section id="ab-ai-panel" role="dialog" aria-label="Abdullah Bajwa AI Assistant">
        <header class="ab-ai-head">
          <div class="ab-ai-title"><span class="ab-ai-dot" aria-hidden="true"></span><div><b>Abdullah Bajwa · AI Assistant</b><span class="ab-ai-sub">Skills, experience &amp; projects</span></div></div>
          <div class="ab-ai-actions">
            <button type="button" class="ab-ai-icon" id="ab-ai-reset" aria-label="Reset chat" title="Reset chat">↻</button>
            <button type="button" class="ab-ai-icon" id="ab-ai-close" aria-label="Close chat" title="Close">✕</button>
          </div>
        </header>
        <div class="ab-ai-msgs" id="ab-ai-msgs"></div>
        <div class="ab-ai-chips" id="ab-ai-chips">
          <button type="button" class="ab-ai-chip" data-q="What are Abdullah's skills?">Skills</button>
          <button type="button" class="ab-ai-chip" data-q="Tell me about Abdullah's work experience">Experience</button>
          <button type="button" class="ab-ai-chip" data-q="What AI projects has he built?">AI Projects</button>
          <button type="button" class="ab-ai-chip" data-q="How can I hire Abdullah?">Hire / Contact</button>
        </div>
        <form class="ab-ai-form" id="ab-ai-form">
          <input id="ab-ai-input" type="text" placeholder="Ask about skills, experience, projects..." autocomplete="off" />
          <button type="submit" class="ab-ai-send" id="ab-ai-send" aria-label="Send">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg>
          </button>
        </form>
      </section>
    `;
    document.body.appendChild(root);

    const fab = document.getElementById('ab-ai-fab');
    const panel = document.getElementById('ab-ai-panel');
    const msgsEl = document.getElementById('ab-ai-msgs');
    const chipsEl = document.getElementById('ab-ai-chips');
    const form = document.getElementById('ab-ai-form');
    const input = document.getElementById('ab-ai-input');
    const sendBtn = document.getElementById('ab-ai-send');

    function renderMessages() {
      msgsEl.innerHTML = HISTORY.map(m =>
        `<div class="ab-ai-msg ab-ai-msg--${m.role === 'user' ? 'user' : 'bot'}">${formatMsg(m.content)}</div>`
      ).join('');
      msgsEl.scrollTop = msgsEl.scrollHeight;
    }
    renderMessages();

    function setOpen(open) {
      panel.classList.toggle('open', open);
      fab.style.display = open ? 'none' : 'inline-flex';
      if (open) setTimeout(() => input.focus(), 80);
    }

    async function sendMessage(text) {
      const clean = text.trim();
      if (!clean) return;
      HISTORY.push({ role: 'user', content: clean });
      chipsEl.style.display = 'none';
      renderMessages();
      input.value = '';
      sendBtn.disabled = true;

      const typing = document.createElement('div');
      typing.className = 'ab-ai-msg ab-ai-msg--bot';
      typing.textContent = 'Thinking...';
      msgsEl.appendChild(typing);
      msgsEl.scrollTop = msgsEl.scrollHeight;

      let reply = '';
      try {
        const res = await fetch(`${AI_API_BASE}/api/chat/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: HISTORY.slice(-10) })
        });
        if (res.ok) {
          const data = await res.json();
          if (data && data.reply) reply = data.reply;
        }
      } catch (e) {}

      if (!reply) reply = localFallback(clean);
      HISTORY.push({ role: 'assistant', content: reply });
      renderMessages();
      sendBtn.disabled = false;
      input.focus();
    }

    fab.addEventListener('click', () => setOpen(true));
    document.getElementById('ab-ai-close').addEventListener('click', () => setOpen(false));
    document.getElementById('ab-ai-reset').addEventListener('click', () => {
      HISTORY.splice(1);
      chipsEl.style.display = 'flex';
      renderMessages();
    });
    chipsEl.addEventListener('click', e => {
      const b = e.target.closest('[data-q]');
      if (b) sendMessage(b.dataset.q);
    });
    form.addEventListener('submit', e => {
      e.preventDefault();
      sendMessage(input.value);
    });

    window.openVapiAssistant = () => setOpen(true);

    // Sync live name, subtitle, and greeting from AI Studio (/api/config/)
    fetch(`${AI_API_BASE}/api/config/`)
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (!data || !data.config) return;
        const c = data.config;
        const titleEl = panel.querySelector('.ab-ai-title b');
        const subEl = panel.querySelector('.ab-ai-sub');
        if (titleEl && c.name) titleEl.textContent = c.name;
        if (subEl && c.subtitle) subEl.textContent = c.subtitle;
        if (c.greeting && HISTORY.length === 1 && HISTORY[0].role === 'assistant') {
          HISTORY[0].content = c.greeting;
          renderMessages();
        }
      })
      .catch(() => {});
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountWidget);
  else mountWidget();
})();
