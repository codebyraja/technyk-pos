import React from "react";
import TableTopHead from "../table-top-head";

const PageHeader = ({ title, description, actions = [] }) => {
  return (
    <div className="page-header">
      <div className="add-item d-flex">
        <div className="page-title">
          <h4>{title}</h4>
          <h6>{description}</h6>
        </div>
      </div>

      <TableTopHead />

      <div className="page-btn d-flex align-items-center gap-2">
        {actions.map((action, index) => (
          <button
            key={action.key || index}
            type="button"
            className={action.className || "btn btn-primary"}
            onClick={action.onClick}
            disabled={action.disabled || false}
            title={action.title || action.label}
          >
            {action.icon && <i className={`${action.icon} me-1`} />}

            {action.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default PageHeader;
