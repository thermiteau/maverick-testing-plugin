import { useEffect, useRef, useState } from "react";

type SaveProgressModalProps = {
  open: boolean;
  sessionCode: string;
  sessionPayload: string;
  onCopyCode: () => void;
  onDownload: () => void;
  onClose: () => void;
};

export const SaveProgressModal: React.FC<SaveProgressModalProps> = ({
  open,
  sessionCode,
  sessionPayload,
  onCopyCode,
  onDownload,
  onClose,
}) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousActiveElement = useRef<HTMLElement | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  useEffect(() => {
    if (open) {
      previousActiveElement.current = document.activeElement as HTMLElement;
      dialogRef.current?.focus();
    } else {
      previousActiveElement.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = "";
      };
    }
  }, [open]);

  if (!open) return null;

  const handleCopy = () => {
    onCopyCode();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <div className="modal-backdrop fade show" />
      <div
        className="modal fade show d-block"
        role="dialog"
        aria-modal="true"
        ref={dialogRef}
        tabIndex={-1}
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title h4">Progress Saved</h2>
              <button
                type="button"
                className="btn-close"
                aria-label="Close"
                onClick={onClose}
              />
            </div>
            <div className="modal-body">
              <p>
                Your session code is <strong>{sessionCode}</strong>. Copy the
                full code below or download the file to resume later.
              </p>
              <textarea
                className="form-control mb-3"
                rows={4}
                readOnly
                value={sessionPayload}
                onFocus={(e) => e.target.select()}
              />
              <p className="text-muted small">
                Keep this code safe. You&apos;ll need it to resume your label.
              </p>
            </div>
            <div className="modal-footer d-flex gap-3">
              <button
                type="button"
                className="btn btn-tertiary"
                onClick={onDownload}
              >
                Download File
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleCopy}
              >
                {copied ? "Copied!" : "Copy Session Data"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
