import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import PrimeDataTable from "../../../../components/data-table";

// --------------------------------------------------
// DEMO MENU DISCOUNTS DATA
// --------------------------------------------------
const initialMenuDiscounts = [
  {
    id: 1,
    discountName: "Happy Hours 15%",
    discountCode: "HAPPY15",
    discountType: "Percentage",
    discountValue: 15,
    maxDiscountAmount: 200,
    minOrderAmount: 300,
    applicableOn: "Beverages, Snacks",
    orderTypes: "Dine-In, Takeaway",
    status: "Active",
    modifiedAt: "25 Apr 2024",
  },
  {
    id: 2,
    discountName: "Flat ₹100 Off",
    discountCode: "SAVE100",
    discountType: "Flat Amount",
    discountValue: 100,
    maxDiscountAmount: 100,
    minOrderAmount: 599,
    applicableOn: "All Items",
    orderTypes: "Dine-In, Takeaway, Delivery",
    status: "Active",
    modifiedAt: "11 Jul 2024",
  },
  {
    id: 3,
    discountName: "Staff Meal Discount",
    discountCode: "STAFF50",
    discountType: "Percentage",
    discountValue: 50,
    maxDiscountAmount: 300,
    minOrderAmount: 0,
    applicableOn: "Food Menu",
    orderTypes: "Dine-In",
    status: "Active",
    modifiedAt: "22 Mar 2024",
  },
  {
    id: 4,
    discountName: "Weekend Combo 20%",
    discountCode: "WKND20",
    discountType: "Percentage",
    discountValue: 20,
    maxDiscountAmount: 250,
    minOrderAmount: 750,
    applicableOn: "Main Course",
    orderTypes: "Delivery",
    status: "Inactive",
    modifiedAt: "15 Aug 2024",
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

const MenuDiscounts = () => {
  const navigate = useNavigate();

  const [discounts, setDiscounts] = useState(initialMenuDiscounts);

  // Filter Draft States
  const [discountNameInput, setDiscountNameInput] = useState("");
  const [discountTypeInput, setDiscountTypeInput] = useState("All");

  // Applied Filter States (Triggered on Search click)
  const [appliedName, setAppliedName] = useState("");
  const [appliedType, setAppliedType] = useState("All");

  const [currentPage, setCurrentPage] = useState(1);
  const [rows, setRows] = useState(10);

  // --------------------------------------------------
  // DYNAMIC DISCOUNT TYPE OPTIONS
  // --------------------------------------------------
  const discountTypeOptions = useMemo(() => {
    return [
      ...new Set(discounts.map((d) => d.discountType).filter(Boolean)),
    ].sort();
  }, [discounts]);

  // --------------------------------------------------
  // SEARCH, SHOW ALL & STATUS HANDLERS
  // --------------------------------------------------
  const handleSearchClick = () => {
    setAppliedName(discountNameInput.trim().toLowerCase());
    setAppliedType(discountTypeInput);
    setCurrentPage(1);
  };

  const handleShowAllClick = () => {
    setDiscountNameInput("");
    setDiscountTypeInput("All");
    setAppliedName("");
    setAppliedType("All");
    setCurrentPage(1);
  };

  const handleToggleStatus = (id) => {
    setDiscounts((prev) =>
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

  const handleDeleteDiscount = (id) => {
    setDiscounts((prev) => prev.filter((item) => item.id !== id));
  };

  // --------------------------------------------------
  // FILTERED DISCOUNTS
  // --------------------------------------------------
  const filteredDiscounts = useMemo(() => {
    return discounts.filter((item) => {
      const matchesName =
        !appliedName ||
        item.discountName.toLowerCase().includes(appliedName) ||
        item.discountCode.toLowerCase().includes(appliedName);

      const matchesType =
        appliedType === "All" || item.discountType === appliedType;

      return matchesName && matchesType;
    });
  }, [discounts, appliedName, appliedType]);

  // --------------------------------------------------
  // PRIME DATA TABLE COLUMNS
  // --------------------------------------------------
  const columns = [
    {
      header: "Discount Name",
      field: "discountName",
      key: "discountName",
      sortable: true,
      body: (item) => (
        <div>
          <span className="fw-semibold text-dark d-block">
            {item.discountName}
          </span>
          <small className="text-muted">{item.discountCode || "—"}</small>
        </div>
      ),
    },
    {
      header: "Type",
      field: "discountType",
      key: "discountType",
      sortable: true,
      body: (item) => (
        <span className="badge bg-light text-dark border px-2 py-1 fw-medium">
          {item.discountType || "—"}
        </span>
      ),
    },
    {
      header: "Discount Value",
      field: "discountValue",
      key: "discountValue",
      sortable: true,
      body: (item) => (
        <span className="fw-bold text-dark">
          {item.discountType === "Percentage"
            ? `${item.discountValue}%`
            : `₹${item.discountValue}`}
        </span>
      ),
    },
    {
      header: "Min Order / Max Cap",
      field: "minOrderAmount",
      key: "minOrderAmount",
      sortable: false,
      body: (item) => (
        <div className="small">
          <span className="text-dark d-block">
            Min:{" "}
            {item.minOrderAmount > 0 ? `₹${item.minOrderAmount}` : "No Min"}
          </span>
          <span className="text-muted">
            Max:{" "}
            {item.maxDiscountAmount > 0
              ? `₹${item.maxDiscountAmount}`
              : "Unlimited"}
          </span>
        </div>
      ),
    },
    {
      header: "Applicable On",
      field: "applicableOn",
      key: "applicableOn",
      sortable: false,
      body: (item) => (
        <div>
          <span className="text-dark small d-block">
            {item.applicableOn || "All Items"}
          </span>
          <small className="text-muted">{item.orderTypes || "All"}</small>
        </div>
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
            title="Edit Discount"
            onClick={() =>
              navigate(`/menu-management/discounts/edit/${item.id}`)
            }
          >
            <i className="ti ti-pencil" />
          </button>

          <button
            type="button"
            className="p-2 d-flex align-items-center border rounded bg-white text-danger"
            title="Delete Discount"
            onClick={() => handleDeleteDiscount(item.id)}
          >
            <i className="ti ti-trash" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="bg-white p-2 p-md-3">
      {/* =========================================================
          TOP HEADER BAR + ADD DISCOUNT BUTTON
      ========================================================= */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 border-bottom pb-3 mb-4">
        <div>
          <h5 className="fw-bold text-dark mb-1">Menu Discounts & Offers</h5>
          <p className="text-muted small mb-0">
            Manage percentage discounts, flat bill offers, and category-wise
            rules
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary fw-semibold d-inline-flex align-items-center justify-content-center gap-2 px-4 shadow-sm"
          style={{ height: 42, minWidth: 155 }}
          onClick={() => navigate("/menu-management/discounts/add")}
        >
          <i className="ti ti-circle-plus fs-16" />
          <span>Add Discount</span>
        </button>
      </div>

      {/* =========================================================
          FILTER BAR (Discount Name + Type + Search + Show All)
      ========================================================= */}
      <div className="bg-light border rounded-3 p-3 p-md-4 mb-4">
        <div className="d-flex flex-wrap align-items-end gap-3">
          {/* Field 1: Discount Name */}
          <div>
            <label className="form-label fw-semibold text-dark small mb-2">
              Discount Name / Code
            </label>
            <input
              type="text"
              className="form-control bg-white px-3"
              style={{ width: 250, height: 42 }}
              placeholder="Enter discount name or code..."
              value={discountNameInput}
              onChange={(e) => setDiscountNameInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearchClick()}
            />
          </div>

          {/* Field 2: Discount Type */}
          <div>
            <label className="form-label fw-semibold text-dark small mb-2">
              Discount Type
            </label>
            <select
              className="form-select bg-white px-3"
              style={{ width: 200, height: 42 }}
              value={discountTypeInput}
              onChange={(e) => setDiscountTypeInput(e.target.value)}
            >
              <option value="All">All Types</option>
              {discountTypeOptions.map((type) => (
                <option key={type} value={type}>
                  {type}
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
          EXISTING PRIME DATA TABLE
      ========================================================= */}
      <div className="table-responsive">
        <PrimeDataTable
          column={columns}
          data={filteredDiscounts}
          rows={rows}
          setRows={setRows}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          totalRecords={filteredDiscounts.length}
          dataKey="id"
        />
      </div>

      {filteredDiscounts.length === 0 && (
        <div className="text-center py-5 text-muted">
          <i className="ti ti-discount-off fs-30 d-block mb-2" />
          No discounts found.
        </div>
      )}
    </div>
  );
};

export default MenuDiscounts;
