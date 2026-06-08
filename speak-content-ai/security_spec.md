# Security Specification

## 1. Data Invariants
- A user document can only be read, created, or updated by the authenticated user whose `uid` matches the document path `{userId}`.
- All users must be signed in with password or Google SSO, and have their email verified.
- A history document can only be read, list-queried, created, or updated if the field `userId` matches the authenticated `request.auth.uid`.
- Timestamps like `createdAt` are immutable after creation.
- Field values must belong to the schema structure and have maximum string boundaries.

## 2. The "Dirty Dozen" Spoofing & Poisoning Payloads
These payloads attempt to bypass authorization checkpoints and must be rejected:

1. **Anonymous User read**: Attempt to read history without auth.
2. **Anonymous User write**: Attempt to write history without auth.
3. **User profile spoofing**: Attempt to write `/users/attacker` with `uid: "victim"`.
4. **Third-party history read**: Access `/histories/victimHistory` where `userId: "victim"`.
5. **Unauthorized list**: Attempt to query histories without setting a `where("userId", "==", auth.uid)` filter.
6. **Overwrite createdAt**: Update `createdAt` after document creation.
7. **Bypass verification**: Attempt write operation with `email_verified == false`.
8. **Malicious document ID poisoning**: Try to create a document ID with size > 128 or containing non-alphanumeric chars.
9. **Role elevation**: Try to inject an administrative field to gain rights.
10. **Shadow update**: Attempt update with added ghost fields (e.g., `isAdmin`).
11. **Inject excessively large string payloads**: Write field size of 5MB that creates a denial-of-wallet.
12. **State shortcutting**: Trying to update immutable fields in history once set.

## 3. Recommended Firebase Rules
The `firestore.rules` will implement:
- Catch-all default deny.
- Helpers: `isSignedIn()`, `isValidId()`, `incoming()`, `existing()`, `isOwner()`, `isEmailVerified()`.
- Explicit, action-based schemas for user and history data.
