# Security Specification — Kas Keluarga Firestore Rules

## 1. Data Invariants

1. **Master Gate (`household_id` isolation):** Every `member`, `account`, `category`, and `transaction` lives under `/households/{householdId}/...`, stores `household_id == householdId`, and is accessible ONLY to verified Firebase Auth users who have an active record at `/households/{householdId}/access/{request.auth.uid}` (`active == true`).
2. **PII Isolation:** User email addresses and display names in `/users/{uid}` are strictly readable and writable only by `request.auth.uid == uid`. Household operational collections contain no user email/phone PII.
3. **Money Integrity:** `account.opening_balance` must be an integer (`is int`). `transaction.amount` must be a strictly positive integer (`is int && amount > 0`).
4. **Transaction Type Integrity:**
   - `income` / `expense`: `counter_account_id == null`, `category_id` is a valid ID belonging to an existing category in the same household whose `type == transaction.type`, and `account_id` belongs to an existing account in the same household.
   - `transfer`: `category_id == null`, `counter_account_id` is a valid ID `!= account_id`, and both `account_id` and `counter_account_id` belong to existing accounts in the same household.
5. **Soft Delete Only:** Operational documents (`household`, `member`, `account`, `category`, `transaction`) cannot be hard-deleted (`allow delete: if false`). Deletion sets `deleted_at == request.time` via a dedicated soft-delete update action.
6. **Temporal & Author Integrity:** `created_at` and `created_by`/`owner_uid` are immutable after creation and strictly validated against `request.time` and `request.auth.uid`.
7. **Self-Role Escalation Prevention:** A user cannot grant themselves `role: 'owner'` when accepting a partner invite; partner invites only grant `role: 'member'` and require atomicity (`existsAfter` / `getAfter`) between invite acceptance and access creation.

## 2. The "Dirty Dozen" Adversarial Payloads

| # | Attack Vector | Target Collection | Expected Result |
|---|---------------|-------------------|-----------------|
| 1 | Unauthenticated read or write | `/households/hh-1/transactions/tx-1` | `PERMISSION_DENIED` |
| 2 | Unverified email write (`email_verified == false`) | `/households/hh-1/accounts/acc-1` | `PERMISSION_DENIED` |
| 3 | Cross-household read (`uid` not in `/households/hh-2/access/{uid}`) | `/households/hh-2/transactions/tx-1` | `PERMISSION_DENIED` |
| 4 | PII leak read of another user's profile | `/users/other-uid` | `PERMISSION_DENIED` |
| 5 | Shadow field injection (`isAdmin: true` or unknown key) | `/households/hh-1/accounts/acc-1` | `PERMISSION_DENIED` |
| 6 | Non-integer or non-positive amount (`amount: 0` or `amount: 100.5`) | `/households/hh-1/transactions/tx-1` | `PERMISSION_DENIED` |
| 7 | Transfer with same source and destination (`account_id == counter_account_id`) | `/households/hh-1/transactions/tx-1` | `PERMISSION_DENIED` |
| 8 | Transfer with a non-null `category_id` | `/households/hh-1/transactions/tx-1` | `PERMISSION_DENIED` |
| 9 | Income transaction referencing an `expense` category | `/households/hh-1/transactions/tx-1` | `PERMISSION_DENIED` |
| 10 | Hard delete attempt on a transaction or account | `/households/hh-1/transactions/tx-1` | `PERMISSION_DENIED` |
| 11 | Client-forged timestamp (`created_at` != `request.time`) or immutable field tampering (`household_id` changed on update) | `/households/hh-1/transactions/tx-1` | `PERMISSION_DENIED` |
| 12 | Self-escalation to `owner` via `/households/hh-1/access/{uid}` without valid household ownership or invite | `/households/hh-1/access/attacker-uid` | `PERMISSION_DENIED` |
