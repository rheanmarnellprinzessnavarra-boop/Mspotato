/**
 * Security Rules Verification Spec for Sunlit Desk
 * Verifies the "Dirty Dozen" invariants documented in security_spec.md.
 * Run against Firebase Local Emulator Suite when available.
 */
export const DIRTY_DOZEN_CASES = [
  {
    name: 'Visitor cannot edit siteConfig/design',
    path: 'siteConfig/design',
    actor: { uid: 'visitor-1', email: 'visitor@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Unverified author email cannot edit siteConfig/design',
    path: 'siteConfig/design',
    actor: { uid: 'spoof', email: 'rheanmarnellprinzessnavarra@gmail.com', email_verified: false },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Visitor cannot delete author poem',
    path: 'poems/poem-1',
    actor: { uid: 'visitor-1', email: 'visitor@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Visitor cannot self-assign author role in users/{uid}',
    path: 'users/visitor-1',
    payload: { role: 'author' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Shadow fields rejected on siteConfig/design',
    path: 'siteConfig/design',
    payload: { hacked: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Visitor B cannot read Visitor A private thread',
    path: 'privateThreads/visitor-a',
    actor: { uid: 'visitor-b', email: 'b@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Visitor B cannot list Visitor A private messages',
    path: 'privateThreads/visitor-a/messages',
    actor: { uid: 'visitor-b', email: 'b@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Sender UID spoofing rejected in chatbox message',
    path: 'chatboxes/room-1/messages/msg-1',
    payload: { senderUid: 'other-uid' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Visitor cannot spoof senderRole=author in chatbox message',
    path: 'chatboxes/room-1/messages/msg-1',
    payload: { senderRole: 'author' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Client-forged createdAt timestamp rejected',
    path: 'chatboxes/room-1/messages/msg-1',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Oversized document ID rejected by isValidId',
    path: `chatboxes/${'a'.repeat(140)}`,
    expected: 'PERMISSION_DENIED',
  },
  {
    name: 'Orphaned message without existing chatbox rejected',
    path: 'chatboxes/nonexistent-room/messages/msg-1',
    expected: 'PERMISSION_DENIED',
  },
];
