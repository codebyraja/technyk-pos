import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import CommonFooter from "../../components/footer/commonFooter";
import PrimeDataTable from "../../components/data-table";
import TableTopHead from "../../components/table-top-head";
import SearchFromApi from "../../components/data-table/search";

import useAppModal from "../../core/hooks/useAppModal";
import { MODAL_TYPES } from "../../routes/modal_root/modalTypes";

import { getTableList, saveTable } from "../../services/APIs/masterApi";

const TableList = () => {
  const { openModal } = useAppModal();

  const [tables, setTables] = useState([]);

  const [currentPage, setCurrentPage] = useState(1);
  const [rows, setRows] = useState(10);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [loading, setLoading] = useState(false);

  // Normalize API response
  // Normalize API response
  const normalizeTable = (item = {}) => ({
    id: item.tableId ?? item.TableId ?? item.id ?? item.Id ?? 0,

    tableId: item.tableId ?? item.TableId ?? item.id ?? item.Id ?? 0,

    tableCode: item.tableCode ?? item.TableCode ?? "",

    tableName: item.tableName ?? item.TableName ?? "",

    // ERP Code
    erpCode: item.erpCode ?? item.ERPCode ?? "",

    // Seating Capacity
    capacity:
      item.seatingCapacity ??
      item.SeatingCapacity ??
      item.capacity ??
      item.Capacity ??
      0,

    description: item.description ?? item.Description ?? "",
    displayOrder: item.displayOrder ?? item.DisplayOrder ?? 0,
    status: item.status ?? item.Status ?? "Active",

    // Additional UI fields
    outletName: item.outletName ?? item.OutletName ?? "",
    locationName: item.locationName ?? item.LocationName ?? "",
    tableType: item.tableType ?? item.TableType ?? "",
  });

  // Extract list from API response
  const getResponseList = (response) => {
    let result = response?.data ?? response;

    console.log("result", result);
    // Handle nested response
    if (result?.data !== undefined) {
      result = result.data;
    } else if (result?.Data !== undefined) {
      result = result.Data;
    }

    // Handle common list property names
    if (!Array.isArray(result)) {
      result =
        result?.items ??
        result?.Items ??
        result?.list ??
        result?.List ??
        result?.result ??
        result?.Result ??
        [];
    }

    return Array.isArray(result) ? result.map(normalizeTable) : [];
  };

  // Get Table List API
  const fetchTableList = useCallback(async () => {
    try {
      setLoading(true);

      const payload = {
        Search: searchQuery.trim() || null,
        Status: statusFilter === "All" ? null : statusFilter,
      };

      const response = await getTableList(payload);

      const list = getResponseList(response);

      setTables(list.map(normalizeTable));
      setCurrentPage(1);
    } catch (error) {
      console.error("Get Table List Error:", error);

      setTables([]);

      toast.error(
        error?.response?.data?.message ||
          error?.response?.data?.Message ||
          "Unable to load table list",
      );
    } finally {
      setLoading(false);
    }
  }, [searchQuery, statusFilter]);

  // Load API on page load and filter changes
  useEffect(() => {
    fetchTableList();
  }, [fetchTableList]);

  // Local filtering (also supports fields not returned by the API)
  const filteredTables = useMemo(() => {
    return tables.filter((item) => {
      const search = searchQuery.toLowerCase();

      const matchesSearch =
        item.tableCode?.toLowerCase().includes(search) ||
        item.tableName?.toLowerCase().includes(search) ||
        item.outletName?.toLowerCase().includes(search) ||
        item.locationName?.toLowerCase().includes(search) ||
        item.erpCode?.toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "All" || item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [tables, searchQuery, statusFilter]);

  const paginatedTables = filteredTables.slice(
    (currentPage - 1) * rows,
    currentPage * rows,
  );

  // Search
  const handleSearch = (value) => {
    setSearchQuery(value || "");
    setCurrentPage(1);
  };

  // Add / Edit / View Modal
  const openTableModal = (mode, data = null) => {
    openModal(MODAL_TYPES.TABLE, {
      mode,
      data,
      onSuccess: () => fetchTableList(),
    });
  };

  // Status
  const getStatus = (status) => {
    return String(status).toLowerCase() === "active" ? "Active" : "Inactive";
  };

  // Update status using SaveTable API
  const handleStatusChange = async (table) => {
    try {
      const newStatus =
        getStatus(table.status) === "Active" ? "Inactive" : "Active";

      const payload = {
        TableId: Number(table.tableId),
        TenantId: tenantId,
        ClientId: Number(clientId),
        OutletId: Number(outletId),

        TableCode: table.tableCode || "",
        TableName: table.tableName || "",
        SeatingCapacity: Number(table.capacity || 0),

        Description: table.description || null,
        DisplayOrder: Number(table.displayOrder || 0),

        Status: newStatus,
        CreatedBy: createdBy ? Number(createdBy) : null,
      };

      const response = await saveTable(payload);

      const result = response?.data ?? response;

      if (result?.success === false || result?.Success === false) {
        toast.error(
          result?.message || result?.Message || "Unable to update table status",
        );
        return;
      }

      toast.success(`Table ${newStatus.toLowerCase()} successfully`);

      fetchTableList();
    } catch (error) {
      console.error("Update Table Status Error:", error);

      toast.error(
        error?.response?.data?.message ||
          error?.response?.data?.Message ||
          "Unable to update table status",
      );
    }
  };

  // Table Columns
  const columns = [
    {
      field: "tableCode",
      header: "Table Code",
      key: "tableCode",
      sortable: true,
      body: (rowData) => (
        <span className="fw-semibold">{rowData.tableCode || "—"}</span>
      ),
    },
    {
      field: "tableName",
      header: "Table Name",
      key: "tableName",
      sortable: true,
      body: (rowData) => (
        <span className="fw-semibold">{rowData.tableName || "—"}</span>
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
      field: "locationName",
      header: "Location",
      key: "locationName",
      sortable: true,
      body: (rowData) => (
        <span>
          <i className="ti ti-map-pin me-1 text-muted" />
          {rowData.locationName || "—"}
        </span>
      ),
    },
    {
      field: "capacity",
      header: "Seating Capacity",
      key: "capacity",
      sortable: true,
      body: (rowData) => (
        <span className="badge bg-light text-dark border px-2 py-1">
          <i className="ti ti-users me-1" />
          {rowData.capacity || 0} Seats
        </span>
      ),
    },
    // {
    //   field: "tableType",
    //   header: "Table Type",
    //   key: "tableType",
    //   sortable: true,
    //   body: (rowData) => <span>{rowData.tableType || "—"}</span>,
    // },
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
            title="View Table"
            onClick={() => openTableModal("view", data)}
          >
            <i className="feather icon-eye" />
          </button>

          <button
            type="button"
            className="btn btn-sm btn-light me-2"
            title="Edit Table"
            onClick={() => openTableModal("edit", data)}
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
  const activeCount = tables.filter(
    (item) => getStatus(item.status) === "Active",
  ).length;

  const inactiveCount = tables.filter(
    (item) => getStatus(item.status) === "Inactive",
  ).length;

  const totalSeats = tables.reduce(
    (total, item) => total + Number(item.capacity || 0),
    0,
  );

  return (
    <>
      <div className="page-wrapper">
        <div className="content">
          {/* Page Header */}
          <div className="page-header">
            <div className="add-item d-flex">
              <div className="page-title">
                <h4 className="fw-bold">Table Master</h4>
                <h6>Manage outlet-wise dining tables and seating</h6>
              </div>
            </div>

            <TableTopHead />

            <div className="page-btn">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => openTableModal("add")}
              >
                <i className="ti ti-circle-plus me-1" />
                Add Table
              </button>
            </div>
          </div>

          {/* Summary Cards */}
          <div className="row g-3 mb-4">
            {[
              {
                label: "Total Tables",
                count: tables.length,
                icon: "ti ti-layout-grid",
                color: "primary",
              },
              {
                label: "Active Tables",
                count: activeCount,
                icon: "ti ti-check",
                color: "success",
              },
              {
                label: "Inactive Tables",
                count: inactiveCount,
                icon: "ti ti-ban",
                color: "secondary",
              },
              {
                label: "Total Seating Capacity",
                count: totalSeats,
                icon: "ti ti-users",
                color: "info",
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

          {/* Table List */}
          <div className="card table-list-card">
            <div className="card-header d-flex align-items-center justify-content-between flex-wrap row-gap-3">
              <div>
                <h5 className="mb-1">Dining Table List</h5>
                <p className="text-muted mb-0">
                  View and manage tables across your outlets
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
                    <p className="text-muted mt-2 mb-0">Loading tables...</p>
                  </div>
                ) : (
                  <PrimeDataTable
                    column={columns}
                    data={paginatedTables}
                    rows={rows}
                    setRows={(value) => {
                      setRows(value);
                      setCurrentPage(1);
                    }}
                    currentPage={currentPage}
                    setCurrentPage={setCurrentPage}
                    totalRecords={filteredTables.length}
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

export default TableList;
