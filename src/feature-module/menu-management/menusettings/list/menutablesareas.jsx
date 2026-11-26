import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import PrimeDataTable from "../../../../components/data-table";

// --------------------------------------------------
// DEMO DATA (Tables & Dining Areas)
// --------------------------------------------------
const initialTables = [
  {
    id: 1,
    tableNo: "D-15",
    noOfPersons: 4,
    extraInformation: "Window Side",
    areaName: "Dakshin",
    status: true,
    discountPercent: 0,
  },
  {
    id: 2,
    tableNo: "D-14",
    noOfPersons: 4,
    extraInformation: "",
    areaName: "Dakshin",
    status: true,
    discountPercent: 5,
  },
  {
    id: 3,
    tableNo: "D-13",
    noOfPersons: 6,
    extraInformation: "Family Booth",
    areaName: "Dakshin",
    status: true,
    discountPercent: 0,
  },
  {
    id: 4,
    tableNo: "D-12",
    noOfPersons: 2,
    extraInformation: "",
    areaName: "Dakshin",
    status: false,
    discountPercent: 0,
  },
  {
    id: 5,
    tableNo: "T-01",
    noOfPersons: 4,
    extraInformation: "Open Air",
    areaName: "Terrace Lounge",
    status: true,
    discountPercent: 10,
  },
];

const initialAreas = [
  {
    id: 1,
    areaName: "Dakshin",
    tableCount: 15,
    description: "Main Ground Floor AC Dining Hall",
    status: true,
    createdAt: "16 Mar 2023",
  },
  {
    id: 2,
    areaName: "Terrace Lounge",
    tableCount: 8,
    description: "Rooftop Open Seating Area",
    status: true,
    createdAt: "21 Apr 2023",
  },
  {
    id: 3,
    areaName: "VIP Cabin",
    tableCount: 3,
    description: "Private Dining Rooms",
    status: false,
    createdAt: "10 Jun 2023",
  },
];

const MenuTablesAreas = () => {
  const navigate = useNavigate();

  // Sub-tabs: "tables" | "areas"
  const [activeSubTab, setActiveSubTab] = useState("tables");

  const [tables, setTables] = useState(initialTables);
  const [areas, setAreas] = useState(initialAreas);

  // Filter Draft States
  const [searchInput, setSearchInput] = useState("");
  const [areaFilterInput, setAreaFilterInput] = useState("All");

  // Applied Filter States (Triggered on Search click)
  const [appliedSearch, setAppliedSearch] = useState("");
  const [appliedArea, setAppliedArea] = useState("All");

  const [currentPage, setCurrentPage] = useState(1);
  const [rows, setRows] = useState(10);

  // Dynamic Area Dropdown Options
  const areaOptions = useMemo(() => {
    const names = [
      ...new Set(
        [
          ...areas.map((a) => a.areaName),
          ...tables.map((t) => t.areaName),
        ].filter(Boolean),
      ),
    ];
    return names.sort();
  }, [areas, tables]);

  // --------------------------------------------------
  // TAB SWITCH, SEARCH & TOGGLE HANDLERS
  // --------------------------------------------------
  const handleSubTabChange = (tab) => {
    setActiveSubTab(tab);
    setSearchInput("");
    setAreaFilterInput("All");
    setAppliedSearch("");
    setAppliedArea("All");
    setCurrentPage(1);
  };

  const handleSearchClick = () => {
    setAppliedSearch(searchInput.trim().toLowerCase());
    setAppliedArea(areaFilterInput);
    setCurrentPage(1);
  };

  const handleShowAllClick = () => {
    setSearchInput("");
    setAreaFilterInput("All");
    setAppliedSearch("");
    setAppliedArea("All");
    setCurrentPage(1);
  };

  const handleToggleTableStatus = (id) => {
    setTables((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: !item.status } : item,
      ),
    );
  };

  const handleToggleAreaStatus = (id) => {
    setAreas((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: !item.status } : item,
      ),
    );
  };

  const handleDeleteRow = (id) => {
    if (activeSubTab === "tables") {
      setTables((prev) => prev.filter((item) => item.id !== id));
    } else {
      setAreas((prev) => prev.filter((item) => item.id !== id));
    }
  };

  // --------------------------------------------------
  // FILTERED DATA PER SUB-TAB
  // --------------------------------------------------
  const filteredData = useMemo(() => {
    const q = appliedSearch;

    if (activeSubTab === "tables") {
      return tables.filter((item) => {
        const matchesTableNo =
          !q ||
          item.tableNo.toLowerCase().includes(q) ||
          item.extraInformation.toLowerCase().includes(q);

        const matchesArea =
          appliedArea === "All" || item.areaName === appliedArea;

        return matchesTableNo && matchesArea;
      });
    }

    return areas.filter(
      (item) =>
        !q ||
        item.areaName.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q),
    );
  }, [activeSubTab, appliedSearch, appliedArea, tables, areas]);

  // --------------------------------------------------
  // PRIME DATA TABLE COLUMNS
  // --------------------------------------------------
  const columns = useMemo(() => {
    if (activeSubTab === "tables") {
      return [
        {
          header: "Table No",
          field: "tableNo",
          key: "tableNo",
          sortable: true,
          body: (item) => (
            <span className="fw-semibold text-dark">{item.tableNo}</span>
          ),
        },
        {
          header: "No. Of Persons",
          field: "noOfPersons",
          key: "noOfPersons",
          sortable: true,
          body: (item) => item.noOfPersons || "—",
        },
        {
          header: "Extra Information",
          field: "extraInformation",
          key: "extraInformation",
          sortable: true,
          body: (item) => (
            <span className="text-muted">{item.extraInformation || "—"}</span>
          ),
        },
        {
          header: "Area Name",
          field: "areaName",
          key: "areaName",
          sortable: true,
          body: (item) => (
            <span className="badge bg-light text-dark border px-2 py-1 fw-medium">
              {item.areaName || "—"}
            </span>
          ),
        },
        {
          header: "Status",
          field: "status",
          key: "status",
          sortable: true,
          body: (item) => (
            <div className="form-check form-switch mb-0">
              <input
                className="form-check-input cursor-pointer"
                type="checkbox"
                checked={Boolean(item.status)}
                onChange={() => handleToggleTableStatus(item.id)}
              />
            </div>
          ),
        },
        {
          header: "Discount (%)",
          field: "discountPercent",
          key: "discountPercent",
          sortable: true,
          body: (item) =>
            item.discountPercent > 0 ? `${item.discountPercent}%` : "—",
        },
        {
          header: "Action",
          field: "actions",
          key: "actions",
          sortable: false,
          body: (item) => (
            <div className="edit-delete-action d-flex align-items-center gap-2">
              <button
                type="button"
                className="p-2 d-flex align-items-center border rounded bg-white"
                title="View Table"
                onClick={() =>
                  navigate(`/menu-management/tables-areas/view/${item.id}`)
                }
              >
                <i className="ti ti-file-text" />
              </button>

              <button
                type="button"
                className="p-2 d-flex align-items-center border rounded bg-white"
                title="Edit Table"
                onClick={() =>
                  navigate(`/menu-management/tables-areas/edit/${item.id}`)
                }
              >
                <i className="ti ti-pencil" />
              </button>

              <button
                type="button"
                className="p-2 d-flex align-items-center border rounded bg-white text-danger"
                title="Delete Table"
                onClick={() => handleDeleteRow(item.id)}
              >
                <i className="ti ti-trash" />
              </button>
            </div>
          ),
        },
      ];
    }

    // Areas Tab Columns
    return [
      {
        header: "Area Name",
        field: "areaName",
        key: "areaName",
        sortable: true,
        body: (item) => (
          <span className="fw-semibold text-dark">{item.areaName}</span>
        ),
      },
      {
        header: "Total Tables",
        field: "tableCount",
        key: "tableCount",
        sortable: true,
        body: (item) => (
          <span className="badge bg-light text-dark border px-2 py-1">
            {item.tableCount} Tables
          </span>
        ),
      },
      {
        header: "Description",
        field: "description",
        key: "description",
        sortable: false,
        body: (item) => (
          <span className="text-muted">{item.description || "—"}</span>
        ),
      },
      {
        header: "Status",
        field: "status",
        key: "status",
        sortable: true,
        body: (item) => (
          <div className="form-check form-switch mb-0">
            <input
              className="form-check-input cursor-pointer"
              type="checkbox"
              checked={Boolean(item.status)}
              onChange={() => handleToggleAreaStatus(item.id)}
            />
          </div>
        ),
      },
      {
        header: "Created",
        field: "createdAt",
        key: "createdAt",
        sortable: true,
        body: (item) => <span className="text-muted">{item.createdAt}</span>,
      },
      {
        header: "Action",
        field: "actions",
        key: "actions",
        sortable: false,
        body: (item) => (
          <div className="edit-delete-action d-flex align-items-center gap-2">
            <button
              type="button"
              className="p-2 d-flex align-items-center border rounded bg-white"
              title="Edit Area"
              onClick={() =>
                navigate(`/menu-management/tables-areas/area/edit/${item.id}`)
              }
            >
              <i className="ti ti-pencil" />
            </button>

            <button
              type="button"
              className="p-2 d-flex align-items-center border rounded bg-white text-danger"
              title="Delete Area"
              onClick={() => handleDeleteRow(item.id)}
            >
              <i className="ti ti-trash" />
            </button>
          </div>
        ),
      },
    ];
  }, [activeSubTab, navigate]);

  return (
    <div className="bg-white p-2 p-md-3">
      {/* =========================================================
          TOP SUB-TABS BAR (Tables / Areas) + RIGHT ACTION BUTTON
      ========================================================= */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 border-bottom pb-3 mb-4">
        <ul className="nav nav-tabs border-0 gap-3 mb-0">
          <li className="nav-item">
            <button
              type="button"
              onClick={() => handleSubTabChange("tables")}
              className={`nav-link border-0 bg-transparent px-3 py-2 fw-semibold position-relative ${
                activeSubTab === "tables" ? "text-primary" : "text-dark"
              }`}
              style={{
                borderBottom:
                  activeSubTab === "tables"
                    ? "2px solid #059669"
                    : "2px solid transparent",
              }}
            >
              Tables
            </button>
          </li>

          <li className="nav-item">
            <button
              type="button"
              onClick={() => handleSubTabChange("areas")}
              className={`nav-link border-0 bg-transparent px-3 py-2 fw-semibold position-relative ${
                activeSubTab === "areas" ? "text-primary" : "text-dark"
              }`}
              style={{
                borderBottom:
                  activeSubTab === "areas"
                    ? "2px solid #059669"
                    : "2px solid transparent",
              }}
            >
              Areas
            </button>
          </li>
        </ul>

        <button
          type="button"
          className="btn btn-primary fw-semibold d-inline-flex align-items-center justify-content-center gap-2 px-4 shadow-sm"
          style={{ height: 42, minWidth: 155 }}
          onClick={() =>
            navigate(
              activeSubTab === "tables"
                ? "/menu-management/tables-areas/add"
                : "/menu-management/tables-areas/area/add",
            )
          }
        >
          <i className="ti ti-circle-plus fs-16" />
          <span>
            {activeSubTab === "tables" ? "Add New Table" : "Add New Area"}
          </span>
        </button>
      </div>

      {/* =========================================================
          FILTER BAR (Table No + Select Area + Search + Show All)
      ========================================================= */}
      <div className="bg-light border rounded-3 p-3 p-md-4 mb-4">
        <div className="d-flex flex-wrap align-items-end gap-3">
          {/* Field 1: Table No / Area Name */}
          <div>
            <label className="form-label fw-semibold text-dark small mb-2">
              {activeSubTab === "tables" ? "Table No" : "Area Name"}
            </label>
            <input
              type="text"
              className="form-control bg-white px-3"
              style={{ width: 250, height: 42 }}
              placeholder={
                activeSubTab === "tables"
                  ? "Enter table no (e.g. D-15)..."
                  : "Enter area name..."
              }
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearchClick()}
            />
          </div>

          {/* Field 2: Select Area Dropdown (Only in Tables Tab) */}
          {activeSubTab === "tables" && (
            <div>
              <label className="form-label fw-semibold text-dark small mb-2">
                Select Area
              </label>
              <select
                className="form-select bg-white px-3"
                style={{ width: 220, height: 42 }}
                value={areaFilterInput}
                onChange={(e) => setAreaFilterInput(e.target.value)}
              >
                <option value="All">All Areas</option>
                {areaOptions.map((area) => (
                  <option key={area} value={area}>
                    {area}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Action Buttons: Search + Show All */}
          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              className="btn btn-outline-primary fw-semibold d-inline-flex align-items-center justify-content-center gap-2 px-4"
              style={{ height: 42, minWidth: 115 }}
              onClick={handleSearchClick}
            >
              <i className="ti ti-search fs-15" />
              <span>Search</span>
            </button>

            <button
              type="button"
              className="btn btn-white border text-dark fw-medium d-inline-flex align-items-center justify-content-center gap-2 px-4"
              style={{ height: 42, minWidth: 115 }}
              onClick={handleShowAllClick}
            >
              <i className="ti ti-list fs-15" />
              <span>Show All</span>
            </button>
          </div>
        </div>
      </div>

      {/* =========================================================
          EXISTING PRIME DATA TABLE
      ========================================================= */}
      <div className="table-responsive">
        <PrimeDataTable
          column={columns}
          data={filteredData}
          rows={rows}
          setRows={setRows}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          totalRecords={filteredData.length}
          dataKey="id"
        />
      </div>

      {filteredData.length === 0 && (
        <div className="text-center py-5 text-muted">
          <i className="ti ti-armchair-off fs-30 d-block mb-2" />
          No {activeSubTab === "tables" ? "tables" : "areas"} found.
        </div>
      )}
    </div>
  );
};

export default MenuTablesAreas;
