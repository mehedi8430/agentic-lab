'use client';

import { useState, useCallback, useRef, DragEvent } from "react";
import { AlertDialog } from "@/components/ui/alert-dialog";

export interface UploadedImage {
  url: string;
  alt: string;
  id?: string;
  sortOrder?: number;
  isPrimary?: boolean;
}

export interface ImageUploadProps {
  value: UploadedImage[];
  onChange: (images: UploadedImage[]) => void;
  maxFiles?: number;
  accept?: string;
}

export function ImageUpload({ value, onChange, maxFiles = 10, accept = 'image/jpeg,image/png,image/webp,image/gif' }: ImageUploadProps) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [alertOpen, setAlertOpen] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');

  // Create object URLs for previews
  const createPreviews = useCallback((files: FileList | File[]) => {
    const fileArray = Array.isArray(files) ? files : Array.from(files);
    const urls: string[] = [];
    for (let i = 0; i < fileArray.length; i++) {
      urls.push(URL.createObjectURL(fileArray[i]));
    }
    setPreviewUrls(prev => [...prev, ...urls]);
    return urls;
  }, []);

  const revokePreviews = useCallback((urls: string[]) => {
    urls.forEach(url => URL.revokeObjectURL(url));
  }, []);

  const handleFiles = useCallback(async (files: FileList) => {
    if (files.length === 0) return;

    const newFiles = Array.from(files);
    const availableSlots = maxFiles - value.length;
    const filesToUpload = newFiles.slice(0, availableSlots);

    if (filesToUpload.length === 0) {
      setAlertMessage(`Maximum ${maxFiles} images allowed`);
      setAlertOpen(true);
      return;
    }

    setUploading(true);
    const previewUrls = createPreviews(filesToUpload);

    try {
      const formData = new FormData();
      filesToUpload.forEach(file => formData.append('images', file));

      const response = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Upload failed');
      }

      const newImages: UploadedImage[] = data.images.map((img: { url: string; alt: string }, index: number) => ({
        ...img,
        sortOrder: value.length + index,
        isPrimary: value.length === 0 && index === 0,
      }));

      onChange([...value, ...newImages]);
    } catch (error) {
      console.error('Upload error:', error);
      setAlertMessage(error instanceof Error ? error.message : 'Failed to upload images');
      setAlertOpen(true);
    } finally {
      setUploading(false);
      revokePreviews(previewUrls);
    }
  }, [value.length, maxFiles, onChange, createPreviews, revokePreviews]);

  const handleDragOver = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(false);
  }, []);

  const handleDrop = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(false);

    if (e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  }, [handleFiles]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(e.target.files);
      e.target.value = '';
    }
  }, [handleFiles]);

  const removeImage = useCallback((index: number) => {
    const newImages = value.filter((_, i) => i !== index).map((img, i) => ({
      ...img,
      sortOrder: i,
      isPrimary: i === 0,
    }));
    onChange(newImages);
  }, [value, onChange]);

  const reorderImages = useCallback((fromIndex: number, toIndex: number) => {
    const newImages = [...value];
    const [removed] = newImages.splice(fromIndex, 1);
    newImages.splice(toIndex, 0, removed);
    onChange(newImages.map((img, i) => ({ ...img, sortOrder: i })));
  }, [value, onChange]);

  const setPrimary = useCallback((index: number) => {
    const newImages = value.map((img, i) => ({
      ...img,
      isPrimary: i === index,
    }));
    onChange(newImages);
  }, [value, onChange]);

  const handleAltChange = useCallback((index: number, alt: string) => {
    const newImages = value.map((img, i) => i === index ? { ...img, alt } : img);
    onChange(newImages);
  }, [value, onChange]);

  return (
    <div className="space-y-4">
      {/* Drop Zone */}
      <div
        className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
          dragging ? 'border-gold bg-gold/5' : 'border-stone bg-cream/40 hover:border-gold hover:bg-gold/5'
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          multiple
          onChange={handleFileSelect}
          className="hidden"
          id="image-upload"
          disabled={uploading || value.length >= maxFiles}
        />
        <label
          htmlFor="image-upload"
          className="cursor-pointer"
          style={{ pointerEvents: uploading || value.length >= maxFiles ? 'none' : 'auto' }}
        >
          <div className="flex flex-col items-center gap-3">
            <svg
              className="w-12 h-12 text-taupe"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <div>
              <p className="font-medium text-black">
                {uploading ? 'Uploading...' : 'Drag & drop images here, or click to browse'}
              </p>
              <p className="text-sm text-taupe mt-1">
                {value.length}/{maxFiles} images • Max 5MB each • JPEG, PNG, WebP, GIF
              </p>
            </div>
          </div>
        </label>
      </div>

      {/* Preview Grid */}
      {value.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {value.map((image, index) => (
            <div
              key={image.id || index}
              className="relative group bg-white border border-sand rounded-xl overflow-hidden"
            >
              <div className="aspect-square relative overflow-hidden">
                <img
                  src={image.url}
                  alt={image.alt}
                  className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                />
                {image.isPrimary && (
                  <span className="absolute top-2 left-2 bg-gold text-neutral-950 text-xs font-medium px-2 py-1 rounded-full">
                    Primary
                  </span>
                )}
                <div className="absolute inset-0 bg-neutral-950/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 p-4">
                  <button
                    type="button"
                    onClick={() => setPrimary(index)}
                    disabled={image.isPrimary}
                    className="bg-cream text-charcoal px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-cream-dark disabled:opacity-50 transition-colors"
                  >
                    Set Primary
                  </button>
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="bg-error text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-error/90 transition-colors"
                  >
                    Remove
                  </button>
                </div>
              </div>
              <div className="p-3 space-y-2">
                <input
                  type="text"
                  value={image.alt}
                  onChange={(e) => handleAltChange(index, e.target.value)}
                  placeholder="Alt text"
                  className="w-full text-sm border border-sand rounded-lg bg-white text-black px-3 py-1.5 hover:border-stone focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold transition-colors"
                  aria-label={`Alt text for image ${index + 1}`}
                />
                <div className="flex items-center gap-2 text-xs text-taupe">
                  <span>Order: {(image.sortOrder ?? 0) + 1}</span>
                  {index > 0 && (
                    <button
                      type="button"
                      onClick={() => reorderImages(index, index - 1)}
                      className="p-1 hover:bg-gold/10 hover:text-gold-dark rounded transition-colors"
                      aria-label="Move up"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                      </svg>
                    </button>
                  )}
                  {index < value.length - 1 && (
                    <button
                      type="button"
                      onClick={() => reorderImages(index, index + 1)}
                      className="p-1 hover:bg-gold/10 hover:text-gold-dark rounded transition-colors"
                      aria-label="Move down"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7v-18" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {value.length >= maxFiles && (
        <p className="text-sm text-taupe text-center">
          Maximum {maxFiles} images reached. Remove an image to add more.
        </p>
      )}

      {/* Alert Dialog */}
      {alertOpen && (
        <AlertDialog
          title="Upload Error"
          message={alertMessage}
          confirmLabel="OK"
          open={alertOpen}
          onConfirm={() => setAlertOpen(false)}
        />
      )}
    </div>
  );
}