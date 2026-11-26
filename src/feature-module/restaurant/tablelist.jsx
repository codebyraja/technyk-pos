import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import toast from "react-hot-toast";

import PrimeDataTable from "../../components/data-table";
import TableTopHead from "../../components/table-top-head";
import SearchFromApi from "../../components/data-table/search";
import { MODAL_TYPES } from "../../routes/modal_root/modalTypes";
import useAppModal from "../../core/hooks/useAppModal";

// Demo locations - replace with Location Master API response.
const initialLocations = [
  { id: 1, locationName: "Main Restaurant" },
  { id: 2, locationName: "Food Court" },
  { id: 3, locationName: "Rooftop" },
];

// Demo tables - each table is linked to one location through locationId.
const initialTables = [
  {
    id: 1,
    tableCode: "TBL-001",
    tableName: "Table 01",
    capacity: 4,
    locationId: 1,
    status: "Active",
  },
  {
    id: 2,
    tableCode: "TBL-002",
    tableName: "Table 02",
    capacity: 2,
    locationId: 1,
    status: "Active",
  },
  {
    id: 3,
    tableCode: "TBL-003",
    tableName: "Table 03",
    capacity: 6,
    locationId: 2,
    status: "Active",
  },
  {
    id: 4,
    tableCode: "TBL-004",
    tableName: "Table 04",
    capacity: 4,
    locationId: null,
    status: "Inactive",
  },
];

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

const TableList = () => {
  const { openModal } = useAppModal();
  const navigate = useNavigate();

  const [tables, setTables] = useState(initialTables);
  const [locations] = useState(initialLocations);

  const [currentPage, setCurrentPage] = useState(1);
  const [rows, setRows] = useState(10);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [locationFilter, setLocationFilter] = useState("All");

  const getLocationName = (locationId) =>
    locations.find((location) => location.id === Number(locationId))
      ?.locationName || "Not Assigned";

  const filteredTables = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return tables.filter((item) => {
      const locationName = getLocationName(item.locationId);

      const matchesSearch =
        !query ||
        [item.tableCode, item.tableName, item.capacity, locationName].some(
          (value) =>
            String(value ?? "")
              .toLowerCase()
              .includes(query),
        );

      const matchesStatus =
        statusFilter === "All" || item.status === statusFilter;

      const matchesLocation =
        locationFilter === "All" ||
        Number(item.locationId) === Number(locationFilter);

      return matchesSearch && matchesStatus && matchesLocation;
    });
  }, [tables, searchQuery, statusFilter, locationFilter, locations]);

  const activeCount = tables.filter((item) => item.status === "Active").length;
  const inactiveCount = tables.filter(
    (item) => item.status === "Inactive",
  ).length;
  const unassignedCount = tables.filter((item) => !item.locationId).length;

  const handleAdd = () => openModal(MODAL_TYPES.TABLE);

  const handleEdit = (item) => navigate(`/tables/edit/${item.id}`);
  const handleView = (item) => navigate(`/tables/view/${item.id}`);

  const handleStatusChange = (item) => {
    const newStatus = item.status === "Active" ? "Inactive" : "Active";

    setTables((current) =>
      current.map((currentItem) =>
        currentItem.id === item.id
          ? { ...currentItem, status: newStatus }
          : currentItem,
      ),
    );

    toast.success(`Table ${newStatus.toLowerCase()} successfully`);
  };

  const columns = [
    {
      header: "Table",
      field: "tableName",
      key: "tableName",
      sortable: true,
      body: (item) => (
        <div>
          <h6 className="mb-0">{item.tableName}</h6>
          <small className="text-muted">{item.tableCode || "—"}</small>
        </div>
      ),
    },
    {
      header: "Capacity",
      field: "capacity",
      key: "capacity",
      sortable: true,
      body: (item) => (
        <span>
          <i className="ti ti-users me-1 text-muted" />
          {item.capacity} Persons
        </span>
      ),
    },
    {
      header: "Location",
      field: "locationId",
      key: "locationId",
      sortable: true,
      body: (item) => (
        <span
          className={
            item.locationId
              ? "badge badge-soft-primary"
              : "badge badge-soft-warning"
          }
        >
          {getLocationName(item.locationId)}
        </span>
      ),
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
            title="View Table"
            onClick={() => handleView(item)}
          >
            <i className="ti ti-eye" />
          </button>

          <button
            type="button"
            className="me-2 p-2 d-flex align-items-center border rounded bg-white"
            title="Edit Table"
            onClick={() => handleEdit(item)}
          >
            <i className="ti ti-edit" />
          </button>

          <button
            type="button"
            className="p-2 d-flex align-items-center border rounded bg-white"
            title={
              item.status === "Active" ? "Deactivate Table" : "Activate Table"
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

  return (
    <div className="page-wrapper">
      <div className="content">
        <div className="page-header">
          <div className="add-item d-flex">
            <div className="page-title">
              <h4>Table Master</h4>
              <h6>Manage restaurant tables and their locations</h6>
            </div>
          </div>

          <TableTopHead />

          <div className="page-btn d-flex align-items-center gap-2 flex-wrap">
            <button
              type="button"
              className="btn btn-outline-primary"
              onClick={() => {
                // e.preventDefault();
                openModal(MODAL_TYPES.TABLE_LOCATION_LINK);
              }}
            >
              <i className="ti ti-link me-1" />
              Link Table
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleAdd}
            >
              <i className="ti ti-circle-plus me-1" />
              Add Table
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="row">
          <div className="col-xl-3 col-sm-6 col-12 d-flex">
            <div className="card flex-fill">
              <div className="card-body">
                <div className="d-flex align-items-center justify-content-between">
                  <div>
                    <span className="text-muted">Total Tables</span>
                    <h3 className="mb-0">{tables.length}</h3>
                  </div>
                  <span className="avatar avatar-md bg-primary-transparent">
                    <i className="ti ti-layout-grid fs-20" />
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
                    <span className="text-muted">Active Tables</span>
                    <h3 className="mb-0">{activeCount}</h3>
                  </div>
                  <span className="avatar avatar-md bg-success-transparent">
                    <i className="ti ti-check fs-20" />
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
                    <span className="text-muted">Inactive Tables</span>
                    <h3 className="mb-0">{inactiveCount}</h3>
                  </div>
                  <span className="avatar avatar-md bg-danger-transparent">
                    <i className="ti ti-ban fs-20" />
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
                    <span className="text-muted">Unassigned Tables</span>
                    <h3 className="mb-0">{unassignedCount}</h3>
                  </div>
                  <span className="avatar avatar-md bg-warning-transparent">
                    <i className="ti ti-map-pin-off fs-20" />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Table List */}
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
                value={locationFilter}
                onChange={(event) => {
                  setLocationFilter(event.target.value);
                  setCurrentPage(1);
                }}
                style={{ width: 180, minWidth: 180 }}
                aria-label="Filter by location"
              >
                <option value="All">All Locations</option>
                {locations.map((location) => (
                  <option key={location.id} value={location.id}>
                    {location.locationName}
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
                style={{ width: 145, minWidth: 145 }}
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
                data={filteredTables}
                rows={rows}
                setRows={setRows}
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
                totalRecords={filteredTables.length}
                dataKey="id"
              />
            </div>

            {filteredTables.length === 0 && (
              <div className="text-center py-4 text-muted">
                <i className="ti ti-layout-grid-off fs-30 d-block mb-2" />
                No tables found.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TableList;
