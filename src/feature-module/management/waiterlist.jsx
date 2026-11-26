import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import CommonFooter from "../../components/footer/commonFooter";
import PrimeDataTable from "../../components/data-table";
import TableTopHead from "../../components/table-top-head";
import SearchFromApi from "../../components/data-table/search";

import useAppModal from "../../core/hooks/useAppModal";
import { MODAL_TYPES } from "../../routes/modal_root/modalTypes";

import { getWaiterList, saveWaiter } from "../../services/APIs/masterApi";

const WaiterList = ({
  tenantId = "977BA7DE-31F1-41F7-9C4F-DD0561FD26CC",
  clientId = 1,
  outletId = 1,
  createdBy = null,
}) => {
  const { openModal } = useAppModal();

  const [waiters, setWaiters] = useState([]);

  const [currentPage, setCurrentPage] = useState(1);
  const [rows, setRows] = useState(10);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [loading, setLoading] = useState(false);

  // Normalize API response
  const normalizeWaiter = (item) => ({
    id: item.waiterId ?? item.WaiterId ?? item.id ?? item.Id,

    waiterId: item.waiterId ?? item.WaiterId ?? item.id ?? item.Id,

    waiterCode: item.waiterCode ?? item.WaiterCode ?? "",
    waiterName: item.waiterName ?? item.WaiterName ?? "",

    employeeCode: item.employeeCode ?? item.EmployeeCode ?? "",

    erpCode: item.erpCode ?? item.ERPCode ?? "",

    outletName: item.outletName ?? item.OutletName ?? "",

    mobileNumber: item.mobileNumber ?? item.MobileNumber ?? "",

    email: item.email ?? item.Email ?? "",

    description: item.description ?? item.Description ?? "",

    assignedTables:
      item.assignedTables ??
      item.AssignedTables ??
      item.totalAssignedTables ??
      item.TotalAssignedTables ??
      0,

    status: item.status ?? item.Status ?? "Active",
  });

  // Extract list from API response
  const getResponseList = (response) => {
    let result = response?.data ?? response;

    if (result?.data !== undefined) {
      result = result.data;
    } else if (result?.Data !== undefined) {
      result = result.Data;
    }

    if (Array.isArray(result)) {
      return result;
    }

    return [];
  };

  // Get Waiter List API
  const fetchWaiterList = useCallback(async () => {
    if (!tenantId || !clientId || !outletId) {
      setWaiters([]);
      return;
    }

    try {
      setLoading(true);

      const payload = {
        TenantId: tenantId,
        ClientId: Number(clientId),
        OutletId: Number(outletId),
        Search: searchQuery.trim() || null,
        Status: statusFilter === "All" ? null : statusFilter,
      };

      const response = await getWaiterList(payload);

      const list = getResponseList(response);

      setWaiters(list.map(normalizeWaiter));
      setCurrentPage(1);
    } catch (error) {
      console.error("Get Waiter List Error:", error);

      setWaiters([]);

      toast.error(
        error?.response?.data?.message ||
          error?.response?.data?.Message ||
          "Unable to load waiter list",
      );
    } finally {
      setLoading(false);
    }
  }, [tenantId, clientId, outletId, searchQuery, statusFilter]);

  // Load API on page load and filter changes
  useEffect(() => {
    fetchWaiterList();
  }, [fetchWaiterList]);

  // Local filtering
  const filteredWaiters = useMemo(() => {
    return waiters.filter((item) => {
      const search = searchQuery.toLowerCase();

      const matchesSearch =
        item.waiterCode?.toLowerCase().includes(search) ||
        item.waiterName?.toLowerCase().includes(search) ||
        item.outletName?.toLowerCase().includes(search) ||
        item.erpCode?.toLowerCase().includes(search) ||
        item.mobileNumber?.toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "All" || item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [waiters, searchQuery, statusFilter]);

  const paginatedWaiters = filteredWaiters.slice(
    (currentPage - 1) * rows,
    currentPage * rows,
  );

  // Search
  const handleSearch = (value) => {
    setSearchQuery(value || "");
    setCurrentPage(1);
  };

  // Add / Edit / View Modal
  const openWaiterModal = (mode, data = null) => {
    openModal(MODAL_TYPES.WAITER, {
      mode,
      data,
      onSuccess: () => {
        toast.success("Waiter saved successfully");
        fetchWaiterList();
      },
    });
  };

  // Status
  const getStatus = (status) => {
    return String(status).toLowerCase() === "active" ? "Active" : "Inactive";
  };

  // Update Waiter Status API
  const handleStatusChange = async (waiter) => {
    try {
      const newStatus =
        getStatus(waiter.status) === "Active" ? "Inactive" : "Active";

      const payload = {
        WaiterId: Number(waiter.waiterId),
        TenantId: tenantId,
        ClientId: Number(clientId),
        OutletId: Number(outletId),

        WaiterCode: waiter.waiterCode || "",
        WaiterName: waiter.waiterName || "",

        MobileNumber: waiter.mobileNumber || null,
        Email: waiter.email || null,
        Description: waiter.description || null,

        Status: newStatus,
        CreatedBy: createdBy ? Number(createdBy) : null,
      };

      const response = await saveWaiter(payload);

      const result = response?.data ?? response;

      if (result?.success === false || result?.Success === false) {
        toast.error(
          result?.message ||
            result?.Message ||
            "Unable to update waiter status",
        );
        return;
      }

      toast.success(`Waiter ${newStatus.toLowerCase()} successfully`);

      fetchWaiterList();
    } catch (error) {
      console.error("Update Waiter Status Error:", error);

      toast.error(
        error?.response?.data?.message ||
          error?.response?.data?.Message ||
          "Unable to update waiter status",
      );
    }
  };

  // Table Columns
  const columns = [
    {
      field: "waiterCode",
      header: "Waiter Code",
      key: "waiterCode",
      sortable: true,
      body: (rowData) => (
        <span className="fw-semibold">{rowData.waiterCode || "—"}</span>
      ),
    },
    {
      field: "waiterName",
      header: "Waiter Name",
      key: "waiterName",
      sortable: true,
      body: (rowData) => (
        <div>
          <span className="fw-semibold d-block">
            {rowData.waiterName || "—"}
          </span>
          <small className="text-muted">{rowData.employeeCode || ""}</small>
        </div>
      ),
    },
    {
      field: "erpCode",
      header: "ERP Code",
      key: "erpCode",
      sortable: true,
      body: (rowData) => rowData.erpCode || "—",
    },
    {
      field: "outletName",
      header: "Outlet",
      key: "outletName",
      sortable: true,
      body: (rowData) => rowData.outletName || "—",
    },
    {
      field: "mobileNumber",
      header: "Mobile Number",
      key: "mobileNumber",
      sortable: true,
      body: (rowData) => rowData.mobileNumber || "—",
    },
    {
      field: "email",
      header: "Email",
      key: "email",
      sortable: true,
      body: (rowData) => rowData.email || "—",
    },
    {
      field: "assignedTables",
      header: "Assigned Tables",
      key: "assignedTables",
      sortable: true,
      body: (rowData) => (
        <span className="badge bg-light text-dark border px-2 py-1">
          <i className="ti ti-layout-grid me-1" />
          {rowData.assignedTables || 0}
        </span>
      ),
    },
    {
      field: "status",
      header: "Status",
      key: "status",
      sortable: true,
      body: (rowData) => {
        const status = getStatus(rowData.status);

        return (
          <span
            className={`badge table-badge fw-medium fs-10 ${
              status === "Active" ? "bg-success" : "bg-secondary"
            }`}
          >
            {status}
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
            title="View Waiter"
            onClick={() => openWaiterModal("view", data)}
          >
            <i className="feather icon-eye" />
          </button>

          <button
            type="button"
            className="btn btn-sm btn-light me-2"
            title="Edit Waiter"
            onClick={() => openWaiterModal("edit", data)}
          >
            <i className="feather icon-edit" />
          </button>

          <button
            type="button"
            className="btn btn-sm btn-light"
            title={
              getStatus(data.status) === "Active" ? "Deactivate" : "Activate"
            }
            onClick={() => handleStatusChange(data)}
          >
            <i
              className={`feather ${
                getStatus(data.status) === "Active"
                  ? "icon-toggle-right"
                  : "icon-toggle-left"
              }`}
            />
          </button>
        </div>
      ),
    },
  ];

  // Summary
  const activeCount = waiters.filter(
    (item) => getStatus(item.status) === "Active",
  ).length;

  const inactiveCount = waiters.filter(
    (item) => getStatus(item.status) === "Inactive",
  ).length;

  return (
    <>
      <div className="page-wrapper">
        <div className="content">
          {/* Page Header */}
          <div className="page-header">
            <div className="add-item d-flex">
              <div className="page-title">
                <h4 className="fw-bold">Waiter Master</h4>
                <h6>Manage restaurant waiters and their assignments</h6>
              </div>
            </div>

            <TableTopHead />

            <div className="page-btn">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => openWaiterModal("add")}
              >
                <i className="ti ti-circle-plus me-1" />
                Add Waiter
              </button>
            </div>
          </div>

          {/* Summary Cards */}
          <div className="row g-3 mb-4">
            {[
              {
                label: "Total Waiters",
                count: waiters.length,
                icon: "ti ti-users",
                color: "primary",
              },
              {
                label: "Active Waiters",
                count: activeCount,
                icon: "ti ti-user-check",
                color: "success",
              },
              {
                label: "Inactive Waiters",
                count: inactiveCount,
                icon: "ti ti-user-x",
                color: "secondary",
              },
            ].map((item) => (
              <div className="col-xl-4 col-sm-6 col-12" key={item.label}>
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

          {/* Waiter Table */}
          <div className="card table-list-card">
            <div className="card-header d-flex align-items-center justify-content-between flex-wrap row-gap-3">
              <div>
                <h5 className="mb-1">Waiter List</h5>
                <p className="text-muted mb-0">
                  View and manage your restaurant waiters
                </p>
              </div>

              <div className="d-flex align-items-center gap-2 flex-wrap">
                <select
                  className="form-select"
                  style={{ width: "150px" }}
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                >
                  <option value="All">All Status</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>

                <SearchFromApi
                  callback={handleSearch}
                  rows={rows}
                  setRows={(value) => {
                    setRows(value);
                    setCurrentPage(1);
                  }}
                />
              </div>
            </div>

            <div className="card-body">
              <div className="table-responsive">
                {loading ? (
                  <div className="text-center py-4">
                    <div className="spinner-border text-primary" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                    <p className="text-muted mt-2 mb-0">Loading waiters...</p>
                  </div>
                ) : (
                  <PrimeDataTable
                    column={columns}
                    data={paginatedWaiters}
                    rows={rows}
                    setRows={(value) => {
                      setRows(value);
                      setCurrentPage(1);
                    }}
                    currentPage={currentPage}
                    setCurrentPage={setCurrentPage}
                    totalRecords={filteredWaiters.length}
                    dataKey="id"
                  />
                )}
              </div>
            </div>
          </div>
        </div>

        <CommonFooter />
      </div>
    </>
  );
};

export default WaiterList;
