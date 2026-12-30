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
1. Create/choose a Firebase project and register the web app.
2. Enable Email/Password and Google sign-in. Anonymous guest access must remain isolated from school data.
3. Enable Firestore and Storage; from the project root, run `firebase deploy --only firestore:rules,storage` (the included `firebase.json` maps both rules files). Before deployment, run the rules in the Firebase Emulator Suite and review access tests.
4. Configure the app's Firebase web config in GitHub Actions secrets or a separate untracked config file. Never commit service-account credentials.
5. Provision teacher/student roles and class/student relationships through a trusted Admin SDK process. Never let a user select or edit their own role.
6. Test cross-student reads, draft visibility, class boundaries, objection writes, upload MIME/size limits and account deletion before any real use.

## Important limits
- SMS phone authentication can incur charges; it is not enabled.
- Browser IndexedDB media stays on that device/browser and may be cleared by the OS/user.
- A secure production backend needs Cloud Functions or another trusted API for account provisioning, audit logs, notifications and role management.
