// import React from "react";

// const TableActions = ({
//   onView,
//   onEdit,
//   onStatusChange,
//   onDelete,
//   isActive,
// }) => {
//   return (
//     <div className="edit-delete-action d-flex align-items-center">
//       {onView && (
//         <button
//           type="button"
//           className="me-2 p-2 d-flex align-items-center border rounded bg-white"
//           title="View"
//           onClick={onView}
//         >
//           <i className="ti ti-eye" />
//         </button>
//       )}

//       {onEdit && (
//         <button
//           type="button"
//           className="me-2 p-2 d-flex align-items-center border rounded bg-white"
//           title="Edit"
//           onClick={onEdit}
//         >
//           <i className="ti ti-edit" />
//         </button>
//       )}

//       {onStatusChange && (
//         <button
//           type="button"
//           className="me-2 p-2 d-flex align-items-center border rounded bg-white"
//           title={isActive ? "Deactivate" : "Activate"}
//           onClick={onStatusChange}
//         >
//           <i
//             className={
//               isActive ? "ti ti-ban text-danger" : "ti ti-check text-success"
//             }
//           />
//         </button>
//       )}

//       {onDelete && (
//         <button
//           type="button"
//           className="p-2 d-flex align-items-center border rounded bg-white"
//           title="Delete"
//           onClick={onDelete}
//         >
//           <i className="ti ti-trash text-danger" />
//         </button>
//       )}
//     </div>
//   );
// };

// export default TableActions;

import React from "react";
import { Link } from "react-router-dom";

const TableActions = ({
  onView,
  onEdit,
  onStatusChange,
  onDelete,
  isActive,
}) => {
  return (
    <div className="action-table-data">
      <div className="edit-delete-action">
        {onView && (
          <Link
            className="me-2 p-2"
            to="#"
            onClick={(e) => {
              e.preventDefault();
              onView();
            }}
          >
            <i data-feather="eye" className="feather feather-eye action-eye" />
          </Link>
        )}

        {onEdit && (
          <Link
            className="me-2 p-2"
            to="#"
            onClick={(e) => {
              e.preventDefault();
              onEdit();
            }}
          >
            <i data-feather="edit" className="feather-edit" />
          </Link>
        )}

        {onStatusChange && (
          <Link
            className="me-2 p-2"
            to="#"
            title={isActive ? "Deactivate" : "Activate"}
            onClick={(e) => {
              e.preventDefault();
              onStatusChange();
            }}
          >
            <i
              className={
                isActive ? "ti ti-ban text-danger" : "ti ti-check text-success"
              }
            />
          </Link>
        )}

        {onDelete && (
          <Link
            className="confirm-text p-2"
            to="#"
            onClick={(e) => {
              e.preventDefault();
              onDelete();
            }}
          >
            <i data-feather="trash-2" className="feather-trash-2" />
          </Link>
        )}
      </div>
    </div>
  );
};

export default TableActions;
