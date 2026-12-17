import React, { useEffect, useState } from 'react';
import { Pencil, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { AdminModal, AdminNotice, AdminPageHeading, AdminTable, DynamicListField, StatusPill, type AdminTableColumn } from './components';
import {
  deleteAdminRecord,
  getAdminOperationErrorMessage,
  listAdminRecords,
  saveAdminRecord,
  subscribeAdminRecords,
  type AdminCollection,
} from './adminDataService';
import { fetchPublicSiteSettings } from '../lib/firebase/firestoreService';
import { ImageUpload, type SavedImageItem } from './ImageUpload';
import {
  deleteManagedImage,
  getStorageOperationErrorMessage,
  isManagedStoragePath,
  uploadManagedImage,
  type UploadedImageAsset,
} from '../lib/firebase/storageService';


type RecordValue = Record<string, unknown> & { id: string };

function friendlyError(error: unknown): string {
  return getAdminOperationErrorMessage(error);
}

function singularTitle(title: string): string {
  return title === 'Industries' ? 'Industry' : title.replace(/s$/, '');
}

const Field: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <label className="block">
    <span className="mb-1.5 block text-sm font-semibold text-[#333333]">{label}</span>
    {children}
  </label>
);

const inputClass =
  'h-11 w-full rounded-xl border border-[#DADADA] bg-white px-3 text-sm text-[#171717] outline-none focus:border-[#B88B00] focus:ring-4 focus:ring-[#FFC900]/20';

function isStorageError(error: unknown): boolean {
  const code =
    error instanceof Error && 'code' in error && typeof error.code === 'string'
      ? error.code
      : '';
  return (
    code.startsWith('storage/') ||
    (error instanceof Error && error.message.startsWith('Firebase Storage'))
  );
}

async function cleanupManagedPaths(paths: Array<string | undefined>): Promise<string[]> {
  const failed: string[] = [];
  for (const path of paths) {
    if (typeof path === 'string' && path && isManagedStoragePath(path)) {
      try {
        await deleteManagedImage(path);
      } catch {
        failed.push(path);
      }
    }
  }
  return failed;
}

export const useAdminRecords = <T extends RecordValue>(collectionName: AdminCollection) => {
  const [records, setRecords] = useState<Array<T>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  return {
    records,
    loading,
    error,
    subscribe: (orderField?: string) => {
      setLoading(true);
      setError(null);
      return subscribeAdminRecords<T>(
        collectionName,
        (items) => {
          setRecords(items);
          setLoading(false);
          setError(null);
        },
        (readError) => {
          setLoading(false);
          setError(friendlyError(readError));
        },
        orderField
      );
    },
  };
};

function normalizePdfUrl(value: string, label: string): string {
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (trimmed.length > 2048 || /\s/.test(trimmed) || trimmed.includes('\\')) {
    throw new Error(`${label} must be a valid URL or local public asset path.`);
  }
  let pathname: string;
  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//') || trimmed.split(/[/?#]/).includes('..')) {
      throw new Error(`${label} must be a valid URL or local public asset path.`);
    }
    pathname = trimmed.split(/[?#]/, 1)[0];
  } else {
    let parsed: URL;
    try {
      parsed = new URL(trimmed);
    } catch {
      throw new Error(`${label} must be a valid http(s) URL or local public asset path.`);
    }
    if ((parsed.protocol !== 'http:' && parsed.protocol !== 'https:') || parsed.username || parsed.password) {
      throw new Error(`${label} must use a valid http(s) URL.`);
    }
    pathname = parsed.pathname;
  }
  if (!/\.pdf$/i.test(pathname)) {
    throw new Error(`${label} must link to a PDF file ending in .pdf.`);
  }
  return trimmed;
}

function ListPage<T extends RecordValue>({
  title,
  description,
  collectionName,
  columns,
  emptyMessage,
  renderForm,
  orderField,
  onAfterDelete,
}: {
  title: string;
  description: string;
  collectionName: AdminCollection;
  columns: AdminTableColumn<T>[];
  emptyMessage: string;
  renderForm: (record: T | null, close: () => void, refresh: () => void) => React.ReactNode;
  orderField?: string;
  onAfterDelete?: (record: T) => Promise<string[]>;
}) {
  const state = useAdminRecords<T>(collectionName);
  const [version, setVersion] = useState(0);
  const [editing, setEditing] = useState<T | null | undefined>(undefined);
  const [operationNotice, setOperationNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    const unsubscribe = state.subscribe(orderField);
    return unsubscribe;
  }, [collectionName, orderField, version]);

  const refresh = () => setVersion((value) => value + 1);
  const remove = async (record: T) => {
    if (!window.confirm('Delete this record? This cannot be undone.')) return;
    try {
      await deleteAdminRecord(collectionName, record.id);
      const cleanupFailures = onAfterDelete ? await onAfterDelete(record) : [];
      setOperationNotice({
        type: 'success',
        message:
          cleanupFailures.length > 0
            ? `${singularTitle(title)} deleted, but an associated Storage file could not be removed automatically.`
            : `${singularTitle(title)} deleted successfully.`,
      });
    } catch (error) {
      setOperationNotice({
        type: 'error',
        message: isStorageError(error) ? getStorageOperationErrorMessage(error) : friendlyError(error),
      });
    }
  };

  const actionColumn: AdminTableColumn<T> = {
    key: 'actions',
    label: 'Actions',
    render: (record) => (
      <div className="flex gap-2">
        <button type="button" onClick={() => setEditing(record)} className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E1E1E1] hover:bg-[#F5F5F5]" aria-label="Edit">
          <Pencil className="h-4 w-4" />
        </button>
        <button type="button" onClick={() => void remove(record)} className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 text-red-700 hover:bg-red-50" aria-label="Delete">
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    ),
  };

  return (
    <>
      <AdminPageHeading
        title={title}
        description={description}
        action={
          <>
            <button type="button" onClick={refresh} className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#DADADA] bg-white px-4 text-sm font-semibold">
              <RefreshCw className="h-4 w-4" /> Refresh
            </button>
            <button type="button" onClick={() => setEditing(null)} className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#FFC900] px-4 text-sm font-bold">
              <Plus className="h-4 w-4" /> Add
            </button>
          </>
        }
      />
      {operationNotice && (
        <AdminNotice
          type={operationNotice.type}
          message={operationNotice.message}
          onClose={() => setOperationNotice(null)}
        />
      )}
      {state.error && <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{state.error}</p>}
      {state.loading ? (
        <div className="rounded-2xl border border-[#E8E8E8] bg-white px-4 py-12 text-center text-sm text-[#777777]">Loading records…</div>
      ) : state.error ? null : (
        <AdminTable rows={state.records} columns={[...columns, actionColumn]} emptyMessage={emptyMessage} />
      )}
      {editing !== undefined && (
        <AdminModal title={editing ? `Edit ${singularTitle(title)}` : `Add ${singularTitle(title)}`} onClose={() => setEditing(undefined)}>
          {renderForm(editing, () => setEditing(undefined), refresh)}
        </AdminModal>
      )}
    </>
  );
}

interface ProductRecord extends RecordValue {
  order?: number;
  title?: string;
  name?: string;
  slug?: string;
  category?: string;
  description?: string;
  brochureUrl?: string;
  imageUrl?: string;
  image?: string;
  imagePath?: string;
  published?: boolean;
  status?: string;
}

export const ProductsPage: React.FC = () => (
  <ListPage<ProductRecord>
    title="Products"
    description="Create and maintain the live website product catalog."
    collectionName="products"
    emptyMessage="No products have been created yet."
    onAfterDelete={(record) => cleanupManagedPaths([record.imagePath])}
    columns={[
      {
        key: 'name',
        label: 'Product',
        render: (row) => {
          const thumb = row.imageUrl || row.image;
          return (
            <div className="flex items-center gap-3">
              {thumb && (
                <img
                  src={String(thumb)}
                  alt={String(row.name ?? row.title ?? 'Product')}
                  className="h-10 w-14 shrink-0 rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] object-cover"
                />
              )}
              <span className="font-semibold text-[#171717]">
                {String(row.name ?? row.title ?? 'Untitled')}
              </span>
            </div>
          );
        },
        sortValue: (row) => String(row.name ?? row.title ?? ''),
      },
      { key: 'order', label: 'Display order', render: (row) => Number(row.order ?? 0), sortValue: (row) => Number(row.order ?? 0) },
      { key: 'slug', label: 'Slug', render: (row) => String(row.slug ?? '—') },
      { key: 'category', label: 'Category', render: (row) => String(row.category ?? '—') },
      { key: 'status', label: 'Status', render: (row) => <StatusPill status={row.published === false ? 'Draft' : 'Published'} /> },
    ]}
    renderForm={(record, close, refresh) => <TextProductForm record={record} close={close} refresh={refresh} />}
  />
);

const TextProductForm: React.FC<{ record: ProductRecord | null; close: () => void; refresh: () => void }> = ({ record, close, refresh }) => {
  const initialSpecifications = Array.isArray(record?.specifications)
    ? (record.specifications as Array<{ label?: string; value?: string }>).map((item) => ({
        label: item.label ?? '',
        value: item.value ?? '',
      }))
    : typeof record?.specifications === 'string' && record.specifications
      ? [{ label: 'Specification', value: record.specifications }]
      : [{ label: '', value: '' }];
  const [values, setValues] = useState({
    name: record?.name ?? record?.title ?? '',
    slug: record?.slug ?? '',
    description: record?.description ?? '',
    category: record?.category ?? '',
    order: record?.order ?? 0,
    published: record?.published !== false,
    brochureUrl: record?.brochureUrl ?? '',
  });
  const [existingImageUrl, setExistingImageUrl] = useState(record?.imageUrl || record?.image || '');
  const [existingImagePath, setExistingImagePath] = useState(
    typeof record?.imagePath === 'string' ? record.imagePath : ''
  );
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);
  const [uploadedImage, setUploadedImage] = useState<UploadedImageAsset | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const [specifications, setSpecifications] = useState(initialSpecifications);
  const [features, setFeatures] = useState<string[]>(
    Array.isArray(record?.features) ? (record.features as string[]) : []
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const storageConfigured = true;
  const update = (key: keyof typeof values, value: string | number | boolean) =>
    setValues((current) => ({ ...current, [key]: value }));

  const submit = async (published = values.published) => {
    if (!values.name.trim()) {
      setError('Product name is required.');
      return;
    }
    if (!values.slug.trim()) {
      setError('A URL slug is required.');
      return;
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(values.slug.trim())) {
      setError('Slug must contain lowercase letters, numbers, and hyphens only.');
      return;
    }
    if (!values.description.trim()) {
      setError('Product description is required.');
      return;
    }
    let brochureUrl: string;
    try {
      brochureUrl = normalizePdfUrl(values.brochureUrl, 'Brochure URL');
    } catch (validationError) {
      setError(friendlyError(validationError));
      return;
    }
    setSaving(true);
    setError(null);
    setSuccess(null);
    setUploadSuccess(null);
    let imageAsset = uploadedImage;
    try {
      if (!imageAsset && selectedImageFile) {
        setUploadProgress(0);
        try {
          imageAsset = await uploadManagedImage(
            selectedImageFile,
            'products/images',
            setUploadProgress
          );
          setUploadedImage(imageAsset);
          setUploadSuccess('Cover image uploaded successfully.');
        } catch (uploadError) {
          setError(getStorageOperationErrorMessage(uploadError));
          setUploadProgress(null);
          return;
        }
      }

      const finalImageUrl = imageAsset?.imageUrl ?? existingImageUrl;
      const finalImagePath = imageAsset ? imageAsset.imagePath : existingImagePath;

      await saveAdminRecord('products', {
        name: values.name.trim(),
        slug: values.slug.trim(),
        description: values.description.trim(),
        category: values.category.trim(),
        order: values.order,
        specifications: specifications
          .map((item) => ({ label: item.label.trim(), value: item.value.trim() }))
          .filter((item) => item.label || item.value),
        features: features.map((item) => item.trim()).filter(Boolean),
        published,
        imageUrl: finalImageUrl,
        imagePath: finalImagePath,
        brochureUrl,
      }, record?.id);

      const previousPath = typeof record?.imagePath === 'string' ? record.imagePath : '';
      if (previousPath && previousPath !== finalImagePath) {
        await cleanupManagedPaths([previousPath]);
      }

      setSuccess(published ? 'Product published successfully.' : 'Product saved as draft.');
      refresh();
      window.setTimeout(close, 700);
    } catch (submitError) {
      setError(friendlyError(submitError));
      if (imageAsset) setUploadProgress(100);
    } finally {
      setSaving(false);
    }
  };
  return (
    <form onSubmit={(event) => { event.preventDefault(); void submit(values.published); }} className="grid gap-4 sm:grid-cols-2">
      {error && <div className="sm:col-span-2"><AdminNotice type="error" message={error} onClose={() => setError(null)} /></div>}
      {success && <div className="sm:col-span-2"><AdminNotice type="success" message={success} /></div>}
      {!storageConfigured && (
        <p role="alert" className="sm:col-span-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
          Firebase Storage is not configured. Configure VITE_FIREBASE_STORAGE_BUCKET to upload new product images.
        </p>
      )}
      <Field label="Product name"><input className={inputClass} required value={values.name} onChange={(e) => update('name', e.target.value)} /></Field>
      <Field label="Slug"><input className={inputClass} required value={values.slug} onChange={(e) => update('slug', e.target.value)} /></Field>
      <Field label="Category"><input className={inputClass} value={values.category} onChange={(e) => update('category', e.target.value)} /></Field>
      <Field label="Display order"><input type="number" min="0" step="1" className={inputClass} value={values.order} onChange={(e) => update('order', Number(e.target.value))} /></Field>
      <Field label="Publication"><select className={inputClass} value={values.published ? 'Published' : 'Draft'} onChange={(e) => update('published', e.target.value === 'Published')}><option>Draft</option><option>Published</option></select></Field>
      <Field label="Brochure PDF URL"><input type="text" className={inputClass} value={values.brochureUrl} onChange={(e) => update('brochureUrl', e.target.value)} placeholder="https://.../brochure.pdf or /brochures/example.pdf" /></Field>
      <div className="sm:col-span-2"><Field label="Description *"><textarea required rows={4} className="w-full rounded-xl border border-[#DADADA] px-3 py-2 text-sm" value={values.description} onChange={(e) => update('description', e.target.value)} /></Field></div>
      <ImageUpload
        className="sm:col-span-2"
        label="Product cover image"
        directory="products/images"
        storageProvider="firebase"
        required={false}
        selectedFile={selectedImageFile}
        existingImageUrl={existingImageUrl}
        disabled={saving || (!storageConfigured && Boolean(selectedImageFile || !existingImageUrl))}
        uploadProgress={uploadProgress}
        uploadSuccess={uploadSuccess}
        onFileChange={(file) => {
          setSelectedImageFile(file);
          setUploadedImage(null);
          setUploadProgress(null);
          setUploadSuccess(null);
          setError(null);
        }}
        onRemoveExisting={() => {
          setExistingImageUrl('');
          setExistingImagePath('');
          setUploadedImage(null);
          setUploadSuccess(null);
        }}
      />
      <div className="sm:col-span-2">
        <fieldset>
          <legend className="mb-1.5 text-sm font-semibold text-[#333333]">Specifications</legend>
          <div className="space-y-2">
            {specifications.map((item, index) => (
              <div key={index} className="grid grid-cols-1 gap-2 sm:grid-cols-[0.8fr_1.2fr_auto]">
                <input value={item.label} onChange={(event) => setSpecifications((current) => current.map((row, rowIndex) => rowIndex === index ? { ...row, label: event.target.value } : row))} placeholder="Specification" className={inputClass} />
                <input value={item.value} onChange={(event) => setSpecifications((current) => current.map((row, rowIndex) => rowIndex === index ? { ...row, value: event.target.value } : row))} placeholder="Value" className={inputClass} />
                <button type="button" onClick={() => setSpecifications((current) => current.filter((_, rowIndex) => rowIndex !== index))} className="h-11 rounded-xl border border-[#E1E1E1] px-3 text-xs font-semibold">Remove</button>
              </div>
            ))}
            <button type="button" onClick={() => setSpecifications((current) => [...current, { label: '', value: '' }])} className="h-10 rounded-xl border border-[#DADADA] px-3 text-xs font-bold">+ Add specification</button>
          </div>
        </fieldset>
      </div>
      <div className="sm:col-span-2"><DynamicListField label="Features" items={features} onChange={setFeatures} addLabel="Add feature" placeholder="Enter a product feature" /></div>
      <div className="sm:col-span-2 flex justify-end gap-2 border-t border-[#EEEEEE] pt-4">
        <button type="button" onClick={close} className="h-11 rounded-xl border border-[#DADADA] px-4 text-sm font-semibold">Cancel</button>
        <button type="button" disabled={saving} onClick={() => void submit(false)} className="h-11 rounded-xl border border-[#D1D1D1] px-4 text-sm font-semibold disabled:opacity-50">{saving ? (uploadProgress !== null && uploadProgress < 100 ? `Uploading ${uploadProgress}%…` : 'Saving…') : 'Save draft'}</button>
        <button type="button" disabled={saving} onClick={() => void submit(true)} className="h-11 rounded-xl bg-[#FFC900] px-5 text-sm font-bold disabled:opacity-50">{saving ? (uploadProgress !== null && uploadProgress < 100 ? `Uploading ${uploadProgress}%…` : 'Saving…') : 'Publish product'}</button>
      </div>
    </form>
  );
};

interface ProjectRecord extends RecordValue {
  title?: string;
  description?: string;
  summary?: string;
  industry?: string;
  category?: string;
  imageUrl?: string;
  image?: string;
  imagePath?: string;
  completionDate?: string;
  published?: boolean;
  imageUrls?: string[];
  imagePaths?: string[];
}

export const ProjectsPage: React.FC = () => (
  <ListPage<ProjectRecord>
    title="Projects"
    description="Manage completed and published Innovista project stories."
    collectionName="projects"
    emptyMessage="No projects have been created yet."
    onAfterDelete={(record) =>
      cleanupManagedPaths([
        record.imagePath,
        ...(Array.isArray(record.imagePaths) ? record.imagePaths : []),
      ])
    }
    columns={[
      {
        key: 'title',
        label: 'Project',
        render: (row) => {
          const thumb = row.imageUrl || row.image;
          return (
            <div className="flex items-center gap-3">
              {thumb && (
                <img
                  src={String(thumb)}
                  alt={String(row.title ?? 'Project')}
                  className="h-10 w-14 shrink-0 rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] object-cover"
                />
              )}
              <span className="font-semibold text-[#171717]">{String(row.title ?? 'Untitled')}</span>
            </div>
          );
        },
        sortValue: (row) => String(row.title ?? ''),
      },
      { key: 'industry', label: 'Industry', render: (row) => String(row.industry ?? row.category ?? '—') },
      { key: 'date', label: 'Completion', render: (row) => String(row.completionDate ?? '—') },
      { key: 'status', label: 'Status', render: (row) => <StatusPill status={row.published === false ? 'Draft' : 'Published'} /> },
    ]}
    renderForm={(record, close, refresh) => <ProjectForm record={record} close={close} refresh={refresh} />}
  />
);

const ProjectForm: React.FC<{ record: ProjectRecord | null; close: () => void; refresh: () => void }> = ({ record, close, refresh }) => {
  const initialGallery: SavedImageItem[] = Array.isArray(record?.imageUrls)
    ? record.imageUrls.map((url, idx) => ({
        url,
        path: Array.isArray(record.imagePaths) ? record.imagePaths[idx] : undefined,
      }))
    : [];

  const [values, setValues] = useState({
    title: record?.title ?? '',
    description: record?.description ?? record?.summary ?? '',
    industry: record?.industry ?? '',
    category: record?.category ?? '',
    completionDate: record?.completionDate ?? '',
    published: record?.published !== false,
  });

  // Featured cover image state
  const [existingCoverUrl, setExistingCoverUrl] = useState(record?.imageUrl || record?.image || '');
  const [existingCoverPath, setExistingCoverPath] = useState(
    typeof record?.imagePath === 'string' ? record.imagePath : ''
  );
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [uploadedCover, setUploadedCover] = useState<UploadedImageAsset | null>(null);
  const [coverProgress, setCoverProgress] = useState<number | null>(null);
  const [coverSuccess, setCoverSuccess] = useState<string | null>(null);

  // Additional project gallery images state
  const [existingGallery, setExistingGallery] = useState<SavedImageItem[]>(initialGallery);
  const [removedGalleryPaths, setRemovedGalleryPaths] = useState<string[]>([]);
  const [galleryFiles, setGalleryFiles] = useState<File[]>([]);
  const [uploadedGalleryAssets, setUploadedGalleryAssets] = useState<UploadedImageAsset[]>([]);
  const [galleryProgress, setGalleryProgress] = useState<number | null>(null);
  const [gallerySuccess, setGallerySuccess] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const storageConfigured = true;

  const submit = async (published = values.published) => {
    if (!values.title.trim()) { setError('Project title is required.'); return; }
    if (!values.description.trim()) { setError('Project description is required.'); return; }
    setSaving(true);
    setError(null);
    setSuccess(null);
    setCoverSuccess(null);
    setGallerySuccess(null);

    let coverAsset = uploadedCover;
    let galleryAssets = [...uploadedGalleryAssets];

    try {
      if (!coverAsset && coverFile) {
        setCoverProgress(0);
        try {
          coverAsset = await uploadManagedImage(coverFile, 'projects/images', setCoverProgress);
          setUploadedCover(coverAsset);
          setCoverSuccess('Featured cover uploaded successfully.');
        } catch (uploadError) {
          setError(getStorageOperationErrorMessage(uploadError));
          setCoverProgress(null);
          return;
        }
      }

      if (galleryFiles.length > galleryAssets.length) {
        setGalleryProgress(0);
        const remaining = galleryFiles.slice(galleryAssets.length);
        try {
          for (let idx = 0; idx < remaining.length; idx += 1) {
            const totalCount = galleryFiles.length;
            const completedBefore = galleryAssets.length;
            const uploaded = await uploadManagedImage(
              remaining[idx],
              'projects/gallery',
              (singleProgress) => {
                const overall = Math.round(
                  ((completedBefore + singleProgress / 100) / totalCount) * 100
                );
                setGalleryProgress(overall);
              }
            );
            galleryAssets = [...galleryAssets, uploaded];
            setUploadedGalleryAssets(galleryAssets);
          }
          setGalleryProgress(100);
          setGallerySuccess('Project gallery images uploaded successfully.');
        } catch (uploadError) {
          setError(getStorageOperationErrorMessage(uploadError));
          setGalleryProgress(null);
          return;
        }
      }

      const finalCoverUrl = coverAsset?.imageUrl ?? existingCoverUrl;
      const finalCoverPath = coverAsset ? coverAsset.imagePath : existingCoverPath;
      const combinedGallery = [
        ...existingGallery,
        ...galleryAssets.map((item) => ({ url: item.imageUrl, path: item.imagePath })),
      ];

      await saveAdminRecord('projects', {
        title: values.title.trim(),
        description: values.description.trim(),
        summary: values.description.trim(),
        industry: values.industry.trim(),
        category: values.category.trim(),
        completionDate: values.completionDate,
        published,
        imageUrl: finalCoverUrl,
        imagePath: finalCoverPath,
        imageUrls: combinedGallery.map((item) => item.url),
        imagePaths: combinedGallery.map((item) => item.path ?? ''),
      }, record?.id);

      const previousCoverPath = typeof record?.imagePath === 'string' ? record.imagePath : '';
      const pathsToClean = [
        ...(previousCoverPath && previousCoverPath !== finalCoverPath ? [previousCoverPath] : []),
        ...removedGalleryPaths,
      ];
      if (pathsToClean.length > 0) {
        await cleanupManagedPaths(pathsToClean);
      }

      setSuccess(published ? 'Project published successfully.' : 'Project saved as draft.');
      refresh();
      window.setTimeout(close, 700);
    } catch (submitError) {
      setError(friendlyError(submitError));
      if (coverAsset) setCoverProgress(100);
      if (galleryAssets.length > 0) setGalleryProgress(100);
    } finally {
      setSaving(false);
    }
  };

  return <form onSubmit={(event) => { event.preventDefault(); void submit(values.published); }} className="grid gap-4 sm:grid-cols-2">
    {error && <div className="sm:col-span-2"><AdminNotice type="error" message={error} onClose={() => setError(null)} /></div>}
    {success && <div className="sm:col-span-2"><AdminNotice type="success" message={success} /></div>}
    {!storageConfigured && (
      <p role="alert" className="sm:col-span-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
        Firebase Storage is not configured. Configure VITE_FIREBASE_STORAGE_BUCKET to upload project images.
      </p>
    )}
    <div className="sm:col-span-2"><Field label="Project title"><input required className={inputClass} value={values.title} onChange={(e) => setValues({ ...values, title: e.target.value })} /></Field></div>
    <Field label="Industry"><input className={inputClass} value={values.industry} onChange={(e) => setValues({ ...values, industry: e.target.value })} /></Field>
    <Field label="Solution category"><input className={inputClass} value={values.category} onChange={(e) => setValues({ ...values, category: e.target.value })} placeholder="e.g. Robotic Automation" /></Field>
    <Field label="Completion date"><input type="date" className={inputClass} value={values.completionDate} onChange={(e) => setValues({ ...values, completionDate: e.target.value })} /></Field>
    <Field label="Publication"><select className={inputClass} value={values.published ? 'Published' : 'Draft'} onChange={(e) => setValues({ ...values, published: e.target.value === 'Published' })}><option>Draft</option><option>Published</option></select></Field>
    <div className="sm:col-span-2"><Field label="Description"><textarea rows={5} className="w-full rounded-xl border border-[#DADADA] px-3 py-2 text-sm" value={values.description} onChange={(e) => setValues({ ...values, description: e.target.value })} /></Field></div>

    <ImageUpload
      className="sm:col-span-2"
      label="Featured project image"
      directory="projects/images"
      storageProvider="firebase"
      required={false}
      selectedFile={coverFile}
      existingImageUrl={existingCoverUrl}
      disabled={saving || (!storageConfigured && Boolean(coverFile || !existingCoverUrl))}
      uploadProgress={coverProgress}
      uploadSuccess={coverSuccess}
      onFileChange={(file) => {
        setCoverFile(file);
        setUploadedCover(null);
        setCoverProgress(null);
        setCoverSuccess(null);
        setError(null);
      }}
      onRemoveExisting={() => {
        setExistingCoverUrl('');
        setExistingCoverPath('');
        setUploadedCover(null);
        setCoverSuccess(null);
      }}
    />

    <ImageUpload
      className="sm:col-span-2"
      label="Project gallery images"
      directory="projects/gallery"
      storageProvider="firebase"
      multiple={true}
      required={false}
      selectedFiles={galleryFiles}
      existingImages={existingGallery}
      disabled={saving || !storageConfigured}
      uploadProgress={galleryProgress}
      uploadSuccess={gallerySuccess}
      onFilesChange={(files) => {
        setGalleryFiles(files);
        setUploadedGalleryAssets([]);
        setGalleryProgress(null);
        setGallerySuccess(null);
        setError(null);
      }}
      onRemoveExistingAt={(index) => {
        const target = existingGallery[index];
        if (target?.path) {
          setRemovedGalleryPaths((prev) => [...prev, target.path as string]);
        }
        setExistingGallery((prev) => prev.filter((_, idx) => idx !== index));
      }}
    />

    <div className="sm:col-span-2 flex justify-end gap-2 border-t border-[#EEEEEE] pt-4">
      <button type="button" onClick={close} className="h-11 rounded-xl border border-[#DADADA] px-4 text-sm font-semibold">Cancel</button>
      <button type="button" disabled={saving} onClick={() => void submit(false)} className="h-11 rounded-xl border border-[#D1D1D1] px-4 text-sm font-semibold">{saving ? 'Saving…' : 'Save draft'}</button>
      <button type="button" disabled={saving} onClick={() => void submit(true)} className="h-11 rounded-xl bg-[#FFC900] px-5 text-sm font-bold">{saving ? 'Uploading/Saving…' : 'Publish project'}</button>
    </div>
  </form>;
};

interface SubmissionRecord extends RecordValue {
  fullName?: string;
  companyName?: string;
  email?: string;
  phone?: string;
  subject?: string;
  message?: string;
  projectSummary?: string;
  industry?: string;
  productCategory?: string;
  subSolution?: string;
  targetCycleTime?: string;
  status?: string;
  createdAt?: unknown;
}

const SubmissionPage: React.FC<{
  title: string;
  description: string;
  collectionName: 'contactEnquiries' | 'quoteRequests';
  quote?: boolean;
}> = ({ title, description, collectionName, quote }) => {
  const state = useAdminRecords<SubmissionRecord>(collectionName);
  const [selected, setSelected] = useState<SubmissionRecord | null>(null);
  const [status, setStatus] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  useEffect(() => {
    const unsubscribe = state.subscribe('createdAt');
    return unsubscribe;
  }, [collectionName]);
  const open = (record: SubmissionRecord) => { setSelected(record); setStatus(record.status ?? (quote ? 'pending_review' : 'new')); };
  const updateStatus = async () => {
    if (!selected) return;
    setSaving(true); setError(null); setSuccess(null);
    try { await saveAdminRecord(collectionName, { status }, selected.id); setSuccess('Status updated successfully.'); setSelected(null); }
    catch (submitError) { setError(friendlyError(submitError)); }
    finally { setSaving(false); }
  };
  const remove = async (record: SubmissionRecord) => {
    if (!window.confirm('Delete this submission? This cannot be undone.')) return;
    setError(null);
    setSuccess(null);
    try {
      await deleteAdminRecord(collectionName, record.id);
      setSuccess('Submission deleted successfully.');
      if (selected?.id === record.id) setSelected(null);
    } catch (removeError) {
      setError(friendlyError(removeError));
    }
  };
  const statuses = quote ? ['pending_review', 'contacted', 'quoted', 'won', 'lost'] : ['new', 'contacted', 'in_progress', 'completed', 'rejected'];
  return <>
    <AdminPageHeading title={title} description={description} />
    {success && <AdminNotice type="success" message={success} onClose={() => setSuccess(null)} />}
    {error && <AdminNotice type="error" message={error} onClose={() => setError(null)} />}
    {state.error && <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{state.error}</p>}
    {state.loading ? <div className="rounded-2xl bg-white py-12 text-center text-sm text-[#777777]">Loading submissions…</div> : state.error ? null :
      <AdminTable<SubmissionRecord>
        rows={state.records}
        emptyMessage={`No ${title.toLowerCase()} exist yet.`}
        columns={[
          { key: 'name', label: 'Name', render: (row) => <span className="font-semibold">{String(row.fullName ?? 'Unknown')}</span>, sortValue: (row) => String(row.fullName ?? '') },
          { key: 'company', label: 'Company', render: (row) => String(row.companyName ?? '—') },
          { key: 'contact', label: 'Contact', render: (row) => <span>{String(row.email ?? '—')}<br /><span className="text-xs text-[#777777]">{String(row.phone ?? '—')}</span></span> },
          { key: 'status', label: 'Status', render: (row) => <StatusPill status={String(row.status ?? 'new')} /> },
          {
            key: 'action',
            label: 'Actions',
            render: (row) => (
              <div className="flex gap-2">
                <button type="button" onClick={() => open(row)} className="h-9 rounded-lg border border-[#DADADA] px-3 text-xs font-semibold hover:bg-[#F5F5F5]">View</button>
                <button type="button" onClick={() => void remove(row)} className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 text-red-700 hover:bg-red-50" aria-label="Delete submission">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ),
          },
        ]}
      />}
    {selected && <AdminModal title={`${title} details`} onClose={() => setSelected(null)}>
      <div className="space-y-3 text-sm">
        {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-red-700">{error}</p>}
        <p><strong>Name:</strong> {selected.fullName ?? '—'}</p>
        <p><strong>Company:</strong> {selected.companyName ?? '—'}</p>
        <p><strong>Email:</strong> {selected.email ?? '—'}</p>
        <p><strong>Phone:</strong> {selected.phone ?? '—'}</p>
        {selected.subject && <p><strong>Subject:</strong> {selected.subject}</p>}
        {selected.industry && <p><strong>Industry:</strong> {selected.industry}</p>}
        {selected.productCategory && <p><strong>Product category:</strong> {selected.productCategory}</p>}
        {selected.subSolution && <p><strong>Machine / sub-system:</strong> {selected.subSolution}</p>}
        {selected.targetCycleTime && <p><strong>Target cycle time / output:</strong> {selected.targetCycleTime}</p>}
        {selected.message && <div><strong>Message:</strong><p className="mt-1 whitespace-pre-wrap rounded-xl bg-[#F7F7F5] p-3">{selected.message}</p></div>}
        {selected.projectSummary && <div><strong>Project summary:</strong><p className="mt-1 whitespace-pre-wrap rounded-xl bg-[#F7F7F5] p-3">{selected.projectSummary}</p></div>}
        <Field label="Status"><select className={inputClass} value={status} onChange={(event) => setStatus(event.target.value)}>{statuses.map((item) => <option key={item} value={item}>{item}</option>)}</select></Field>
        <div className="flex justify-end gap-2 border-t border-[#EEEEEE] pt-4"><button type="button" onClick={() => setSelected(null)} className="h-11 rounded-xl border border-[#DADADA] px-4 text-sm font-semibold">Close</button><button type="button" onClick={() => void updateStatus()} disabled={saving} className="h-11 rounded-xl bg-[#FFC900] px-5 text-sm font-bold">{saving ? 'Saving…' : 'Update status'}</button></div>
      </div>
    </AdminModal>}
  </>;
};

export const InquiriesPage: React.FC = () => <SubmissionPage title="Contact inquiries" description="Review real contact form submissions and update follow-up status." collectionName="contactEnquiries" />;
export const QuoteRequestsPage: React.FC = () => <SubmissionPage title="Quote requests" description="Review real quote requests and track their sales status." collectionName="quoteRequests" quote />;

export const AnalyticsPage: React.FC = () => {
  const [events, setEvents] = useState<Array<RecordValue>>([]);
  const [daily, setDaily] = useState<Array<RecordValue>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let eventsDone = false;
    let dailyDone = false;
    const markReady = () => {
      if (eventsDone && dailyDone) setLoading(false);
    };
    const eventUnsubscribe = subscribeAdminRecords<RecordValue>(
      'productEvents',
      (rows) => {
        setEvents(rows);
        eventsDone = true;
        markReady();
      },
      (readError) => {
        setError(friendlyError(readError));
        eventsDone = true;
        markReady();
      }
    );
    const dailyUnsubscribe = subscribeAdminRecords<RecordValue>(
      'analyticsDaily',
      (rows) => {
        setDaily(rows);
        dailyDone = true;
        markReady();
      },
      (readError) => {
        setError(friendlyError(readError));
        dailyDone = true;
        markReady();
      }
    );
    return () => { eventUnsubscribe(); dailyUnsubscribe(); };
  }, []);
  const eventCount = events.length;
  const productViews = events.filter((item) => String(item.event ?? item.type ?? '').toLowerCase().includes('view')).length;
  return <>
    <AdminPageHeading title="Product engagement analytics" description="Analytics are displayed only from real productEvents and analyticsDaily records." />
    {error && <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{typeof error === 'string' ? error : friendlyError(error)}</p>}
    {loading ? <div className="rounded-2xl bg-white py-12 text-center text-sm text-[#777777]">Loading analytics…</div> : error ? null :
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCardLocal label="Recorded product events" value={eventCount.toLocaleString()} detail="From productEvents" />
        <MetricCardLocal label="View events" value={productViews.toLocaleString()} detail="Real event records containing view" />
        <MetricCardLocal label="Daily analytics rows" value={daily.length.toLocaleString()} detail="From analyticsDaily" />
      </div>}
  </>;
};

const MetricCardLocal: React.FC<{ label: string; value: string; detail: string }> = ({ label, value, detail }) => (
  <article className="rounded-2xl border border-[#E8E8E8] bg-white p-5"><p className="text-sm font-medium text-[#666666]">{label}</p><p className="mt-2 text-3xl font-bold">{value}</p><p className="mt-1 text-xs text-[#888888]">{detail}</p></article>
);

export const SettingsPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  useEffect(() => {
    let active = true;
    void Promise.all([
      listAdminRecords<RecordValue>('siteSettings'),
      fetchPublicSiteSettings(),
    ])
      .then(([privateRecords, publicSettings]) => {
        if (!active) return;
        const settings =
          privateRecords.find((record) => record.id === 'website') ??
          privateRecords[0] ??
          publicSettings;
        if (settings) {
          setEmail(String(settings.email ?? ''));
          setPhone(String(settings.phone ?? ''));
          setAddress(String(settings.address ?? ''));
        }
        setLoading(false);
      })
      .catch((readError: unknown) => {
        if (!active) return;
        setLoading(false);
        setError(friendlyError(readError));
      });
    return () => { active = false; };
  }, []);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();
    const trimmedAddress = address.trim();
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Enter a valid public email address.');
      return;
    }
    if (trimmedEmail.length > 254) {
      setError('Email must be 254 characters or fewer.');
      return;
    }
    if (trimmedPhone.length > 100) {
      setError('Phone must be 100 characters or fewer.');
      return;
    }
    if (trimmedAddress.length > 2000) {
      setError('Address must be 2000 characters or fewer.');
      return;
    }
    setSaving(true); setError(null); setSuccess(false);
    const values = { email: trimmedEmail, phone: trimmedPhone, address: trimmedAddress };
    try {
      await Promise.all([
        saveAdminRecord('siteSettings', values, 'website'),
        saveAdminRecord('publicSiteSettings', values, 'website'),
      ]);
      setSuccess(true);
    }
    catch (submitError) { setError(friendlyError(submitError)); } finally { setSaving(false); }
  };
  return <>
    <AdminPageHeading title="Admin settings" description="Manage website contact settings stored in Firestore." />
    {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
    {loading ? <div role="status" className="max-w-2xl rounded-2xl border border-[#E8E8E8] bg-white py-12 text-center text-sm text-[#777777]">Loading settings…</div> :
      !error && <form onSubmit={submit} className="max-w-2xl rounded-2xl border border-[#E8E8E8] bg-white p-5 sm:p-6">
        {success && <p role="status" className="mb-4 rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800">Website settings saved.</p>}
        <div className="grid gap-4">
          <Field label="Public email"><input type="email" className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
          <Field label="Public phone"><input className={inputClass} value={phone} onChange={(e) => setPhone(e.target.value)} /></Field>
          <Field label="Address"><textarea rows={4} className="w-full rounded-xl border border-[#DADADA] px-3 py-2 text-sm" value={address} onChange={(e) => setAddress(e.target.value)} /></Field>
          <div className="flex justify-end"><button type="submit" disabled={saving} className="h-11 rounded-xl bg-[#FFC900] px-5 text-sm font-bold">{saving ? 'Saving…' : 'Save settings'}</button></div>
        </div>
      </form>}
  </>;
};

interface GalleryRecord extends RecordValue {
  title?: string;
  category?: string;
  imageUrl?: string;
  image?: string;
  imagePath?: string;
  caption?: string;
}
const GALLERY_CATEGORIES = [
  'Robotic Automation',
  'Industrial Washing Machines',
  'Leakage Testing Rigs',
  'Conveyor & Handling Systems',
  'KBK Monorail Gantry Systems',
  'Customized Industrial Automation',
] as const;

export const GalleryPage: React.FC = () => {
  const state = useAdminRecords<GalleryRecord>('galleryItems');
  const [version, setVersion] = useState(0);
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [category, setCategory] = useState('');
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);
  const [uploadedImage, setUploadedImage] = useState<UploadedImageAsset | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [editing, setEditing] = useState<GalleryRecord | null>(null);
  const [editingImageFile, setEditingImageFile] = useState<File | null>(null);
  const [editingUploadedImage, setEditingUploadedImage] = useState<UploadedImageAsset | null>(null);
  const [editingUploadProgress, setEditingUploadProgress] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [showUpload, setShowUpload] = useState(false);
  const storageConfigured = true;

  useEffect(() => {
    const unsubscribe = state.subscribe('createdAt');
    return unsubscribe;
  }, [version]);

  const addGalleryItem = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!title.trim()) { setError('Gallery title is required.'); return; }
    if (!selectedImageFile && !uploadedImage) {
      setError('Choose an image before adding this gallery item.');
      return;
    }
    setSaving(true); setError(null); setSuccess(null);
    setUploadProgress(uploadedImage ? 100 : 0);
    let imageAsset = uploadedImage;
    try {
      if (!imageAsset && selectedImageFile) {
        try {
          imageAsset = await uploadManagedImage(selectedImageFile, 'gallery', setUploadProgress);
          setUploadedImage(imageAsset);
        } catch (uploadError) {
          setError(getStorageOperationErrorMessage(uploadError));
          setUploadProgress(null);
          return;
        }
      }
      if (!imageAsset) {
        setError('Choose an image before adding this gallery item.');
        return;
      }
      await saveAdminRecord('galleryItems', {
        title: title.trim(),
        category: category.trim(),
        caption: caption.trim(),
        imageUrl: imageAsset.imageUrl,
        image: imageAsset.imageUrl,
        imagePath: imageAsset.imagePath,
      });
      setSelectedImageFile(null); setUploadedImage(null); setUploadProgress(null);
      setTitle(''); setCaption(''); setCategory('');
      setSuccess('Gallery item added successfully.');
      setShowUpload(false);
      setVersion((value) => value + 1);
    } catch (submitError) {
      setError(friendlyError(submitError));
      if (imageAsset) setUploadProgress(100);
    } finally { setSaving(false); }
  };
  const remove = async (record: GalleryRecord) => {
    if (!window.confirm('Delete this gallery item?')) return;
    setError(null); setSuccess(null);
    setDeletingId(record.id);
    try {
      await deleteAdminRecord('galleryItems', record.id);
      const cleanupFailures = await cleanupManagedPaths([record.imagePath]);
      setSuccess(
        cleanupFailures.length > 0
          ? 'Gallery item deleted, but its Storage image could not be removed automatically.'
          : 'Gallery item deleted successfully.'
      );
    } catch (removeError) {
      setError(
        isStorageError(removeError)
          ? getStorageOperationErrorMessage(removeError)
          : friendlyError(removeError)
      );
    } finally {
      setDeletingId(null);
    }
  };
  const updateGallery = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!editing) return;
    if (!editing.title?.trim()) { setError('Gallery title is required.'); return; }
    const previousImageUrl =
      typeof editing.imageUrl === 'string' ? editing.imageUrl :
        typeof editing.image === 'string' ? editing.image : '';
    if (!editingImageFile && !editingUploadedImage && !previousImageUrl) {
      setError('This gallery record has no image. Choose an image before saving.');
      return;
    }
    setSaving(true); setError(null); setSuccess(null);
    setEditingUploadProgress(editingUploadedImage ? 100 : editingImageFile ? 0 : null);
    let imageAsset = editingUploadedImage;
    try {
      if (!imageAsset && editingImageFile) {
        try {
          imageAsset = await uploadManagedImage(editingImageFile, 'gallery', setEditingUploadProgress);
          setEditingUploadedImage(imageAsset);
        } catch (uploadError) {
          setError(getStorageOperationErrorMessage(uploadError));
          setEditingUploadProgress(null);
          return;
        }
      }
      const imageUrl = imageAsset?.imageUrl ?? previousImageUrl;
      const imagePath = imageAsset?.imagePath ??
        (typeof editing.imagePath === 'string' ? editing.imagePath : undefined);
      await saveAdminRecord('galleryItems', {
        title: editing.title.trim(),
        category: editing.category?.trim() ?? '',
        caption: editing.caption?.trim() ?? '',
        imageUrl,
        image: imageUrl,
        imagePath,
      }, editing.id);
      let updateMessage = 'Gallery details updated successfully.';
      if (
        imageAsset &&
        typeof editing.imagePath === 'string' &&
        editing.imagePath &&
        editing.imagePath !== imageAsset.imagePath
      ) {
        const failed = await cleanupManagedPaths([editing.imagePath]);
        if (failed.length > 0) {
          updateMessage += ' The previous Storage image could not be removed; delete it manually from Firebase Storage.';
        }
      }
      setSuccess(updateMessage);
      setEditing(null);
      setEditingImageFile(null); setEditingUploadedImage(null); setEditingUploadProgress(null);
    } catch (updateError) {
      setError(friendlyError(updateError));
      if (imageAsset) setEditingUploadProgress(100);
    } finally { setSaving(false); }
  };

  return <>
    <AdminPageHeading
      title="Gallery"
      description="Upload and manage gallery images using Firebase Storage."
      action={
        <button type="button" onClick={() => setShowUpload((current) => !current)} className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#FFC900] px-4 text-sm font-bold">
          <Plus className="h-4 w-4" /> Add image
        </button>
      }
    />
    {error && <AdminNotice type="error" message={error} onClose={() => setError(null)} />}
    {success && <AdminNotice type="success" message={success} onClose={() => setSuccess(null)} />}
    {!storageConfigured && (
      <p role="alert" className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
        Gallery uploads require Firebase Storage. Configure VITE_FIREBASE_STORAGE_BUCKET and deploy storage.rules for this Firebase project.
      </p>
    )}
    {showUpload && <form onSubmit={addGalleryItem} className="mb-6 grid gap-4 rounded-2xl border border-[#E8E8E8] bg-white p-5 sm:grid-cols-2">
      <ImageUpload
        className="sm:col-span-2"
        label="Image"
        directory="gallery"
        storageProvider="firebase"
        required={true}
        selectedFile={selectedImageFile}
        disabled={saving || !storageConfigured}
        uploadProgress={uploadProgress}
        onFileChange={(file) => {
          setSelectedImageFile(file);
          setUploadedImage(null);
          setUploadProgress(null);
          setError(null);
        }}
      />
      <Field label="Title *"><input required className={inputClass} value={title} onChange={(event) => setTitle(event.target.value)} /></Field>
     <Field label="Category *">
  <select
    required
    className={inputClass}
    value={category}
    onChange={(event) => setCategory(event.target.value)}
  >
    <option value="">Select a category</option>
    {GALLERY_CATEGORIES.map((item) => (
      <option key={item} value={item}>
        {item}
      </option>
    ))}
  </select>
</Field>
      <Field label="Caption"><input className={inputClass} value={caption} onChange={(event) => setCaption(event.target.value)} /></Field>
      <div className="sm:col-span-2 flex justify-end">
        <button type="submit" disabled={saving || !storageConfigured} className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#FFC900] px-5 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-60">{saving ? (uploadProgress !== null && uploadProgress < 100 ? `Uploading ${uploadProgress}%…` : 'Saving…') : 'Add gallery item'}</button>
      </div>
    </form>}
    {state.error && <p role="alert" className="mb-4 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}
    {state.loading ? <div className="rounded-2xl bg-white py-12 text-center text-sm text-[#777777]">Loading gallery…</div> : state.error ? null : state.records.length === 0 ?
      <div className="rounded-2xl border border-[#E8E8E8] bg-white py-12 text-center text-sm text-[#777777]">No gallery items have been added yet.</div> :
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {state.records.map((record) => <article key={record.id} className="overflow-hidden rounded-2xl border border-[#E8E8E8] bg-white">
          {(record.imageUrl || record.image) && <img src={String(record.imageUrl || record.image)} alt={String(record.title ?? 'Gallery image')} className="h-48 w-full object-cover" />}
          <div className="p-4"><p className="font-semibold">{record.title ?? 'Untitled'}</p>{record.category && <p className="mt-1 text-xs text-[#777777]">{record.category}</p>}
            <div className="mt-4 flex gap-2">
              <button type="button" onClick={() => { setEditing(record); setEditingImageFile(null); setEditingUploadedImage(null); setEditingUploadProgress(null); }} className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#DADADA] px-3 text-xs font-semibold"><Pencil className="h-3.5 w-3.5" />Edit</button>
              <button type="button" onClick={() => void remove(record)} disabled={deletingId === record.id} className="inline-flex h-9 items-center gap-2 rounded-lg border border-red-200 px-3 text-xs font-semibold text-red-700 disabled:opacity-60"><Trash2 className="h-3.5 w-3.5" />{deletingId === record.id ? 'Deleting…' : 'Delete'}</button>
            </div>
          </div>
        </article>)}
      </div>}
    {editing && (
      <AdminModal title="Edit gallery item" onClose={() => { setEditing(null); setEditingImageFile(null); setEditingUploadedImage(null); setEditingUploadProgress(null); }}>
        <form onSubmit={updateGallery} className="grid gap-4">
          <Field label="Title *"><input required className={inputClass} value={editing.title ?? ''} onChange={(event) => setEditing({ ...editing, title: event.target.value })} /></Field>
          <ImageUpload
            label="Image"
            directory="gallery"
            storageProvider="firebase"
            required={true}
            selectedFile={editingImageFile}
            existingImageUrl={editing.imageUrl || editing.image}
            disabled={saving || !storageConfigured}
            uploadProgress={editingUploadProgress}
            onFileChange={(file) => {
              setEditingImageFile(file);
              setEditingUploadedImage(null);
              setEditingUploadProgress(null);
              setError(null);
            }}
          />
          <Field label="Category *">
  <select
    required
    className={inputClass}
    value={editing.category ?? ''}
    onChange={(event) => setEditing({ ...editing, category: event.target.value })}
  >
    <option value="">Select a category</option>
    {GALLERY_CATEGORIES.map((item) => (
      <option key={item} value={item}>
        {item}
      </option>
    ))}
  </select>
</Field>
          <Field label="Caption"><textarea rows={3} className="w-full rounded-xl border border-[#DADADA] px-3 py-2 text-sm" value={editing.caption ?? ''} onChange={(event) => setEditing({ ...editing, caption: event.target.value })} /></Field>
          <div className="flex justify-end gap-2 border-t border-[#EEEEEE] pt-4">
            <button type="button" onClick={() => { setEditing(null); setEditingImageFile(null); setEditingUploadedImage(null); setEditingUploadProgress(null); }} className="h-11 rounded-xl border border-[#DADADA] px-4 text-sm font-semibold">Cancel</button>
            <button type="submit" disabled={saving} className="h-11 rounded-xl bg-[#FFC900] px-5 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-60">{saving ? (editingUploadProgress !== null && editingUploadProgress < 100 ? `Uploading ${editingUploadProgress}%…` : 'Saving…') : 'Save changes'}</button>
          </div>
        </form>
      </AdminModal>
    )}
  </>;
};

interface CustomerRecord extends RecordValue {
  name?: string;
  companyName?: string;
  email?: string;
  phone?: string;
  status?: string;
}

export const CustomersPage: React.FC = () => (
  <ListPage<CustomerRecord>
    title="Customers"
    description="View and maintain real customer records. Access is restricted to authorized administrators."
    collectionName="customers"
    emptyMessage="No customer records exist yet."
    columns={[
      { key: 'name', label: 'Customer', render: (row) => <span className="font-semibold">{String(row.name ?? row.companyName ?? 'Untitled')}</span>, sortValue: (row) => String(row.name ?? row.companyName ?? '') },
      { key: 'email', label: 'Email', render: (row) => String(row.email ?? '—') },
      { key: 'phone', label: 'Phone', render: (row) => String(row.phone ?? '—') },
      { key: 'status', label: 'Status', render: (row) => <StatusPill status={String(row.status ?? 'Active')} /> },
    ]}
    renderForm={(record, close, refresh) => <CustomerForm record={record} close={close} refresh={refresh} />}
  />
);

const CustomerForm: React.FC<{ record: CustomerRecord | null; close: () => void; refresh: () => void }> = ({ record, close, refresh }) => {
  const [values, setValues] = useState({ name: record?.name ?? '', companyName: record?.companyName ?? '', email: record?.email ?? '', phone: record?.phone ?? '', status: record?.status ?? 'Active' });
  const [saving, setSaving] = useState(false); const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!values.name.trim()) { setError('Contact name is required.'); return; }
    if (!values.email.trim() && !values.phone.trim()) { setError('Provide at least an email address or phone number.'); return; }
    if (values.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) { setError('Enter a valid email address.'); return; }
    setSaving(true); setError(null); setSuccess(null);
    try { await saveAdminRecord('customers', values, record?.id); setSuccess(record ? 'Customer updated successfully.' : 'Customer added successfully.'); refresh(); window.setTimeout(close, 700); }
    catch (submitError) { setError(friendlyError(submitError)); } finally { setSaving(false); }
  };
  return <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
    {error && <div className="sm:col-span-2"><AdminNotice type="error" message={error} onClose={() => setError(null)} /></div>}
    {success && <div className="sm:col-span-2"><AdminNotice type="success" message={success} /></div>}
    <Field label="Contact name *"><input required className={inputClass} value={values.name} onChange={(e) => setValues({ ...values, name: e.target.value })} /></Field>
    <Field label="Company"><input className={inputClass} value={values.companyName} onChange={(e) => setValues({ ...values, companyName: e.target.value })} /></Field>
    <Field label="Email"><input type="email" className={inputClass} value={values.email} onChange={(e) => setValues({ ...values, email: e.target.value })} /></Field>
    <Field label="Phone"><input className={inputClass} value={values.phone} onChange={(e) => setValues({ ...values, phone: e.target.value })} /></Field>
    <Field label="Status"><select className={inputClass} value={values.status} onChange={(e) => setValues({ ...values, status: e.target.value })}><option>Active</option><option>Qualified</option><option>Inactive</option></select></Field>
    <div className="sm:col-span-2 flex justify-end gap-2 border-t border-[#EEEEEE] pt-4"><button type="button" onClick={close} className="h-11 rounded-xl border border-[#DADADA] px-4 text-sm font-semibold">Cancel</button><button type="submit" disabled={saving} className="h-11 rounded-xl bg-[#FFC900] px-5 text-sm font-bold">{saving ? 'Saving…' : 'Save customer'}</button></div>
  </form>;
};

interface IndustryRecord extends RecordValue {
  name?: string;
  description?: string;
  summary?: string;
  applications?: string[];
  solutionsDelivered?: string[];
  published?: boolean;
  imageUrl?: string;
  image?: string;
  imagePath?: string;
}

export const IndustriesPage: React.FC = () => (
  <ListPage<IndustryRecord>
    title="Industries"
    description="Manage industries and their applications shown on the website."
    collectionName="industries"
    emptyMessage="No industries have been created yet."
    onAfterDelete={(record) => cleanupManagedPaths([record.imagePath])}
    columns={[
      {
        key: 'name',
        label: 'Industry',
        render: (row) => {
          const thumb = row.imageUrl || row.image;
          return (
            <div className="flex items-center gap-3">
              {thumb && (
                <img
                  src={String(thumb)}
                  alt={String(row.name ?? 'Industry')}
                  className="h-10 w-14 shrink-0 rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] object-cover"
                />
              )}
              <span className="font-semibold text-[#171717]">{String(row.name ?? 'Untitled')}</span>
            </div>
          );
        },
        sortValue: (row) => String(row.name ?? ''),
      },
      { key: 'description', label: 'Description', render: (row) => String(row.description ?? row.summary ?? '—') },
      { key: 'status', label: 'Status', render: (row) => <StatusPill status={row.published === false ? 'Draft' : 'Published'} /> },
    ]}
    renderForm={(record, close, refresh) => <IndustryForm record={record} close={close} refresh={refresh} />}
  />
);

const IndustryForm: React.FC<{ record: IndustryRecord | null; close: () => void; refresh: () => void }> = ({ record, close, refresh }) => {
  const [name, setName] = useState(record?.name ?? '');
  const [description, setDescription] = useState(record?.description ?? record?.summary ?? '');
  const [applications, setApplications] = useState((record?.applications ?? record?.solutionsDelivered ?? []).join('\n'));
  const [published, setPublished] = useState(record?.published !== false);
  const [existingImageUrl, setExistingImageUrl] = useState(record?.imageUrl || record?.image || '');
  const [existingImagePath, setExistingImagePath] = useState(
    typeof record?.imagePath === 'string' ? record.imagePath : ''
  );
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);
  const [uploadedImage, setUploadedImage] = useState<UploadedImageAsset | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const storageConfigured = true;

  const submit = async (publish = published) => {
    if (!name.trim()) { setError('Industry name is required.'); return; }
    if (!description.trim()) { setError('Industry description is required.'); return; }
    setSaving(true);
    setError(null);
    setSuccess(null);
    setUploadSuccess(null);
    let imageAsset = uploadedImage;
    try {
      if (!imageAsset && selectedImageFile) {
        setUploadProgress(0);
        try {
          imageAsset = await uploadManagedImage(
            selectedImageFile,
            'industries/images',
            setUploadProgress
          );
          setUploadedImage(imageAsset);
          setUploadSuccess('Industry image uploaded successfully.');
        } catch (uploadError) {
          setError(getStorageOperationErrorMessage(uploadError));
          setUploadProgress(null);
          return;
        }
      }

      const finalImageUrl = imageAsset?.imageUrl ?? existingImageUrl;
      const finalImagePath = imageAsset ? imageAsset.imagePath : existingImagePath;

      await saveAdminRecord('industries', {
        name: name.trim(),
        description: description.trim(),
        summary: description.trim(),
        applications: applications.split('\n').map((item) => item.trim()).filter(Boolean),
        published: publish,
        imageUrl: finalImageUrl,
        imagePath: finalImagePath,
      }, record?.id);

      const previousPath = typeof record?.imagePath === 'string' ? record.imagePath : '';
      if (previousPath && previousPath !== finalImagePath) {
        await cleanupManagedPaths([previousPath]);
      }

      setSuccess(publish ? 'Industry published successfully.' : 'Industry saved as draft.');
      refresh();
      window.setTimeout(close, 700);
    } catch (submitError) {
      setError(friendlyError(submitError));
      if (imageAsset) setUploadProgress(100);
    } finally {
      setSaving(false);
    }
  };
  return <form onSubmit={(event) => { event.preventDefault(); void submit(published); }} className="grid gap-4">
    {error && <AdminNotice type="error" message={error} onClose={() => setError(null)} />}
    {success && <AdminNotice type="success" message={success} />}
    {!storageConfigured && (
      <p role="alert" className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
        Firebase Storage is not configured. Configure VITE_FIREBASE_STORAGE_BUCKET to upload industry images.
      </p>
    )}
    <Field label="Industry name"><input required className={inputClass} value={name} onChange={(e) => setName(e.target.value)} /></Field>
    <Field label="Description"><textarea required rows={4} className="w-full rounded-xl border border-[#DADADA] px-3 py-2 text-sm" value={description} onChange={(e) => setDescription(e.target.value)} /></Field>
    <Field label="Applications (one per line)"><textarea rows={5} className="w-full rounded-xl border border-[#DADADA] px-3 py-2 text-sm" value={applications} onChange={(e) => setApplications(e.target.value)} /></Field>
    <Field label="Publication status"><select className={inputClass} value={published ? 'Published' : 'Draft'} onChange={(e) => setPublished(e.target.value === 'Published')}><option>Draft</option><option>Published</option></select></Field>
    <ImageUpload
      label="Industry cover image"
      directory="industries/images"
      storageProvider="firebase"
      required={false}
      selectedFile={selectedImageFile}
      existingImageUrl={existingImageUrl}
      disabled={saving || (!storageConfigured && Boolean(selectedImageFile || !existingImageUrl))}
      uploadProgress={uploadProgress}
      uploadSuccess={uploadSuccess}
      onFileChange={(file) => {
        setSelectedImageFile(file);
        setUploadedImage(null);
        setUploadProgress(null);
        setUploadSuccess(null);
        setError(null);
      }}
      onRemoveExisting={() => {
        setExistingImageUrl('');
        setExistingImagePath('');
        setUploadedImage(null);
        setUploadSuccess(null);
      }}
    />
    <div className="flex justify-end gap-2 border-t border-[#EEEEEE] pt-4">
      <button type="button" onClick={close} className="h-11 rounded-xl border border-[#DADADA] px-4 text-sm font-semibold">Cancel</button>
      <button type="button" disabled={saving} onClick={() => void submit(false)} className="h-11 rounded-xl border border-[#D1D1D1] px-4 text-sm font-semibold">{saving ? (uploadProgress !== null && uploadProgress < 100 ? `Uploading ${uploadProgress}%…` : 'Saving…') : 'Save draft'}</button>
      <button type="button" disabled={saving} onClick={() => void submit(true)} className="h-11 rounded-xl bg-[#FFC900] px-5 text-sm font-bold">{saving ? (uploadProgress !== null && uploadProgress < 100 ? `Uploading ${uploadProgress}%…` : 'Saving…') : 'Publish industry'}</button>
    </div>
  </form>;
};
