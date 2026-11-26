import React, { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import PrimeDataTable from "../../../../components/data-table";
import { getTaxList, saveTax } from "../../../../services/APIs/masterApi";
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

const getResponseData = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.Data)) return response.Data;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.Result)) return response.Result;
  if (Array.isArray(response?.result)) return response.result;
  return [];
};

const isApiSuccess = (response) => {
  if (!response) return false;
  if (response?.Status === 0 || response?.status === 0) return false;
  if (response?.Success === 0 || response?.success === 0) return false;
  if (response?.Success === false || response?.success === false) return false;
  return true;
};

const DEFAULT_TAX_TYPES = ["GST", "IGST", "VAT", "Service Charge", "Other"];

const MenuTaxes = ({
  tenantId = default_tenant_id,
  clientId = default_client_id,
  createdBy = null,
}) => {
  const { openModal } = useAppModal();

  const [taxes, setTaxes] = useState([]);

  // Filter Draft States
  const [taxNameInput, setTaxNameInput] = useState("");
  const [taxTypeInput, setTaxTypeInput] = useState("All");

  // Applied Filter States
  const [appliedTaxName, setAppliedTaxName] = useState("");
  const [appliedTaxType, setAppliedTaxType] = useState("All");

  const [currentPage, setCurrentPage] = useState(1);
  const [rows, setRows] = useState(10);

  const [totalRecords, setTotalRecords] = useState(0);
  const [loading, setLoading] = useState(false);

  // Tax Type Options (Keep standard types visible even when filtered)
  const taxTypeOptions = useMemo(() => {
    const dynamicTypes = taxes.map((item) => item.taxType).filter(Boolean);
    return [...new Set([...DEFAULT_TAX_TYPES, ...dynamicTypes])].sort();
  }, [taxes]);

  // --------------------------------------------------
  // API REQUEST
  // --------------------------------------------------
  const getRequest = useCallback(
    () => ({
      taxId: 0,
      tenantId: tenantId || null,
      clientId: clientId || 0,
      taxType: appliedTaxType === "All" ? "" : appliedTaxType,
      status: "",
      searchText: appliedTaxName || "",
      pageNumber: currentPage,
      pageSize: rows,
    }),
    [tenantId, clientId, appliedTaxType, appliedTaxName, currentPage, rows],
  );

  // --------------------------------------------------
  // GET TAX LIST
  // --------------------------------------------------
  const fetchTaxList = useCallback(async () => {
    if (!tenantId || !clientId) {
      setTaxes([]);
      setTotalRecords(0);
      return;
    }

    try {
      setLoading(true);

      const response = await getTaxList(getRequest());

      if (!isApiSuccess(response)) {
        throw new Error(
          response?.Msg ||
            response?.Message ||
            response?.message ||
            "Unable to load tax records.",
        );
      }

      const responseData = getResponseData(response);

      const formattedTaxes = responseData.map((item) => ({
        id: item.TaxId ?? item.taxId ?? 0,
        taxId: item.TaxId ?? item.taxId ?? 0,
        taxName: item.TaxName ?? item.taxName ?? "",
        taxCode: item.TaxCode ?? item.taxCode ?? "",
        taxType: item.TaxType ?? item.taxType ?? "",
        taxPercentage: Number(item.TaxRate ?? item.taxRate ?? 0),
        taxRate: Number(item.TaxRate ?? item.taxRate ?? 0),
        cgst: Number(item.CGSTRate ?? item.cgstRate ?? 0),
        sgst: Number(item.SGSTRate ?? item.sgstRate ?? 0),
        igst: Number(item.IGSTRate ?? item.igstRate ?? 0),
        isInclusive: Boolean(item.IsInclusive ?? item.isInclusive ?? false),
        isCompound: Boolean(item.IsCompound ?? item.isCompound ?? false),
        isITCApplicable: Boolean(
          item.IsITCApplicable ?? item.isITCApplicable ?? false,
        ),
        description: item.Description ?? item.description ?? "",
        erpCode: item.ERPCode ?? item.erpCode ?? "",
        status: item.Status ?? item.status ?? "",
        createdAt: item.CreatedDate ?? item.createdDate ?? "",
        modifiedAt: item.ModifiedDate ?? item.modifiedDate ?? "",
      }));

      setTaxes(formattedTaxes);

      const total =
        response?.TotalRecords ??
        response?.totalRecords ??
        responseData?.[0]?.TotalRecords ??
        responseData?.[0]?.totalRecords;

      setTotalRecords(
        total !== undefined && total !== null
          ? Number(total)
          : formattedTaxes.length,
      );
    } catch (error) {
      console.error("Menu Tax List API Error:", error);
      toast.error(error?.message || "Failed to load tax records.");
      setTaxes([]);
      setTotalRecords(0);
    } finally {
      setLoading(false);
    }
  }, [tenantId, clientId, getRequest]);

  useEffect(() => {
    fetchTaxList();
  }, [fetchTaxList]);

  // --------------------------------------------------
  // FILTER & SEARCH HANDLERS
  // --------------------------------------------------
  const handleSearchClick = () => {
    setAppliedTaxName(taxNameInput.trim());
    setAppliedTaxType(taxTypeInput);
    setCurrentPage(1);
  };

  const handleShowAllClick = () => {
    setTaxNameInput("");
    setTaxTypeInput("All");
    setAppliedTaxName("");
    setAppliedTaxType("All");
    setCurrentPage(1);
  };

  // --------------------------------------------------
  // ADD / EDIT / VIEW TAX MODAL
  // --------------------------------------------------
  const openTaxModal = useCallback(
    (mode, data = null) => {
      openModal(
        MODAL_TYPES.TAX_RATE,
        {
          mode,
          data,
          taxes,
          tenantId,
          clientId,
          createdBy,
          onSuccess: fetchTaxList,
        },
        { size: "lg" },
      );
    },
    [openModal, taxes, tenantId, clientId, createdBy, fetchTaxList],
  );

  // --------------------------------------------------
  // LIVE STATUS TOGGLE
  // --------------------------------------------------
  const handleStatusToggle = useCallback(
    async (item) => {
      if (typeof saveTax !== "function") return;

      const nextStatus = item.status === "Active" ? "Inactive" : "Active";

      try {
        const response = await saveTax({
          taxId: Number(item.taxId ?? item.id),
          tenantId,
          clientId,
          taxCode: item.taxCode || "",
          taxName: item.taxName,
          taxType: item.taxType,
          taxRate: Number(item.taxRate ?? item.taxPercentage ?? 0),
          cgstRate: Number(item.cgst ?? 0),
          sgstRate: Number(item.sgst ?? 0),
          igstRate: Number(item.igst ?? 0),
          isInclusive: Boolean(item.isInclusive),
          isCompound: Boolean(item.isCompound),
          isITCApplicable: Boolean(item.isITCApplicable),
          description: item.description || null,
          erpCode: item.erpCode || null,
          status: nextStatus,
          createdBy,
        });

        if (!isApiSuccess(response)) {
          throw new Error(
            response?.Msg || response?.Message || "Unable to update status.",
          );
        }

        toast.success(`Tax status updated to ${nextStatus}`);
        fetchTaxList();
      } catch (error) {
        console.error("Tax status toggle error:", error);
        toast.error(error?.message || "Failed to update tax status.");
      }
    },
    [tenantId, clientId, createdBy, fetchTaxList],
  );

  // --------------------------------------------------
  // TABLE COLUMNS
  // --------------------------------------------------
  const columns = useMemo(
    () => [
      {
        header: "Tax Name",
        field: "taxName",
        key: "taxName",
        sortable: true,
        body: (item) => (
          <div>
            <span className="fw-semibold text-dark d-block">
              {item.taxName}
            </span>
            <small className="text-muted">{item.taxCode || "—"}</small>
          </div>
        ),
      },
      {
        header: "Tax Type",
        field: "taxType",
        key: "taxType",
        sortable: true,
        body: (item) => (
          <span className="badge bg-light text-dark border px-2 py-1 fw-medium">
            {item.taxType || "—"}
          </span>
        ),
      },
      {
        header: "Total Rate (%)",
        field: "taxPercentage",
        key: "taxPercentage",
        sortable: true,
        body: (item) => (
          <span className="fw-bold text-dark">{item.taxPercentage}%</span>
        ),
      },
      {
        header: "Tax Split (CGST / SGST)",
        field: "cgst",
        key: "cgst",
        sortable: false,
        body: (item) =>
          String(item.taxType).toUpperCase() === "GST" ? (
            <span className="text-muted small">
              CGST {item.cgst}% + SGST {item.sgst}%
            </span>
          ) : (
            <span className="text-muted small">Flat {item.taxPercentage}%</span>
          ),
      },
      {
        header: "Tax Mode",
        field: "isInclusive",
        key: "isInclusive",
        sortable: false,
        body: (item) => (
          <span className="badge bg-light text-secondary border fw-normal">
            {item.isInclusive ? "Inclusive" : "Exclusive"}
          </span>
        ),
      },
      {
        header: "Status",
        field: "status",
        key: "status",
        sortable: true,
        body: (item) => (
          <span
            className={`badge ${getStatusClass(item.status)} cursor-pointer px-2 py-1`}
            title="Click to toggle status"
            onClick={() => handleStatusToggle(item)}
          >
            {item.status || "—"}
          </span>
        ),
      },
      {
        header: "Updated",
        field: "modifiedAt",
        key: "modifiedAt",
        sortable: true,
        body: (item) => {
          const dateVal = item.modifiedAt || item.createdAt;
          return (
            <span className="text-muted">
              {dateVal ? new Date(dateVal).toLocaleDateString("en-IN") : "—"}
            </span>
          );
        },
      },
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
              title="View Tax"
              onClick={() => openTaxModal("view", item)}
            >
              <i className="ti ti-eye" />
            </button>

            <button
              type="button"
              className="p-2 d-flex align-items-center border rounded bg-white"
              title="Edit Tax"
              onClick={() => openTaxModal("edit", item)}
            >
              <i className="ti ti-pencil" />
            </button>
          </div>
        ),
      },
    ],
    [openTaxModal, handleStatusToggle],
  );

  return (
    <div className="bg-white p-2 p-md-3">
      {/* TOP HEADER BAR + ADD TAX BUTTON */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 border-bottom pb-3 mb-4">
        <div>
          <h5 className="fw-bold text-dark mb-1">Menu Taxes & Charges</h5>
          <p className="text-muted small mb-0">
            Configure GST slabs, CGST/SGST splits, and service charges for menu
            items
          </p>
        </div>

        <div className="d-flex align-items-center gap-2">
          <button
            type="button"
            className="btn btn-light border"
            onClick={fetchTaxList}
            disabled={loading}
            title="Refresh"
          >
            <i className="ti ti-refresh" />
          </button>

          <button
            type="button"
            className="btn btn-primary fw-semibold d-inline-flex align-items-center justify-content-center gap-2 px-4 shadow-sm"
            style={{ height: 42, minWidth: 145 }}
            onClick={() => openTaxModal("add")}
          >
            <i className="ti ti-circle-plus fs-16" />
            <span>Add Tax</span>
          </button>
        </div>
      </div>

      {/* FILTER BAR */}
      <div className="bg-light border rounded-3 p-3 p-md-4 mb-4">
        <div className="d-flex flex-wrap align-items-end gap-3">
          <div>
            <label className="form-label fw-semibold text-dark small mb-2">
              Tax Name
            </label>

            <input
              type="text"
              className="form-control bg-white px-3"
              style={{ width: 250, height: 42 }}
              placeholder="Enter tax name or code..."
              value={taxNameInput}
              onChange={(e) => setTaxNameInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearchClick()}
            />
          </div>

          <div>
            <label className="form-label fw-semibold text-dark small mb-2">
              Tax Type
            </label>

            <select
              className="form-select bg-white px-3"
              style={{ width: 200, height: 42 }}
              value={taxTypeInput}
              onChange={(e) => setTaxTypeInput(e.target.value)}
            >
              <option value="All">All Types</option>
              {taxTypeOptions.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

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

      {/* TABLE */}
      {loading && (
        <div className="text-center py-3">
          <span className="spinner-border spinner-border-sm me-2" />
          Loading taxes...
        </div>
      )}

      <div className="table-responsive">
        <PrimeDataTable
          column={columns}
          data={taxes}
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

      {!loading && taxes.length === 0 && (
        <div className="text-center py-5 text-muted">
          <i className="ti ti-receipt-off fs-30 d-block mb-2" />
          No taxes found.
        </div>
      )}
    </div>
  );
};

export default MenuTaxes;
