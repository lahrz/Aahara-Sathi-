# Security Specification — Aahara Saathi

## 1. Data Invariants
1. A user profile (`users/{userId}`) can only be read or written by its authenticated owner (`request.auth.uid == userId`) or a verified administrator.
2. Subcollections (`plateLogs`, `habitLogs`, `quizProgress`) require the authenticated caller to match `{userId}` and include matching `userId` ownership in the document payload.
3. Unverified email tokens (`email_verified != true`) are rejected on all authenticated mutations.
4. `communityQuestions` and `communityFeedback` require `authorUid == request.auth.uid` on creation; non-admins cannot set `isVerifiedExpert: true`, `status: 'answered'`, or edit `answer`.
5. `managedContent` mutations (foods, ingredient costs, weekly tips, myths, quizzes) are restricted exclusively to verified administrators (`isAdmin()`).
6. All `createdAt` and `updatedAt` timestamps on Firestore writes are strictly validated against `request.time`.

## 2. Dirty Dozen Attack Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated write to `/users/user123`.
2. User A attempting to read or write `/users/userB/plateLogs/log1`.
3. User creating `/users/userA` with a mismatched `uid: "userB"`.
4. User creating `/users/userA` with extra shadow field `isAdmin: true`.
5. User injecting a 2KB oversized string into `{logId}` document ID.
6. User submitting `communityQuestions` with `isVerifiedExpert: true` and `status: "answered"`.
7. Non-admin updating `answer` or `isVerifiedExpert` on an existing `communityQuestions` doc.
8. Non-admin attempting to create or update `/managedContent/tip1`.
9. User submitting `communityQuestions` with client-forged `createdAt` not equal to `request.time`.
10. User updating `communityQuestions` to change `authorUid` to another user.
11. Unauthenticated `list` query scraping `/users` or `/users/{id}/plateLogs`.
12. Spoofed admin email token with `email_verified: false` attempting admin write.
