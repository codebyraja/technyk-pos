import { useEffect, useState, useCallback } from "react";
import toast from "react-hot-toast";

import PrimeDataTable from "../../components/data-table";
import TableTopHead from "../../components/table-top-head";
import SearchFromApi from "../../components/data-table/search";

import useAppModal from "../../core/hooks/useAppModal";
import { MODAL_TYPES } from "../../routes/modal_root/modalTypes";

import { getUnitConversionList } from "../../services/APIs/masterApi";

import { default_client_id, default_tenant_id } from "../../environment";

const UnitConversionList = ({
  tenantId = default_tenant_id,
  clientId = default_client_id,
}) => {
  const [conversions, setConversions] = useState([]);

  const [currentPage, setCurrentPage] = useState(1);
  const [rows, setRows] = useState(10);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [loading, setLoading] = useState(false);
  const [totalRecords, setTotalRecords] = useState(0);

  const { openModal } = useAppModal();

  // API Request
  const getConversionRequest = useCallback(
    () => ({
      unitConversionId: 0,
      fromUnitId: 0,
      toUnitId: 0,

      tenantId: tenantId || null,
      clientId: clientId || 0,

      // DTO currently defines these as non-nullable strings.
      status: statusFilter === "All" ? "" : statusFilter,
      searchText: searchQuery.trim() || "",

      pageNumber: currentPage,
      pageSize: rows,
    }),
    [tenantId, clientId, statusFilter, searchQuery, currentPage, rows],
  );

  // Get Unit Conversion List
  const fetchConversionList = useCallback(async () => {
    if (!tenantId || !clientId) {
      setConversions([]);
      setTotalRecords(0);
      return;
    }

    try {
      setLoading(true);

      const response = await getUnitConversionList(getConversionRequest());

      if (response?.Status === 0 || response?.status === 0) {
        throw new Error(
          response?.Msg ||
            response?.Message ||
            response?.message ||
            "Unable to load unit conversions.",
        );
      }

      let responseData = [];

      if (Array.isArray(response)) {
        responseData = response;
      } else if (Array.isArray(response?.Data)) {
        responseData = response.Data;
      } else if (Array.isArray(response?.data)) {
        responseData = response.data;
      } else if (Array.isArray(response?.Result)) {
        responseData = response.Result;
      } else if (Array.isArray(response?.result)) {
        responseData = response.result;
      }

      const formattedData = responseData.map((item) => ({
        id: item.UnitConversionId ?? item.unitConversionId ?? 0,

        fromUnitId: item.FromUnitId ?? item.fromUnitId ?? 0,

        fromUnitName: item.FromUnitName ?? item.fromUnitName ?? "",

        fromUnitCode: item.FromUnitCode ?? item.fromUnitCode ?? "",

        fromUnitSymbol: item.FromUnitSymbol ?? item.fromUnitSymbol ?? "",

        toUnitId: item.ToUnitId ?? item.toUnitId ?? 0,

        toUnitName: item.ToUnitName ?? item.toUnitName ?? "",

        toUnitCode: item.ToUnitCode ?? item.toUnitCode ?? "",

        toUnitSymbol: item.ToUnitSymbol ?? item.toUnitSymbol ?? "",

        conversionFactor: item.ConversionFactor ?? item.conversionFactor ?? 0,

        erpCode: item.ERPCode ?? item.erpCode ?? "",

        description: item.Description ?? item.description ?? "",

        status: item.Status ?? item.status ?? "",

        createdOn: item.CreatedDate ?? item.createdDate ?? item.CreatedOn ?? "",
      }));

      setConversions(formattedData);

      const apiTotalRecords =
        response?.TotalRecords ??
        response?.totalRecords ??
        formattedData?.[0]?.TotalRecords ??
        formattedData?.[0]?.totalRecords;

      setTotalRecords(
        apiTotalRecords !== undefined && apiTotalRecords !== null
          ? Number(apiTotalRecords)
          : formattedData.length,
      );
    } catch (error) {
      console.error("Get Unit Conversion List Error:", error);

      toast.error(error?.message || "Failed to load unit conversions.");

      setConversions([]);
      setTotalRecords(0);
    } finally {
      setLoading(false);
    }
  }, [tenantId, clientId, getConversionRequest]);

  // Load API
  useEffect(() => {
    fetchConversionList();
  }, [fetchConversionList]);

  // Search
  const handleSearch = (value) => {
    setSearchQuery(value || "");
    setCurrentPage(1);
  };

  // Refresh after modal save
  const handleSaveSuccess = () => {
    fetchConversionList();
  };

  // Add / Edit / View Modal
  const openConversionModal = (mode, data = null) => {
    openModal(
      MODAL_TYPES.UNIT_CONVERSION,
      {
        mode,
        data,
        tenantId,
        clientId,
        onSuccess: handleSaveSuccess,
      },
      { size: "lg" },
    );
  };

  // Status action
  // Database status update is not connected yet.
  const handleStatusChange = () => {
    toast("Status update API is not connected yet.", { icon: "ℹ️" });
  };

  const activeCount = conversions.filter(
    (item) => item.status?.toLowerCase() === "active",
  ).length;

  const inactiveCount = conversions.filter(
    (item) => item.status?.toLowerCase() === "inactive",
  ).length;

  // Table Columns
  const columns = [
    {
      header: "From Unit",
      field: "fromUnitName",
      key: "fromUnitName",
      sortable: true,
      body: (data) => (
        <div>
          <span className="fw-semibold">{data.fromUnitName || "—"}</span>
          {data.fromUnitSymbol && (
            <small className="text-muted ms-1">({data.fromUnitSymbol})</small>
          )}
        </div>
      ),
    },
    {
      header: "To Unit",
      field: "toUnitName",
      key: "toUnitName",
      sortable: true,
      body: (data) => (
        <div>
          <span className="fw-semibold">{data.toUnitName || "—"}</span>
          {data.toUnitSymbol && (
            <small className="text-muted ms-1">({data.toUnitSymbol})</small>
          )}
        </div>
      ),
    },
    {
      header: "Conversion Factor",
      field: "conversionFactor",
      key: "conversionFactor",
      sortable: true,
      body: (data) => (
        <span className="badge bg-light text-dark">
          {Number(data.conversionFactor).toLocaleString("en-IN", {
            maximumFractionDigits: 6,
          })}
        </span>
      ),
    },
    {
      header: "ERP Code",
      field: "erpCode",
      key: "erpCode",
      sortable: true,
      body: (data) => data.erpCode || "—",
    },
    {
      header: "Description",
      field: "description",
      key: "description",
      body: (data) => (
        <span className="text-muted">{data.description || "—"}</span>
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
            data.status?.toLowerCase() === "active"
              ? "bg-success"
              : "bg-secondary"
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
            title="View conversion"
            onClick={() => openConversionModal("view", data)}
          >
            <i className="feather icon-eye" />
          </button>

          <button
            type="button"
            className="btn btn-sm btn-light me-2"
            title="Edit conversion"
            onClick={() => openConversionModal("edit", data)}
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
  ];

  return (
    <div className="page-wrapper">
      <div className="content">
        {/* Page Header */}
        <div className="page-header">
          <div className="add-item d-flex">
            <div className="page-title">
              <h4>Unit Conversion</h4>
              <h6>Manage unit conversion factors</h6>
            </div>
          </div>

          <TableTopHead />

          <div className="page-btn">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => openConversionModal("add")}
            >
              <i className="ti ti-circle-plus me-1" />
              Add Conversion
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="row g-3 mb-4">
          {[
            {
              label: "Total Conversions",
              count: totalRecords,
              icon: "ti ti-arrows-exchange",
              color: "primary",
            },
            {
              label: "Active Conversions",
              count: activeCount,
              icon: "ti ti-check",
              color: "success",
            },
            {
              label: "Inactive Conversions",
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

        {/* Conversion Table */}
        <div className="card table-list-card">
          <div className="card-header d-flex align-items-center justify-content-between flex-wrap row-gap-3">
            <div>
              <h5 className="mb-1">Unit Conversions</h5>
              <p className="text-muted mb-0">
                View and manage unit conversion factors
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
              {loading && (
                <div className="text-center py-3">
                  <span className="spinner-border spinner-border-sm me-2" />
                  Loading unit conversions...
                </div>
              )}

              <PrimeDataTable
                column={columns}
                data={conversions}
                rows={rows}
                setRows={setRows}
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
                totalRecords={totalRecords}
                dataKey="id"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UnitConversionList;
