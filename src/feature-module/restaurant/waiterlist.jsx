import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { Link } from "react-router-dom";

import PrimeDataTable from "../../components/data-table";
import TableTopHead from "../../components/table-top-head";
import SearchFromApi from "../../components/data-table/search";
import { MODAL_TYPES } from "../../routes/modal_root/modalTypes";
import useAppModal from "../../core/hooks/useAppModal";

// --------------------------------------------------
// DEMO DATA
// Replace with Waiter Master API response.
// --------------------------------------------------

const initialWaiters = [
  {
    id: 1,
    waiterCode: "WTR-0001",
    waiterName: "Rahul Kumar",
    mobile: "9876543210",
    email: "rahul@example.com",
    locationName: "Main Restaurant",
    joiningDate: "2026-01-10",
    status: "Active",
  },
  {
    id: 2,
    waiterCode: "WTR-0002",
    waiterName: "Amit Singh",
    mobile: "9876543211",
    email: "amit@example.com",
    locationName: "Main Restaurant",
    joiningDate: "2026-02-15",
    status: "Active",
  },
  {
    id: 3,
    waiterCode: "WTR-0003",
    waiterName: "Vikas Sharma",
    mobile: "9876543212",
    email: "vikas@example.com",
    locationName: "Food Court",
    joiningDate: "2026-03-05",
    status: "Inactive",
  },
  {
    id: 4,
    waiterCode: "WTR-0004",
    waiterName: "Rohit Verma",
    mobile: "9876543213",
    email: "rohit@example.com",
    locationName: "Food Court",
    joiningDate: "2026-04-20",
    status: "Active",
  },
];

// --------------------------------------------------
// HELPERS
// --------------------------------------------------

const getStatusClass = (status) => {
  switch (String(status).toLowerCase()) {
    case "active":
      return "badge-success";
    case "inactive":
      return "badge-danger";
    default:
      return "badge-light";
  }
};

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

// --------------------------------------------------
// WAITER MASTER LIST
// --------------------------------------------------

const WaiterList = () => {
  const { openModal } = useAppModal();
  const navigate = useNavigate();

  const [waiters, setWaiters] = useState(initialWaiters);
  const [currentPage, setCurrentPage] = useState(1);
  const [rows, setRows] = useState(10);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [locationFilter, setLocationFilter] = useState("All");

  // --------------------------------------------------
  // LOCATION OPTIONS
  // --------------------------------------------------

  const locationOptions = useMemo(
    () =>
      [
        ...new Set(waiters.map((item) => item.locationName).filter(Boolean)),
      ].sort(),
    [waiters],
  );

  // --------------------------------------------------
  // SEARCH AND FILTER
  // --------------------------------------------------

  const filteredWaiters = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return waiters.filter((item) => {
      const matchesSearch =
        !query ||
        [
          item.waiterCode,
          item.waiterName,
          item.mobile,
          item.email,
          item.locationName,
        ].some((value) =>
          String(value || "")
            .toLowerCase()
            .includes(query),
        );

      const matchesStatus =
        statusFilter === "All" || item.status === statusFilter;

      const matchesLocation =
        locationFilter === "All" || item.locationName === locationFilter;

      return matchesSearch && matchesStatus && matchesLocation;
    });
  }, [waiters, searchQuery, statusFilter, locationFilter]);

  // --------------------------------------------------
  // SUMMARY COUNTS
  // --------------------------------------------------

  const activeCount = waiters.filter((item) => item.status === "Active").length;

  const inactiveCount = waiters.filter(
    (item) => item.status === "Inactive",
  ).length;

  const locationCount = locationOptions.length;

  // --------------------------------------------------
  // NAVIGATION
  // Ensure these routes exist in your route configuration.
  // --------------------------------------------------

  const handleEdit = (item) => {
    navigate(`/waiters/edit/${item.id}`);
  };

  const handleView = (item) => {
    navigate(`/waiters/view/${item.id}`);
  };

  // --------------------------------------------------
  // STATUS CHANGE
  // UI-only until API integration.
  // --------------------------------------------------

  const handleStatusChange = (item) => {
    const newStatus = item.status === "Active" ? "Inactive" : "Active";

    setWaiters((current) =>
      current.map((currentItem) =>
        currentItem.id === item.id
          ? { ...currentItem, status: newStatus }
          : currentItem,
      ),
    );
  };

  // --------------------------------------------------
  // TABLE COLUMNS
  // --------------------------------------------------

  const columns = [
    {
      header: "Waiter",
      field: "waiterName",
      key: "waiterName",
      sortable: true,
      body: (item) => (
        <div>
          <h6 className="mb-0">{item.waiterName}</h6>
          <small className="text-muted">{item.waiterCode || "—"}</small>
        </div>
      ),
    },
    {
      header: "Mobile",
      field: "mobile",
      key: "mobile",
      sortable: true,
      body: (item) => item.mobile || "—",
    },
    {
      header: "Email",
      field: "email",
      key: "email",
      sortable: true,
      body: (item) => item.email || "—",
    },
    {
      header: "Location",
      field: "locationName",
      key: "locationName",
      sortable: true,
      body: (item) => item.locationName || "—",
    },
    {
      header: "Joining Date",
      field: "joiningDate",
      key: "joiningDate",
      sortable: true,
      body: (item) => formatDate(item.joiningDate),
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
            title="View Waiter"
            onClick={() => handleView(item)}
          >
            <i className="ti ti-eye" />
          </button>

          <button
            type="button"
            className="me-2 p-2 d-flex align-items-center border rounded bg-white"
            title="Edit Waiter"
            onClick={() => handleEdit(item)}
          >
            <i className="ti ti-edit" />
          </button>

          <button
            type="button"
            className="p-2 d-flex align-items-center border rounded bg-white"
            title={
              item.status === "Active" ? "Deactivate Waiter" : "Activate Waiter"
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
              <h4>Waiter Master</h4>
              <h6>Manage restaurant waiter details</h6>
            </div>
          </div>

          <TableTopHead />

          <div className="page-btn d-flex align-items-center gap-2 flex-wrap">
            <Link
              to="#"
              className="btn btn-outline-primary"
              onClick={(e) => {
                e.preventDefault();
                openModal(MODAL_TYPES.WAITER_LOCATION_LINK);
              }}
            >
              <i className="ti ti-link me-1" />
              Link Waiter
            </Link>
            <Link
              to="#"
              className="btn btn-primary"
              onClick={(e) => {
                e.preventDefault();
                openModal(MODAL_TYPES.WAITER);
              }}
            >
              <i className="ti ti-circle-plus me-1" />
              Add Waiter
            </Link>
          </div>
        </div>

        {/* SUMMARY CARDS */}
        <div className="row">
          <div className="col-xl-3 col-sm-6 col-12 d-flex">
            <div className="card flex-fill">
              <div className="card-body">
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <span className="text-muted">Total Waiters</span>
                    <h3 className="mb-0">{waiters.length}</h3>
                  </div>
                  <span className="avatar avatar-md bg-primary-transparent">
                    <i className="ti ti-users fs-20" />
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="col-xl-3 col-sm-6 col-12 d-flex">
            <div className="card flex-fill">
              <div className="card-body">
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <span className="text-muted">Active Waiters</span>
                    <h3 className="mb-0">{activeCount}</h3>
                  </div>
                  <span className="avatar avatar-md bg-success-transparent">
                    <i className="ti ti-user-check fs-20" />
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="col-xl-3 col-sm-6 col-12 d-flex">
            <div className="card flex-fill">
              <div className="card-body">
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <span className="text-muted">Inactive Waiters</span>
                    <h3 className="mb-0">{inactiveCount}</h3>
                  </div>
                  <span className="avatar avatar-md bg-danger-transparent">
                    <i className="ti ti-user-x fs-20" />
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="col-xl-3 col-sm-6 col-12 d-flex">
            <div className="card flex-fill">
              <div className="card-body">
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <span className="text-muted">Locations</span>
                    <h3 className="mb-0">{locationCount}</h3>
                  </div>
                  <span className="avatar avatar-md bg-warning-transparent">
                    <i className="ti ti-map-pin fs-20" />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* WAITER TABLE */}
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

            <div
              className="d-flex align-items-center flex-nowrap gap-2"
              style={{ maxWidth: "100%", overflowX: "auto" }}
            >
              <select
                className="form-select"
                value={locationFilter}
                onChange={(event) => {
                  setLocationFilter(event.target.value);
                  setCurrentPage(1);
                }}
                style={{
                  width: 170,
                  minWidth: 170,
                  flex: "0 0 170px",
                }}
                aria-label="Filter by location"
              >
                <option value="All">All Locations</option>
                {locationOptions.map((location) => (
                  <option key={location} value={location}>
                    {location}
                  </option>
                ))}
              </select>

              <select
                className="form-select"
                value={statusFilter}
                onChange={(event) => {
                  setStatusFilter(event.target.value);
                  setCurrentPage(1);
                }}
                style={{
                  width: 145,
                  minWidth: 145,
                  flex: "0 0 145px",
                }}
                aria-label="Filter by status"
              >
                <option value="All">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="card-body">
            <div className="table-responsive">
              <PrimeDataTable
                column={columns}
                data={filteredWaiters}
                rows={rows}
                setRows={setRows}
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
                totalRecords={filteredWaiters.length}
                dataKey="id"
              />
            </div>

            {filteredWaiters.length === 0 && (
              <div className="text-center py-4 text-muted">
                <i className="ti ti-users-off fs-30 d-block mb-2" />
                No waiters found.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WaiterList;
