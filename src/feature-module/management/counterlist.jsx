import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import CommonFooter from "../../components/footer/commonFooter";
import PrimeDataTable from "../../components/data-table";
import TableTopHead from "../../components/table-top-head";
import SearchFromApi from "../../components/data-table/search";

import useAppModal from "../../core/hooks/useAppModal";
import { MODAL_TYPES } from "../../routes/modal_root/modalTypes";

import { getCounterList, saveCounter } from "../../services/APIs/masterApi";

const CounterList = () => {
  const { openModal } = useAppModal();

  const [counters, setCounters] = useState([]);

  const [currentPage, setCurrentPage] = useState(1);
  const [rows, setRows] = useState(10);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [loading, setLoading] = useState(false);

  // Normalize API response
  const normalizeCounter = (item) => ({
    id: item.counterId ?? item.CounterId ?? item.id ?? item.Id,
    counterId: item.counterId ?? item.CounterId ?? item.id ?? item.Id,
    counterCode: item.counterCode ?? item.CounterCode ?? "",
    counterName: item.counterName ?? item.CounterName ?? "",
    counterType: item.counterType ?? item.CounterType ?? "",
    erpCode: item.erpCode ?? item.ERPCode ?? "",
    outletName: item.outletName ?? item.OutletName ?? "",
    deviceName: item.deviceName ?? item.DeviceName ?? "",
    assignedUser: item.assignedUser ?? item.AssignedUser ?? "",
    description: item.description ?? item.Description ?? "",
    displayOrder: item.displayOrder ?? item.DisplayOrder ?? 0,
    status: item.CounterStatus ?? item.Status ?? "Active",
  });

  // Extract list from API response
  const getResponseList = (response) => {
    let result = response?.data ?? response;

    if (result?.data !== undefined) {
      result = result.data;
    } else if (result?.Data !== undefined) {
      result = result.Data;
    }

    return Array.isArray(result) ? result : [];
  };

  // Get Counter List API
  const fetchCounterList = useCallback(async () => {
    try {
      setLoading(true);

      const payload = {
        Search: searchQuery.trim() || null,
        Status: statusFilter === "All" ? null : statusFilter,
      };

      const response = await getCounterList(payload);
      const list = getResponseList(response);

      setCounters(list.map(normalizeCounter));
      setCurrentPage(1);
    } catch (error) {
      console.error("Get Counter List Error:", error);

      setCounters([]);

      toast.error(
        error?.response?.data?.message ||
          error?.response?.data?.Message ||
          "Unable to load counter list",
      );
    } finally {
      setLoading(false);
    }
  }, [searchQuery, statusFilter]);

  // Load API on page load and filter changes
  useEffect(() => {
    fetchCounterList();
  }, [fetchCounterList]);

  // Local filtering
  const filteredCounters = useMemo(() => {
    return counters.filter((item) => {
      const search = searchQuery.toLowerCase();

      const matchesSearch =
        item.counterCode?.toLowerCase().includes(search) ||
        item.counterName?.toLowerCase().includes(search) ||
        item.outletName?.toLowerCase().includes(search) ||
        item.erpCode?.toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "All" || item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [counters, searchQuery, statusFilter]);

  const paginatedCounters = filteredCounters.slice(
    (currentPage - 1) * rows,
    currentPage * rows,
  );

  // Search
  const handleSearch = (value) => {
    setSearchQuery(value || "");
    setCurrentPage(1);
  };

  // Add / Edit / View Modal
  const openCounterModal = (mode, data = null) => {
    openModal(MODAL_TYPES.COUNTER, {
      mode,
      data,
      onSuccess: () => fetchCounterList(),
    });
  };

  // Status
  const getStatus = (status) => {
    return String(status).toLowerCase() === "active" ? "Active" : "Inactive";
  };

  // Update Counter Status API
  const handleStatusChange = async (counter) => {
    try {
      const newStatus =
        getStatus(counter.status) === "Active" ? "Inactive" : "Active";

      const payload = {
        CounterId: Number(counter.counterId),

        CounterCode: counter.counterCode || "",
        CounterName: counter.counterName || "",
        CounterType: counter.counterType || null,
        ERPCode: counter.erpCode || "",
        DeviceName: counter.deviceName || null,
        Description: counter.description || null,
        DisplayOrder: Number(counter.displayOrder || 0),

        CounterStatus: newStatus,
        CreatedBy: null,
      };

      const response = await saveCounter(payload);
      const result = response?.data ?? response;

      if (
        result?.success === false ||
        result?.Success === false ||
        result?.status === 0 ||
        result?.Status === 0
      ) {
        toast.error(
          result?.message ||
            result?.Message ||
            "Unable to update counter status",
        );
        return;
      }

      toast.success(`Counter ${newStatus.toLowerCase()} successfully`);

      fetchCounterList();
    } catch (error) {
      console.error("Update Counter Status Error:", error);

      toast.error(
        error?.response?.data?.message ||
          error?.response?.data?.Message ||
          "Unable to update counter status",
      );
    }
  };

  // Table Columns
  const columns = [
    {
      field: "counterCode",
      header: "Counter Code",
      key: "counterCode",
      sortable: true,
      body: (rowData) => (
        <span className="fw-semibold">{rowData.counterCode || "—"}</span>
      ),
    },
    {
      field: "counterName",
      header: "Counter Name",
      key: "counterName",
      sortable: true,
      body: (rowData) => (
        <div>
          <span className="fw-semibold d-block">
            {rowData.counterName || "—"}
          </span>
          <small className="text-muted">{rowData.counterType || "—"}</small>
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
    // {
    //   field: "outletName",
    //   header: "Outlet",
    //   key: "outletName",
    //   sortable: true,
    //   body: (rowData) => rowData.outletName || "—",
    // },
    {
      field: "deviceName",
      header: "Device Name",
      key: "deviceName",
      sortable: true,
      body: (rowData) => rowData.deviceName || "—",
    },
    {
      field: "assignedUser",
      header: "Assigned User",
      key: "assignedUser",
      sortable: true,
      body: (rowData) => rowData.assignedUser || "—",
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
            title="View Counter"
            onClick={() => openCounterModal("view", data)}
          >
            <i className="feather icon-eye" />
          </button>

          <button
            type="button"
            className="btn btn-sm btn-light me-2"
            title="Edit Counter"
            onClick={() => openCounterModal("edit", data)}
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
  const activeCount = counters.filter(
    (item) => getStatus(item.status) === "Active",
  ).length;

  const inactiveCount = counters.filter(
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
                <h4 className="fw-bold">Counter Master</h4>
                <h6>Manage outlet-wise POS billing counters</h6>
              </div>
            </div>

            <TableTopHead />

            <div className="page-btn">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => openCounterModal("add")}
              >
                <i className="ti ti-circle-plus me-1" />
                Add Counter
              </button>
            </div>
          </div>

          {/* Summary Cards */}
          <div className="row g-3 mb-4">
            {[
              {
                label: "Total Counters",
                count: counters.length,
                icon: "ti ti-device-desktop",
                color: "primary",
              },
              {
                label: "Active Counters",
                count: activeCount,
                icon: "ti ti-check",
                color: "success",
              },
              {
                label: "Inactive Counters",
                count: inactiveCount,
                icon: "ti ti-ban",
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

          {/* Counter Table */}
          <div className="card table-list-card">
            <div className="card-header d-flex align-items-center justify-content-between flex-wrap row-gap-3">
              <div>
                <h5 className="mb-1">Counter List</h5>
                <p className="text-muted mb-0">
                  View and manage your POS billing counters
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
                    <p className="text-muted mt-2 mb-0">Loading counters...</p>
                  </div>
                ) : (
                  <PrimeDataTable
                    column={columns}
                    data={paginatedCounters}
                    rows={rows}
                    setRows={(value) => {
                      setRows(value);
                      setCurrentPage(1);
                    }}
                    currentPage={currentPage}
                    setCurrentPage={setCurrentPage}
                    totalRecords={filteredCounters.length}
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

export default CounterList;
