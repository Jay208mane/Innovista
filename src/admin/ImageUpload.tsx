import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ImagePlus, Trash2, Upload, X } from 'lucide-react';
import {
  ACCEPTED_IMAGE_MIME_TYPES,
  MAX_IMAGE_BYTES,
  MAX_IMAGE_SOURCE_BYTES,
  validateImageFile,
  type ImageStorageDirectory,
} from '../lib/firebase/storageService';

export interface SavedImageItem {
  url: string;
  path?: string;
}

interface BaseImageUploadProps {
  label: string;
  directory: ImageStorageDirectory;
  storageProvider?: 'firebase';
  required?: boolean;
  maxSizeMB?: number;
  disabled?: boolean;
  uploadProgress: number | null;
  helperText?: string;
  uploadError?: string | null;
  uploadSuccess?: string | null;
  className?: string;
}

export interface SingleImageUploadProps extends BaseImageUploadProps {
  multiple?: false;
  selectedFile: File | null;
  existingImageUrl?: string;
  onFileChange: (file: File | null) => void;
  onRemoveExisting?: () => void;
}

export interface MultiImageUploadProps extends BaseImageUploadProps {
  multiple: true;
  selectedFiles: File[];
  existingImages: SavedImageItem[];
  onFilesChange: (files: File[]) => void;
  onRemoveExistingAt: (index: number) => void;
}

export type ImageUploadProps = SingleImageUploadProps | MultiImageUploadProps;

function formatFileSize(bytes: number): string {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const ImageUpload: React.FC<ImageUploadProps> = (props) => {
  const {
    label,
    directory,
    storageProvider = 'firebase',
    required = false,
    maxSizeMB,
    disabled = false,
    uploadProgress,
    helperText,
    uploadError,
    uploadSuccess,
    className = '',
  } = props;

  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const maxSourceBytes = useMemo(() => {
    if (typeof maxSizeMB === 'number' && maxSizeMB > 0) {
      return Math.min(maxSizeMB * 1024 * 1024, MAX_IMAGE_SOURCE_BYTES);
    }
    return MAX_IMAGE_SOURCE_BYTES;
  }, [maxSizeMB]);

  const maxFinalMb = Math.round(((maxSizeMB ?? MAX_IMAGE_BYTES / (1024 * 1024))) * 10) / 10;

  // Manage object URLs cleanly without leaks
  const selectedFile = props.multiple ? null : props.selectedFile;
  const selectedFiles = props.multiple ? props.selectedFiles : [];

  const [singlePreviewUrl, setSinglePreviewUrl] = useState<string | null>(null);
  const [multiPreviewUrls, setMultiPreviewUrls] = useState<string[]>([]);

  useEffect(() => {
    if (!selectedFile) {
      setSinglePreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(selectedFile);
    setSinglePreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

  useEffect(() => {
    if (!props.multiple || selectedFiles.length === 0) {
      setMultiPreviewUrls([]);
      return;
    }
    const urls = selectedFiles.map((file) => URL.createObjectURL(file));
    setMultiPreviewUrls(urls);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [props.multiple, selectedFiles]);

  const openFilePicker = () => inputRef.current?.click();

  const handleIncomingFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    if (!props.multiple) {
      const file = fileList[0];
      try {
        validateImageFile(file, maxSourceBytes);
        setValidationError(null);
        props.onFileChange(file);
      } catch (error) {
        setValidationError(
          error instanceof Error ? error.message : 'Choose a supported image file.'
        );
        props.onFileChange(null);
      }
      return;
    }

    const validFiles: File[] = [];
    const errors: string[] = [];
    Array.from(fileList).forEach((file) => {
      try {
        validateImageFile(file, maxSourceBytes);
        validFiles.push(file);
      } catch (error) {
        const msg = error instanceof Error ? error.message : 'Invalid image file.';
        errors.push(`${file.name}: ${msg}`);
      }
    });

    if (errors.length > 0) {
      setValidationError(errors[0]);
    } else {
      setValidationError(null);
    }

    if (validFiles.length > 0) {
      props.onFilesChange([...props.selectedFiles, ...validFiles]);
    }
  };

  const clearSingleSelection = () => {
    if (props.multiple) return;
    setValidationError(null);
    props.onFileChange(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  const removeStagedAt = (index: number) => {
    if (!props.multiple) return;
    setValidationError(null);
    props.onFilesChange(props.selectedFiles.filter((_, idx) => idx !== index));
  };

  const hasSingleImage = !props.multiple && Boolean(singlePreviewUrl || props.existingImageUrl);
  const errorText = validationError || uploadError;

  return (
    <div className={className} data-storage-provider={storageProvider} data-storage-dir={directory}>
      <label htmlFor={inputId} className="mb-1.5 block text-sm font-semibold text-[#333333]">
        {label}
        {required ? ' *' : ''}
      </label>

      <div
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          if (!disabled) handleIncomingFiles(event.dataTransfer.files);
        }}
        className={`rounded-xl border-2 border-dashed p-4 transition-colors sm:p-5 ${
          dragging ? 'border-[#B88B00] bg-[#FFF9E5]' : 'border-[#DADADA] bg-[#FAFAFA]'
        }`}
      >
        <input
          id={inputId}
          ref={inputRef}
          type="file"
          multiple={Boolean(props.multiple)}
          accept={ACCEPTED_IMAGE_MIME_TYPES}
          className="sr-only"
          disabled={disabled}
          onChange={(event) => {
            handleIncomingFiles(event.currentTarget.files);
            event.currentTarget.value = '';
          }}
        />

        {!props.multiple ? (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            {hasSingleImage && (
              <div className="relative shrink-0">
                <img
                  src={singlePreviewUrl ?? props.existingImageUrl}
                  alt={`${label} preview`}
                  className="h-36 w-full rounded-lg border border-[#E8E8E8] bg-white object-contain sm:w-48"
                />
                {!singlePreviewUrl && props.existingImageUrl && (
                  <span className="absolute left-2 top-2 rounded-md bg-[#171717]/80 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                    Saved
                  </span>
                )}
              </div>
            )}

            <div className="min-w-0 flex-1">
              <div className="flex items-start gap-3">
                <ImagePlus className="mt-0.5 h-5 w-5 shrink-0 text-[#9A7600]" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#222222]">
                    {props.selectedFile
                      ? props.selectedFile.name
                      : props.existingImageUrl
                        ? 'Current saved image'
                        : 'Upload an image'}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#6A6A6A]">
                    {helperText ??
                      `Drag and drop here, or browse your device. JPEG, PNG, WebP, or GIF (up to ${maxFinalMb} MB after optimization).`}
                  </p>
                  {props.selectedFile && (
                    <p className="mt-1 text-xs text-[#555555]">
                      {formatFileSize(props.selectedFile.size)}
                      {props.selectedFile.type === 'image/gif'
                        ? ' · animated GIF is preserved'
                        : props.selectedFile.size > 2 * 1024 * 1024
                          ? ' · will be optimized before upload'
                          : ''}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-2 pl-8">
                <button
                  type="button"
                  onClick={openFilePicker}
                  disabled={disabled}
                  className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#FFC900] px-3.5 text-xs font-bold text-[#171717] transition hover:bg-[#F0BD00] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Upload className="h-3.5 w-3.5" />
                  {hasSingleImage ? 'Change image' : 'Upload image'}
                </button>

                {props.selectedFile && (
                  <button
                    type="button"
                    onClick={clearSingleSelection}
                    disabled={disabled}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#DADADA] bg-white px-3 text-xs font-semibold text-[#444444] hover:bg-[#F5F5F5] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <X className="h-3.5 w-3.5" />
                    Remove image
                  </button>
                )}

                {!props.selectedFile &&
                  props.existingImageUrl &&
                  !required &&
                  props.onRemoveExisting && (
                    <button
                      type="button"
                      onClick={() => {
                        setValidationError(null);
                        props.onRemoveExisting?.();
                      }}
                      disabled={disabled}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove image
                    </button>
                  )}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <ImagePlus className="mt-0.5 h-5 w-5 shrink-0 text-[#9A7600]" />
                <div>
                  <p className="text-sm font-semibold text-[#222222]">
                    {props.existingImages.length + props.selectedFiles.length > 0
                      ? `${props.existingImages.length} saved · ${props.selectedFiles.length} ready to upload`
                      : 'Upload one or more images'}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#6A6A6A]">
                    {helperText ??
                      `Drag and drop multiple images or browse your device. JPEG, PNG, WebP, or GIF (up to ${maxFinalMb} MB each).`}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={openFilePicker}
                disabled={disabled}
                className="inline-flex h-9 shrink-0 items-center gap-2 self-start rounded-lg bg-[#FFC900] px-3.5 text-xs font-bold text-[#171717] transition hover:bg-[#F0BD00] disabled:cursor-not-allowed disabled:opacity-60 sm:self-center"
              >
                <Upload className="h-3.5 w-3.5" />
                Add images
              </button>
            </div>

            {(props.existingImages.length > 0 || props.selectedFiles.length > 0) && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                {props.existingImages.map((item, idx) => (
                  <div
                    key={`saved-${idx}-${item.url}`}
                    className="group relative overflow-hidden rounded-lg border border-[#E5E5E5] bg-white"
                  >
                    <img
                      src={item.url}
                      alt={`Saved gallery item ${idx + 1}`}
                      className="h-24 w-full object-cover"
                    />
                    <span className="absolute left-1.5 top-1.5 rounded bg-[#171717]/80 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-white">
                      Saved
                    </span>
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => props.onRemoveExistingAt(idx)}
                      aria-label={`Remove saved image ${idx + 1}`}
                      className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-md bg-white/95 text-[#171717] shadow hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}

                {props.selectedFiles.map((file, idx) => (
                  <div
                    key={`staged-${idx}-${file.name}-${file.size}`}
                    className="group relative overflow-hidden rounded-lg border border-[#FFC900] bg-white"
                  >
                    {multiPreviewUrls[idx] && (
                      <img
                        src={multiPreviewUrls[idx]}
                        alt={file.name}
                        className="h-24 w-full object-cover"
                      />
                    )}
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => removeStagedAt(idx)}
                      aria-label={`Remove ${file.name}`}
                      className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-md bg-white/95 text-[#171717] shadow hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                    <div className="border-t border-[#EEEEEE] px-2 py-1.5">
                      <p className="truncate text-[11px] font-semibold text-[#222222]" title={file.name}>
                        {file.name}
                      </p>
                      <p className="text-[10px] text-[#666666]">{formatFileSize(file.size)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {uploadProgress !== null && (
          <div className="mt-4" aria-live="polite">
            <div className="mb-1 flex justify-between text-xs text-[#555555]">
              <span>{uploadProgress === 100 ? 'Upload complete' : 'Uploading image…'}</span>
              <span>{uploadProgress}%</span>
            </div>
            <div
              role="progressbar"
              aria-label={`${label} upload progress`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={uploadProgress}
              className="h-2 overflow-hidden rounded-full bg-[#E8E8E8]"
            >
              <div
                className="h-full rounded-full bg-[#D6A900] transition-[width]"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {uploadSuccess && !errorText && (
        <p role="status" className="mt-2 text-xs font-semibold text-emerald-700">
          {uploadSuccess}
        </p>
      )}

      {errorText && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {errorText}
        </p>
      )}
    </div>
  );
};
