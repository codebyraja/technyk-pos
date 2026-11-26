import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import toast from "react-hot-toast";

import { all_routes } from "../../routes/all_routes";
import PrimeDataTable from "../../components/data-table";
import TableTopHead from "../../components/table-top-head";
import SearchFromApi from "../../components/data-table/search";

import {
  getLocationList,
  getPaymentModeList,
  getPaymentModeLocationMapping,
  savePaymentMode,
} from "../../services/APIs/masterApi";

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

const getApiResult = (response) => {
  const result = response?.data ?? response;

  if (
    result?.success === false ||
    result?.Success === false ||
    result?.success === 0 ||
    result?.Success === 0
  ) {
    throw new Error(result?.message || result?.Message || "Request failed");
  }

  return result;
};

const getResponseList = (response) => {
  let result = getApiResult(response);

  result =
    result?.data ?? result?.Data ?? result?.result ?? result?.Result ?? result;

  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.items)) return result.items;
  if (Array.isArray(result?.Items)) return result.Items;
  if (Array.isArray(result?.records)) return result.records;
  if (Array.isArray(result?.Records)) return result.Records;

  return [];
};

const getStatus = (status) =>
  String(status ?? "").toLowerCase() === "active" ? "Active" : "Inactive";

const getStatusClass = (status) => {
  switch (getStatus(status)) {
    case "Active":
      return "badge-success";
    case "Inactive":
      return "badge-danger";
    default:
      return "badge-light";
  }
};

const normalizeId = (value) => String(value ?? "");

const normalizeLocation = (item) => ({
  id: item.locationId ?? item.LocationId ?? item.id ?? item.Id,
  locationName: item.locationName ?? item.LocationName ?? "",
  status: getStatus(item.status ?? item.Status ?? "Active"),
});

const normalizeMapping = (item) => ({
  mappingId:
    item.paymentModeMapId ??
    item.PaymentModeMapId ??
    item.mappingId ??
    item.MappingId ??
    0,
  paymentModeId: item.paymentModeId ?? item.PaymentModeId,
  locationId: item.locationId ?? item.LocationId,
  status: getStatus(item.status ?? item.Status ?? "Active"),
});

const normalizePaymentMode = (item) => ({
  id: item.paymentModeId ?? item.PaymentModeId ?? item.id ?? item.Id,
  paymentModeCode: item.paymentModeCode ?? item.PaymentModeCode ?? "",
  paymentModeName: item.paymentModeName ?? item.PaymentModeName ?? "",
  paymentType:
    item.paymentModeType ??
    item.PaymentModeType ??
    item.paymentType ??
    item.PaymentType ??
    "",
  isIntegrated: item.isIntegrated ?? item.IsIntegrated ?? false,
  displayOrder: item.displayOrder ?? item.DisplayOrder ?? 0,
  description: item.description ?? item.Description ?? "",
  status: getStatus(item.status ?? item.Status ?? "Active"),
  locationIds: [],
});

// --------------------------------------------------
// PAYMENT MODE LIST
// --------------------------------------------------

const PaymentModeList = ({
  tenantId = "977BA7DE-31F1-41F7-9C4F-DD0561FD26CC",
  clientId = 1,
  outletId = 1,
  createdBy = null,
}) => {
  const navigate = useNavigate();

  const [paymentModes, setPaymentModes] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [rows, setRows] = useState(10);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");

  const apiScope = useMemo(
    () => ({
      TenantId: tenantId,
      ClientId: Number(clientId),
      OutletId: Number(outletId),
    }),
    [tenantId, clientId, outletId],
  );

  // --------------------------------------------------
  // GET PAYMENT MODE LIST
  // --------------------------------------------------

  const loadPaymentModes = useCallback(async () => {
    if (!apiScope.TenantId || !apiScope.ClientId || !apiScope.OutletId) {
      setPaymentModes([]);
      return;
    }

    try {
      setLoading(true);

      const [locationResponse, paymentResponse, mappingResponse] =
        await Promise.all([
          getLocationList({
            ...apiScope,
            Search: null,
            Status: null,
          }),
          getPaymentModeList({
            ...apiScope,
            Search: null,
            Status: null,
          }),
          getPaymentModeLocationMapping({
            ...apiScope,
            LocationId: null,
            PaymentModeId: null,
            Search: null,
            Status: null,
          }),
        ]);

      const locationData = getResponseList(locationResponse)
        .map(normalizeLocation)
        .filter((location) => location.id != null);

      const mappingData =
        getResponseList(mappingResponse).map(normalizeMapping);
      const paymentData =
        getResponseList(paymentResponse).map(normalizePaymentMode);

      const formattedPaymentModes = paymentData.map((mode) => ({
        ...mode,
        locationIds: mappingData
          .filter(
            (mapping) =>
              normalizeId(mapping.paymentModeId) === normalizeId(mode.id) &&
              mapping.status === "Active",
          )
          .map((mapping) => mapping.locationId),
      }));

      setLocations(locationData);
      setPaymentModes(formattedPaymentModes);
    } catch (error) {
      console.error("Get Payment Mode List Error:", error);
      setPaymentModes([]);
      setLocations([]);

      toast.error(
        error?.response?.data?.message ||
          error?.response?.data?.Message ||
          error.message ||
          "Unable to load payment modes.",
      );
    } finally {
      setLoading(false);
    }
  }, [apiScope]);

  useEffect(() => {
    loadPaymentModes();
  }, [loadPaymentModes]);

  const getLocationNames = useCallback(
    (locationIds = []) => {
      const assignedIds = (locationIds || []).map(normalizeId);

      return locations
        .filter((location) => assignedIds.includes(normalizeId(location.id)))
        .map((location) => location.locationName)
        .filter(Boolean);
    },
    [locations],
  );

  // --------------------------------------------------
  // SEARCH AND FILTER
  // --------------------------------------------------

  const filteredPaymentModes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return paymentModes.filter((item) => {
      const locationNames = getLocationNames(item.locationIds);

      const matchesSearch =
        !query ||
        [
          item.paymentModeCode,
          item.paymentModeName,
          item.paymentType,
          item.description,
          ...locationNames,
        ].some((value) =>
          String(value ?? "")
            .toLowerCase()
            .includes(query),
        );

      const matchesStatus =
        statusFilter === "All" || item.status === statusFilter;

      const matchesType =
        typeFilter === "All" || item.paymentType === typeFilter;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [paymentModes, searchQuery, statusFilter, typeFilter, getLocationNames]);

  // --------------------------------------------------
  // SUMMARY COUNTS
  // --------------------------------------------------

  const activeCount = paymentModes.filter(
    (item) => item.status === "Active",
  ).length;

  const inactiveCount = paymentModes.filter(
    (item) => item.status === "Inactive",
  ).length;

  // --------------------------------------------------
  // NAVIGATION
  // --------------------------------------------------

  const handleAdd = () => {
    navigate(`${all_routes.paymentmodelist}/add`);
  };

  const handleEdit = (item) => {
    navigate(`${all_routes.paymentmodelist}/edit/${item.id}`);
  };

  const handleView = (item) => {
    navigate(`${all_routes.paymentmodelist}/view/${item.id}`);
  };

  // --------------------------------------------------
  // STATUS CHANGE API
  // --------------------------------------------------

  const handleStatusChange = async (item) => {
    const newStatus = item.status === "Active" ? "Inactive" : "Active";

    try {
      const payload = {
        ...apiScope,
        PaymentModeId: Number(item.id),
        PaymentModeCode: item.paymentModeCode,
        PaymentModeName: item.paymentModeName,
        PaymentModeType: item.paymentType,
        IsIntegrated: Boolean(item.isIntegrated),
        DisplayOrder: Number(item.displayOrder || 0),
        Description: item.description || null,
        Status: newStatus,
        CreatedBy: createdBy ? Number(createdBy) : null,
      };

      getApiResult(await savePaymentMode(payload));

      toast.success(`Payment mode ${newStatus.toLowerCase()} successfully`);

      await loadPaymentModes();
    } catch (error) {
      console.error("Update Payment Mode Status Error:", error);

      toast.error(
        error?.response?.data?.message ||
          error?.response?.data?.Message ||
          error.message ||
          "Unable to update payment mode status.",
      );
    }
  };

  // --------------------------------------------------
  // PAYMENT MODE COLUMNS
  // --------------------------------------------------

  const columns = [
    {
      header: "Payment Mode Code",
      field: "paymentModeCode",
      key: "paymentModeCode",
      sortable: true,
      body: (item) => item.paymentModeCode || "—",
    },
    {
      header: "Payment Mode",
      field: "paymentModeName",
      key: "paymentModeName",
      sortable: true,
      body: (item) => (
        <div>
          <h6 className="mb-0">{item.paymentModeName || "—"}</h6>
          <small className="text-muted">{item.description || "—"}</small>
        </div>
      ),
    },
    {
      header: "Payment Type",
      field: "paymentType",
      key: "paymentType",
      sortable: true,
      body: (item) => (
        <span className="badge badge-soft-info">{item.paymentType || "—"}</span>
      ),
    },
    {
      header: "Mapped Locations",
      field: "locationIds",
      key: "locationIds",
      sortable: false,
      body: (item) => {
        const names = getLocationNames(item.locationIds);

        return (
          <div className="d-flex flex-wrap gap-1">
            {names.length > 0 ? (
              names.map((name, index) => (
                <span
                  key={`${item.id}-${index}`}
                  className="badge badge-soft-primary"
                >
                  {name}
                </span>
              ))
            ) : (
              <span className="text-muted">Not Assigned</span>
            )}
          </div>
        );
      },
    },
    {
      header: "Status",
      field: "status",
      key: "status",
      sortable: true,
      body: (item) => (
        <span className={`badge ${getStatusClass(item.status)}`}>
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
            title="View Payment Mode"
            onClick={() => handleView(item)}
          >
            <i className="ti ti-eye" />
          </button>

          <button
            type="button"
            className="me-2 p-2 d-flex align-items-center border rounded bg-white"
            title="Edit Payment Mode"
            onClick={() => handleEdit(item)}
          >
            <i className="ti ti-edit" />
          </button>

          <button
            type="button"
            className="p-2 d-flex align-items-center border rounded bg-white"
            title={
              item.status === "Active"
                ? "Deactivate Payment Mode"
                : "Activate Payment Mode"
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
  ];

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <div className="page-wrapper">
      <div className="content">
        {/* PAGE HEADER */}
        <div className="page-header">
          <div className="add-item d-flex">
            <div className="page-title">
              <h4>Payment Mode Master</h4>
              <h6>Manage payment modes</h6>
            </div>
          </div>

          <TableTopHead />

          <div className="page-btn">
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleAdd}
            >
              <i className="ti ti-circle-plus me-1" />
              Add Payment Mode
            </button>
          </div>
        </div>

        {/* SUMMARY CARDS */}
        <div className="row">
          <div className="col-xl-4 col-sm-6 col-12 d-flex">
            <div className="card flex-fill">
              <div className="card-body">
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <span className="text-muted">Total Payment Modes</span>
                    <h3 className="mb-0">{paymentModes.length}</h3>
                  </div>
                  <span className="avatar avatar-md bg-primary-transparent">
                    <i className="ti ti-wallet fs-20" />
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="col-xl-4 col-sm-6 col-12 d-flex">
            <div className="card flex-fill">
              <div className="card-body">
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <span className="text-muted">Active Payment Modes</span>
                    <h3 className="mb-0">{activeCount}</h3>
                  </div>
                  <span className="avatar avatar-md bg-success-transparent">
                    <i className="ti ti-check fs-20" />
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="col-xl-4 col-sm-6 col-12 d-flex">
            <div className="card flex-fill">
              <div className="card-body">
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <span className="text-muted">Inactive Payment Modes</span>
                    <h3 className="mb-0">{inactiveCount}</h3>
                  </div>
                  <span className="avatar avatar-md bg-danger-transparent">
                    <i className="ti ti-ban fs-20" />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* PAYMENT MODE LIST */}
        <div className="card table-list-card">
          <div className="card-header d-flex align-items-center justify-content-between flex-wrap row-gap-3">
            <SearchFromApi
              callback={(value) => {
                setSearchQuery(value || "");
                setCurrentPage(1);
              }}
              rows={rows}
              setRows={(value) => {
                setRows(value);
                setCurrentPage(1);
              }}
            />

            <div className="d-flex align-items-center flex-nowrap gap-2">
              <select
                className="form-select"
                value={typeFilter}
                onChange={(event) => {
                  setTypeFilter(event.target.value);
                  setCurrentPage(1);
                }}
                style={{ width: 150, minWidth: 150 }}
                aria-label="Filter by payment type"
              >
                <option value="All">All Payment Types</option>
                <option value="Cash">Cash</option>
                <option value="Bank">Bank</option>
                <option value="Digital">Digital</option>
                <option value="Voucher">Voucher</option>
                <option value="Credit">Credit</option>
              </select>

              <select
                className="form-select"
                value={statusFilter}
                onChange={(event) => {
                  setStatusFilter(event.target.value);
                  setCurrentPage(1);
                }}
                style={{ width: 140, minWidth: 140 }}
                aria-label="Filter by status"
              >
                <option value="All">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>

              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={loadPaymentModes}
                disabled={loading}
                title="Refresh"
              >
                <i className="ti ti-refresh" />
              </button>
            </div>
          </div>

          <div className="card-body">
            <div className="table-responsive">
              {loading ? (
                <div className="text-center py-4">Loading payment modes...</div>
              ) : (
                <PrimeDataTable
                  column={columns}
                  data={filteredPaymentModes}
                  rows={rows}
                  setRows={(value) => {
                    setRows(value);
                    setCurrentPage(1);
                  }}
                  currentPage={currentPage}
                  setCurrentPage={setCurrentPage}
                  totalRecords={filteredPaymentModes.length}
                  dataKey="id"
                />
              )}
            </div>

            {!loading && filteredPaymentModes.length === 0 && (
              <div className="text-center py-4 text-muted">
                <i className="ti ti-wallet-off fs-30 d-block mb-2" />
                No payment modes found.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentModeList;
