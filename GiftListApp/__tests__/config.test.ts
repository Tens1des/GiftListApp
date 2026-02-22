/**
 * @format
 */

import { API_BASE, WS_BASE } from '../src/config';

test('API_BASE is a non-empty string', () => {
  expect(typeof API_BASE).toBe('string');
  expect(API_BASE.length).toBeGreaterThan(0);
});

test('WS_BASE is a non-empty string', () => {
  expect(typeof WS_BASE).toBe('string');
  expect(WS_BASE.length).toBeGreaterThan(0);
});

test('WS_BASE uses ws or wss protocol', () => {
  expect(WS_BASE.startsWith('ws://') || WS_BASE.startsWith('wss://')).toBe(true);
});
