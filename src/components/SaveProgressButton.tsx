type SaveProgressButtonProps = {
  disabled?: boolean;
  onClick: () => void;
};

export const SaveProgressButton = ({
  disabled = false,
  onClick,
}: SaveProgressButtonProps) => (
  <button
    type="button"
    className="btn btn-secondary w-100 mt-3"
    disabled={disabled}
    onClick={onClick}
  >
    Save Progress
  </button>
);
