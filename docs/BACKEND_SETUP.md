# Backend and privacy setup — Rozome 1

## Current state
The web prototype stores records in browser localStorage. The media workflow now has a local IndexedDB option for binary files. Neither is a school backend, cross-device sync, backup, or server-side access control. Do not enter real student records until a trusted backend is configured and independently tested.

## Data model
- `users/{uid}`: created by the user as `pending`; trusted school staff assigns role, schoolId, classIds, studentId and classId using an Admin SDK / protected administrative process.
- `schools/{schoolId}/classes/{classId}`: class membership maintained by trusted backend.
- `schools/{schoolId}/students/{studentId}`: student profile.
- `schools/{schoolId}/students/{studentId}/records/{recordId}`: `draft` or `published` records. Students can read only published records for their own studentId.
- `schools/{schoolId}/students/{studentId}/objections/{objectionId}`: student-created objections and teacher responses.
- Storage: `schools/{schoolId}/classes/{classId}/students/{studentId}/{fileName}`.

## Rules
Deploy `firestore.rules` and `storage.rules` only after reviewing the data model against the actual Firebase project. They deny access by default and use user documents provisioned by trusted staff. Rules are not a substitute for testing with the Firebase Emulator Suite.

## Required project-owner setup
1. The Firebase Web App config for project `rozome-58d92` is now present in `index.html` on the feature branch. It is public client configuration, not a service-account credential.
2. Enable Email/Password and Google sign-in. Enable Anonymous only if guest access is desired; anonymous accounts must remain isolated from school data.
3. Create Firestore and Storage. Before deploying `firestore.rules` and `storage.rules`, test them in the Firebase Emulator Suite and review access tests.
4. Provision teacher/student roles and class/student relationships through a trusted Admin SDK process. Never let a user select or edit their own role.
5. Important: the current browser app still does not synchronize student records, charts, social links or media to Firestore/Storage. Firebase config only connects the existing authentication code; cross-device data sync needs a separate implementation and security tests.
6. Test cross-student reads, draft visibility, class boundaries, objection writes, upload MIME/size limits and account deletion before any real use.

## Important limits
- SMS phone authentication can incur charges; it is not enabled.
- Browser IndexedDB media stays on that device/browser and may be cleared by the OS/user.
- A secure production backend needs Cloud Functions or another trusted API for account provisioning, audit logs, notifications and role management.
