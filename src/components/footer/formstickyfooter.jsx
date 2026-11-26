// import React, { useEffect, useState } from "react";

// const FormStickyFooter = ({
//   onCancel,
//   onSave,
//   cancelLabel = "Cancel",
//   saveLabel = "Save",
//   savingLabel = "Saving...",
//   loading = false,
//   disabled = false,
//   isView = false,
//   leftContent = null,
//   primaryColor = "#059669",
//   formId,
//   enableShortcut = true,
// }) => {
//   const [leftOffset, setLeftOffset] = useState(0);

//   // Dynamically measure sidebar width so footer aligns pixel-perfectly in all modes
//   useEffect(() => {
//     const updateOffset = () => {
//       if (window.innerWidth < 992) {
//         setLeftOffset(0);
//         return;
//       }

//       const sidebarEl = document.getElementById("sidebar");
//       if (sidebarEl) {
//         const rect = sidebarEl.getBoundingClientRect();
//         setLeftOffset(Math.max(0, Math.round(rect.width)));
//       } else {
//         const isMini = document.body.classList.contains("mini-sidebar");
//         setLeftOffset(isMini ? 80 : 240);
//       }
//     };

//     updateOffset();

//     const sidebarEl = document.getElementById("sidebar");
//     let resizeObserver;
//     if (sidebarEl && typeof ResizeObserver !== "undefined") {
//       resizeObserver = new ResizeObserver(updateOffset);
//       resizeObserver.observe(sidebarEl);
//     }

//     const mutationObserver = new MutationObserver(updateOffset);
//     mutationObserver.observe(document.body, {
//       attributes: true,
//       attributeFilter: ["class"],
//     });

//     window.addEventListener("resize", updateOffset);
//     return () => {
//       resizeObserver?.disconnect();
//       mutationObserver.disconnect();
//       window.removeEventListener("resize", updateOffset);
//     };
//   }, []);

//   // Optional Ctrl+S / Cmd+S shortcut to save form
//   useEffect(() => {
//     if (!enableShortcut || isView || loading || disabled) return;

//     const handleKeyDown = (e) => {
//       if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
//         e.preventDefault();
//         if (onSave) {
//           onSave(e);
//         } else if (formId) {
//           document.getElementById(formId)?.requestSubmit?.();
//         }
//       }
//     };

//     window.addEventListener("keydown", handleKeyDown);
//     return () => window.removeEventListener("keydown", handleKeyDown);
//   }, [enableShortcut, isView, loading, disabled, onSave, formId]);

//   return (
//     <>
//       {/* Automatic bottom spacer so form content never hides behind the fixed bar */}
//       <div style={{ height: 68 }} aria-hidden="true" />

//       <div
//         className="bg-white border-top px-3 px-md-4 d-flex align-items-center justify-content-between gap-3"
//         style={{
//           position: "fixed",
//           bottom: 0,
//           right: 0,
//           left: `${leftOffset}px`,
//           height: 60,
//           boxShadow: "0 -4px 16px rgba(15, 23, 42, 0.05)",
//           zIndex: 1020,
//           transition: "left 0.2s ease",
//         }}
//       >
//         {/* Left Side: Custom Content or Subtle Keyboard Hint */}
//         <div className="d-flex align-items-center">
//           {leftContent ||
//             (!isView && (
//               <span className="text-muted fs-11 d-none d-md-inline-flex align-items-center gap-1">
//                 <i className="ti ti-info-circle fs-14 text-secondary" />
//                 Press{" "}
//                 <kbd className="bg-light text-dark border px-1 py-0 fs-10">
//                   Ctrl + S
//                 </kbd>{" "}
//                 to save quickly
//               </span>
//             ))}
//         </div>

//         {/* Right Side: Action Buttons */}
//         <div className="d-flex align-items-center gap-2 ms-auto">
//           {onCancel && (
//             <button
//               type="button"
//               className="btn btn-light border text-dark fw-semibold px-4"
//               style={{ height: 38, minWidth: 96, borderRadius: 8 }}
//               onClick={onCancel}
//               disabled={loading}
//             >
//               {isView ? "Close" : cancelLabel}
//             </button>
//           )}

//           {!isView && (
//             <button
//               type={formId || !onSave ? "submit" : "button"}
//               form={formId}
//               className="btn btn-primary fw-semibold px-4 d-inline-flex align-items-center justify-content-center gap-1 shadow-xs"
//               style={{
//                 height: 38,
//                 minWidth: 112,
//                 borderRadius: 8,
//                 backgroundColor: primaryColor,
//                 borderColor: primaryColor,
//               }}
//               onClick={onSave}
//               disabled={loading || disabled}
//             >
//               {loading ? (
//                 <>
//                   <span className="spinner-border spinner-border-sm me-1" />
//                   <span>{savingLabel}</span>
//                 </>
//               ) : (
//                 <>
//                   <i className="ti ti-check fs-16" />
//                   <span>{saveLabel}</span>
//                 </>
//               )}
//             </button>
//           )}
//         </div>
//       </div>
//     </>
//   );
// };

// export default FormStickyFooter;

import React, { useEffect, useLayoutEffect, useState } from "react";

const getInitialSidebarWidth = () => {
  if (typeof window === "undefined" || window.innerWidth < 992) return 0;
  const sidebarEl = document.getElementById("sidebar");
  if (sidebarEl) {
    const w = Math.round(sidebarEl.getBoundingClientRect().width);
    if (w > 0) return w;
  }
  return document.body.classList.contains("mini-sidebar") ? 80 : 252;
};

const FormStickyFooter = ({
  onCancel,
  onSave,
  cancelLabel = "Cancel",
  saveLabel = "Save",
  savingLabel = "Saving...",
  loading = false,
  disabled = false,
  isView = false,
  leftContent = null,
  primaryColor = "#059669",
  formId,
  enableShortcut = true,
}) => {
  const [leftOffset, setLeftOffset] = useState(getInitialSidebarWidth);
  const [enableTransition, setEnableTransition] = useState(false);

  useLayoutEffect(() => {
    const updateOffset = () => {
      setLeftOffset(getInitialSidebarWidth());
    };

    updateOffset();

    // Enable smooth slide ONLY after initial paint so page open doesn't slide from sidebar
    const timer = requestAnimationFrame(() => setEnableTransition(true));

    const sidebarEl = document.getElementById("sidebar");
    let resizeObserver;
    if (sidebarEl && typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(updateOffset);
      resizeObserver.observe(sidebarEl);
    }

    const mutationObserver = new MutationObserver(updateOffset);
    mutationObserver.observe(document.body, {
      attributes: true,
      attributeFilter: ["class"],
    });

    window.addEventListener("resize", updateOffset);
    return () => {
      cancelAnimationFrame(timer);
      resizeObserver?.disconnect();
      mutationObserver.disconnect();
      window.removeEventListener("resize", updateOffset);
    };
  }, []);

  useEffect(() => {
    if (!enableShortcut || isView || loading || disabled) return;

    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (onSave) {
          onSave(e);
        } else if (formId) {
          document.getElementById(formId)?.requestSubmit?.();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [enableShortcut, isView, loading, disabled, onSave, formId]);

  return (
    <>
      <div style={{ height: 68 }} aria-hidden="true" />

      <div
        className="bg-white border-top px-3 px-md-4 d-flex align-items-center justify-content-between gap-3"
        style={{
          position: "fixed",
          bottom: 0,
          right: 0,
          left: `${leftOffset}px`,
          height: 60,
          boxShadow: "0 -4px 16px rgba(15, 23, 42, 0.05)",
          zIndex: 1020,
          transition: enableTransition ? "left 0.2s ease" : "none",
        }}
      >
        <div className="d-flex align-items-center">
          {leftContent ||
            (!isView && (
              <span className="text-muted fs-11 d-none d-md-inline-flex align-items-center gap-1">
                <i className="ti ti-info-circle fs-14 text-secondary" />
                Press{" "}
                <kbd className="bg-light text-dark border px-1 py-0 fs-10">
                  Ctrl + S
                </kbd>{" "}
                to save quickly
              </span>
            ))}
        </div>

        <div className="d-flex align-items-center gap-2 ms-auto">
          {onCancel && (
            <button
              type="button"
              className="btn btn-light border text-dark fw-semibold px-4"
              style={{ height: 38, minWidth: 96, borderRadius: 8 }}
              onClick={onCancel}
              disabled={loading}
            >
              {isView ? "Close" : cancelLabel}
            </button>
          )}

          {!isView && (
            <button
              type={formId || !onSave ? "submit" : "button"}
              form={formId}
              className="btn btn-primary fw-semibold px-4 d-inline-flex align-items-center justify-content-center gap-1 shadow-xs"
              style={{
                height: 38,
                minWidth: 112,
                borderRadius: 8,
                backgroundColor: primaryColor,
                borderColor: primaryColor,
              }}
              onClick={onSave}
              disabled={loading || disabled}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-1" />
                  <span>{savingLabel}</span>
                </>
              ) : (
                <>
                  <i className="ti ti-check fs-16" />
                  <span>{saveLabel}</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </>
  );
};

export default FormStickyFooter;
