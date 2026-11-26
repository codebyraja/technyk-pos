import React, { useId } from "react";
import useModal from "../../../routes/modal_root/useModal";

const BaseModal = ({
  title,
  children,

  // Footer configuration
  footer,
  submitText = "Save",
  cancelText = "Cancel",
  onSubmit,
  onClose,

  // Visibility
  showHeader = true,
  showClose = true,
  showFooter = true,
  showCancel = true,
  showSubmit = false,

  // Form configuration
  formId,
  loading = false,
  disabled = false,

  // Styling
  className = "",
  bodyClassName = "modal-body p-4",
  headerClassName = "modal-header border-bottom py-3 px-4",
  footerClassName = "modal-footer border-top py-3 px-4",

  // Accessibility
  titleId,
}) => {
  const { close } = useModal();
  const generatedId = useId();

  const headingId = titleId || generatedId;

  // =====================================================
  // CLOSE HANDLER
  // =====================================================

  const handleClose = () => {
    if (loading || disabled) return;

    onClose?.();
    close();
  };

  // =====================================================
  // SUBMIT HANDLER
  // =====================================================

  const handleSubmit = (event) => {
    event?.preventDefault();

    if (loading || disabled) return;

    onSubmit?.(event);
  };

  return (
    <div
      className={`modal-content border-0 shadow-lg rounded-3 ${className}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby={headingId}
    >
      {/* HEADER */}

      {showHeader && (
        <div className={headerClassName}>
          <h5
            id={headingId}
            className="modal-title fw-bold text-dark fs-16 mb-0"
          >
            {title}
          </h5>

          {showClose && (
            <>
              {/* <button
              type="button"
              className="btn-close"
              aria-label="Close modal"
              onClick={handleClose}
              disabled={loading || disabled}
            /> */}

              <button
                type="button"
                className="close bg-danger text-white"
                aria-label="Close modal"
                onClick={handleClose}
                disabled={loading || disabled}
              >
                ×
              </button>
            </>
          )}
        </div>
      )}

      {/* BODY */}

      <div className={bodyClassName}>{children}</div>

      {/* FOOTER */}

      {showFooter && (footer || showCancel || showSubmit) && (
        <div
          className={`${footerClassName} d-flex align-items-center justify-content-end gap-2`}
        >
          {footer || (
            <>
              {showCancel && (
                <button
                  type="button"
                  className="btn btn-light border px-3 py-2 fs-13 fw-semibold"
                  onClick={handleClose}
                  disabled={loading || disabled}
                >
                  {cancelText}
                </button>
              )}

              {showSubmit && (
                <button
                  type={formId ? "submit" : "button"}
                  form={formId}
                  className="btn btn-primary px-3 py-2 fs-13 fw-semibold"
                  onClick={!formId ? handleSubmit : undefined}
                  disabled={loading || disabled}
                >
                  {loading ? "Please wait..." : submitText}
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default BaseModal;
