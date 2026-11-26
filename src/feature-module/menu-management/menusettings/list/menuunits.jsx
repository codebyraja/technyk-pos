import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router";
import toast from "react-hot-toast";

import PrimeDataTable from "../../../../components/data-table";

import { getUnitList } from "../../../../services/APIs/masterApi";

import { default_client_id, default_tenant_id } from "../../../../environment";

import useAppModal from "../../../../core/hooks/useAppModal";
import { MODAL_TYPES } from "../../../../routes/modal_root/modalTypes";

const getStatusClass = (status) => {
  switch (String(status || "").toLowerCase()) {
    case "active":
      return "badge-success";
    case "inactive":
      return "badge-danger";
    default:
      return "badge-light";
  }
};

const MenuUnits = ({
  tenantId = default_tenant_id,
  clientId = default_client_id,
}) => {
  const navigate = useNavigate();
  const { openModal } = useAppModal();

  const [units, setUnits] = useState([]);

  // Filter Draft States
  const [unitNameInput, setUnitNameInput] = useState("");
  const [statusInput, setStatusInput] = useState("All");

  // Applied Filter States
  const [appliedUnitName, setAppliedUnitName] = useState("");
  const [appliedStatus, setAppliedStatus] = useState("All");

  const [currentPage, setCurrentPage] = useState(1);
  const [rows, setRows] = useState(10);

  const [totalRecords, setTotalRecords] = useState(0);
  const [loading, setLoading] = useState(false);

  // --------------------------------------------------
  // API REQUEST
  // --------------------------------------------------
  const getRequest = useCallback(
    () => ({
      unitId: 0,
      tenantId: tenantId || null,
      clientId: clientId || 0,
      status: appliedStatus === "All" ? null : appliedStatus,
      searchText: appliedUnitName || null,
      pageNumber: currentPage,
      pageSize: rows,
    }),
    [tenantId, clientId, appliedStatus, appliedUnitName, currentPage, rows],
  );

  // --------------------------------------------------
  // GET UNIT LIST API
  // --------------------------------------------------
  const fetchUnitList = useCallback(async () => {
    if (!tenantId || !clientId) {
      setUnits([]);
      setTotalRecords(0);
      return;
    }

    try {
      setLoading(true);

      const response = await getUnitList(getRequest());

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
        id: item.UnitId ?? item.unitId ?? item.Id ?? item.ID,

        unitName: item.UnitName ?? item.unitName ?? "",

        unitCode: item.UnitCode ?? item.unitCode ?? "",

        unitSymbol: item.UnitSymbol ?? item.unitSymbol ?? "",

        erpCode: item.ERPCode ?? item.erpCode ?? "",

        description: item.Description ?? item.description ?? "",

        status: item.Status ?? item.status ?? "",

        createdAt:
          item.CreatedDate ??
          item.createdDate ??
          item.CreatedOn ??
          item.createdOn ??
          "",

        modifiedAt:
          item.ModifiedDate ??
          item.modifiedDate ??
          item.ModifiedOn ??
          item.modifiedOn ??
          "",
      }));

      setUnits(formattedUnits);

      const total =
        response?.TotalRecords ??
        response?.totalRecords ??
        responseData?.[0]?.TotalRecords ??
        responseData?.[0]?.totalRecords;

      setTotalRecords(
        total !== undefined && total !== null
          ? Number(total)
          : formattedUnits.length,
      );
    } catch (error) {
      console.error("Menu Unit List API Error:", error);

      toast.error(error?.message || "Failed to load unit list.");

      setUnits([]);
      setTotalRecords(0);
    } finally {
      setLoading(false);
    }
  }, [tenantId, clientId, getRequest]);

  useEffect(() => {
    fetchUnitList();
  }, [fetchUnitList]);

  // --------------------------------------------------
  // SEARCH HANDLER
  // --------------------------------------------------
  const handleSearchClick = () => {
    setAppliedUnitName(unitNameInput.trim());
    setAppliedStatus(statusInput);
    setCurrentPage(1);
  };

  // --------------------------------------------------
  // SHOW ALL HANDLER
  // --------------------------------------------------
  const handleShowAllClick = () => {
    setUnitNameInput("");
    setStatusInput("All");

    setAppliedUnitName("");
    setAppliedStatus("All");

    setCurrentPage(1);
  };

  // --------------------------------------------------
  // ADD / EDIT / VIEW UNIT MODAL
  // --------------------------------------------------
  const handleUnitSuccess = () => {
    fetchUnitList();
  };

  const openUnitModal = (mode, data = null) => {
    openModal(
      MODAL_TYPES.UNIT,
      {
        mode,
        data,
        // units, // Duplicate validation ke liye
        tenantId,
        clientId,
        onSuccess: handleUnitSuccess,
      },
      // { size: "lg" },
    );
  };

  // --------------------------------------------------
  // TABLE COLUMNS
  // --------------------------------------------------
  const columns = [
    {
      header: "Unit Name",
      field: "unitName",
      key: "unitName",
      sortable: true,
      body: (item) => (
        <div>
          <span className="fw-semibold text-dark d-block">{item.unitName}</span>
          <small className="text-muted">{item.unitCode || "—"}</small>
        </div>
      ),
    },
    {
      header: "Short Name",
      field: "unitSymbol",
      key: "unitSymbol",
      sortable: true,
      body: (item) => (
        <span className="badge bg-light text-dark border px-2 py-1 fw-medium">
          {item.unitSymbol || "—"}
        </span>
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
      sortable: false,
      body: (item) => (
        <span className="text-dark small">{item.description || "—"}</span>
      ),
    },
    {
      header: "Status",
      field: "status",
      key: "status",
      sortable: true,
      body: (item) => (
        <span className={`badge ${getStatusClass(item.status)} px-2 py-1`}>
          {item.status || "—"}
        </span>
      ),
    },
    {
      header: "Created",
      field: "createdAt",
      key: "createdAt",
      sortable: true,
      body: (item) => (
        <span className="text-muted">
          {item.modifiedAt
            ? new Date(item.createdAt).toLocaleDateString("en-IN")
            : "—"}
        </span>
      ),
    },
    // {
    //   header: "Modified",
    //   field: "modifiedAt",
    //   key: "modifiedAt",
    //   sortable: true,
    //   body: (item) => (
    //     <span className="text-muted">
    //       {item.modifiedAt
    //         ? new Date(item.modifiedAt).toLocaleDateString("en-IN")
    //         : "—"}
    //     </span>
    //   ),
    // },
    {
      header: "Actions",
      field: "actions",
      key: "actions",
      sortable: false,
      body: (item) => (
        <div className="edit-delete-action d-flex align-items-center gap-2">
          <button
            type="button"
            className="p-2 d-flex align-items-center border rounded bg-white"
            title="View Unit"
            onClick={() => openUnitModal("view", item)}
          >
            <i className="ti ti-eye" />
          </button>

          <button
            type="button"
            className="p-2 d-flex align-items-center border rounded bg-white"
            title="Edit Unit"
            onClick={() => openUnitModal("edit", item)}
          >
            <i className="ti ti-pencil" />
          </button>
        </div>
      ),
    },
  ];

  // --------------------------------------------------
  // UI
  // --------------------------------------------------
  return (
    <div className="bg-white p-2 p-md-3">
      {/* TOP HEADER BAR + ADD UNIT BUTTON */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 border-bottom pb-3 mb-4">
        <div>
          <h5 className="fw-bold text-dark mb-1">Menu Units</h5>

          <p className="text-muted small mb-0">
            Manage measurement units used for menu items and inventory
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary fw-semibold d-inline-flex align-items-center justify-content-center gap-2 px-4 shadow-sm"
          style={{ height: 42, minWidth: 145 }}
          onClick={() => openUnitModal("add")}
        >
          <i className="ti ti-circle-plus fs-16" />
          <span>Add Unit</span>
        </button>
      </div>

      {/* FILTER BAR */}
      <div className="bg-light border rounded-3 p-3 p-md-4 mb-4">
        <div className="d-flex flex-wrap align-items-end gap-3">
          {/* Unit Name */}
          <div>
            <label className="form-label fw-semibold text-dark small mb-2">
              Unit Name
            </label>

            <input
              type="text"
              className="form-control bg-white px-3"
              style={{ width: 250, height: 42 }}
              placeholder="Enter unit name or code..."
              value={unitNameInput}
              onChange={(e) => setUnitNameInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearchClick()}
            />
          </div>

          {/* Status */}
          <div>
            <label className="form-label fw-semibold text-dark small mb-2">
              Status
            </label>

            <select
              className="form-select bg-white px-3"
              style={{ width: 200, height: 42 }}
              value={statusInput}
              onChange={(e) => setStatusInput(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          {/* Search + Show All */}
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

      {/* UNIT TABLE */}
      {loading && (
        <div className="text-center py-3">
          <span className="spinner-border spinner-border-sm me-2" />
          Loading units...
        </div>
      )}

      <div className="table-responsive">
        <PrimeDataTable
          column={columns}
          data={units}
          rows={rows}
          setRows={(value) => {
            setRows(value);
            setCurrentPage(1);
          }}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          totalRecords={totalRecords}
          dataKey="id"
        />
      </div>

      {!loading && units.length === 0 && (
        <div className="text-center py-5 text-muted">
          <i className="ti ti-ruler-measure fs-30 d-block mb-2" />
          No units found.
        </div>
      )}
    </div>
  );
};

export default MenuUnits;
