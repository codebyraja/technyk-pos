import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import toast from "react-hot-toast";

import { all_routes } from "../../routes/all_routes";
import PrimeDataTable from "../../components/data-table";
import TableTopHead from "../../components/table-top-head";
import SearchFromApi from "../../components/data-table/search";

// --------------------------------------------------
// DEMO MODIFIERS
// Replace with Modifier Master API response.
// --------------------------------------------------

const initialModifiers = [
  {
    id: 1,
    code: "1",
    modifierName: "No Garlic",
    displayAs: "No Garlic",
    status: "Active",
  },
  {
    id: 2,
    code: "2",
    modifierName: "Less Spicy",
    displayAs: "Less Spicy",
    status: "Active",
  },
  {
    id: 3,
    code: "3",
    modifierName: "No Onion",
    displayAs: "No Onion",
    status: "Active",
  },
  {
    id: 4,
    code: "4",
    modifierName: "Red Sauce",
    displayAs: "Red Sauce",
    status: "Active",
  },
  {
    id: 5,
    code: "5",
    modifierName: "White Sauce",
    displayAs: "White Sauce",
    status: "Active",
  },
  {
    id: 6,
    code: "6",
    modifierName: "Less Oil",
    displayAs: "Less Oil",
    status: "Active",
  },
];

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

const getStatusClass = (status) => {
  switch (String(status).toLowerCase()) {
    case "active":
      return "badge-success";
    case "inactive":
      return "badge-danger";
    default:
      return "badge-light";
  }
};

// --------------------------------------------------
// MODIFIER MASTER LIST
// --------------------------------------------------

const ModifierList = () => {
  const navigate = useNavigate();

  const [modifiers, setModifiers] = useState(initialModifiers);

  const [currentPage, setCurrentPage] = useState(1);
  const [rows, setRows] = useState(10);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // --------------------------------------------------
  // SEARCH AND FILTER
  // --------------------------------------------------

  const filteredModifiers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return modifiers.filter((item) => {
      const matchesSearch =
        !query ||
        [item.code, item.modifierName, item.displayAs].some((value) =>
          String(value || "")
            .toLowerCase()
            .includes(query),
        );

      const matchesStatus =
        statusFilter === "All" || item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [modifiers, searchQuery, statusFilter]);

  // --------------------------------------------------
  // SUMMARY COUNTS
  // --------------------------------------------------

  const activeCount = modifiers.filter(
    (item) => item.status === "Active",
  ).length;

  const inactiveCount = modifiers.filter(
    (item) => item.status === "Inactive",
  ).length;

  // --------------------------------------------------
  // NAVIGATION
  // Ensure these routes exist in your route configuration.
  // --------------------------------------------------

  const handleAdd = () => {
    navigate(`${all_routes.modifierlist}/add`);
  };

  const handleEdit = (item) => {
    navigate(`${all_routes.modifierlist}/edit/${item.id}`);
  };

  const handleView = (item) => {
    navigate(`${all_routes.modifierlist}/view/${item.id}`);
  };

  // --------------------------------------------------
  // STATUS CHANGE
  // UI ONLY
  // --------------------------------------------------

  const handleStatusChange = (item) => {
    const newStatus = item.status === "Active" ? "Inactive" : "Active";

    setModifiers((current) =>
      current.map((currentItem) =>
        currentItem.id === item.id
          ? { ...currentItem, status: newStatus }
          : currentItem,
      ),
    );

    toast.success(`Modifier ${newStatus.toLowerCase()} successfully`);
  };

  // --------------------------------------------------
  // MODIFIER COLUMNS
  // --------------------------------------------------

  const columns = [
    {
      header: "Code",
      field: "code",
      key: "code",
      sortable: true,
      body: (item) => item.code || "—",
    },
    {
      header: "Modifier Name",
      field: "modifierName",
      key: "modifierName",
      sortable: true,
      body: (item) => (
        <div>
          <h6 className="mb-0">{item.modifierName}</h6>
        </div>
      ),
    },
    {
      header: "Display As",
      field: "displayAs",
      key: "displayAs",
      sortable: true,
      body: (item) => item.displayAs || "—",
    },
    {
      header: "Status",
      field: "status",
      key: "status",
      sortable: true,
      body: (item) => (
        <span className={`badge ${getStatusClass(item.status)}`}>
          {item.status}
        </span>
      ),
    },
    {
      header: "Actions",
      field: "actions",
      key: "actions",
      sortable: false,
      body: (item) => (
        <div className="edit-delete-action d-flex align-items-center">
          <button
            type="button"
            className="me-2 p-2 d-flex align-items-center border rounded bg-white"
            title="View Modifier"
            onClick={() => handleView(item)}
          >
            <i className="ti ti-eye" />
          </button>

          <button
            type="button"
            className="me-2 p-2 d-flex align-items-center border rounded bg-white"
            title="Edit Modifier"
            onClick={() => handleEdit(item)}
          >
            <i className="ti ti-edit" />
          </button>

          <button
            type="button"
            className="p-2 d-flex align-items-center border rounded bg-white"
            title={
              item.status === "Active"
                ? "Deactivate Modifier"
                : "Activate Modifier"
            }
            onClick={() => handleStatusChange(item)}
          >
            <i
              className={
                item.status === "Active"
                  ? "ti ti-ban text-danger"
                  : "ti ti-check text-success"
              }
            />
          </button>
        </div>
      ),
    },
  ];

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <div className="page-wrapper">
      <div className="content">
        {/* PAGE HEADER */}

        <div className="page-header">
          <div className="add-item d-flex">
            <div className="page-title">
              <h4>Modifier Master</h4>
              <h6>Manage food modifiers</h6>
            </div>
          </div>

          <TableTopHead />

          <div className="page-btn">
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleAdd}
            >
              <i className="ti ti-circle-plus me-1" />
              Add Modifier
            </button>
          </div>
        </div>

        {/* SUMMARY CARDS */}

        <div className="row">
          <div className="col-xl-4 col-sm-6 col-12 d-flex">
            <div className="card flex-fill">
              <div className="card-body">
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <span className="text-muted">Total Modifiers</span>
                    <h3 className="mb-0">{modifiers.length}</h3>
                  </div>

                  <span className="avatar avatar-md bg-primary-transparent">
                    <i className="ti ti-adjustments fs-20" />
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="col-xl-4 col-sm-6 col-12 d-flex">
            <div className="card flex-fill">
              <div className="card-body">
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <span className="text-muted">Active Modifiers</span>
                    <h3 className="mb-0">{activeCount}</h3>
                  </div>

                  <span className="avatar avatar-md bg-success-transparent">
                    <i className="ti ti-check fs-20" />
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="col-xl-4 col-sm-6 col-12 d-flex">
            <div className="card flex-fill">
              <div className="card-body">
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <span className="text-muted">Inactive Modifiers</span>
                    <h3 className="mb-0">{inactiveCount}</h3>
                  </div>

                  <span className="avatar avatar-md bg-danger-transparent">
                    <i className="ti ti-ban fs-20" />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* MODIFIER LIST */}

        <div className="card table-list-card">
          <div className="card-header d-flex align-items-center justify-content-between flex-wrap row-gap-3">
            <SearchFromApi
              callback={(value) => {
                setSearchQuery(value || "");
                setCurrentPage(1);
              }}
              rows={rows}
              setRows={(value) => {
                setRows(value);
                setCurrentPage(1);
              }}
            />

            <div className="d-flex align-items-center flex-nowrap gap-2">
              <select
                className="form-select"
                value={statusFilter}
                onChange={(event) => {
                  setStatusFilter(event.target.value);
                  setCurrentPage(1);
                }}
                style={{ width: 160, minWidth: 160 }}
                aria-label="Filter by status"
              >
                <option value="All">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="card-body">
            <div className="table-responsive">
              <PrimeDataTable
                column={columns}
                data={filteredModifiers}
                rows={rows}
                setRows={setRows}
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
                totalRecords={filteredModifiers.length}
                dataKey="id"
              />
            </div>

            {filteredModifiers.length === 0 && (
              <div className="text-center py-4 text-muted">
                <i className="ti ti-adjustments-off fs-30 d-block mb-2" />
                No modifiers found.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModifierList;
