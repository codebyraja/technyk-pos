import React from "react";

const SummaryCard = ({
  title,
  value,
  icon,
  iconClass = "bg-primary-transparent",
}) => {
  return (
    <div className="col-xl-3 col-sm-6 col-12 d-flex">
      <div className="card flex-fill">
        <div className="card-body">
          <div className="d-flex align-items-center justify-content-between">
            <div>
              <span className="text-muted">{title}</span>
              <h3 className="mb-0">{value ?? 0}</h3>
            </div>

            <span className={`avatar avatar-md ${iconClass}`}>
              <i className={`${icon} fs-20`} />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SummaryCard;
