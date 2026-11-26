import React from "react";

const ErrorState = ({ message = "Something went wrong.", onRetry }) => {
  return (
    <div className="text-center py-5">
      <i
        className="ti ti-alert-circle fs-30 text-danger d-block mb-2"
        aria-hidden="true"
      />

      <p className="text-muted mb-3">{message}</p>

      {onRetry && (
        <button type="button" className="btn btn-primary" onClick={onRetry}>
          <i className="ti ti-refresh me-1" />
          Retry
        </button>
      )}
    </div>
  );
};

export default ErrorState;
