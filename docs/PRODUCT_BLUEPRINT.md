# Rozome 1 — Product Blueprint

## Product direction
Rozome 1 combines a student portfolio with a teacher-managed academic record. The design references the portfolio organization of Schoolfolio and the multimedia evidence / teacher feedback workflows found in SpacesEDU. This is an original implementation; do not copy either product's branding, source code, or proprietary visual assets.

## Product roles
Only two authenticated roles exist:
- **Teacher**: manages assigned classes and students, creates records, reviews objections, and publishes approved records.
- **Student**: views only records published to their own account and can submit objections to published records.
- **Guest**: unauthenticated preview mode only; not a third account role and never allowed to view private student records.

There is no manager/admin panel in the product UI.

## Teacher workspace
1. Dashboard with class totals, pending drafts, recent activity, unresolved objections, and progress summaries.
2. Class management: create/edit/archive classes; add/remove students; assign students to a class.
3. Student profile: personal details, profile photo, class, school year, skills, achievements, links, and media evidence.
4. Record composer supporting grades, positive activities, improvement notes, projects, attendance/participation notes, and progress assessments.
5. Every record has an explicit **Draft / Temporary** state and a separate **Finalized / Published** action. Drafts are teacher-only. Finalized records become visible to the linked student.
6. Draft editing, deletion, revision history, and confirmation before publication.
7. Objection inbox: view student objections, respond, mark resolved, and preserve the record history.
8. Per-page search and global search with filters for class, student, subject, date, record type, and publication state.
9. Reports: term report, student progress timeline, grade averages, activity summary, and selected-record export.
10. Export: standards-compliant PDF and DOCX with school/student identity, selected sections, date range, and print layout.
11. Media manager: upload images, audio, video, and documents to authenticated cloud storage; store metadata and access rules separately.
12. Instagram / YouTube links are optional portfolio references, validated and displayed as external links.

## Student workspace
1. Personal dashboard with published progress, recent records, grade summaries, and upcoming review reminders.
2. Read-only published portfolio: profile, grades, activities, projects, approved media, skills, and reports.
3. Objection form tied to a specific published record, with status and teacher response.
4. Search only within the student's own published records.
5. Export/share only the student's own approved portfolio, subject to teacher/school policy.

## Global product requirements
- Responsive mobile-first layout; accessible labels and keyboard navigation.
- Persian (Iran), Persian (Afghanistan), American English, and Turkish translations across every screen and validation message.
- RTL for Persian variants; LTR for English and Turkish.
- Light/dark themes; persistent user preference.
- Hamburger menu contains Settings, Plans, Support, and About/Help.
- Guest can view only public introduction, plans, and help/support information.

## Data and security requirements (must be enforced server-side)
- Use a real authenticated backend and database; localStorage is not a source of truth.
- Link student identity to a verified account; students cannot choose or change their role or studentId.
- Enforce teacher-to-class/student authorization and student-to-own-record authorization in database rules/API.
- Students can query only published records belonging to their linked studentId.
- Drafts and media remain teacher-only until publication.
- Validate uploads, file size/type, ownership, and access permissions.
- Keep an audit trail for record creation, edits, publication, objections, and responses.
- Never store real student data in the current local-only demo.

## Acceptance tests
- A student cannot read another student's profile, drafts, or unpublished records.
- A teacher cannot access students outside their assigned classes.
- Drafts never appear in student views or student search.
- Finalizing a record makes it visible only to the correctly linked student.
- Editing a published record creates an auditable revision.
- Objections are tied to a published record and teacher responses remain visible to the student.
- Uploads are stored as files, not just filenames or metadata.
- All four languages cover all pages and error messages; RTL/LTR direction switches correctly.
- PDF and DOCX exports open as valid documents and contain only selected, authorized records.
- All critical flows pass automated tests and manual mobile-device checks.

## Implementation boundary
The current repository is a frontend prototype. Firebase configuration is still placeholder data; the current localStorage model, file metadata fields, browser print, and Word-compatible .doc export are not production implementations. Do not mark the product complete or publish it for real student records until backend authorization, storage, localization, and export acceptance tests pass.
