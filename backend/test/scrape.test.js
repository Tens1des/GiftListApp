import test from 'node:test';
import assert from 'node:assert';
import { extractMeta, extractPrice } from '../routes/scrape.js';

test('extractMeta returns og:title', () => {
  const html = '<meta property="og:title" content="Product Name">';
  assert.strictEqual(extractMeta(html, 'og:title'), 'Product Name');
});

test('extractMeta returns content before property', () => {
  const html = '<meta content="My Title" property="og:title">';
  assert.strictEqual(extractMeta(html, 'og:title'), 'My Title');
});

test('extractMeta returns name-based meta', () => {
  const html = '<meta name="twitter:title" content="Twitter Title">';
  assert.strictEqual(extractMeta(html, 'twitter:title'), 'Twitter Title');
});

test('extractMeta returns null when not found', () => {
  assert.strictEqual(extractMeta('<html></html>', 'og:title'), null);
  assert.strictEqual(extractMeta('', 'og:image'), null);
});

test('extractPrice from json-ld number', () => {
  const html = '<script type="application/ld+json">{"price": 99.99}</script>';
  assert.strictEqual(extractPrice(html), 99.99);
});

test('extractPrice from json-ld offers.price', () => {
  const html = '<script type="application/ld+json">{"offers":{"price": 149}}</script>';
  assert.strictEqual(extractPrice(html), 149);
});

test('extractPrice from json-ld string price', () => {
  const html = '<script type="application/ld+json">{"price": "1 299,50 ₽"}</script>';
  const p = extractPrice(html);
  assert.ok(typeof p === 'number' && p > 0);
});

test('extractPrice returns null when no price', () => {
  assert.strictEqual(extractPrice('<html></html>'), null);
  assert.strictEqual(extractPrice('<script type="application/ld+json">{"name":"x"}</script>'), null);
});
