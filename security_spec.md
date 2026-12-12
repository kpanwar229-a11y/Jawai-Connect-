# JAWAI CONNECT — Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Default Deny**: Any unspecified Firestore path is denied for both read and write.
2. **Moderation Integrity**: Public visitors (unauthenticated or standard users) can ONLY read/list documents in `/reviews/{reviewId}` where `status == 'approved'`, plus authenticated authors may read their own submissions (`authorUid == request.auth.uid`). Pending and rejected reviews are strictly invisible to other users.
3. **No Self-Approval**: Non-admin authenticated users can only create `/reviews/{reviewId}` documents with `status == 'pending'` and `adminNote == ''`.
4. **Identity & Immutability**: `authorUid` must equal `request.auth.uid` on creation and can never change on update. `createdAt` must equal `request.time` on creation and can never change on update. `updatedAt` must equal `request.time` on every write.
5. **Zero PII Exposure**: `/reviews/{reviewId}` contains no email addresses, phone numbers, or private contact fields.
6. **Terminal State Locking**: Once a review moves out of `'pending'` (`'approved'` or `'rejected'`), only an Admin can modify or delete it.
7. **Strict Schema & Volumetric Bounds**: Exact `hasAll` / `hasOnly` key allowlists, explicit string `.size()` limits, integer rating bounds (`1..5`), strict `https://` URL validation for `photoUrl`, and `isValidId()` path validation on all single-document operations.
8. **Verified Admin Auth**: Admin access requires `request.auth != null && request.auth.token.email_verified == true` AND either a matching `/admins/{uid}` document or one of the verified bootstrapped admin emails.

## 2. The "Dirty Dozen" Attack Payloads (Must Return PERMISSION_DENIED)
1. **Self-Approval on Create**: Non-admin submits `status: "approved"` on `/reviews/rev_01`.
2. **Identity Spoofing**: Non-admin submits `authorUid: "victim_uid_999"` instead of own UID.
3. **Shadow Field Injection**: User adds ghost field `isFeatured: true` or `verified: true` on create.
4. **Timestamp Forgery**: Client sends custom `createdAt: Timestamp(2020-01-01)` instead of `request.time`.
5. **XSS / Unsafe URL Scheme**: User submits `photoUrl: "javascript:alert(1)"` or `"data:text/html,..."`.
6. **Denial-of-Wallet Oversized Story**: User submits a 5,000-char `story` exceeding the 1,200-char limit.
7. **ID Poisoning**: Write to `/reviews/bad..id$with/chars` or 200-char document ID.
8. **Unauthorized Moderation Escalation**: Regular user updates their own review to change `status` from `"pending"` to `"approved"`.
9. **Post-Approval Tampering**: Author attempts to edit `story` after admin changed `status` to `"approved"`.
10. **Unverified Admin Email Spoof**: Token has admin email string but `email_verified: false`.
11. **Pending Queue Scraping**: Unauthenticated user attempts `list` on `/reviews` without `status == 'approved'` filter.
12. **Self-Assigned Admin Escalation**: Regular user attempts to create `/admins/{ownUid}` with `{ role: "admin" }`.
13. **Unauthorized Dam Gauge Tampering**: Non-admin authenticated user attempts to update `/dam_status/latest` with fake `currentFeet: 61.25` and `gatesOpen: 13`.
14. **Out-of-Range Dam Value Poisoning**: Even an admin attempts to write `currentFeet: 999` or `gatesOpen: 50` or a shadow field `alertBanner: "<script>"` to `/dam_status/latest`.
15. **Arbitrary Dam Status Doc Creation**: Write attempted to `/dam_status/arbitrary_id` instead of `/dam_status/latest`.
