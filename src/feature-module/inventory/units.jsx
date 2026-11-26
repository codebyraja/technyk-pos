import { useEffect, useState, useCallback } from "react";
import toast from "react-hot-toast";

import PrimeDataTable from "../../components/data-table";
import TableTopHead from "../../components/table-top-head";
import SearchFromApi from "../../components/data-table/search";

import useAppModal from "../../core/hooks/useAppModal";
import { MODAL_TYPES } from "../../routes/modal_root/modalTypes";

import { getUnitList } from "../../services/APIs/masterApi";

import { default_client_id, default_tenant_id } from "../../environment";

const UnitList = ({
  tenantId = default_tenant_id,
  clientId = default_client_id,
}) => {
  const [units, setUnits] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [rows, setRows] = useState(10);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(false);
  const [totalRecords, setTotalRecords] = useState(0);

  const { openModal } = useAppModal();

  // API Request
  const getUnitRequest = useCallback(
    () => ({
      unitId: 0,
      tenantId: tenantId || null,
      clientId: clientId || 0,
      status: statusFilter === "All" ? null : statusFilter,
      searchText: searchQuery.trim() || null,
      pageNumber: currentPage,
      pageSize: rows,
    }),
    [tenantId, clientId, statusFilter, searchQuery, currentPage, rows],
  );

  // Get Unit List API
  const fetchUnitList = useCallback(async () => {
    if (!tenantId || !clientId) {
      setUnits([]);
      setTotalRecords(0);
      return;
    }

    try {
      setLoading(true);

      const response = await getUnitList(getUnitRequest());

      if (response?.Status === 0 || response?.status === 0) {
        throw new Error(
          response?.Msg ||
            response?.Message ||
            response?.message ||
            "Unable to load units.",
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

      const formattedUnits = responseData.map((item) => ({
        id: item.UnitId ?? item.unitId ?? item.Id ?? item.ID ?? 0,

        name: item.UnitName ?? item.unitName ?? "",

        alias: item.UnitSymbol ?? item.unitSymbol ?? "",

        erpCode: item.ERPCode ?? item.erpCode ?? "",

        decimalPlaces: item.DecimalPlaces ?? item.decimalPlaces ?? null,

        description: item.Description ?? item.description ?? "",

        status: item.Status ?? item.status ?? "",

        createdOn:
          item.CreatedOn ??
          item.CreatedDate ??
          item.CreatedAt ??
          item.createdOn ??
          "",
      }));

      setUnits(formattedUnits);

      const apiTotalRecords =
        response?.TotalRecords ??
        response?.totalRecords ??
        response?.Data?.TotalRecords ??
        response?.data?.TotalRecords ??
        responseData?.[0]?.TotalRecords ??
        responseData?.[0]?.totalRecords;

      setTotalRecords(
        apiTotalRecords !== undefined && apiTotalRecords !== null
          ? Number(apiTotalRecords)
          : formattedUnits.length,
      );
    } catch (error) {
      console.error("Get Unit List Error:", error);

      toast.error(error?.message || "Failed to load unit list.");

      setUnits([]);
      setTotalRecords(0);
    } finally {
      setLoading(false);
    }
  }, [tenantId, clientId, getUnitRequest]);

  // Load API on page/search/filter change
  useEffect(() => {
    fetchUnitList();
  }, [fetchUnitList]);

  // Search
  const handleSearch = (value) => {
    setSearchQuery(value || "");
    setCurrentPage(1);
  };

  // Refresh after modal save
  const handleSaveSuccess = () => {
    fetchUnitList();
  };

  // Add / Edit / View Modal
  const openUnitModal = (mode, data = null) => {
    openModal(
      MODAL_TYPES.UNIT,
      {
        mode,
        data,
        tenantId,
        clientId,
        onSuccess: handleSaveSuccess,
      },
      // { size: "lg" },
    );
  };

  // Status change
  // NOTE: This currently changes status in the UI only.
  // Connect it to SaveUnit API when the status-update API is available.
  const handleStatusChange = (unit) => {
    toast("Status update API is not connected yet.", { icon: "ℹ️" });
  };

  const activeCount = units.filter(
    (unit) => unit.status?.toLowerCase() === "active",
  ).length;

  const inactiveCount = units.filter(
    (unit) => unit.status?.toLowerCase() === "inactive",
  ).length;

  // Table Columns
  const columns = [
    {
      header: "Unit Name",
      field: "name",
      key: "name",
      sortable: true,
      body: (data) => <span className="fw-semibold">{data.name}</span>,
    },
    {
      header: "Short Name",
      field: "alias",
      key: "alias",
      sortable: true,
    },
    {
      header: "ERP Code",
      field: "erpCode",
      key: "erpCode",
      sortable: true,
      body: (data) => data.erpCode || "—",
    },
    {
      header: "Decimal Places",
      field: "decimalPlaces",
      key: "decimalPlaces",
      sortable: true,
      body: (data) => (
        <span className="badge bg-light text-dark">
          {data.decimalPlaces ?? "—"}
        </span>
      ),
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
            title="View unit"
            onClick={() => openUnitModal("view", data)}
          >
            <i className="feather icon-eye" />
          </button>

          <button
            type="button"
            className="btn btn-sm btn-light me-2"
            title="Edit unit"
            onClick={() => openUnitModal("edit", data)}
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
              <h4>Unit Management</h4>
              <h6>Manage measurement units and ERP codes</h6>
            </div>
          </div>

          <TableTopHead />

          <div className="page-btn">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => openUnitModal("add")}
            >
              <i className="ti ti-circle-plus me-1" />
              Add Unit
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="row g-3 mb-4">
          {[
            {
              label: "Total Units",
              count: totalRecords,
              icon: "ti ti-ruler-measure",
              color: "primary",
            },
            {
              label: "Active Units",
              count: activeCount,
              icon: "ti ti-check",
              color: "success",
            },
            {
              label: "Inactive Units",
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

        {/* Unit Table */}
        <div className="card table-list-card">
          <div className="card-header d-flex align-items-center justify-content-between flex-wrap row-gap-3">
            <div>
              <h5 className="mb-1">Units</h5>
              <p className="text-muted mb-0">
                View and manage measurement units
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
                  Loading units...
                </div>
              )}

              <PrimeDataTable
                column={columns}
                data={units}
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

export default UnitList;
