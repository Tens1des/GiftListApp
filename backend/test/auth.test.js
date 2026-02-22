import test from 'node:test';
import assert from 'node:assert';
import { signToken, verifyToken, authMiddleware } from '../auth.js';

test('signToken returns a string', () => {
  const token = signToken({ userId: 'user-1' });
  assert.strictEqual(typeof token, 'string');
  assert.ok(token.length > 0);
});

test('verifyToken decodes valid token', () => {
  const payload = { userId: 'user-123' };
  const token = signToken(payload);
  const decoded = verifyToken(token);
  assert.ok(decoded);
  assert.strictEqual(decoded.userId, 'user-123');
  assert.ok(decoded.iat);
  assert.ok(decoded.exp);
});

test('verifyToken returns null for invalid token', () => {
  assert.strictEqual(verifyToken('invalid'), null);
  assert.strictEqual(verifyToken(''), null);
  assert.strictEqual(verifyToken(null), null);
});

test('verifyToken returns null for expired token', () => {
  const jwt = (await import('jsonwebtoken')).default;
  const secret = process.env.JWT_SECRET || 'dev-secret-change-in-production';
  const expired = jwt.sign({ userId: 'u1' }, secret, { expiresIn: '-1s' });
  assert.strictEqual(verifyToken(expired), null);
});

test('authMiddleware sets req.userId from Bearer token', () => {
  const token = signToken({ userId: 'owner-1' });
  const req = { headers: { authorization: `Bearer ${token}` } };
  const res = {};
  let nextCalled = false;
  authMiddleware(req, res, () => { nextCalled = true; });
  assert.ok(nextCalled);
  assert.strictEqual(req.userId, 'owner-1');
});

test('authMiddleware sets req.userId to null when no token', () => {
  const req = { headers: {} };
  authMiddleware(req, {}, () => {});
  assert.strictEqual(req.userId, null);
});

test('authMiddleware sets req.userId to null when wrong prefix', () => {
  const req = { headers: { authorization: 'Basic xyz' } };
  authMiddleware(req, {}, () => {});
  assert.strictEqual(req.userId, null);
});
