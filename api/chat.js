const { loadConfig } = require('./config');

const SKILLS_CATALOG = [
  {
    num: 1,
    door: 0,
    slug: 'web-developer',
    name: 'Web Development',
    summary: 'Abdullah designs and builds custom websites, landing pages, and interactive web tools end-to-end (HTML/CSS/JS, Next.js, Framer, technical SEO & performance).',
    whyGood: 'Strong web development gives your business fast load times, higher search rankings, mobile responsiveness, and a high-converting user experience.',
    projects: 'Featured builds include Sundown Studio, Zerodha P&L Page, Capital Gains Tax Calculator, and Sandbox Tax API Cost Calculator.'
  },
  {
    num: 2,
    door: 1,
    slug: 'app-developer',
    name: 'App Development',
    summary: 'Abdullah builds native iOS and cross-platform mobile apps and games — from product scoping and UI design to device testing and App Store launch.',
    whyGood: 'Dedicated mobile apps deliver smooth native performance, offline reliability, and direct engagement on users’ phones.',
    projects: 'Featured apps include Expense Tracker, Vault, Brick, and Dice.'
  },
  {
    num: 3,
    door: 4,
    slug: 'ai-developer',
    name: 'AI Development',
    summary: 'Abdullah builds AI voice & chat agents, LLM workflows with tool calling, RAG knowledge bases, and custom AI web apps/copilots.',
    whyGood: 'AI automation handles 24/7 customer support, lead qualification, and instant knowledge retrieval while cutting manual work.',
    projects: 'Featured systems include Portfolio Voice & Chat Agent, Inbound Support & Booking Agent, Knowledge Base & RAG Engine, and Lead Qualification Voice Agent.'
  },
  {
    num: 4,
    door: 2,
    slug: 'ui-ux-designer',
    name: 'UI/UX Design',
    summary: 'Abdullah handles user & competitor research, information architecture, wireframes, high-fidelity Figma UI, interactive prototypes, and Framer builds.',
    whyGood: 'Good UI/UX reduces user friction, clarifies complex flows, and increases conversions before a single line of code is written.',
    projects: 'Includes product interfaces and financial tools designed at Quicko Pvt Ltd.'
  },
  {
    num: 5,
    door: 3,
    slug: 'graphic-designer',
    name: 'Graphic Design',
    summary: 'Graphic design is the craft of visual communication — combining typography, color, layout, and imagery to represent a brand clearly across platforms.',
    whyGood: 'Abdullah creates brand identities, social media creatives, carousels, posters, pitch decks, and logos in Adobe Illustrator that keep every brand consistent and memorable.',
    projects: 'Includes social media creatives for Himspring LLC brands and pitch decks for WBT.'
  },
  {
    num: 6,
    door: 5,
    slug: 'photographer',
    name: 'Photography',
    summary: 'Abdullah shoots architecture, concerts, sport, nature, and product photography with a strong focus on light and composition.',
    whyGood: 'Original photography elevates brand storytelling and makes web and social layouts feel authentic.',
    projects: 'View the curated gallery in the Photography section.'
  }
];

function findSkill(q) {
  const numMatch = q.match(/^\s*([1-6])\s*$/);
  if (numMatch) return SKILLS_CATALOG.find(s => s.num === Number(numMatch[1]));
  if (/\b(web|website|websites|seo|landing|html|css|framer)\b/.test(q)) return SKILLS_CATALOG[0];
  if (/\b(app|apps|ios|mobile|iphone|game|games)\b/.test(q)) return SKILLS_CATALOG[1];
  if (/\b(ai|agent|vapi|llm|rag|bot|chatbot|copilot|automation)\b/.test(q)) return SKILLS_CATALOG[2];
  if (/\b(ui|ux|ui\/ux|figma|wireframe|prototype|interface)\b/.test(q)) return SKILLS_CATALOG[3];
  if (/\b(graphic|graphics|logo|poster|brand|branding|illustrator|deck)\b/.test(q)) return SKILLS_CATALOG[4];
  if (/\b(photo|photography|photographer|camera|concert|architecture)\b/.test(q)) return SKILLS_CATALOG[5];
  return null;
}

function buildSystemPrompt(cfg) {
  const skills = (cfg.skills || []).map((s, i) => `${i + 1}. ${s}`).join('\n');
  const exp = (cfg.experience || []).map(e => `- ${e}`).join('\n');
  const qa = (cfg.customQA || []).map(item => `Q: ${item.q}\nA: ${item.a}`).join('\n\n');
  return `${cfg.systemPrompt || ''}

IMPORTANT RULES:
- ALWAYS reply in English, even if the user writes in Roman Urdu or Hindi.
- If the user asks to open a portfolio section or a random skill, DO NOT claim you opened it yet — ask politely first: "Sir, would you like me to open the [Section Name] section for you?"

Contact Details:
- Email: ${cfg.email}
- LinkedIn: ${cfg.linkedin}

Skills & Services:
${skills}

Work Experience:
${exp}
${qa ? `\nCustom Q&A:\n${qa}` : ''}`;
}

function localPortfolioReply(text, cfg) {
  const q = String(text || '').toLowerCase().trim();

  if (Array.isArray(cfg.customQA)) {
    for (const item of cfg.customQA) {
      const kw = String(item.q || '').toLowerCase().trim();
      if (kw && q.includes(kw)) return { reply: item.a };
    }
  }

  // Check if user is asking to open a section (specific or random)
  const wantsOpen = /\b(open|show|kholo|khol|dikhao|dikha|visit|go to|launch)\b/.test(q);
  const wantsRandom = /\b(random|koi bhi|any)\b/.test(q);
  const matchedSkill = findSkill(q);

  if (wantsOpen && (wantsRandom || matchedSkill)) {
    const target = wantsRandom
      ? SKILLS_CATALOG[Math.floor(Math.random() * SKILLS_CATALOG.length)]
      : matchedSkill;
    return {
      reply: `Sir, would you like me to open the **${target.name}** section for you?`,
      action: { type: 'confirm_open', door: target.door, slug: target.slug, name: target.name }
    };
  }

  if (/\b(hire|contact|contect|email|mail|linkedin|reach|book|price|cost|quote|kaam|rabta|details?)\b/.test(q)) {
    return {
      reply: `You can reach **Abdullah Bajwa** directly via:\n• **Email:** ${cfg.email}\n• **LinkedIn:** ${cfg.linkedin}\n\nOr click **Hire me** on the website — he replies within 1 business day!`
    };
  }

  if (matchedSkill) {
    return {
      reply: `**${matchedSkill.name}**\n${matchedSkill.summary}\n\n**Why it matters:** ${matchedSkill.whyGood}\n**Portfolio work:** ${matchedSkill.projects}\n\nSir, would you like me to open the **${matchedSkill.name}** section for you?`,
      action: { type: 'confirm_open', door: matchedSkill.door, slug: matchedSkill.slug, name: matchedSkill.name }
    };
  }

  if (/\b(exp|experience|work|history|story|job|intern|quicko|himspring|wbt|degree|edu|college)\b/.test(q)) {
    const list = (cfg.experience || []).map(e => `• ${e}`).join('\n');
    return { reply: `**Abdullah Bajwa's Experience:**\n${list}` };
  }

  if (/\b(skill|skills|stack|know|kya|aata|service|services)\b/.test(q)) {
    const list = (cfg.skills || []).map((s, i) => `${i + 1}. ${s}`).join('\n');
    return { reply: `**Abdullah's Core Skills:**\n${list}\n\nType a number (**1–6**) or skill name to learn more about it!` };
  }

  return {
    reply: cfg.greeting || "Hi! I'm **Abdullah Bajwa's AI Assistant**. Ask me about his **skills (1–6)**, **work experience**, **projects**, or **contact details**!"
  };
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const cfg = await loadConfig();
  const sysPrompt = buildSystemPrompt(cfg);
  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const messages = Array.isArray(body.messages) ? body.messages.slice(-12) : [];
  const lastUser = [...messages].reverse().find(m => m.role === 'user')?.content || '';

  // Handle open-section confirmation deterministically before LLM
  const localResult = localPortfolioReply(lastUser, cfg);
  if (localResult.action) {
    return res.status(200).json({ ...localResult, provider: 'portfolio' });
  }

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
          messages: [{ role: 'system', content: sysPrompt }, ...messages]
        })
      });
      if (r.ok) {
        const data = await r.json();
        const reply = data?.choices?.[0]?.message?.content?.trim();
        if (reply) return res.status(200).json({ reply, provider: 'groq' });
      }
    } catch (e) {}
  }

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
          systemInstruction: { parts: [{ text: sysPrompt }] },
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

  return res.status(200).json({ ...localResult, provider: 'portfolio' });
};
