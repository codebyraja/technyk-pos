import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router";

import PrimeDataTable from "../../components/data-table";
import TableTopHead from "../../components/table-top-head";
import SearchFromApi from "../../components/data-table/search";

// DEMO DATA - Replace with API response
const initialLocationMenus = [
  {
    id: 1,
    locationName: "Main Restaurant",
    mainGroupName: "Food",
    groupName: "South Indian",
  },
  {
    id: 2,
    locationName: "Main Restaurant",
    mainGroupName: "Food",
    groupName: "North Indian",
  },
  {
    id: 3,
    locationName: "Food Court",
    mainGroupName: "Beverages",
    groupName: "Cold Drinks",
  },
  {
    id: 4,
    locationName: "Rooftop",
    mainGroupName: "Food",
    groupName: "Chinese",
  },
];

const LocationMenuList = () => {
  const navigate = useNavigate();

  const [locationMenus] = useState(initialLocationMenus);

  const [currentPage, setCurrentPage] = useState(1);
  const [rows, setRows] = useState(10);
  const [searchQuery, setSearchQuery] = useState("");

  // SEARCH
  const filteredLocationMenus = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) return locationMenus;

    return locationMenus.filter((item) =>
      [item.locationName, item.mainGroupName, item.groupName].some((value) =>
        String(value || "")
          .toLowerCase()
          .includes(query),
      ),
    );
  }, [locationMenus, searchQuery]);

  // ADD LOCATION MENU
  const handleAdd = () => {
    navigate("/location-menu/add");
  };

  // EDIT LOCATION MENU
  const handleEdit = (item) => {
    navigate(`/location-menu/edit/${item.id}`, {
      state: { data: item },
    });
  };

  // TABLE COLUMNS
  const columns = [
    {
      header: "Location",
      field: "locationName",
      key: "locationName",
      sortable: true,
      body: (item) => (
        <span className="fw-medium">{item.locationName || "—"}</span>
      ),
    },
    {
      header: "Main Group",
      field: "mainGroupName",
      key: "mainGroupName",
      sortable: true,
      body: (item) => item.mainGroupName || "—",
    },
    {
      header: "Group",
      field: "groupName",
      key: "groupName",
      sortable: true,
      body: (item) => item.groupName || "—",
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
            title="Edit Location Menu"
            onClick={() => handleEdit(item)}
          >
            <i className="ti ti-edit" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="page-wrapper">
      <div className="content">
        {/* PAGE HEADER */}
        <div className="page-header">
          <div className="add-item d-flex">
            <div className="page-title">
              <h4>Location Menu</h4>
              <h6>Manage Main Groups and Groups location-wise</h6>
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
              Add Location Menu
            </button>
          </div>
        </div>

        {/* SUMMARY */}
        <div className="row">
          <div className="col-xl-4 col-sm-6 col-12 d-flex">
            <div className="card flex-fill">
              <div className="card-body">
                <span className="text-muted">Total Mappings</span>
                <h3 className="mb-0">{locationMenus.length}</h3>
              </div>
            </div>
          </div>

          <div className="col-xl-4 col-sm-6 col-12 d-flex">
            <div className="card flex-fill">
              <div className="card-body">
                <span className="text-muted">Locations</span>
                <h3 className="mb-0">
                  {new Set(locationMenus.map((item) => item.locationName)).size}
                </h3>
              </div>
            </div>
          </div>

          <div className="col-xl-4 col-sm-6 col-12 d-flex">
            <div className="card flex-fill">
              <div className="card-body">
                <span className="text-muted">Groups Assigned</span>
                <h3 className="mb-0">
                  {
                    new Set(
                      locationMenus.map(
                        (item) => `${item.mainGroupName}-${item.groupName}`,
                      ),
                    ).size
                  }
                </h3>
              </div>
            </div>
          </div>
        </div>

        {/* LOCATION MENU TABLE */}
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
          </div>

          <div className="card-body">
            <div className="table-responsive">
              <PrimeDataTable
                column={columns}
                data={filteredLocationMenus}
                rows={rows}
                setRows={setRows}
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
                totalRecords={filteredLocationMenus.length}
                dataKey="id"
              />
            </div>

            {filteredLocationMenus.length === 0 && (
              <div className="text-center py-4 text-muted">
                <i className="ti ti-list-off fs-30 d-block mb-2" />
                No location menu mappings found.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LocationMenuList;
