# INNOVISTA AUTOMATION – ADMIN DASHBOARD IMAGE UPLOAD STANDARDIZATION

Act as a senior MERN stack developer and inspect my complete existing Innovista Automation project.

## MAIN OBJECTIVE

Inspect every navigation section in the Admin Dashboard and standardize image upload functionality across all Add/Edit forms.

I want one consistent image-upload system for Products, Industries, Projects, Gallery and every other section that requires images.

Do not limit the changes to the Gallery.

## 1. Inspect Every Admin Navigation Section

First inspect the complete Admin Dashboard sidebar/navigation and identify every section.

Inspect:
- Dashboard
- Products
- Industries
- Projects
- Gallery
- Other existing content management sections
- Any additional Add/Edit forms

For every section:
- Identify its Add/Create form.
- Identify its Edit form.
- Check whether an image is required or optional.
- Check how images are currently selected, uploaded, stored and displayed.
- Identify existing image upload implementations.
- Identify whether Firebase Storage is already used anywhere.

Create a clear inventory before modifying the code.

## 2. Standardize Image Upload UI

For every form that requires an image, use the same reusable image-upload component and interaction pattern.

The upload interface should include:

- Upload Image button.
- Native file picker for mobile and desktop.
- Drag-and-drop support.
- Instant image preview.
- File name and file size.
- Change Image option.
- Remove Image option.
- Upload progress indicator.
- Clear upload success and error messages.
- Image validation.

Use:

`accept="image/jpeg,image/png,image/webp,image/gif"`

The interface must be responsive on mobile, tablet and desktop.

Maintain the existing Innovista black-and-yellow design.

## 3. Unified Storage Strategy

IMPORTANT: Inspect the existing Product image upload implementation first.

Use this priority:

1. If an existing working local backend image-upload system is present, reuse it for all image uploads.
2. If Firebase Storage is already being used by a particular feature and that feature depends on it, preserve that integration.
3. If an existing form specifically requires Firebase Storage, continue using Firebase Storage for that form.
4. For other forms, use the existing local server upload system.
5. Do not introduce a new storage provider unnecessarily.

### Local server image storage

For local uploads:
- Use the existing Multer implementation if available.
- Store images in organized directories.
- Generate unique filenames.
- Validate image types and sizes.
- Serve images through the existing backend static-file route.
- Save the image path in the corresponding database document.

Suggested organization, only if compatible with the existing project:

`uploads/products/`
`uploads/industries/`
`uploads/projects/`
`uploads/gallery/`

Do not store image binary files directly in Firestore.

### Firebase Storage

Only retain Firebase Storage for forms or features that already depend on it or genuinely require it.

For those forms:
- Upload the image using the existing Firebase Storage integration.
- Generate its download URL.
- Save the URL in the corresponding database record.

Do not migrate existing Firebase images unnecessarily.

## 4. Reusable Image Upload Component

Create a reusable component if the existing architecture supports it.

For example:

`ImageUpload.jsx`

It should support:
- Single-image upload.
- Multiple-image upload wherever required.
- Existing image preview during editing.
- Upload progress.
- File validation.
- Local upload API integration.
- Firebase upload integration only where required.

Allow each form to configure:
- Storage provider.
- Upload directory/category.
- Single or multiple images.
- Required or optional image.
- Maximum file size.

Avoid duplicating upload logic in individual forms.

## 5. Apply to All Relevant Forms

Inspect and update the following wherever applicable:

### Products
- Product cover image.
- Additional product images if the existing schema supports them.

### Industries
- Industry cover image.
- Supporting images if required by the existing design.

### Projects
- Project thumbnail/cover image.
- Project gallery images if supported.

### Gallery
- Single or multiple gallery image uploads, according to the existing model.

### Other Sections
- Check all remaining Admin Dashboard navigation forms.
- Add the same upload component wherever image input is required.
- Do not add image fields to sections that do not need images.

## 6. Database and Existing Records

- Preserve existing database models and field names wherever possible.
- Keep compatibility with existing records.
- Support both existing Firebase download URLs and local server image paths.
- Ensure all image URLs/paths render correctly on public website pages and in the Admin Dashboard.
- Do not break previously uploaded images.
- Do not delete existing images during migration.

## 7. Edit, Replace and Delete

For every relevant Add/Edit form:
- Display the currently saved image.
- Allow uploading a replacement.
- Update the database only after successful upload.
- Remove old local files only after the database update succeeds.
- Delete associated local files when an item is deleted, where appropriate.
- Never delete Firebase images using local filesystem operations.

## 8. Validation and Security

- Accept JPEG, PNG, WebP and GIF.
- Validate file MIME type and extension.
- Enforce a reasonable maximum file size.
- Generate safe unique filenames.
- Restrict upload and deletion operations to authorized administrators.
- Handle failed uploads and network errors.
- Prevent duplicate submissions.
- Never expose secrets or service account credentials.

## 9. Final Testing

Test every updated form individually.

Verify:
1. Product image upload.
2. Industry image upload.
3. Project image upload.
4. Gallery image upload.
5. Other relevant image upload forms.
6. Mobile and desktop file selection.
7. Preview and image replacement.
8. Database image path/URL persistence.
9. Public website image rendering.
10. Existing records and images.
11. Delete operations.
12. Existing Firebase-dependent image functionality.

## 10. Important Restrictions

- Do not redesign the Admin Dashboard.
- Do not modify unrelated functionality.
- Do not create duplicate APIs or upload components.
- Do not change existing database architecture unnecessarily.
- Do not force every feature to use Firebase Storage.
- Do not force every feature to use local storage.
- Reuse existing working implementations wherever possible.

## FINAL REPORT

After implementation, provide:

1. Complete Admin Dashboard navigation inventory.
2. Which forms were updated.
3. Which forms use local server storage.
4. Which forms retain Firebase Storage.
5. Reusable components created or modified.
6. Backend routes and middleware modified.
7. Database fields affected.
8. Testing results.
9. Any remaining issues.

Implement changes directly in my existing project.