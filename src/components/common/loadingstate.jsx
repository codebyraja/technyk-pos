import React from "react";

const LoadingState = ({ message = "Loading..." }) => {
  return (
    <div className="text-center py-5">
      <span
        className="spinner-border spinner-border-sm me-2"
        role="status"
        aria-hidden="true"
      />
      <span className="text-muted">{message}</span>
    </div>
  );
};

export default LoadingState;
