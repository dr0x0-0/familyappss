# Security Specification & Threat Model — Family Apps Owner Portal

## 1. Data Invariants
1. **Owner-Only Privilege**: Only an authenticated user whose verified email equals `melsir025@gmail.com` (`request.auth.token.email_verified == true && request.auth.token.email == 'melsir025@gmail.com'`) can read PII (`inquiries`), read analytics (`analytics_daily`), read/write `owner_profiles`, mutate `site_config`, or mutate `applications`.
2. **PII Isolation**: Visitor `inquiries` documents contain email addresses and messages. `get`, `list`, `update`, and `delete` on `/inquiries/{inquiryId}` are forbidden to everyone except the verified owner. Public `create` validates exact field keys, lengths, status `'new'`, and `createdAt == request.time`.
3. **Immutable Audit & Ownership Fields**: `updatedBy` / `ownerId` must match `request.auth.uid` on writes, `createdAt` must equal `request.time` on creation and never change on update.
4. **Counter Integrity**: Public analytics increments on `/analytics_daily/{dateKey}` cannot decrement counters, jump more than `+1` per field per write, or read private analytics totals (`allow get, list: if isOwner()`).
5. **No Ghost Fields or ID Poisoning**: Every collection validates document IDs (`isValidId` <= 64 chars matching `^[a-zA-Z0-9_-]+$`) and strict `keys().hasAll(...) && keys().hasOnly(...)` / `affectedKeys().hasOnly(...)`.

## 2. Adversarial Test Vectors ("Dirty Dozen")
1. Unauthenticated read on `/inquiries/{id}` -> PERMISSION_DENIED.
2. Authenticated non-owner Google user read/list on `/inquiries` -> PERMISSION_DENIED.
3. Unverified email matching owner string (`email_verified: false`) writing `/site_config/published` -> PERMISSION_DENIED.
4. Inquiry creation with `status: 'reviewed'` instead of `'new'` -> PERMISSION_DENIED.
5. Inquiry creation with ghost field `isAdmin: true` -> PERMISSION_DENIED.
6. Inquiry creation with 2000-character message -> PERMISSION_DENIED.
7. Non-owner writing `/applications/{id}` -> PERMISSION_DENIED.
8. Owner profile creation with mismatched `ownerId != request.auth.uid` -> PERMISSION_DENIED.
9. Analytics daily update attempting `+500` jump on `pageViews` -> PERMISSION_DENIED.
10. Analytics daily update attempting to decrement `pageViews` -> PERMISSION_DENIED.
11. Unauthenticated read/list on `/analytics_daily` -> PERMISSION_DENIED.
12. Document ID exceeding 64 chars or containing `/` / `$` -> PERMISSION_DENIED.
