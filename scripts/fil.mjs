// Fil d'actualités IA : lit les flux RSS des sources et enregistre les nouveaux articles dans Supabase.
// Lancé chaque jour par GitHub Actions. Aucune dépendance : Node 20+.
const URL_SB = process.env.SUPABASE_URL;
const KEY = process.env.SUPABASE_SECRET_KEY; // clé secrète, stockée dans les secrets GitHub, jamais dans le site
if (!URL_SB || !KEY) { console.error('SUPABASE_URL ou SUPABASE_SECRET_KEY manquant'); process.exit(1); }

const IA = /\b(IA|I\.A\.|intelligence artificielle|AI|A\.I\.|AGI|LLM|ChatGPT|GPT|Claude|Gemini|Copilot|OpenAI|Anthropic|Mistral|DeepSeek|chatbot|neural|réseau de neurones|machine learning|apprentissage automatique|algorithme|robot)\b/i;
// filtre:true = on ne garde que les articles qui parlent d'IA
const FEEDS = [
  { source: 'AI Weirdness', url: 'https://www.aiweirdness.com/rss/', cat: 'drole' },
  { source: 'xkcd', url: 'https://xkcd.com/rss.xml', cat: 'drole', filtre: true },
  { source: 'Next', url: 'https://next.ink/feed/', cat: 'serieux', filtre: true },
  { source: 'Le Monde Pixels', url: 'https://www.lemonde.fr/pixels/rss_full.xml', cat: 'serieux', filtre: true },
  { source: 'La lettre du CeSIA', url: 'https://cesiafr.substack.com/feed', cat: 'serieux' },
  { source: 'AI Safety Newsletter', url: 'https://newsletter.safe.ai/feed', cat: 'serieux' },
];

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const dec = s => s.replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e) => e[0] === '#' ? String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1)) : (ENT[e] ?? m));
const clean = s => dec(dec((s || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')).replace(/<[^>]+>/g, ' ')).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const tag = (x, t) => { const m = x.match(new RegExp(`<${t}\\b[^>]*>([\\s\\S]*?)</${t}>`, 'i')); return m ? m[1] : ''; };

function parse(xml) {
  const items = [...xml.matchAll(/<(item|entry)\b[\s\S]*?<\/\1>/gi)].map(m => m[0]);
  return items.map(x => {
    let link = clean(tag(x, 'link'));
    if (!link) { const m = x.match(/<link\b[^>]*href="([^"]+)"[^>]*\/?>/i); link = m ? m[1] : ''; }
    const date = clean(tag(x, 'pubDate') || tag(x, 'published') || tag(x, 'updated') || tag(x, 'dc:date'));
    return { titre: clean(tag(x, 'title')), lien: link.trim(), resume: clean(tag(x, 'description') || tag(x, 'summary')).slice(0, 400), date };
  });
}

const rows = [];
for (const f of FEEDS) {
  try {
    const r = await fetch(f.url, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; cestpourbientot-veille/1.0; +https://cestpourbientot.eu/veille.html)', Accept: 'application/rss+xml, application/atom+xml, application/xml;q=0.9, */*;q=0.8' }, signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const all = parse(await r.text());
    const keep = all.filter(a => /^https?:\/\//.test(a.lien) && a.titre && (!f.filtre || IA.test(a.titre + ' ' + a.resume)));
    for (const a of keep.slice(0, 30)) {
      const d = new Date(a.date);
      rows.push({ url: a.lien, titre: a.titre.slice(0, 300), resume: a.resume || null, source: f.source, categorie: f.cat, publie_le: isNaN(d) ? new Date().toISOString() : d.toISOString() });
    }
    console.log(`✓ ${f.source} : ${all.length} articles lus, ${keep.length} retenus`);
  } catch (e) { console.log(`✗ ${f.source} : ${e.message}`); }
}

const seen = new Set(); const uniq = rows.filter(r => !seen.has(r.url) && seen.add(r.url));
if (!uniq.length) { console.log('Aucun article à enregistrer.'); process.exit(0); }
const r = await fetch(`${URL_SB}/rest/v1/articles?on_conflict=url`, {
  method: 'POST',
  headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json', Prefer: 'resolution=ignore-duplicates,return=representation' },
  body: JSON.stringify(uniq),
});
if (!r.ok) { console.error('Supabase a refusé l\'enregistrement :', r.status, await r.text()); process.exit(1); }
const added = await r.json();
console.log(`${added.length} nouveaux articles ajoutés à l'historique (${rows.length} vus).`);
