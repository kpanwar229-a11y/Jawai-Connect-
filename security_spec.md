# JAWAI CONNECT — Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Default Deny**: Any unspecified Firestore path is denied for both read and write.
2. **Moderation Integrity**: Public visitors (unauthenticated or standard users) can ONLY read/list documents in `/reviews/{reviewId}`, `/sightings/{sightingId}`, and `/local_guides/{guideId}` where `status == 'approved'`, plus authenticated authors may read their own submissions (`authorUid == request.auth.uid`). Pending and rejected entries are strictly invisible to other users.
3. **No Self-Approval**: Non-admin authenticated users can only create `/reviews/{reviewId}`, `/sightings/{sightingId}`, and `/local_guides/{guideId}` documents with `status == 'pending'` and `adminNote == ''`.
4. **Identity & Immutability**: `authorUid` must equal `request.auth.uid` on creation and can never change on update. `createdAt` must equal `request.time` on creation and can never change on update. `updatedAt` must equal `request.time` on every write.
5. **Wildlife & Privacy Hygiene**: `/reviews` and `/sightings` contain no personal email/phone fields or exact GPS den coordinates (`sightings` restricts locations strictly to broad named zones). `/local_guides` stores only voluntarily submitted public business phone digits (`^[6-9][0-9]{9}$`) exposed solely after admin verification (`status == 'approved'`).
6. **Terminal State Locking**: Once any moderated document moves out of `'pending'` (`'approved'` or `'rejected'`), only an Admin can modify or delete it.
7. **Strict Schema & Volumetric Bounds**: Exact `hasAll` / `hasOnly` key allowlists, explicit string `.size()` limits, integer bounds, regex patterns, and `isValidId()` path validation on all single-document operations.
8. **Verified Admin Auth**: Admin access requires `request.auth != null && request.auth.token.email_verified == true` AND either a matching `/admins/{uid}` document or one of the verified bootstrapped admin emails.

## 2. The "Dirty Dozen+" Attack Payloads (Must Return PERMISSION_DENIED)
1. **Self-Approval on Create**: Non-admin submits `status: "approved"` on `/reviews/rev_01`, `/sightings/sgt_01`, or `/local_guides/drv_01`.
2. **Identity Spoofing**: Non-admin submits `authorUid: "victim_uid_999"` instead of own UID.
3. **Shadow Field Injection**: User adds ghost field `isFeatured: true` or `gpsCoords: "25.09,73.15"` on create.
4. **Timestamp Forgery**: Client sends custom `createdAt: Timestamp(2020-01-01)` instead of `request.time`.
5. **XSS / Unsafe URL Scheme**: User submits `photoUrl: "javascript:alert(1)"` or malformed `businessPhone: "12345"`.
6. **Denial-of-Wallet Oversized Note/Bio**: User submits a 5,000-char `story`, `note`, or `bio` exceeding schema limits.
7. **ID Poisoning**: Write to `/sightings/bad..id$with/chars` or 200-char document ID.
8. **Unauthorized Moderation Escalation**: Regular user updates their own sighting or driver profile to change `status` from `"pending"` to `"approved"`.
9. **Post-Approval Tampering**: Author attempts to edit `businessPhone` or `note` after admin approved the listing.
10. **Unverified Admin Email Spoof**: Token has admin email string but `email_verified: false`.
11. **Pending Queue Scraping**: Unauthenticated user attempts `list` on `/sightings` or `/local_guides` without `status == 'approved'` filter.
12. **Self-Assigned Admin Escalation**: Regular user attempts to create `/admins/{ownUid}` with `{ role: "admin" }`.
13. **Unauthorized Dam Gauge Tampering**: Non-admin authenticated user attempts to update `/dam_status/latest`.
14. **Out-of-Range Value Poisoning**: `count: 999` on `/sightings`, `experienceYears: 200` on `/local_guides`, or `currentFeet: 999` on `/dam_status/latest`.
15. **Arbitrary Dam Status Doc Creation**: Write attempted to `/dam_status/arbitrary_id` instead of `/dam_status/latest`.
