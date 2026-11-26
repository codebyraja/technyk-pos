import React from "react";

const StatusBadge = ({ status }) => {
  const getStatusClass = (value) => {
    switch (String(value || "").toLowerCase()) {
      case "active":
        return "badge-success";

      case "inactive":
        return "badge-danger";

      default:
        return "badge-light";
    }
  };

  return (
    <span className={`badge ${getStatusClass(status)}`}>{status || "—"}</span>
  );
};

export default StatusBadge;
