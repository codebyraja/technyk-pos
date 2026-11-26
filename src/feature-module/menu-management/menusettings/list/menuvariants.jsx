import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import PrimeDataTable from "../../../../components/data-table";

// --------------------------------------------------
// DEMO MENU VARIANTS DATA
// --------------------------------------------------
const initialMenuVariants = [
  {
    id: 1,
    variationName: "30 Ml",
    onlineDisplayName: "30 Ml",
    departmentName: "Customisation",
    rank: 1,
    status: "Active",
    createdAt: "21 Feb 2023",
    modifiedAt: "21 Feb 2023",
  },
  {
    id: 2,
    variationName: "Bottle",
    onlineDisplayName: "Bottle",
    departmentName: "Customisation",
    rank: 2,
    status: "Active",
    createdAt: "21 Feb 2023",
    modifiedAt: "21 Feb 2023",
  },
  {
    id: 3,
    variationName: "Half",
    onlineDisplayName: "Half Portion",
    departmentName: "Quantity",
    rank: 3,
    status: "Active",
    createdAt: "16 Mar 2023",
    modifiedAt: "16 Mar 2023",
  },
  {
    id: 4,
    variationName: "Full",
    onlineDisplayName: "Full Portion",
    departmentName: "Quantity",
    rank: 4,
    status: "Active",
    createdAt: "16 Mar 2023",
    modifiedAt: "16 Mar 2023",
  },
  {
    id: 5,
    variationName: "Regular (7 Inch)",
    onlineDisplayName: "Regular",
    departmentName: "Pizza Size",
    rank: 5,
    status: "Inactive",
    createdAt: "20 Apr 2023",
    modifiedAt: "10 May 2024",
  },
];

const getStatusClass = (status) => {
  switch (String(status || "").toLowerCase()) {
    case "active":
      return "badge-success";
    case "inactive":
      return "badge-danger";
    default:
      return "badge-light";
  }
};

const MenuVariants = () => {
  const navigate = useNavigate();

  const [variants, setVariants] = useState(initialMenuVariants);

  // Filter Draft States
  const [variationNameInput, setVariationNameInput] = useState("");
  const [departmentInput, setDepartmentInput] = useState("All");

  // Applied Filter States (Triggered on Search click)
  const [appliedName, setAppliedName] = useState("");
  const [appliedDepartment, setAppliedDepartment] = useState("All");

  const [currentPage, setCurrentPage] = useState(1);
  const [rows, setRows] = useState(10);

  // --------------------------------------------------
  // DYNAMIC DEPARTMENT / GROUP OPTIONS
  // --------------------------------------------------
  const departmentOptions = useMemo(() => {
    return [
      ...new Set(variants.map((v) => v.departmentName).filter(Boolean)),
    ].sort();
  }, [variants]);

  // --------------------------------------------------
  // SEARCH, SHOW ALL & STATUS HANDLERS
  // --------------------------------------------------
  const handleSearchClick = () => {
    setAppliedName(variationNameInput.trim().toLowerCase());
    setAppliedDepartment(departmentInput);
    setCurrentPage(1);
  };

  const handleShowAllClick = () => {
    setVariationNameInput("");
    setDepartmentInput("All");
    setAppliedName("");
    setAppliedDepartment("All");
    setCurrentPage(1);
  };

  const handleToggleStatus = (id) => {
    setVariants((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: item.status === "Active" ? "Inactive" : "Active",
            }
          : item,
      ),
    );
  };

  // --------------------------------------------------
  // FILTERED VARIANTS
  // --------------------------------------------------
  const filteredVariants = useMemo(() => {
    return variants.filter((item) => {
      const matchesName =
        !appliedName ||
        item.variationName.toLowerCase().includes(appliedName) ||
        item.onlineDisplayName.toLowerCase().includes(appliedName);

      const matchesDepartment =
        appliedDepartment === "All" ||
        item.departmentName === appliedDepartment;

      return matchesName && matchesDepartment;
    });
  }, [variants, appliedName, appliedDepartment]);

  // --------------------------------------------------
  // PRIME DATA TABLE COLUMNS
  // --------------------------------------------------
  const columns = [
    {
      header: "Name",
      field: "variationName",
      key: "variationName",
      sortable: true,
      body: (item) => (
        <span className="fw-semibold text-dark">{item.variationName}</span>
      ),
    },
    {
      header: "Display Name",
      field: "onlineDisplayName",
      key: "onlineDisplayName",
      sortable: true,
      body: (item) => item.onlineDisplayName || "—",
    },
    {
      header: "Department / Group",
      field: "departmentName",
      key: "departmentName",
      sortable: true,
      body: (item) => (
        <span className="badge bg-light text-dark border px-2 py-1 fw-medium">
          {item.departmentName || "—"}
        </span>
      ),
    },
    {
      header: "Status",
      field: "status",
      key: "status",
      sortable: true,
      body: (item) => (
        <span
          className={`badge ${getStatusClass(item.status)} cursor-pointer px-2 py-1`}
          title="Click to toggle status"
          onClick={() => handleToggleStatus(item.id)}
        >
          {item.status}
        </span>
      ),
    },
    {
      header: "Created",
      field: "createdAt",
      key: "createdAt",
      sortable: true,
      body: (item) => <span className="text-muted">{item.createdAt}</span>,
    },
    {
      header: "Modified",
      field: "modifiedAt",
      key: "modifiedAt",
      sortable: true,
      body: (item) => <span className="text-muted">{item.modifiedAt}</span>,
    },
    {
      header: "Actions",
      field: "actions",
      key: "actions",
      sortable: false,
      body: (item) => (
        <div className="edit-delete-action d-flex align-items-center gap-2">
          <button
            type="button"
            className="p-2 d-flex align-items-center border rounded bg-white"
            title="Edit Variation"
            onClick={() =>
              navigate(`/menu-management/variants/edit/${item.id}`)
            }
          >
            <i className="ti ti-pencil" />
          </button>

          <button
            type="button"
            className="p-2 d-flex align-items-center border rounded bg-white"
            title="View Details"
            onClick={() =>
              navigate(`/menu-management/variants/view/${item.id}`)
            }
          >
            <i className="ti ti-file-text" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="bg-white p-2 p-md-3">
      {/* =========================================================
          TOP HEADER BAR + ADD VARIATION BUTTON
      ========================================================= */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 border-bottom pb-3 mb-4">
        <div>
          <h5 className="fw-bold text-dark mb-1">Menu Variations</h5>
          <p className="text-muted small mb-0">
            Manage item portion sizes, quantities, and customisation options
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary fw-semibold d-inline-flex align-items-center justify-content-center gap-2 px-4 shadow-sm"
          style={{ height: 42, minWidth: 155 }}
          onClick={() => navigate("/menu-management/variants/add")}
        >
          <i className="ti ti-circle-plus fs-16" />
          <span>Add Variation</span>
        </button>
      </div>

      {/* =========================================================
          FILTER BAR (Variation Name + Department/Group + Search + Show All)
      ========================================================= */}
      <div className="bg-light border rounded-3 p-3 p-md-4 mb-4">
        <div className="d-flex flex-wrap align-items-end gap-3">
          {/* Field 1: Variation Name */}
          <div>
            <label className="form-label fw-semibold text-dark small mb-2">
              Variation Name
            </label>
            <input
              type="text"
              className="form-control bg-white px-3"
              style={{ width: 250, height: 42 }}
              placeholder="Enter variation name..."
              value={variationNameInput}
              onChange={(e) => setVariationNameInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearchClick()}
            />
          </div>

          {/* Field 2: Department / Group Filter */}
          <div>
            <label className="form-label fw-semibold text-dark small mb-2">
              Department / Group
            </label>
            <select
              className="form-select bg-white px-3"
              style={{ width: 220, height: 42 }}
              value={departmentInput}
              onChange={(e) => setDepartmentInput(e.target.value)}
            >
              <option value="All">All</option>
              {departmentOptions.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          {/* Action Buttons: Search + Show All */}
          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              className="btn btn-outline-primary fw-semibold d-inline-flex align-items-center justify-content-center gap-2 px-4"
              style={{ height: 42, minWidth: 115 }}
              onClick={handleSearchClick}
            >
              <i className="ti ti-search fs-15" />
              <span>Search</span>
            </button>

            <button
              type="button"
              className="btn btn-white border text-dark fw-medium d-inline-flex align-items-center justify-content-center gap-2 px-4"
              style={{ height: 42, minWidth: 115 }}
              onClick={handleShowAllClick}
            >
              <i className="ti ti-list fs-15" />
              <span>Show All</span>
            </button>
          </div>
        </div>
      </div>

      {/* =========================================================
          HELPER NOTE + EXISTING PRIME DATA TABLE
      ========================================================= */}
      <p className="text-muted small mb-3">
        Note : Drag row to change order/rank of variations
      </p>

      <div className="table-responsive">
        <PrimeDataTable
          column={columns}
          data={filteredVariants}
          rows={rows}
          setRows={setRows}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          totalRecords={filteredVariants.length}
          dataKey="id"
        />
      </div>

      {filteredVariants.length === 0 && (
        <div className="text-center py-5 text-muted">
          <i className="ti ti-layers-off fs-30 d-block mb-2" />
          No variations found.
        </div>
      )}
    </div>
  );
};

export default MenuVariants;
