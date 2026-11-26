import React from "react";

const EmptyState = ({
  message = "No records found.",
  icon = "ti ti-inbox",
}) => {
  return (
    <div className="text-center py-4 text-muted">
      <i className={`${icon} fs-30 d-block mb-2`} aria-hidden="true" />
      <p className="mb-0">{message}</p>
    </div>
  );
};

export default EmptyState;
