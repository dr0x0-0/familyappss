import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isSafeExternalUrl,
  sanitizePlainText,
  validateContactForm,
} from './validation';

test('sanitizePlainText strips angle brackets and collapses excess whitespace', () => {
  assert.equal(sanitizePlainText('  <script>Hello</script>   World  '), 'scriptHello/script World');
});

test('validateContactForm rejects empty or invalid inputs', () => {
  const result = validateContactForm({
    name: 'A',
    email: 'invalid-email',
    topic: 'general',
    message: 'Too short',
  });

  assert.equal(result.valid, false);
  assert.equal(result.errors.name, 'nameRequired');
  assert.equal(result.errors.email, 'emailInvalid');
  assert.equal(result.errors.message, 'messageRequired');
});

test('validateContactForm accepts valid input and normalizes email', () => {
  const result = validateContactForm({
    name: '  Sara Ahmed  ',
    email: '  Sara@Example.COM ',
    topic: 'application',
    message: 'Exploring the Family Apps ecosystem and excited for future releases.',
  });

  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, {});
  assert.equal(result.sanitized.name, 'Sara Ahmed');
  assert.equal(result.sanitized.email, 'sara@example.com');
});

test('isSafeExternalUrl allows https and safe relative paths while rejecting unsafe schemes', () => {
  assert.equal(isSafeExternalUrl('https://familyapps.example/download'), true);
  assert.equal(
    isSafeExternalUrl(
      'https://tcemuccrlwuagdqe.public.blob.vercel-storage.com/uploads/آلة%20حاسبة%20حديثة1.apk'
    ),
    true
  );
  assert.equal(
    isSafeExternalUrl(
      'https://tcemuccrlwuagdqe.public.blob.vercel-storage.com/%D8%AC%D8%B1%D8%B9%D8%A9%20%D8%AA%D8%AD%D9%81%D9%8A%D8%B2%20.apk'
    ),
    true
  );
  assert.equal(
    isSafeExternalUrl('https://tcemuccrlwuagdqe.public.blob.vercel-storage.com/My%20Stories%20.apk'),
    true
  );
  assert.equal(
    isSafeExternalUrl('https://tcemuccrlwuagdqe.public.blob.vercel-storage.com/WirdApp.apk'),
    true
  );
  assert.equal(isSafeExternalUrl('/releases/app.zip'), true);
  assert.equal(isSafeExternalUrl('//evil.example/redirect'), false);
  assert.equal(isSafeExternalUrl('http://insecure.example'), false);
  assert.equal(isSafeExternalUrl('javascript:alert(1)'), false);
  assert.equal(isSafeExternalUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeExternalUrl(null), false);
});

