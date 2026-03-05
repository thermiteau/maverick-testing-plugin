import { useEffect, useRef, useState } from "react";
import {
  deserialiseSession,
  type DeserialiseResult,
} from "../utils/sessionCode";
import type { FormData, ProgressData } from "../context/FormDataContext";

type ResumeSessionModalProps = {
  open: boolean;
  onResume: (formData: FormData, progress: ProgressData) => void;
  onClose: () => void;
};

export const ResumeSessionModal: React.FC<ResumeSessionModalProps> = ({
  open,
  onResume,
  onClose,
}) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousActiveElement = useRef<HTMLElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [codeInput, setCodeInput] = useState("");
  const [error, setError] = useState("");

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

  const handleResult = (result: DeserialiseResult) => {
    if (result.success) {
      onResume(result.formData, result.progress);
    } else {
      setError(result.error);
    }
  };

  const handleSubmit = () => {
    setError("");
    if (!codeInput.trim()) {
      setError("Please enter a session code or upload a file.");
      return;
    }
    handleResult(deserialiseSession(codeInput.trim()));
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    setError("");
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result;
      if (typeof content === "string") {
        handleResult(deserialiseSession(content));
      }
    };
    reader.readAsText(file);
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
              <h2 className="modal-title h4">Resume a Saved Label</h2>
              <button
                type="button"
                className="btn-close"
                aria-label="Close"
                onClick={onClose}
              />
            </div>
            <div className="modal-body">
              <div className="mb-3">
                <label htmlFor="session-code-input" className="form-label">
                  Enter your session code
                </label>
                <textarea
                  id="session-code-input"
                  className="form-control"
                  rows={3}
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  placeholder="LB-XXXXXX:..."
                />
              </div>
              <div className="mb-3">
                <label htmlFor="session-file-input" className="form-label">
                  Or upload a saved file
                </label>
                <input
                  id="session-file-input"
                  type="file"
                  className="form-control"
                  accept=".json"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                />
              </div>
              {error && (
                <div className="alert alert-danger" role="alert">
                  {error}
                </div>
              )}
            </div>
            <div className="modal-footer d-flex gap-3">
              <button
                type="button"
                className="btn btn-tertiary"
                onClick={onClose}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleSubmit}
              >
                Resume
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
