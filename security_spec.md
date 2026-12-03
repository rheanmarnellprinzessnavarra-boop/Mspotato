# Sunlit Desk Security Specification (Phase 0)

## 1. Data Invariants
1. **Author-Only Design & Portfolio Control**: Only the verified author (`rheanmarnellprinzessnavarra@gmail.com` with `email_verified == true` or `/admins/{uid}`) can create, update, or delete `/siteConfig/{configId}`, `/poems/{poemId}`, `/journals/{journalId}`, `/crochetPatterns/{patternId}`, and `/movies/{movieId}`.
2. **Self-Assigned Role Prevention**: Users creating `/users/{userId}` can only assign `role: "visitor"` and cannot elevate themselves to `"author"` or `"admin"`.
3. **Private Message Isolation**: A private thread `/privateThreads/{threadId}` is keyed by the visitor's UID (`threadId == visitorUid`). Only the owning visitor and the verified author may `get`, `list`, or write messages inside `/privateThreads/{threadId}/messages/{messageId}`.
4. **Sender Identity Integrity**: Every message in `/privateThreads/{threadId}/messages` and `/chatboxes/{chatboxId}/messages` must set `senderUid == request.auth.uid`, and `senderRole == 'author'` is rejected unless `isAuthor()` is true.
5. **Temporal Integrity**: All `createdAt` and `updatedAt` timestamps must strictly equal `request.time`.
6. **PII Isolation**: Email addresses, phone numbers, and private contact info are never stored in `/users/{userId}` or public chat collections.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Visitor edits site design**: Non-author writes to `/siteConfig/design` with `{ themePreset: "moonlit-botanical" }` -> Denied.
2. **Unverified author email spoof**: User with `email_verified: false` attempts write to `/siteConfig/design` -> Denied.
3. **Visitor deletes author poem**: Non-author calls `delete` on `/poems/poem-1` -> Denied.
4. **Self-elevation to author**: Visitor creates `/users/{uid}` with `{ role: "author" }` -> Denied.
5. **Shadow field on siteConfig**: Author writes `/siteConfig/design` with extra ghost key `{ hacked: true }` -> Denied.
6. **Cross-visitor private thread read**: Visitor B attempts `get` on `/privateThreads/{visitorA_uid}` -> Denied.
7. **Cross-visitor private message list**: Visitor B queries `/privateThreads/{visitorA_uid}/messages` -> Denied.
8. **Sender UID spoofing in chatbox**: Visitor A posts a message to `/chatboxes/{id}/messages/{msgId}` with `senderUid: "someoneElse"` -> Denied.
9. **Author role spoofing in chatbox**: Visitor A posts a message with `senderRole: "author"` -> Denied.
10. **Forged client timestamp**: User posts chat message with `createdAt` set to a past date instead of `request.time` -> Denied.
11. **Oversized ID poisoning**: User attempts write to `/chatboxes/{150-char-invalid-id}` -> Denied by `isValidId()`.
12. **Orphaned message creation**: User attempts write to `/chatboxes/nonexistent-id/messages/msg1` -> Denied by parent `exists()` check.
