const { loadConfig } = require('./config');

function buildSystemPrompt(cfg) {
  const skills = (cfg.skills || []).map((s, i) => `${i + 1}. ${s}`).join('\n');
  const exp = (cfg.experience || []).map(e => `- ${e}`).join('\n');
  const qa = (cfg.customQA || []).map(item => `Q: ${item.q}\nA: ${item.a}`).join('\n\n');
  return `${cfg.systemPrompt || ''}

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
  const q = String(text || '').toLowerCase();

  // Check custom Q&A first
  if (Array.isArray(cfg.customQA)) {
    for (const item of cfg.customQA) {
      const kw = String(item.q || '').toLowerCase().trim();
      if (kw && q.includes(kw)) return item.a;
    }
  }

  if (/\b(hire|contact|contect|email|mail|linkedin|reach|book|price|cost|quote|project|kaam|rabta|details?)\b/.test(q)) {
    return `You can reach **Abdullah Bajwa** directly via:\n• **Email:** ${cfg.email}\n• **LinkedIn:** ${cfg.linkedin}\n\nOr click **Hire me** on the website — he replies within 1 business day!`;
  }
  if (/\b(ai|agent|vapi|llm|rag|bot|chatbot|voice)\b/.test(q)) {
    return "Abdullah builds **AI Voice & Chat Agents**, **LLM workflows & tool calling**, **RAG knowledge bases**, and **custom AI web apps/copilots**. Check out the **AI Development** door (`/ai-developer/`) to see 6 featured AI systems!";
  }
  if (/\b(exp|experience|work|history|story|job|intern|quicko|himspring|wbt|degree|edu|college)\b/.test(q)) {
    const list = (cfg.experience || []).map(e => `• ${e}`).join('\n');
    return `**Abdullah Bajwa's Experience:**\n${list}`;
  }
  if (/\b(skill|skills|stack|know|kya|aata|service|services|web|app|ios|ui|ux|figma|graphic|photo)\b/.test(q)) {
    const list = (cfg.skills || []).map((s, i) => `${i + 1}. ${s}`).join('\n');
    return `**Abdullah's Core Skills:**\n${list}`;
  }
  return cfg.greeting || "Hi! Ask me about Abdullah Bajwa's skills, experience, projects, or contact details!";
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

  return res.status(200).json({ reply: localPortfolioReply(lastUser, cfg), provider: 'portfolio' });
};
