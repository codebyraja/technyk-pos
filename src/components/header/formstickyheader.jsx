// import React, { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";

// const FormStickyHeader = ({
//   title,
//   subtitle = "",
//   badgeText = "",
//   badgeVariant = "primary", // "primary" | "success" | "info" | "warning"
//   icon = "",
//   onBack,
//   backPath,
//   backLabel = "Back",
//   rightActions = null,
//   sticky = true,
// }) => {
//   const navigate = useNavigate();
//   const [leftOffset, setLeftOffset] = useState(0);
//   const [topOffset, setTopOffset] = useState(60);

//   // Dynamically measure main top header height and sidebar width
//   useEffect(() => {
//     if (!sticky) return;

//     const updateOffsets = () => {
//       // 1. Measure main top header height
//       const mainHeaderEl =
//         document.querySelector(".header") ||
//         document.querySelector(".main-header");
//       if (mainHeaderEl) {
//         const h = Math.round(mainHeaderEl.getBoundingClientRect().height);
//         setTopOffset(h > 0 ? h : 60);
//       }

//       // 2. Measure sidebar width on desktop
//       if (window.innerWidth < 992) {
//         setLeftOffset(0);
//         return;
//       }

//       const sidebarEl = document.getElementById("sidebar");
//       if (sidebarEl) {
//         const w = Math.round(sidebarEl.getBoundingClientRect().width);
//         setLeftOffset(Math.max(0, w));
//       } else {
//         const isMini = document.body.classList.contains("mini-sidebar");
//         setLeftOffset(isMini ? 80 : 240);
//       }
//     };

//     updateOffsets();

//     const sidebarEl = document.getElementById("sidebar");
//     let resizeObserver;
//     if (sidebarEl && typeof ResizeObserver !== "undefined") {
//       resizeObserver = new ResizeObserver(updateOffsets);
//       resizeObserver.observe(sidebarEl);
//     }

//     const mutationObserver = new MutationObserver(updateOffsets);
//     mutationObserver.observe(document.body, {
//       attributes: true,
//       attributeFilter: ["class"],
//     });

//     window.addEventListener("resize", updateOffsets);
//     return () => {
//       resizeObserver?.disconnect();
//       mutationObserver.disconnect();
//       window.removeEventListener("resize", updateOffsets);
//     };
//   }, [sticky]);

//   const handleBackClick = () => {
//     if (typeof onBack === "function") {
//       onBack();
//     } else if (backPath) {
//       navigate(backPath);
//     } else {
//       navigate(-1);
//     }
//   };

//   return (
//     <>
//       {/* Spacer so scrollable content starts cleanly below the fixed sub-header */}
//       {sticky && <div style={{ height: 54 }} aria-hidden="true" />}

//       <div
//         className="bg-white border-bottom px-3 px-md-4 d-flex align-items-center justify-content-between gap-2"
//         style={
//           sticky
//             ? {
//                 position: "fixed",
//                 top: `${topOffset}px`,
//                 right: 0,
//                 left: `${leftOffset}px`,
//                 height: 54,
//                 zIndex: 1015,
//                 boxShadow: "0 2px 8px rgba(15, 23, 42, 0.04)",
//                 transition: "left 0.2s ease, top 0.2s ease",
//               }
//             : { minHeight: 54 }
//         }
//       >
//         {/* Left: Icon + Title + Badge + Optional Subtitle */}
//         <div className="d-flex align-items-center gap-2 overflow-hidden">
//           {icon && (
//             <span
//               className="d-flex align-items-center justify-content-center rounded-2 flex-shrink-0"
//               style={{
//                 width: 32,
//                 height: 32,
//                 backgroundColor: "#ecfdf5",
//                 color: "#059669",
//               }}
//             >
//               <i className={`${icon} fs-16`} />
//             </span>
//           )}

//           <div className="overflow-hidden">
//             <div className="d-flex align-items-center gap-2">
//               <h5 className="fw-bold text-dark mb-0 fs-15 text-truncate">
//                 {title}
//               </h5>

//               {badgeText && (
//                 <span
//                   className={`badge bg-soft-${badgeVariant} text-${badgeVariant} rounded-pill fs-11 px-2 py-1 flex-shrink-0`}
//                 >
//                   {badgeText}
//                 </span>
//               )}
//             </div>

//             {subtitle && (
//               <p className="text-muted fs-11 mb-0 text-truncate d-none d-md-block">
//                 {subtitle}
//               </p>
//             )}
//           </div>
//         </div>

//         {/* Right: Custom Actions + Back Button */}
//         <div className="d-flex align-items-center gap-2 flex-shrink-0">
//           {rightActions}

//           {(onBack || backPath) && (
//             <button
//               type="button"
//               className="btn btn-sm btn-white border text-dark fw-medium d-inline-flex align-items-center gap-1 px-3"
//               style={{ height: 34, borderRadius: 7 }}
//               onClick={handleBackClick}
//             >
//               <i className="ti ti-chevron-left fs-14" />
//               <span>{backLabel}</span>
//             </button>
//           )}
//         </div>
//       </div>
//     </>
//   );
// };

// export default FormStickyHeader;

import React, { useLayoutEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const getInitialSidebarWidth = () => {
  if (typeof window === "undefined" || window.innerWidth < 992) return 0;
  const sidebarEl = document.getElementById("sidebar");
  if (sidebarEl) {
    const w = Math.round(sidebarEl.getBoundingClientRect().width);
    if (w > 0) return w;
  }
  return document.body.classList.contains("mini-sidebar") ? 80 : 252;
};

const getInitialHeaderHeight = () => {
  if (typeof document === "undefined") return 60;
  const mainHeaderEl =
    document.querySelector(".header") || document.querySelector(".main-header");
  if (mainHeaderEl) {
    const h = Math.round(mainHeaderEl.getBoundingClientRect().height);
    if (h > 0) return h;
  }
  return 60;
};

const FormStickyHeader = ({
  title,
  subtitle = "",
  badgeText = "",
  badgeVariant = "primary",
  icon = "",
  onBack,
  backPath,
  backLabel = "Back",
  rightActions = null,
  sticky = true,
}) => {
  const navigate = useNavigate();
  const [leftOffset, setLeftOffset] = useState(getInitialSidebarWidth);
  const [topOffset, setTopOffset] = useState(getInitialHeaderHeight);
  const [enableTransition, setEnableTransition] = useState(false);

  useLayoutEffect(() => {
    if (!sticky) return;

    const updateOffsets = () => {
      setTopOffset(getInitialHeaderHeight());
      setLeftOffset(getInitialSidebarWidth());
    };

    updateOffsets();

    // Enable smooth slide ONLY after initial mount so route change never animates from left: 0
    const timer = requestAnimationFrame(() => setEnableTransition(true));

    const sidebarEl = document.getElementById("sidebar");
    let resizeObserver;
    if (sidebarEl && typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(updateOffsets);
      resizeObserver.observe(sidebarEl);
    }

    const mutationObserver = new MutationObserver(updateOffsets);
    mutationObserver.observe(document.body, {
      attributes: true,
      attributeFilter: ["class"],
    });

    window.addEventListener("resize", updateOffsets);
    return () => {
      cancelAnimationFrame(timer);
      resizeObserver?.disconnect();
      mutationObserver.disconnect();
      window.removeEventListener("resize", updateOffsets);
    };
  }, [sticky]);

  const handleBackClick = () => {
    if (typeof onBack === "function") {
      onBack();
    } else if (backPath) {
      navigate(backPath);
    } else {
      navigate(-1);
    }
  };

  return (
    <>
      {sticky && <div style={{ height: 54 }} aria-hidden="true" />}

      <div
        className="bg-white border-bottom px-3 px-md-4 d-flex align-items-center justify-content-between gap-2"
        style={
          sticky
            ? {
                position: "fixed",
                top: `${topOffset}px`,
                right: 0,
                left: `${leftOffset}px`,
                height: 54,
                zIndex: 1015,
                boxShadow: "0 2px 8px rgba(15, 23, 42, 0.04)",
                transition: enableTransition
                  ? "left 0.2s ease, top 0.2s ease"
                  : "none",
              }
            : { minHeight: 54 }
        }
      >
        <div className="d-flex align-items-center gap-2 overflow-hidden">
          {icon && (
            <span
              className="d-flex align-items-center justify-content-center rounded-2 flex-shrink-0"
              style={{
                width: 32,
                height: 32,
                backgroundColor: "#ecfdf5",
                color: "#059669",
              }}
            >
              <i className={`${icon} fs-16`} />
            </span>
          )}

          <div className="overflow-hidden">
            <div className="d-flex align-items-center gap-2">
              <h5 className="fw-bold text-dark mb-0 fs-15 text-truncate">
                {title}
              </h5>

              {badgeText && (
                <span
                  className={`badge bg-soft-${badgeVariant} text-${badgeVariant} rounded-pill fs-11 px-2 py-1 flex-shrink-0`}
                >
                  {badgeText}
                </span>
              )}
            </div>

            {subtitle && (
              <p className="text-muted fs-11 mb-0 text-truncate d-none d-md-block">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <div className="d-flex align-items-center gap-2 flex-shrink-0">
          {rightActions}

          {(onBack || backPath) && (
            <button
              type="button"
              className="btn btn-sm btn-white border text-dark fw-medium d-inline-flex align-items-center gap-1 px-3"
              style={{ height: 34, borderRadius: 7 }}
              onClick={handleBackClick}
            >
              <i className="ti ti-chevron-left fs-14" />
              <span>{backLabel}</span>
            </button>
          )}
        </div>
      </div>
    </>
  );
};

export default FormStickyHeader;
