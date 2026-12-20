"use client";

import { useEffect, useRef } from "react";

/**
 * Reusable alert dialog component replacing native window.alert()
 * Provides a consistent, accessible modal dialog with confirm/cancel actions
 */
export function AlertDialog({
  title,
  message,
  confirmLabel = "OK",
  cancelLabel = "Cancel",
  open,
  onConfirm,
  onCancel,
  closeOnOutsideClick = true,
}: {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  open: boolean;
  onConfirm: () => void;
  onCancel?: () => void;
  closeOnOutsideClick?: boolean;
}) {
  const contentRef = useRef<HTMLDivElement>(null);

  // Close on Escape key
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onCancel?.();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  const handleConfirm = () => {
    onConfirm();
  };

  const handleCancel = () => {
    onCancel?.();
  };

  const handleOutsideClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!closeOnOutsideClick) return;
    const target = e.target as HTMLElement;
    if (contentRef.current?.contains(target)) return;
    handleCancel();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/70 backdrop-blur-sm"
      onClick={handleOutsideClick}
    >
      <div
        ref={contentRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
        className="bg-white rounded-xl border border-sand shadow-lg w-full max-w-sm max-h-[90vh] overflow-y-auto"
      >
        <div className="p-6 border-b border-sand flex items-center justify-between">
          <h2 id="alert-dialog-title" className="text-lg font-medium text-black">
            {title}
          </h2>
          <button
            onClick={handleCancel}
            className="text-taupe hover:text-black transition-colors"
            aria-label="Close"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <div className="p-6">
          <p id="alert-dialog-description" className="text-charcoal">
            {message}
          </p>
        </div>

        <div className="p-6 border-t border-sand flex items-center justify-end gap-3">
          <button
            onClick={handleCancel}
            className="px-4 py-2 border border-sand text-charcoal rounded-lg font-medium hover:bg-cream hover:border-stone transition-colors"
          >
            {cancelLabel}
          </button>
          <button
            onClick={handleConfirm}
            className="px-4 py-2 bg-gold text-neutral-950 rounded-lg font-medium shadow-sm hover:bg-gold-dark hover:shadow-md focus:outline-none focus:ring-2 focus:ring-gold focus:ring-offset-2 focus:ring-offset-cream transition-all"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}