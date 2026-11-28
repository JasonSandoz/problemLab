# AMD-0031: Secret-key rotation and session token hashing

Status: accepted · Date: 2026-11-27 (7:28 PM PT)
Raised by: coding agent in IMP-006 (crypto helper)
Accepted by: the owner, relayed by Lead Engineer
Affected IDs: SECURITY §2, §5, §7, §12; ENVIRONMENT `ENCRYPTION_KEY`, `API_KEY_PEPPER`; DEPLOYMENT RB-06; DATABASE `sessions`, `api_keys`, `webhook_endpoints.secret_enc`; ADR-109, ADR-110; T-67; IMP-003, IMP-006, IMP-012, IMP-026
Recorded in: DECISIONS.md §4.1

Problem: ENVIRONMENT says `ENCRYPTION_KEY` is `kid:base64`, comma-separated for rotation, and SECURITY §12 says the kid prefix goes in the ciphertext. Neither says which key encrypts new data. SECURITY's classification table says only that session tokens are "hashed", with no algorithm named.

Decision (accepted 2026-11-27):
1. The first `ENCRYPTION_KEY` entry is the active key and encrypts all new data. Every listed key can decrypt, chosen by the ciphertext's `kid` prefix. A key is removed only after the data under it has been re-encrypted (runbook RB-06).
2. Ciphertext format: `kid:` + base64(12-byte nonce ‖ ciphertext ‖ 16-byte GCM tag), AES-256-GCM, with the auth tag length enforced at 16. Reject any other tag length.
3. Session tokens are stored as SHA-256(token) and compared in constant time.
4. API-key hashing, clarifying the existing text: `API_KEY_PEPPER` is `<version>:<pepper>` (e.g. `v1:<pepper-material>`). The hash is SHA-256(pepper material ‖ secret), excluding the version prefix. `pepper_v` is stored per key, and verification is constant-time.

Impact: SECURITY, ENVIRONMENT, DEPLOYMENT RB-06, DATABASE column wording (`pepper_v`, session token hash, `secret_enc` as the formatted ciphertext string), ADR-109 and ADR-110, T-67, and the done criteria of IMP-003, IMP-006, IMP-012 and IMP-026. Code on `main` already matches (1), (2) and (4); session token hashing lands in IMP-012. A multi-version pepper list for verifying old `pepper_v` after a pepper change is not in this amendment (RB-06: rotate the affected keys instead).

Note on the test ID: the accepted request used "T-60" as a placeholder. T-60 is already the query-plan suite, so this suite is **T-67** (IDs stay stable).
