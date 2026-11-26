import React, { useMemo } from "react";

import CommonFooter from "../../components/footer/commonFooter";
import PrimeDataTable from "../../components/data-table";
import TableTopHead from "../../components/table-top-head";
import SearchFromApi from "../../components/data-table/search";
import CommonSelect from "../../components/select/common-select";
import {
  OUTLET_STATUS_OPTIONS,
  useOutletListPage,
} from "../../core/hooks/useOutletMaster";
import PageHeader from "../../components/common/pageheader";

const STATUS_FILTER_OPTIONS = [
  { label: "All Status", value: "All" },
  ...OUTLET_STATUS_OPTIONS,
];

const OutletList = () => {
  const {
    outlets,
    loading,
    currentPage,
    setCurrentPage,
    rows,
    totalRecords,
    statusFilter,
    activeCount,
    inactiveCount,
    suspendedCount,
    handleSearch,
    handleStatusFilterChange,
    handleRowsChange,
    handleStatusChange,
    openOutletPage,
  } = useOutletListPage();

  const columns = useMemo(
    () => [
      {
        field: "outletCode",
        header: "Outlet Code",
        key: "outletCode",
        sortable: true,
        body: (rowData) => (
          <span className="fw-semibold">{rowData.outletCode || "—"}</span>
        ),
      },
      {
        field: "outletName",
        header: "Outlet Name",
        key: "outletName",
        sortable: true,
        body: (rowData) => (
          <div>
            <span className="fw-semibold d-block">
              {rowData.outletName || "—"}
            </span>
            <small className="text-muted">{rowData.outletType || "—"}</small>
          </div>
        ),
      },
      {
        field: "contactPerson",
        header: "Contact Person",
        key: "contactPerson",
        sortable: true,
        body: (rowData) => <span>{rowData.contactPerson || "—"}</span>,
      },
      {
        field: "mobileNumber",
        header: "Mobile Number",
        key: "mobileNumber",
        sortable: true,
        body: (rowData) => <span>{rowData.mobileNumber || "—"}</span>,
      },
      {
        field: "city",
        header: "City",
        key: "city",
        sortable: true,
        body: (rowData) => <span>{rowData.city || "—"}</span>,
      },
      {
        field: "gstin",
        header: "GSTIN",
        key: "gstin",
        sortable: false,
        body: (rowData) => <span>{rowData.gstin || "—"}</span>,
      },
      {
        field: "totalCounters",
        header: "Counters",
        key: "totalCounters",
        sortable: true,
        body: (rowData) => (
          <span className="badge bg-light text-dark border px-2 py-1">
            {rowData.totalCounters}
          </span>
        ),
      },
      {
        field: "status",
        header: "Status",
        key: "status",
        sortable: true,
        body: (rowData) => {
          const badgeClass =
            rowData.status === "Active"
              ? "bg-success"
              : rowData.status === "Suspended"
                ? "bg-warning text-dark"
                : "bg-secondary";

          return (
            <span className={`badge table-badge fw-medium fs-10 ${badgeClass}`}>
              {rowData.status}
            </span>
          );
        },
      },
      {
        header: "Actions",
        field: "actions",
        key: "actions",
        sortable: false,
        body: (data) => (
          <div className="edit-delete-action d-flex align-items-center">
            <button
              type="button"
              className="btn btn-sm btn-light me-2"
              title="View Outlet"
              onClick={() => openOutletPage("view", data)}
            >
              <i className="feather icon-eye" />
            </button>

            <button
              type="button"
              className="btn btn-sm btn-light me-2"
              title="Edit Outlet"
              onClick={() => openOutletPage("edit", data)}
            >
              <i className="feather icon-edit" />
            </button>

            <button
              type="button"
              className="btn btn-sm btn-light"
              title={data.status === "Active" ? "Deactivate" : "Activate"}
              onClick={() => handleStatusChange(data)}
            >
              <i
                className={`feather ${
                  data.status === "Active"
                    ? "icon-toggle-right"
                    : "icon-toggle-left"
                }`}
              />
            </button>
          </div>
        ),
      },
    ],
    [openOutletPage, handleStatusChange],
  );

  return (
    <div className="page-wrapper">
      <div className="content">
        {/* Page Header */}
        <PageHeader
          title="Outlet Master"
          description="Manage your restaurant outlets and branches"
          actions={[
            {
              key: "add",
              label: "Add Outlet",
              icon: "ti ti-circle-plus",
              className: "btn btn-primary",
              onClick: () => openOutletPage("add"),
            },
          ]}
        />

        {/* Summary Cards */}
        <div className="row g-3 mb-4">
          {[
            {
              label: "Total Outlets",
              count: totalRecords,
              icon: "ti ti-building-store",
              color: "primary",
            },
            {
              label: "Active (Current Page)",
              count: activeCount,
              icon: "ti ti-check",
              color: "success",
            },
            {
              label: "Inactive (Current Page)",
              count: inactiveCount,
              icon: "ti ti-ban",
              color: "secondary",
            },
            {
              label: "Suspended (Current Page)",
              count: suspendedCount,
              icon: "ti ti-alert-circle",
              color: "warning",
            },
          ].map((item) => (
            <div className="col-xl-3 col-sm-6 col-12" key={item.label}>
              <div className="card dash-widget mb-0 h-100">
                <div className="card-body">
                  <div className="d-flex align-items-center justify-content-between">
                    <div>
                      <span className="text-muted">{item.label}</span>
                      <h3 className="mb-0 mt-1">{item.count}</h3>
                    </div>

                    <span
                      className={`avatar avatar-lg bg-${item.color}-transparent`}
                    >
                      <i className={`${item.icon} fs-24`} />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Outlet Table */}
        <div className="card table-list-card">
          <div className="card-header d-flex align-items-center justify-content-between flex-wrap row-gap-3">
            <div>
              <h5 className="mb-1">Outlet List</h5>
              <p className="text-muted mb-0">
                View and manage your registered outlets
              </p>
            </div>

            <div className="d-flex align-items-center gap-2 flex-wrap">
              <div style={{ width: 165 }}>
                <CommonSelect
                  value={statusFilter}
                  options={STATUS_FILTER_OPTIONS}
                  placeholder="All Status"
                  onChange={(e) => handleStatusFilterChange(e?.value ?? "All")}
                  className="w-100"
                />
              </div>

              <SearchFromApi
                callback={handleSearch}
                rows={rows}
                setRows={handleRowsChange}
              />
            </div>
          </div>

          <div className="card-body">
            {loading && (
              <div className="text-center py-3">
                <span className="spinner-border spinner-border-sm me-2" />
                Loading outlets...
              </div>
            )}

            <div className="table-responsive">
              <PrimeDataTable
                column={columns}
                data={outlets}
                rows={rows}
                setRows={handleRowsChange}
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
                totalRecords={totalRecords}
                dataKey="id"
              />
            </div>
          </div>
        </div>
      </div>

      <CommonFooter />
    </div>
  );
};

export default OutletList;
