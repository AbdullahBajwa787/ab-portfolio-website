const DEFAULT_CONFIG = {
  name: 'Abdullah Bajwa · AI Assistant',
  subtitle: 'Skills, experience & projects',
  greeting: "Hi! I'm **Abdullah Bajwa's AI Assistant**. Ask me about his **skills**, **work experience**, **AI/web/app projects**, or **contact details**!",
  email: 'abdullahbajwa4090@gmail.com',
  linkedin: 'https://www.linkedin.com/in/abdullah-bajwa-641786382/',
  skills: [
    'Web Development (HTML/CSS/JS, Next.js, Framer, SEO)',
    'App Development (Native iOS apps & games)',
    'AI Development (Voice/Chat Agents, RAG, LLM Copilots)',
    'UI/UX Design (Figma, wireframes, prototypes)',
    'Graphic Design (Adobe Illustrator, branding, pitch decks)',
    'Photography (Architecture, concerts, sport, product)'
  ],
  experience: [
    'Independent Freelancer (Oct 2026–Now): Websites, iOS apps, AI agents & design',
    'Graphic Designer @ Himspring LLC (Jul–Sep 2026)',
    'UI/UX Designer @ Quicko Pvt Ltd (Jan–Jun 2026): Figma & Framer financial tools',
    'Graphic Design Intern @ WBT (Jan–May 2025)',
    'B.Tech Computer Science, PDEU (2022–2026)'
  ],
  customQA: [],
  systemPrompt: `You are Abdullah Bajwa's personal AI portfolio assistant. Always reply in clear, professional English (even if the user writes in Roman Urdu or another language). Answer visitors' questions about his skills, experience, projects, and contact details. Never open a section without asking "Sir, would you like me to open the [Section] section for you?" first.`
};

const REDIS_KEY = 'abdullah_ai_config_v1';

async function loadConfig() {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) {
    try {
      const r = await fetch(`${url}/get/${REDIS_KEY}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (r.ok) {
        const data = await r.json();
        if (data && data.result) {
          const parsed = typeof data.result === 'string' ? JSON.parse(data.result) : data.result;
          return { ...DEFAULT_CONFIG, ...parsed };
        }
      }
    } catch (e) {}
  }
  return DEFAULT_CONFIG;
}

async function saveConfig(nextConfig) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) {
    return { ok: false, error: 'UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN env vars are not configured on Vercel yet.' };
  }
  const merged = { ...DEFAULT_CONFIG, ...nextConfig };
  const r = await fetch(`${url}/set/${REDIS_KEY}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(JSON.stringify(merged))
  });
  if (!r.ok) return { ok: false, error: `Redis save failed (${r.status})` };
  return { ok: true, config: merged };
}

async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-admin-secret');
  if (req.method === 'OPTIONS') return res.status(204).end();

  if (req.method === 'GET') {
    const config = await loadConfig();
    return res.status(200).json({ config, storage: process.env.UPSTASH_REDIS_REST_URL ? 'upstash' : 'default' });
  }

  if (req.method === 'POST') {
    const secret = process.env.ADMIN_SECRET;
    if (secret && req.headers['x-admin-secret'] !== secret) {
      return res.status(401).json({ error: 'Invalid admin password' });
    }
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const result = await saveConfig(body);
    if (!result.ok) return res.status(400).json({ error: result.error });
    return res.status(200).json({ ok: true, config: result.config });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}

module.exports = handler;
module.exports.loadConfig = loadConfig;
module.exports.DEFAULT_CONFIG = DEFAULT_CONFIG;
