# Kiattisak Hotel — Security Specification

## 1. Data Invariants
1. Guest profiles (`/users/{userId}`) are readable and writable only by the matching verified owner (`request.auth.uid == userId`) or a verified admin (`kiattisak040554@gmail.com` or `/admins/{uid}`). No client can assign roles.
2. Room reservations (`/reservations/{reservationId}`) strictly belong to `userId == request.auth.uid`. Guests may only read, list (scoped via `resource.data.userId == request.auth.uid`), create as `confirmed`, update `specialRequest`, or soft-cancel (`status: 'cancelled'`).
3. Experience bookings (`/experienceBookings/{bookingId}`) for fine dining and spa strictly belong to `userId == request.auth.uid` with terminal locking once `status == 'cancelled'`.
4. All document writes enforce strict key allowlists (`hasAll` + `hasOnly`), string length bounds, ID regexes (`^[a-zA-Z0-9_\-]+$`), server timestamp equality (`request.time`), and verified email (`email_verified == true`).

## 2. Adversarial "Dirty Dozen" Payloads (All Must Fail with PERMISSION_DENIED)
1. **Identity Spoofing (Reservation Create)**: `userId: "victim-uid"` by attacker UID.
2. **Unverified Admin Spoof**: `email: "kiattisak040554@gmail.com"`, `email_verified: false`.
3. **Shadow Field Injection**: Valid reservation payload plus extra `isPaid: true` field.
4. **Role Self-Escalation (User Profile)**: `/users/{uid}` create payload with `role: "admin"`.
5. **Blanket List Scraping**: Query `/reservations` without `where('userId', '==', uid)`.
6. **Cross-Tenant PII Read**: GET `/reservations/{otherUsersId}` as another signed-in guest.
7. **State Shortcutting on Create**: Create reservation with `status: "cancelled"` directly.
8. **Terminal State Resurrection**: Update a `cancelled` reservation back to `confirmed`.
9. **Price Tampering on Update**: Owner attempts to modify `totalAmount` or `nightlyRate` after creation.
10. **Client Timestamp Forgery**: Create reservation with `createdAt: "2020-01-01T00:00:00Z"`.
11. **ID Poisoning**: Create reservation with doc ID containing spaces/symbols or > 128 chars.
12. **Array Poisoning**: Pass `addOns: ["free-penthouse-upgrade"]` or > 4 elements.

## 3. Red Team Audit Summary
- **Shadow Update Test**: Blocked by `hasOnly` in both `isValid[Entity]` and `affectedKeys().hasOnly(...)`.
- **Email Spoofing Test**: Blocked by `isVerified()` requiring `request.auth.token.email_verified == true`.
- **PII Blanket Test**: Blocked by `existing().userId == request.auth.uid || isAdmin()`.
- **Query Trust Test**: Blocked by `resource.data.userId == request.auth.uid || isAdmin()` on `allow list`.
- **Value Poisoning Test**: Blocked because every `allow update` executes `isValid[Entity](incoming())` first.
