import { Router } from 'express';
import fetch from 'node-fetch';

const router = Router();

export function extractMeta(html, name) {
  const patterns = [
    new RegExp(`<meta[^>]+property=["']${name}["'][^>]+content=["']([^"']+)["']`, 'i'),
    new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+property=["']${name}["']`, 'i'),
    new RegExp(`<meta[^>]+name=["']${name}["'][^>]+content=["']([^"']+)["']`, 'i'),
    new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+name=["']${name}["']`, 'i'),
  ];
  for (const re of patterns) {
    const m = html.match(re);
    if (m) return m[1].trim();
  }
  return null;
}

export function extractPrice(html) {
  const jsonLd = html.match(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi);
  if (jsonLd) {
    for (const block of jsonLd) {
      const content = block.replace(/<script[^>]*>|<\/script>/gi, '').trim();
      try {
        const data = JSON.parse(content);
        const price = typeof data === 'object' && data !== null && (data.offers?.price ?? data.price);
        if (typeof price === 'number' && price > 0) return price;
        if (typeof price === 'string') {
          const n = parseFloat(price.replace(/[^\d.,]/g, '').replace(',', '.'));
          if (n > 0) return n;
        }
      } catch (_) {}
    }
  }
  const priceMeta = html.match(/<meta[^>]+content=["']([^"']*?\d+[.,]?\d*\s*[₽$€])["']/i)
    || html.match(/["']price["']\s*:\s*["']?([\d.,]+)/i);
  if (priceMeta) {
    const n = parseFloat(String(priceMeta[1]).replace(/[^\d.,]/g, '').replace(',', '.'));
    if (n > 0) return n;
  }
  return null;
}

router.post('/fetch-url', async (req, res) => {
  const url = req.body?.url;
  if (!url || typeof url !== 'string') {
    return res.status(400).json({ error: 'URL required' });
  }
  let href;
  try {
    href = new URL(url).href;
  } catch {
    return res.status(400).json({ error: 'Invalid URL' });
  }
  try {
    const response = await fetch(href, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; GiftList/1.0)' },
      redirect: 'follow',
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) {
      return res.status(400).json({ error: 'Could not fetch URL' });
    }
    const html = await response.text();
    const title = extractMeta(html, 'og:title') || extractMeta(html, 'twitter:title') || null;
    const imageUrl = extractMeta(html, 'og:image') || extractMeta(html, 'twitter:image') || null;
    const price = extractPrice(html);
    res.json({ title: title || undefined, imageUrl: imageUrl || undefined, price: price ?? undefined });
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch or parse URL' });
  }
});

export default router;
