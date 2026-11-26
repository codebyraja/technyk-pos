import React, { useMemo } from "react";

import PrimeDataTable from "../../../../components/data-table";
import CommonSelect from "../../../../components/select/common-select";
import { useProductListPage } from "../../../../core/hooks/useItemMaster";

const STATUS_FILTER_OPTIONS = [
  { label: "All Statuses", value: "All" },
  { label: "Active", value: "Active" },
  { label: "Inactive", value: "Inactive" },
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

const MenuProducts = () => {
  const {
    items,
    filteredItems,
    groupList,
    dirtyIds,
    hasUnsavedChanges,
    loading,
    saving,
    selectedGroup,
    hideEmptyGroups,
    setHideEmptyGroups,
    searchQuery,
    statusFilter,
    currentPage,
    setCurrentPage,
    rows,
    setRows,
    handleFieldChange,
    handleStatusChange,
    handleSaveMenu,
    handleGroupSelect,
    handleSearchChange,
    handleStatusFilterChange,
    handleResetFilters,
    handleAdd,
    handleEdit,
    handleView,
  } = useProductListPage({
    basePath: "/menu-management/items",
    defaultPageSize: 500,
  });

  const columns = useMemo(
    () => [
      {
        header: "Item Name",
        field: "itemName",
        key: "itemName",
        sortable: true,
        body: (item) => (
          <div style={{ minWidth: 175 }}>
            <input
              type="text"
              className="form-control form-control-sm fw-semibold border-0 bg-light px-2 mb-1"
              style={{ height: 32 }}
              value={item.itemName}
              onChange={(e) =>
                handleFieldChange(item.id, "itemName", e.target.value)
              }
            />
            <small className="text-muted ps-2">{item.code || "—"}</small>
          </div>
        ),
      },
      {
        header: "Alias Code",
        field: "aliasCode",
        key: "aliasCode",
        sortable: true,
        body: (item) => (
          <input
            type="text"
            className="form-control form-control-sm border-0 bg-light px-2"
            style={{ width: 95, height: 32 }}
            placeholder="—"
            value={item.aliasCode}
            onChange={(e) =>
              handleFieldChange(item.id, "aliasCode", e.target.value)
            }
          />
        ),
      },
      {
        header: "Group / Sub Group",
        field: "groupName",
        key: "groupName",
        sortable: true,
        body: (item) => (
          <div>
            <span className="fw-medium text-dark">{item.groupName || "—"}</span>
            {item.subGroupName && (
              <small className="text-muted d-block">{item.subGroupName}</small>
            )}
          </div>
        ),
      },
      {
        header: "Unit",
        field: "unitName",
        key: "unitName",
        sortable: true,
        body: (item) => (
          <span className="badge bg-light text-dark border fw-medium">
            {item.unitName || "—"}
          </span>
        ),
      },
      {
        header: "Rate (₹)",
        field: "rate",
        key: "rate",
        sortable: true,
        body: (item) => (
          <input
            type="number"
            min="0"
            step="0.01"
            className="form-control form-control-sm fw-bold border-0 bg-light px-2"
            style={{ width: 95, height: 32 }}
            value={item.rate}
            onChange={(e) => handleFieldChange(item.id, "rate", e.target.value)}
          />
        ),
      },
      {
        header: "GST / HSN",
        field: "gstRate",
        key: "gstRate",
        sortable: true,
        body: (item) => (
          <div>
            <span className="fw-medium text-dark">{item.gstRate || "—"}</span>
            <small className="text-muted d-block">{item.hsnCode || "—"}</small>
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
            onClick={() => handleStatusChange(item)}
          >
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
              title="View Item"
              onClick={() => handleView(item.id)}
            >
              <i className="ti ti-eye" />
            </button>

            <button
              type="button"
              className="me-2 p-2 d-flex align-items-center border rounded bg-white"
              title="Edit Item"
              onClick={() => handleEdit(item.id)}
            >
              <i className="ti ti-edit" />
            </button>

            <button
              type="button"
              className="p-2 d-flex align-items-center border rounded bg-white"
              title={
                item.status === "Active" ? "Deactivate Item" : "Activate Item"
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
    ],
    [handleFieldChange, handleStatusChange, handleView, handleEdit],
  );

  return (
    <div className="d-flex flex-column flex-lg-row border rounded-3 bg-white overflow-hidden shadow-xs">
      {/* LEFT SIDEBAR: MENU GROUPS */}
      <div
        className="border-end p-3"
        style={{ width: 250, minWidth: 250, backgroundColor: "#fafbfc" }}
      >
        <div className="d-flex align-items-center justify-content-between mb-3">
          <h6 className="fw-bold text-dark mb-0">Groups</h6>
          <span className="badge bg-white text-dark border px-2 py-1">
            {items.length}
          </span>
        </div>

        <div className="d-flex align-items-center justify-content-between bg-white px-3 py-2 rounded-2 border mb-3">
          <span className="text-muted small fw-medium">Hide empty</span>
          <div className="form-check form-switch mb-0">
            <input
              className="form-check-input cursor-pointer"
              type="checkbox"
              checked={hideEmptyGroups}
              onChange={(e) => setHideEmptyGroups(e.target.checked)}
            />
          </div>
        </div>

        <ul className="list-unstyled mb-0 d-flex flex-column gap-1">
          <li>
            <button
              type="button"
              onClick={() => handleGroupSelect("All")}
              className={`w-100 d-flex align-items-center justify-content-between border-0 px-3 py-2 rounded-2 text-start transition-all ${
                selectedGroup === "All"
                  ? "bg-primary text-white fw-semibold shadow-xs"
                  : "bg-transparent text-dark hover-bg-light"
              }`}
              style={{ minHeight: 38 }}
            >
              <span>All Groups</span>
              <span
                className={`badge rounded-pill ${
                  selectedGroup === "All"
                    ? "bg-white text-primary"
                    : "bg-light text-muted border"
                }`}
              >
                {items.length}
              </span>
            </button>
          </li>

          {groupList
            .filter((g) => !hideEmptyGroups || g.count > 0)
            .map((group) => {
              const isActive = selectedGroup === group.name;
              return (
                <li key={group.name}>
                  <button
                    type="button"
                    onClick={() => handleGroupSelect(group.name)}
                    className={`w-100 d-flex align-items-center justify-content-between border-0 px-3 py-2 rounded-2 text-start transition-all ${
                      isActive
                        ? "bg-primary text-white fw-semibold shadow-xs"
                        : "bg-transparent text-dark hover-bg-light"
                    }`}
                    style={{ minHeight: 38 }}
                  >
                    <span className="text-truncate">{group.name}</span>
                    <span
                      className={`badge rounded-pill ${
                        isActive
                          ? "bg-white text-primary"
                          : "bg-light text-muted border"
                      }`}
                    >
                      {group.count}
                    </span>
                  </button>
                </li>
              );
            })}
        </ul>
      </div>

      {/* RIGHT SIDE: TOOLBAR & PRIME DATA TABLE */}
      <div className="flex-grow-1 p-3 p-md-4 overflow-hidden">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 pb-3 mb-3 border-bottom">
          <div className="d-flex flex-wrap align-items-center gap-2">
            {/* Search Input */}
            <div className="input-group" style={{ width: 250, height: 40 }}>
              <span className="input-group-text bg-white border-end-0 text-muted">
                <i className="ti ti-search fs-16" />
              </span>
              <input
                type="text"
                className="form-control border-start-0 ps-1"
                style={{ height: 40 }}
                placeholder="Search item, code, HSN..."
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="btn btn-white border border-start-0 text-muted px-2"
                  onClick={() => handleSearchChange("")}
                  title="Clear search"
                >
                  <i className="ti ti-x" />
                </button>
              )}
            </div>

            {/* Status Filter (CommonSelect) */}
            <div style={{ width: 165 }}>
              <CommonSelect
                value={statusFilter}
                options={STATUS_FILTER_OPTIONS}
                placeholder="All Statuses"
                onChange={(e) => handleStatusFilterChange(e?.value ?? "All")}
                className="w-100"
              />
            </div>

            {(searchQuery ||
              statusFilter !== "All" ||
              selectedGroup !== "All") && (
              <button
                type="button"
                className="btn btn-light border text-muted d-inline-flex align-items-center gap-1 px-3"
                style={{ height: 40 }}
                onClick={handleResetFilters}
              >
                <i className="ti ti-refresh fs-15" />
                <span>Reset</span>
              </button>
            )}
          </div>

          <div className="d-flex align-items-center gap-2">
            {hasUnsavedChanges && (
              <button
                type="button"
                className="btn btn-outline-success fw-semibold d-inline-flex align-items-center gap-2 px-3"
                style={{ height: 40 }}
                onClick={handleSaveMenu}
                disabled={saving}
              >
                <i className="ti ti-device-floppy fs-16" />
                <span>
                  {saving ? "Saving..." : `Save Changes (${dirtyIds.length})`}
                </span>
              </button>
            )}

            <button
              type="button"
              className="btn btn-primary fw-semibold d-inline-flex align-items-center gap-2 px-4 shadow-sm"
              style={{ height: 40 }}
              onClick={handleAdd}
            >
              <i className="ti ti-circle-plus fs-17" />
              <span>Add Item</span>
            </button>
          </div>
        </div>

        {loading && (
          <div className="text-center py-3">
            <span className="spinner-border spinner-border-sm me-2" />
            Loading menu items...
          </div>
        )}

        <div className="table-responsive">
          <PrimeDataTable
            column={columns}
            data={filteredItems}
            rows={rows}
            setRows={setRows}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            totalRecords={filteredItems.length}
            dataKey="id"
          />
        </div>

        {!loading && filteredItems.length === 0 && (
          <div className="text-center py-5 text-muted">
            <i className="ti ti-package-off fs-30 d-block mb-2" />
            No items found.
          </div>
        )}
      </div>
    </div>
  );
};

export default MenuProducts;
