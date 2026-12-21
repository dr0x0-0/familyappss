import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AUTHORIZED_OWNER_EMAIL,
  BLUEPRINT_CONSTRAINTS,
  isVerifiedOwnerAccount,
} from './src/utils/ownerPortal';

interface SimulatedRequestContext {
  auth: { uid: string; email: string; emailVerified: boolean } | null;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  collection: 'inquiries' | 'site_config' | 'site_overrides' | 'applications' | 'analytics_daily' | 'owner_profiles' | 'app_reviews' | 'site_articles';
  docId: string;
  payload?: Record<string, unknown>;
  existing?: Record<string, unknown>;
}

function evaluateRulePolicy(ctx: SimulatedRequestContext): 'ALLOW' | 'PERMISSION_DENIED' {
  const isOwner = isVerifiedOwnerAccount(ctx.auth);
  const validId = BLUEPRINT_CONSTRAINTS.idRegex.test(ctx.docId);

  if (!validId && ctx.operation !== 'list') return 'PERMISSION_DENIED';

  switch (ctx.collection) {
    case 'inquiries': {
      if (ctx.operation === 'create') {
        const d = ctx.payload || {};
        const keys = Object.keys(d);
        const reqKeys = ['id', 'name', 'email', 'topic', 'message', 'status', 'lang', 'createdAt'];
        if (keys.length !== reqKeys.length || !reqKeys.every((k) => keys.includes(k))) {
          return 'PERMISSION_DENIED';
        }
        if (
          d.id !== ctx.docId ||
          d.status !== 'new' ||
          typeof d.name !== 'string' ||
          d.name.length < 2 ||
          d.name.length > 80 ||
          typeof d.email !== 'string' ||
          !BLUEPRINT_CONSTRAINTS.emailRegex.test(d.email) ||
          typeof d.message !== 'string' ||
          d.message.length < 10 ||
          d.message.length > 1000
        ) {
          return 'PERMISSION_DENIED';
        }
        return 'ALLOW';
      }
      return isOwner ? 'ALLOW' : 'PERMISSION_DENIED';
    }
    case 'site_config': {
      if (ctx.operation === 'get') return 'ALLOW';
      if (ctx.operation === 'delete') return 'PERMISSION_DENIED';
      return isOwner && ctx.payload?.updatedBy === ctx.auth?.uid ? 'ALLOW' : 'PERMISSION_DENIED';
    }
    case 'site_overrides': {
      if (ctx.operation === 'get') return 'ALLOW';
      return isOwner && (!ctx.payload || ctx.payload.updatedBy === ctx.auth?.uid)
        ? 'ALLOW'
        : 'PERMISSION_DENIED';
    }
    case 'applications': {
      if (ctx.operation === 'get' || ctx.operation === 'list') return 'ALLOW';
      return isOwner && ctx.payload?.ownerId === ctx.auth?.uid ? 'ALLOW' : 'PERMISSION_DENIED';
    }
    case 'analytics_daily': {
      if (!BLUEPRINT_CONSTRAINTS.dateKeyRegex.test(ctx.docId) && ctx.operation !== 'list') {
        return 'PERMISSION_DENIED';
      }
      if (ctx.operation === 'get' || ctx.operation === 'list' || ctx.operation === 'delete') {
        return isOwner ? 'ALLOW' : 'PERMISSION_DENIED';
      }
      if (ctx.operation === 'update' && ctx.existing && ctx.payload) {
        const nextViews = Number(ctx.payload.pageViews ?? 0);
        const prevViews = Number(ctx.existing.pageViews ?? 0);
        if (nextViews < prevViews || nextViews > prevViews + 1) {
          return 'PERMISSION_DENIED';
        }
        return 'ALLOW';
      }
      return 'ALLOW';
    }
    case 'owner_profiles': {
      return isOwner && (!ctx.payload || ctx.payload.ownerId === ctx.auth?.uid)
        ? 'ALLOW'
        : 'PERMISSION_DENIED';
    }
    case 'app_reviews': {
      if (ctx.operation === 'get' || ctx.operation === 'list') return 'ALLOW';
      return isOwner ? 'ALLOW' : 'PERMISSION_DENIED';
    }
    case 'site_articles': {
      if (ctx.operation === 'get' || ctx.operation === 'list') return 'ALLOW';
      return isOwner ? 'ALLOW' : 'PERMISSION_DENIED';
    }
  }
}

test('Dirty Dozen security rule matrix rejects all 12 adversarial payloads', () => {
  const ownerAuth = { uid: 'owner-uid', email: AUTHORIZED_OWNER_EMAIL, emailVerified: true };

  // 1. Unauthenticated read on inquiry
  assert.equal(
    evaluateRulePolicy({ auth: null, operation: 'get', collection: 'inquiries', docId: 'inq1' }),
    'PERMISSION_DENIED'
  );
  // 2. Non-owner Google user listing inquiries
  assert.equal(
    evaluateRulePolicy({
      auth: { uid: 'u2', email: 'other@gmail.com', emailVerified: true },
      operation: 'list',
      collection: 'inquiries',
      docId: 'inq1',
    }),
    'PERMISSION_DENIED'
  );
  // 3. Unverified owner email spoofing site_config write
  assert.equal(
    evaluateRulePolicy({
      auth: { uid: 'spoof', email: AUTHORIZED_OWNER_EMAIL, emailVerified: false },
      operation: 'update',
      collection: 'site_config',
      docId: 'published',
      payload: { updatedBy: 'spoof' },
    }),
    'PERMISSION_DENIED'
  );
  // 4. Inquiry create forcing status='reviewed'
  assert.equal(
    evaluateRulePolicy({
      auth: null,
      operation: 'create',
      collection: 'inquiries',
      docId: 'inq2',
      payload: {
        id: 'inq2',
        name: 'Ali',
        email: 'ali@example.com',
        topic: 'general',
        message: 'Hello there testing valid length',
        status: 'reviewed',
        lang: 'en',
        createdAt: 'server',
      },
    }),
    'PERMISSION_DENIED'
  );
  // 5. Inquiry create with ghost field isAdmin: true
  assert.equal(
    evaluateRulePolicy({
      auth: null,
      operation: 'create',
      collection: 'inquiries',
      docId: 'inq3',
      payload: {
        id: 'inq3',
        name: 'Ali',
        email: 'ali@example.com',
        topic: 'general',
        message: 'Hello there testing valid length',
        status: 'new',
        lang: 'en',
        createdAt: 'server',
        isAdmin: true,
      },
    }),
    'PERMISSION_DENIED'
  );
  // 6. Inquiry create exceeding max message length
  assert.equal(
    evaluateRulePolicy({
      auth: null,
      operation: 'create',
      collection: 'inquiries',
      docId: 'inq4',
      payload: {
        id: 'inq4',
        name: 'Ali',
        email: 'ali@example.com',
        topic: 'general',
        message: 'a'.repeat(1200),
        status: 'new',
        lang: 'en',
        createdAt: 'server',
      },
    }),
    'PERMISSION_DENIED'
  );
  // 7. Non-owner creating application
  assert.equal(
    evaluateRulePolicy({
      auth: { uid: 'u2', email: 'other@gmail.com', emailVerified: true },
      operation: 'create',
      collection: 'applications',
      docId: 'app1',
      payload: { ownerId: 'u2' },
    }),
    'PERMISSION_DENIED'
  );
  // 8. Owner profile with mismatched ownerId
  assert.equal(
    evaluateRulePolicy({
      auth: ownerAuth,
      operation: 'create',
      collection: 'owner_profiles',
      docId: 'prof1',
      payload: { ownerId: 'someone-else' },
    }),
    'PERMISSION_DENIED'
  );
  // 9. Analytics pageViews inflated by +500
  assert.equal(
    evaluateRulePolicy({
      auth: null,
      operation: 'update',
      collection: 'analytics_daily',
      docId: '2026-12-13',
      existing: { pageViews: 10 },
      payload: { pageViews: 510 },
    }),
    'PERMISSION_DENIED'
  );
  // 10. Analytics pageViews decremented
  assert.equal(
    evaluateRulePolicy({
      auth: null,
      operation: 'update',
      collection: 'analytics_daily',
      docId: '2026-12-13',
      existing: { pageViews: 10 },
      payload: { pageViews: 2 },
    }),
    'PERMISSION_DENIED'
  );
  // 11. Unauthenticated read on analytics_daily
  assert.equal(
    evaluateRulePolicy({
      auth: null,
      operation: 'list',
      collection: 'analytics_daily',
      docId: '2026-12-13',
    }),
    'PERMISSION_DENIED'
  );
  // 12. Poisoned oversized ID
  assert.equal(
    evaluateRulePolicy({
      auth: ownerAuth,
      operation: 'create',
      collection: 'applications',
      docId: 'x'.repeat(120),
      payload: { ownerId: 'owner-uid' },
    }),
    'PERMISSION_DENIED'
  );
});

test('site_overrides enforces public read-only get and verified owner-only mutations', () => {
  const ownerAuth = { uid: 'owner-uid', email: AUTHORIZED_OWNER_EMAIL, emailVerified: true };
  assert.equal(
    evaluateRulePolicy({
      auth: null,
      operation: 'get',
      collection: 'site_overrides',
      docId: 'live',
    }),
    'ALLOW'
  );
  assert.equal(
    evaluateRulePolicy({
      auth: { uid: 'visitor', email: 'visitor@gmail.com', emailVerified: true },
      operation: 'update',
      collection: 'site_overrides',
      docId: 'live',
      payload: { updatedBy: 'visitor' },
    }),
    'PERMISSION_DENIED'
  );
  assert.equal(
    evaluateRulePolicy({
      auth: ownerAuth,
      operation: 'update',
      collection: 'site_overrides',
      docId: 'live',
      payload: { updatedBy: 'owner-uid' },
    }),
    'ALLOW'
  );
});
