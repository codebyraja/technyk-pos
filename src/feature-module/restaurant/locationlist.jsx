
import React, { useMemo, useState } from "react";
import PrimeDataTable from "../../components/data-table";
import TableTopHead from "../../components/table-top-head";
import SearchFromApi from "../../components/data-table/search";
import { MODAL_TYPES } from "../../routes/modal_root/modalTypes";
import useAppModal from "../../core/common/modal/useAppModal";

const initialLocations = [
  {
    id: 1,
    locationCode: "LOC-0001",
    locationName: "Main Restaurant",
    erpCode: "ERP-LOC-001",
    description: "Main Restaurant Location",
    status: "Active",
  },
  {
    id: 2,
    locationCode: "LOC-0002",
    locationName: "Food Court",
    erpCode: "ERP-LOC-002",
    description: "Food Court Location",
    status: "Active",
  },
  {
    id: 3,
    locationCode: "LOC-0003",
    locationName: "Rooftop",
    erpCode: "ERP-LOC-003",
    description: "Rooftop Dining Area",
    status: "Inactive",
  },
];

const getStatusClass = (status) => {
  switch (String(status).toLowerCase()) {
    case "active":
    case "1":
    case "true":
      return "badge-success";
    case "inactive":
    case "0":
    case "false":
      return "badge-danger";
    default:
      return "badge-light";
  }
};

const getStatusText = (status) => {
  return (
    status === true ||
    status === 1 ||
    String(status).toLowerCase() === "active" ||
    String(status).toLowerCase() === "true"
  )
    ? "Active"
    : "Inactive";
};

const LocationList = () => {
  const { openModal } = useAppModal();

  const [locations, setLocations] = useState(initialLocations);

  const [currentPage, setCurrentPage] = useState(1);
  const [rows, setRows] = useState(10);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // SEARCH AND FILTER
  const filteredLocations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return locations.filter((item) => {
      const matchesSearch =
        !query ||
        [
          item.locationName,
          item.locationCode,
          item.erpCode,
          item.description,
        ].some((value) =>
          String(value || "").toLowerCase().includes(query)
        );

      const matchesStatus =
        statusFilter === "All" ||
        getStatusText(item.status) === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [locations, searchQuery, statusFilter]);

  // SUMMARY COUNTS
  const activeCount = locations.filter(
    (item) => getStatusText(item.status) === "Active"
  ).length;

  const inactiveCount = locations.filter(
    (item) => getStatusText(item.status) === "Inactive"
  ).length;

  // ADD LOCATION
  const handleAdd = () => {
    openModal(MODAL_TYPES.LOCATION);
  };

  // EDIT LOCATION
  const handleEdit = (item) => {
    openModal(MODAL_TYPES.LOCATION, {
      data: item,
      mode: "edit",
    });
  };

  // VIEW LOCATION
  const handleView = (item) => {
    openModal(MODAL_TYPES.LOCATION, {
      data: item,
      mode: "view",
    });
  };

  // STATUS CHANGE - UI ONLY
  const handleStatusChange = (item) => {
    const newStatus =
      getStatusText(item.status) === "Active" ? "Inactive" : "Active";

    setLocations((current) =>
      current.map((currentItem) =>
        currentItem.id === item.id
          ? { ...currentItem, status: newStatus }
          : currentItem
      )
    );
  };

  // TABLE COLUMNS
  const columns = [
    {
      header: "Location",
      field: "locationName",
      key: "locationName",
      sortable: true,
      body: (item) => (
        <div>
          <h6 className="mb-0">{item.locationName || "—"}</h6>
          <small className="text-muted">
            {item.locationCode || "Auto Generated"}
          </small>
        </div>
      ),
    },
    {
      header: "ERP Code",
      field: "erpCode",
      key: "erpCode",
      sortable: true,
      body: (item) => item.erpCode || "—",
    },
    {
      header: "Description",
      field: "description",
      key: "description",
      sortable: true,
      body: (item) => item.description || "—",
    },
    {
      header: "Status",
      field: "status",
      key: "status",
      sortable: true,
      body: (item) => {
        const status = getStatusText(item.status);

        return (
          <span className={`badge ${getStatusClass(status)}`}>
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
      body: (item) => {
        const isActive = getStatusText(item.status) === "Active";

        return (
          <div className="edit-delete-action d-flex align-items-center">
            <button
              type="button"
              className="me-2 p-2 d-flex align-items-center border rounded bg-white"
              title="View Location"
              onClick={() => handleView(item)}
            >
              <i className="ti ti-eye" />
            </button>

            <button
              type="button"
              className="me-2 p-2 d-flex align-items-center border rounded bg-white"
              title="Edit Location"
              onClick={() => handleEdit(item)}
            >
              <i className="ti ti-edit" />
            </button>

            <button
              type="button"
              className="p-2 d-flex align-items-center border rounded bg-white"
              title={isActive ? "Deactivate Location" : "Activate Location"}
              onClick={() => handleStatusChange(item)}
            >
              <i
                className={
                  isActive
                    ? "ti ti-ban text-danger"
                    : "ti ti-check text-success"
                }
              />
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="page-wrapper">
      <div className="content">
        {/* PAGE HEADER */}
        <div className="page-header">
          <div className="add-item d-flex">
            <div className="page-title">
              <h4>Location Master</h4>
              <h6>Manage restaurant locations</h6>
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
              Add Location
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
                    <span className="text-muted">Total Locations</span>
                    <h3 className="mb-0">{locations.length}</h3>
                  </div>
                  <span className="avatar avatar-md bg-primary-transparent">
                    <i className="ti ti-map-pin fs-20" />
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
                    <span className="text-muted">Active Locations</span>
                    <h3 className="mb-0">{activeCount}</h3>
                  </div>
                  <span className="avatar avatar-md bg-success-transparent">
                    <i className="ti ti-map-check fs-20" />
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
                    <span className="text-muted">Inactive Locations</span>
                    <h3 className="mb-0">{inactiveCount}</h3>
                  </div>
                  <span className="avatar avatar-md bg-danger-transparent">
                    <i className="ti ti-map-off fs-20" />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* LOCATION TABLE */}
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

            <select
              className="form-select"
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value);
                setCurrentPage(1);
              }}
              style={{ width: 150, minWidth: 150 }}
              aria-label="Filter by status"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          <div className="card-body">
            <div className="table-responsive">
              <PrimeDataTable
                column={columns}
                data={filteredLocations}
                rows={rows}
                setRows={setRows}
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
                totalRecords={filteredLocations.length}
                dataKey="id"
              />
            </div>

            {filteredLocations.length === 0 && (
              <div className="text-center py-4 text-muted">
                <i className="ti ti-map-pin-off fs-30 d-block mb-2" />
                No locations found.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LocationList;
