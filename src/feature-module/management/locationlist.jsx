import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import CommonFooter from "../../components/footer/commonFooter";
import PrimeDataTable from "../../components/data-table";
import TableTopHead from "../../components/table-top-head";
import SearchFromApi from "../../components/data-table/search";

import useAppModal from "../../core/hooks/useAppModal";
import { MODAL_TYPES } from "../../routes/modal_root/modalTypes";
import { getLocationList, saveLocation } from "../../services/APIs/masterApi";

const LocationList = ({
  tenantId = "977BA7DE-31F1-41F7-9C4F-DD0561FD26CC",
  clientId = 1,
  outletId = 1,
  createdBy = null,
}) => {
  const { openModal } = useAppModal();

  const [locations, setLocations] = useState([]);

  const [currentPage, setCurrentPage] = useState(1);
  const [rows, setRows] = useState(10);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [loading, setLoading] = useState(false);

  // Normalize API response
  const normalizeLocation = (item) => ({
    id: item.locationId ?? item.LocationId,
    locationId: item.locationId ?? item.LocationId,

    tenantId: item.tenantId ?? item.TenantId,
    clientId: item.clientId ?? item.ClientId,
    outletId: item.outletId ?? item.OutletId,

    locationCode: item.locationCode ?? item.LocationCode ?? "",
    locationName: item.locationName ?? item.LocationName ?? "",

    description: item.description ?? item.Description ?? "",
    displayOrder: item.displayOrder ?? item.DisplayOrder ?? 0,

    status: item.status ?? item.Status ?? "Active",

    createdBy: item.createdBy ?? item.CreatedBy ?? null,

    // These fields are not returned by the current LocationList procedure.
    erpCode: item.erpCode ?? item.ERPCode ?? "",
    outletName: item.outletName ?? item.OutletName ?? "",
    locationType: item.locationType ?? item.LocationType ?? "",
    totalTables: item.totalTables ?? item.TotalTables ?? 0,
  });

  // Extract list from API response
  const getResponseList = (response) => {
    const result = response?.data ?? response;

    if (Array.isArray(result)) return result;

    if (Array.isArray(result?.data)) return result.data;
    if (Array.isArray(result?.Data)) return result.Data;
    if (Array.isArray(result?.result)) return result.result;
    if (Array.isArray(result?.Result)) return result.Result;

    return [];
  };

  const getErrorMessage = (error) =>
    error?.response?.data?.message ||
    error?.response?.data?.Message ||
    error?.message ||
    "Something went wrong";

  // GET LOCATION LIST API
  const fetchLocationList = useCallback(async () => {
    try {
      setLoading(true);

      const response = await getLocationList({
        Search: "",
        Status: "",
      });

      const list = getResponseList(response);

      console.log("list", list);
      setLocations(list.map(normalizeLocation));
    } catch (error) {
      console.error("Get Location List Error:", error);
      toast.error(getErrorMessage(error));
      setLocations([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLocationList();
  }, [fetchLocationList]);

  const totalRecords = locations.length;

  // Search and status filter
  const filteredLocations = useMemo(() => {
    return locations.filter((item) => {
      const search = searchQuery.trim().toLowerCase();

      const matchesSearch =
        item.locationCode?.toLowerCase().includes(search) ||
        item.locationName?.toLowerCase().includes(search) ||
        item.outletName?.toLowerCase().includes(search) ||
        item.erpCode?.toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "All" ||
        String(item.status).toLowerCase() === statusFilter.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [locations, searchQuery, statusFilter]);

  const paginatedLocations = filteredLocations.slice(
    (currentPage - 1) * rows,
    currentPage * rows,
  );

  const handleSearch = (value) => {
    setSearchQuery(value || "");
    setCurrentPage(1);
  };

  // ADD / EDIT / VIEW MODAL
  const openLocationModal = (mode, data = null) => {
    openModal(MODAL_TYPES.LOCATION, {
      mode,
      data,
      onSuccess: () => fetchLocationList(),
    });
  };

  const getStatus = (status) => {
    return String(status).toLowerCase() === "active" ? "Active" : "Inactive";
  };

  // UPDATE LOCATION STATUS API
  const handleStatusChange = async (location) => {
    if (!tenantId || !Number(clientId) || !Number(outletId)) {
      toast.error("Tenant, Client or Outlet details are missing.");
      return;
    }

    const newStatus =
      getStatus(location.status) === "Active" ? "Inactive" : "Active";

    try {
      const payload = {
        LocationId: Number(location.locationId),
        TenantId: tenantId,
        ClientId: Number(clientId),
        OutletId: Number(outletId),

        LocationCode: location.locationCode || "",
        LocationName: location.locationName || "",
        ERPCode: location.erpCode || "",
        LocationType: location.locationType || "",
        Description: location.description || "",
        DisplayOrder: Number(location.displayOrder || 0),

        Status: newStatus,
        CreatedBy: createdBy ? Number(createdBy) : null,
      };

      const response = await saveLocation(payload);

      const result = response?.data ?? response;

      if (result?.success === false || result?.Success === false) {
        toast.error(
          result?.message ||
            result?.Message ||
            "Unable to update location status",
        );
        return;
      }

      toast.success(`Location ${newStatus} successfully`);
      await fetchLocationList();
    } catch (error) {
      console.error("Update Location Status Error:", error);
      toast.error(getErrorMessage(error));
    }
  };

  // TABLE COLUMNS
  const columns = [
    {
      field: "locationCode",
      header: "Location Code",
      key: "locationCode",
      sortable: true,
      body: (rowData) => (
        <span className="fw-semibold">{rowData.locationCode || "—"}</span>
      ),
    },
    {
      field: "locationName",
      header: "Location Name",
      key: "locationName",
      sortable: true,
      body: (rowData) => (
        <span className="fw-semibold">{rowData.locationName || "—"}</span>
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
      field: "locationType",
      header: "Location Type",
      key: "locationType",
      sortable: true,
      body: (rowData) => (
        <span className="badge bg-light text-dark border px-2 py-1">
          {rowData.locationType || "—"}
        </span>
      ),
    },
    {
      field: "totalTables",
      header: "Tables",
      key: "totalTables",
      sortable: true,
      body: (rowData) => (
        <span className="badge bg-light text-dark border px-2 py-1">
          {rowData.totalTables || 0}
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
            title="View Location"
            onClick={() => openLocationModal("view", data)}
          >
            <i className="feather icon-eye" />
          </button>

          <button
            type="button"
            className="btn btn-sm btn-light me-2"
            title="Edit Location"
            onClick={() => openLocationModal("edit", data)}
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

  // SUMMARY
  const activeCount = locations.filter(
    (item) => getStatus(item.status) === "Active",
  ).length;

  const inactiveCount = locations.filter(
    (item) => getStatus(item.status) === "Inactive",
  ).length;

  const totalTables = locations.reduce(
    (total, item) => total + Number(item.totalTables || 0),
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
                <h4 className="fw-bold">Location Master</h4>
                <h6>Manage outlet-wise locations and sections</h6>
              </div>
            </div>

            <TableTopHead />

            <div className="page-btn">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => openLocationModal("add")}
              >
                <i className="ti ti-circle-plus me-1" />
                Add Location
              </button>
            </div>
          </div>

          {/* Summary Cards */}
          <div className="row g-3 mb-4">
            {[
              {
                label: "Total Locations",
                count: locations.length,
                icon: "ti ti-map-pin",
                color: "primary",
              },
              {
                label: "Active Locations",
                count: activeCount,
                icon: "ti ti-check",
                color: "success",
              },
              {
                label: "Inactive Locations",
                count: inactiveCount,
                icon: "ti ti-ban",
                color: "secondary",
              },
              {
                label: "Total Linked Tables",
                count: totalTables,
                icon: "ti ti-table",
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

          {/* Location Table */}
          <div className="card table-list-card">
            <div className="card-header d-flex align-items-center justify-content-between flex-wrap row-gap-3">
              <div>
                <h5 className="mb-1">Location List</h5>
                <p className="text-muted mb-0">
                  View and manage all outlet locations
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
                  <div className="text-center py-3">Loading locations...</div>
                )}

                <PrimeDataTable
                  column={columns}
                  data={paginatedLocations}
                  rows={rows}
                  setRows={(value) => {
                    setRows(value);
                    setCurrentPage(1);
                  }}
                  currentPage={currentPage}
                  setCurrentPage={setCurrentPage}
                  totalRecords={filteredLocations.length}
                  dataKey="id"
                />
              </div>
            </div>
          </div>
        </div>

        <CommonFooter />
      </div>
    </>
  );
};

export default LocationList;
