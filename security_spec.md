# Security Specification (Phase 0)

## 1. Data Invariants
1. Public storefront configuration (`siteSettings/storefront`) and catalog (`products/*`) are readable by all visitors, and writable ONLY by verified admins (`isAdmin()`).
2. Customers cannot self-assign `role: 'admin'` on `/users/{userId}` creation or update; `role` must remain `'customer'` and `/admins/{uid}` is exclusively admin-managed.
3. Customer PII (`email`, `phone`, `address`) in `/users/{userId}/private/*` and `/orders/{orderId}` is strictly isolated to the owning user (`request.auth.uid == userId`) or verified admin (`isAdmin()`).
4. Order creation enforces strict field allowlists, valid numeric totals, initial `status == 'Confirmed'`, and immutable `createdAt == request.time`.
5. Terminal order status (`Delivered`, `Cancelled`) cannot be reverted by non-admins.

## 2. Dirty Dozen Attack Payloads
1. Unauthenticated write to `siteSettings/storefront` -> DENIED.
2. Non-admin signed-in user attempting to update `products/{id}` -> DENIED.
3. User creating `/users/{uid}` with `role: 'admin'` -> DENIED.
4. User reading `/users/{otherUid}/private/info` -> DENIED.
5. Unauthenticated `list` query on `/orders` -> DENIED.
6. Signed-in user listing `/orders` without `userId == request.auth.uid` -> DENIED.
7. Creating `/orders/{id}` with `status: 'Delivered'` directly -> DENIED.
8. Creating `/orders/{id}` with shadow field `isPaid: true` -> DENIED.
9. Oversized document ID (`> 128` chars) or invalid characters (`$bad/id`) -> DENIED.
10. Spoofed admin email with `email_verified: false` -> DENIED.
11. User updating own order `total` from `1000` to `1` -> DENIED.
12. Creating `/admins/{uid}` as a non-admin user -> DENIED.
