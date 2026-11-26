import React from "react";
import { Link, useNavigate } from "react-router-dom";

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div
      className="d-flex align-items-center justify-content-center p-4" //min-vh-100
      //   style={{ backgroundColor: "#f8fafc" }}
      style={{ minHeight: "calc(100vh - 120px)", backgroundColor: "#f8fafc" }}
    >
      <div
        className="bg-white border rounded-4 shadow-sm text-center p-4 p-md-5"
        style={{ maxWidth: 520, width: "100%" }}
      >
        {/* Icon Badge */}
        <div
          className="d-inline-flex align-items-center justify-content-center rounded-circle mb-4"
          style={{
            width: 84,
            height: 84,
            backgroundColor: "#ecfdf5",
            color: "#059669",
          }}
        >
          <i className="ti ti-error-404" style={{ fontSize: 44 }} />
        </div>

        {/* Heading & Description */}
        <span
          className="badge rounded-pill px-3 py-1 fw-semibold mb-2"
          style={{
            backgroundColor: "#ecfdf5",
            color: "#059669",
            border: "1px solid #a7f3d0",
          }}
        >
          404 · Page Not Found
        </span>

        <h3 className="fw-bold text-dark mt-2 mb-2">
          Oops! Yeh page available nahi hai
        </h3>

        <p className="text-muted mb-4" style={{ lineHeight: "1.6" }}>
          Jo URL aapne open kiya hai woh move ho chuka hai, delete ho gaya hai,
          ya galat type hua hai.
        </p>

        {/* Action Buttons (Consistent 42px Padding Standard) */}
        <div className="d-flex flex-wrap align-items-center justify-content-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="btn btn-white border fw-semibold d-inline-flex align-items-center justify-content-center gap-2 px-4"
            style={{ height: 44, minWidth: 140 }}
          >
            <i className="ti ti-arrow-left fs-16" />
            <span>Go Back</span>
          </button>

          <Link
            to="/index"
            className="btn btn-primary fw-semibold d-inline-flex align-items-center justify-content-center gap-2 px-4 shadow-sm"
            style={{
              height: 44,
              minWidth: 175,
              backgroundColor: "#059669",
              borderColor: "#059669",
            }}
          >
            <i className="ti ti-home fs-16" />
            <span>Back to Dashboard</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
