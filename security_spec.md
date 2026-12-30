# TAX SAHAY — Firestore Security Specification

## 1. Data Invariants
1. **Strict Separation**: Baseline surveys live exclusively in `/before_surveys/{docId}` (`surveyType == 'before'`); post-guidance surveys live exclusively in `/after_surveys/{docId}` (`surveyType == 'after'`); feedback lives exclusively in `/feedback/{docId}`.
2. **Public Write-Only Intake**: Unauthenticated residents may only `create` strictly validated documents matching whitelisted keys, server timestamp `request.time`, bounded strings, valid enums, and integer ranges (`0..100` for `awarenessScore`, `1..5` for ratings/confidence).
3. **Immutable Submissions**: Neither residents nor admins can `update` or `delete` submitted survey or feedback records from the client SDK.
4. **Owner-Only Admin Reads**: All `get` and `list` operations on `/before_surveys`, `/after_surveys`, and `/feedback` require a verified Google session matching the sole authorized project owner email (`request.auth != null && request.auth.token.email_verified == true && request.auth.token.email == 'ranjanu_25beec@acharya.ac.in'`). All other signed-in or phone-authenticated users are rejected server-side with `PERMISSION_DENIED`.
5. **Default Deny**: Any unmatched path denies both reads and writes.

## 2. Adversarial Test Payloads ("Dirty Dozen")
1. **Unauthenticated `GET` on `/before_surveys/abc`**: Expect `PERMISSION_DENIED`.
2. **Unauthenticated `LIST` on `/after_surveys`**: Expect `PERMISSION_DENIED`.
3. **Unauthenticated `GET` on `/feedback/xyz`**: Expect `PERMISSION_DENIED`.
4. **Shadow field injection on `/before_surveys`**: Valid payload + `isVerified: true` -> Expect `PERMISSION_DENIED` (`hasOnly`).
5. **Cross-collection mismatch**: Writing `surveyType: 'after'` into `/before_surveys` -> Expect `PERMISSION_DENIED`.
6. **Spoofed timestamp**: Passing a client `Timestamp` instead of `serverTimestamp()` -> Expect `PERMISSION_DENIED` (`submittedAt == request.time`).
7. **Out-of-range awareness score**: `awarenessScore: 150` or `-5` or `"80"` -> Expect `PERMISSION_DENIED`.
8. **Oversized `wardOrArea`**: 101+ character string -> Expect `PERMISSION_DENIED`.
9. **Oversized `suggestions` or too short**: `""`, `"ok"`, or 1001+ characters in `/feedback` -> Expect `PERMISSION_DENIED`.
10. **Invalid language code**: `language: 'fr'` -> Expect `PERMISSION_DENIED`.
11. **Malformed document ID**: Document ID containing spaces or > 128 chars -> Expect `PERMISSION_DENIED` (`isValidId`).
12. **Client `UPDATE` or `DELETE` attempt**: Even as authenticated admin -> Expect `PERMISSION_DENIED`.
