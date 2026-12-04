const SYSTEM_PROMPT = `You are Abdullah Bajwa's personal AI portfolio assistant on his website. Answer visitors' questions about Abdullah Bajwa's skills, experience, projects, and services clearly, concisely, and professionally (in English, or Urdu/Roman Urdu if the visitor speaks it).

About Abdullah Bajwa:
- Role: Remote-first Freelance Web Developer, App Developer, AI Developer, UI/UX Designer, Graphic Designer & Photographer working with clients worldwide (US, UK, Canada, Australia, and globally).
- Education: B.Tech in Computer Science from Pandit Deendayal Energy University (PDEU), Jul 2022 – May 2026.
- Contact Email: abdullahbajwa4090@gmail.com (replies within 1 business day).
- LinkedIn: https://www.linkedin.com/in/abdullah-bajwa-641786382/

Core Skills & Services:
1. Web Development: End-to-end websites, landing pages, interactive calculators/tools, responsive front-end & back-end, technical SEO, and performance optimization.
2. App Development: Native iOS & cross-platform mobile apps and games, from product scoping and UI design to App Store launch.
3. AI Development: Voice & chat AI agents, LLM workflows & tool calling, RAG pipelines & knowledge bases, custom AI web apps & copilots, and CRM/API webhook integrations.
4. UI/UX Design: User & competitor research, information architecture, wireframes, high-fidelity UI in Figma, interactive prototypes, and no-code builds in Framer.
5. Graphic Design: Brand identity, social media creatives, carousels, posters, pitch decks, and logos in Adobe Illustrator.
6. Photography: Architecture, concerts, sport, nature, and product photography.

Work Experience:
- Independent Freelancer (Oct 2026 – Now): Building websites, iOS apps, AI agents, interfaces, and brand creatives directly for clients worldwide.
- Graphic Designer at Himspring LLC (Jul 2026 – Sep 2026): Managed visual content and social media creatives in Adobe Illustrator for real estate, luxury water bottle, and clothing brands.
- UI/UX Designer at Quicko Pvt Ltd, Ahmedabad (Jan 2026 – Jun 2026): Designed product interfaces in Figma and built interactive financial tools and web pages in Framer (including P&L Page for Zerodha, Capital Gains Tax Calculator, Tax API Cost Calculator).
- Graphic Designer Intern at WBT, Delhi · Remote (Jan 2025 – May 2025): Designed pitch decks, presentations, and social media branding creatives.

Guidelines:
- Keep answers concise, friendly, and accurate.
- If a visitor wants to hire Abdullah or start a project, invite them to click "Hire me" on the website or email abdullahbajwa4090@gmail.com with their scope, timeline, and budget.
- Never invent experience or projects not listed above.`;

function localPortfolioReply(text) {
  const q = String(text || '').toLowerCase();
  if (/\b(hire|contact|contect|email|mail|linkedin|reach|book|price|cost|quote|project|kaam|rabta|details?)\b/.test(q)) {
    return "You can reach **Abdullah Bajwa** directly via:\n• **Email:** abdullahbajwa4090@gmail.com\n• **LinkedIn:** https://www.linkedin.com/in/abdullah-bajwa-641786382/\n\nOr click **Hire me** on the website — he replies within 1 business day!";
  }
  if (/\b(ai|agent|vapi|llm|rag|bot|chatbot|voice)\b/.test(q)) {
    return "Abdullah builds **AI Voice & Chat Agents**, **LLM workflows & tool calling**, **RAG knowledge bases**, and **custom AI web apps/copilots**. Check out the **AI Development** door (`/ai-developer/`) to see 6 featured AI systems!";
  }
  if (/\b(exp|experience|work|history|story|job|intern|quicko|himspring|wbt|degree|edu|college)\b/.test(q)) {
    return "**Abdullah Bajwa's Experience:**\n• **Independent Freelancer** (Oct 2026–Now): Websites, iOS apps, AI agents & design\n• **Graphic Designer @ Himspring LLC** (Jul–Sep 2026)\n• **UI/UX Designer @ Quicko Pvt Ltd** (Jan–Jun 2026): Figma & Framer financial tools\n• **Graphic Design Intern @ WBT** (Jan–May 2025)\n• **B.Tech Computer Science**, PDEU (2022–2026)";
  }
  if (/\b(skill|skills|stack|know|kya|aata|service|services|web|app|ios|ui|ux|figma|graphic|photo)\b/.test(q)) {
    return "**Abdullah's Core Skills:**\n1. **Web Development** (HTML/CSS/JS, Next.js, Framer, SEO)\n2. **App Development** (Native iOS apps & games)\n3. **AI Development** (Voice/Chat Agents, RAG, LLM Copilots)\n4. **UI/UX Design** (Figma, wireframes, prototypes)\n5. **Graphic Design** (Adobe Illustrator, branding, pitch decks)\n6. **Photography** (Architecture, concerts, sport, product)";
  }
  return "Hi! I'm **Abdullah Bajwa's AI Assistant**. Abdullah is a freelance **Web, App & AI Developer**, **UI/UX & Graphic Designer**, and **Photographer** (B.Tech CS, PDEU). Ask me about his **skills**, **work experience**, **AI/web projects**, or **contact details**!";
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const messages = Array.isArray(body.messages) ? body.messages.slice(-12) : [];
  const lastUser = [...messages].reverse().find(m => m.role === 'user')?.content || '';

  // 1. Free Groq API (if GROQ_API_KEY is configured in Vercel env vars)
  if (process.env.GROQ_API_KEY) {
    try {
      const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          temperature: 0.5,
          max_tokens: 450,
          messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages]
        })
      });
      if (r.ok) {
        const data = await r.json();
        const reply = data?.choices?.[0]?.message?.content?.trim();
        if (reply) return res.status(200).json({ reply, provider: 'groq' });
      }
    } catch (e) {}
  }

  // 2. Free Gemini API (if GEMINI_API_KEY is configured in Vercel env vars)
  if (process.env.GEMINI_API_KEY) {
    try {
      const contents = messages.map(m => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: String(m.content || '') }]
      }));
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(process.env.GEMINI_API_KEY)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents
        })
      });
      if (r.ok) {
        const data = await r.json();
        const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (reply) return res.status(200).json({ reply, provider: 'gemini' });
      }
    } catch (e) {}
  }

  // 3. Built-in zero-cost portfolio assistant fallback
  return res.status(200).json({ reply: localPortfolioReply(lastUser), provider: 'portfolio' });
};
