import React, { useMemo } from "react";

import PrimeDataTable from "../../components/data-table";
import TableTopHead from "../../components/table-top-head";
import SearchFromApi from "../../components/data-table/search";
import { useUsersListPage } from "../../core/hooks/useUserManagement";
import PageHeader from "../../components/common/pageheader";

const UsersList = ({ tenantId, clientId }) => {
  const {
    users,
    filteredUsers,
    roles,
    activeCount,
    inactiveCount,
    currentPage,
    setCurrentPage,
    rows,
    setRows,
    handleRowsChange,
    statusFilter,
    handleStatusFilterChange,
    roleFilter,
    handleRoleFilterChange,
    handleSearch,
    loading,
    handleAddUser,
    handleEditUser,
    handleViewUser,
    handleStatusToggle,
  } = useUsersListPage({ tenantId, clientId });

  const columns = useMemo(
    () => [
      {
        header: "Staff User",
        field: "fullName",
        key: "fullName",
        sortable: true,
        body: (data) => (
          <div className="d-flex align-items-center gap-2">
            {data.imagePath ? (
              <img
                src={data.imagePath}
                alt={data.fullName}
                className="rounded-circle border flex-shrink-0"
                style={{ width: 38, height: 38, objectFit: "cover" }}
              />
            ) : (
              <span
                className="rounded-circle bg-soft-primary text-primary fw-bold d-flex align-items-center justify-content-center flex-shrink-0"
                style={{ width: 38, height: 38, fontSize: 13 }}
              >
                {(data.fullName || "U").slice(0, 2).toUpperCase()}
              </span>
            )}
            <div>
              <span className="fw-semibold text-dark d-block">
                {data.fullName || "—"}
              </span>
              <small className="text-muted">@{data.username || "—"}</small>
            </div>
          </div>
        ),
      },
      {
        header: "Role",
        field: "roleName",
        key: "roleName",
        sortable: true,
        body: (data) => (
          <span className="badge bg-soft-info text-info border border-info border-opacity-25 px-2 py-1 fw-semibold">
            <i className="ti ti-shield-check me-1" />
            {data.roleName || "—"}
          </span>
        ),
      },
      {
        header: "Contact",
        field: "mobileNumber",
        key: "mobileNumber",
        sortable: true,
        body: (data) => (
          <div>
            <span className="d-block text-dark">
              {data.mobileNumber || "—"}
            </span>
            {data.email && (
              <small className="text-muted d-block">{data.email}</small>
            )}
          </div>
        ),
      },
      {
        header: "Branch / Outlet Access",
        field: "isAllOutlets",
        key: "isAllOutlets",
        sortable: false,
        body: (data) => {
          if (data.isAllOutlets) {
            return (
              <span className="badge bg-soft-success text-success border border-success border-opacity-25 px-2 py-1 fw-semibold">
                <i className="ti ti-building-store me-1" />
                All Outlets
              </span>
            );
          }

          const names = data.assignedOutletNames || [];
          const count =
            names.length || (data.assignedOutletIds || []).length || 0;

          if (count === 0) {
            return <span className="text-muted small">No Outlet Assigned</span>;
          }

          return (
            <div className="d-flex flex-wrap align-items-center gap-1">
              {names.slice(0, 2).map((name, idx) => (
                <span
                  key={idx}
                  className="badge bg-light text-dark border fw-medium"
                >
                  {name}
                </span>
              ))}
              {count > 2 && (
                <span className="badge bg-soft-primary text-primary">
                  +{count - 2} more
                </span>
              )}
            </div>
          );
        },
      },
      {
        header: "POS PIN",
        field: "posPin",
        key: "posPin",
        sortable: false,
        body: (data) =>
          data.posPin ? (
            <span className="badge bg-light text-dark border fw-semibold">
              ••••
            </span>
          ) : (
            <span className="text-muted">—</span>
          ),
      },
      {
        header: "Status",
        field: "status",
        key: "status",
        sortable: true,
        body: (data) => (
          <span
            className={`badge ${
              data.status === "Active" ? "bg-success" : "bg-secondary"
            }`}
          >
            {data.status || "—"}
          </span>
        ),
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
              title="View User"
              onClick={() => handleViewUser(data)}
            >
              <i className="feather icon-eye" />
            </button>

            <button
              type="button"
              className="btn btn-sm btn-light me-2"
              title="Edit User"
              onClick={() => handleEditUser(data)}
            >
              <i className="feather icon-edit" />
            </button>

            <button
              type="button"
              className="btn btn-sm btn-light"
              title={data.status === "Active" ? "Deactivate" : "Activate"}
              onClick={() => handleStatusToggle(data)}
            >
              <i
                className={`feather ${
                  data.status === "Active"
                    ? "icon-toggle-right text-success"
                    : "icon-toggle-left text-muted"
                }`}
              />
            </button>
          </div>
        ),
      },
    ],
    [handleViewUser, handleEditUser, handleStatusToggle],
  );

  return (
    <div className="page-wrapper">
      <div className="content">
        {/* PAGE HEADER */}
        <PageHeader
          title="Users & Staff Management"
          description="Manage staff logins, roles, POS PINs, and outlet access"
          actions={[
            {
              key: "add",
              label: "Add User",
              icon: "ti ti-circle-plus",
              className: "btn btn-primary",
              onClick: handleAddUser,
            },
          ]}
        />

        {/* SUMMARY WIDGET CARDS */}
        <div className="row g-3 mb-4">
          {[
            {
              label: "Total Staff Users",
              count: users.length,
              icon: "ti ti-users",
              color: "primary",
            },
            {
              label: "Active Users",
              count: activeCount,
              icon: "ti ti-user-check",
              color: "success",
            },
            {
              label: "Inactive Users",
              count: inactiveCount,
              icon: "ti ti-user-off",
              color: "secondary",
            },
          ].map((item) => (
            <div className="col-xl-4 col-sm-6 col-12" key={item.label}>
              <div className="card dash-widget mb-0 h-100">
                <div className="card-body">
                  <div className="d-flex align-items-center justify-content-between">
                    <div>
                      <span className="text-muted">{item.label}</span>
                      <h3 className="mb-0 mt-1 fw-bold">{item.count}</h3>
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

        {/* USERS TABLE CARD */}
        <div className="card table-list-card">
          <div className="card-header d-flex align-items-center justify-content-between flex-wrap row-gap-3">
            <div>
              <h5 className="mb-0 fw-bold">Staff Users List</h5>
              <p className="text-muted small mb-0">
                View and manage user accounts and assigned branches
              </p>
            </div>

            <div className="d-flex align-items-center gap-2 flex-wrap">
              {/* Role Filter */}
              <select
                className="form-select"
                style={{ width: "165px", height: 40 }}
                value={roleFilter}
                onChange={(e) => handleRoleFilterChange(e.target.value)}
              >
                <option value="All">All Roles</option>
                {roles.map((r) => (
                  <option key={r.roleId} value={r.roleId}>
                    {r.roleName}
                  </option>
                ))}
              </select>

              {/* Status Filter */}
              <select
                className="form-select"
                style={{ width: "145px", height: 40 }}
                value={statusFilter}
                onChange={(e) => handleStatusFilterChange(e.target.value)}
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>

              {/* Search Box */}
              <SearchFromApi
                callback={handleSearch}
                rows={rows}
                setRows={handleRowsChange}
              />
            </div>
          </div>

          <div className="card-body">
            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
                <p className="text-muted mt-2 mb-0">Loading staff users...</p>
              </div>
            ) : (
              <div className="table-responsive">
                <PrimeDataTable
                  column={columns}
                  data={filteredUsers}
                  searchQuery={undefined}
                  rows={rows}
                  setRows={setRows}
                  currentPage={currentPage}
                  setCurrentPage={setCurrentPage}
                  totalRecords={filteredUsers.length}
                  dataKey="userId"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UsersList;
