import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";

import CommonFooter from "../../components/footer/commonFooter";
import PrimeDataTable from "../../components/data-table";
import TableTopHead from "../../components/table-top-head";
import DeleteModal from "../../components/delete-modal";
import SearchFromApi from "../../components/data-table/search";

import useAppModal from "../../core/hooks/useAppModal";
import { MODAL_TYPES } from "../../routes/modal_root/modalTypes";

import { getTaxList } from "../../services/APIs/masterApi";
import { default_client_id, default_tenant_id } from "../../environment";

// Response handler - same as MenuTaxes
const getResponseData = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.Data)) return response.Data;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.Result)) return response.Result;
  if (Array.isArray(response?.result)) return response.result;

  return [];
};

export const TaxRateList = ({
  masterType,
  tenantId = default_tenant_id,
  clientId = default_client_id,
}) => {
  const { openModal } = useAppModal();

  const [taxes, setTaxes] = useState([]);
  const [loading, setLoading] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [rows, setRows] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedTaxes, setSelectedTaxes] = useState([]);

  // API Request
  const getTaxRequest = useCallback(
    () => ({
      taxId: 0,
      tenantId: tenantId || null,
      clientId: clientId || 0,
      taxType: masterType || "",
      status: statusFilter === "All" ? "" : statusFilter,
      searchText: searchQuery.trim() || "",
      pageNumber: currentPage,
      pageSize: rows,
    }),
    [
      tenantId,
      clientId,
      masterType,
      statusFilter,
      searchQuery,
      currentPage,
      rows,
    ],
  );

  // Get Tax List API
  const fetchTaxList = useCallback(async () => {
    if (!tenantId || !clientId) {
      setTaxes([]);
      setTotalRecords(0);
      return;
    }

    try {
      setLoading(true);

      const response = await getTaxList(getTaxRequest());

      if (response?.Status === 0 || response?.status === 0) {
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

        name: item.TaxName ?? item.taxName ?? "",

        taxCode: item.TaxCode ?? item.taxCode ?? "",

        taxType: item.TaxType ?? item.taxType ?? "",

        rate: Number(item.TaxRate ?? item.taxRate ?? 0),

        cgst: Number(item.CGSTRate ?? item.cgstRate ?? 0),

        sgst: Number(item.SGSTRate ?? item.sgstRate ?? 0),

        igst: Number(item.IGSTRate ?? item.igstRate ?? 0),

        erpCode: item.ERPCode ?? item.erpCode ?? "",

        description: item.Description ?? item.description ?? "",

        isInclusive: item.IsInclusive ?? item.isInclusive ?? false,

        isCompound: item.IsCompound ?? item.isCompound ?? false,

        isITCApplicable: item.IsITCApplicable ?? item.isITCApplicable ?? false,

        status: item.Status ?? item.status ?? "",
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

      setSelectedTaxes([]);
    } catch (error) {
      console.error("Tax Rate List API Error:", error);

      toast.error(error?.message || "Failed to load tax rates.");

      setTaxes([]);
      setTotalRecords(0);
    } finally {
      setLoading(false);
    }
  }, [tenantId, clientId, getTaxRequest]);

  // API Call
  useEffect(() => {
    fetchTaxList();
  }, [fetchTaxList]);

  // Search
  const handleSearch = (value) => {
    setSearchQuery(value || "");
    setCurrentPage(1);
  };

  // Status
  const getStatus = (status) => {
    if (
      status === true ||
      status === 1 ||
      String(status).toLowerCase() === "active"
    ) {
      return "Active";
    }

    return "Inactive";
  };

  const handleStatusChange = (unit) => {
    toast("Status update API is not connected yet.", { icon: "ℹ️" });
  };

  // Add / Edit / View Modal
  const openTaxModal = (mode, data = null) => {
    openModal(
      MODAL_TYPES.TAX_RATE,
      {
        mode,
        data,
        masterType,
        tenantId,
        clientId,
        onSuccess: fetchTaxList,
      },
      { size: "lg" },
    );
  };

  // Table Columns
  const columns = [
    {
      field: "name",
      header: "Tax Name",
      key: "name",
      sortable: true,
      body: (rowData) => <span className="fw-semibold">{rowData.name}</span>,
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
      field: "rate",
      header: "GST Rate",
      key: "rate",
      sortable: true,
      body: (rowData) => `${Number(rowData.rate || 0)}%`,
    },
    {
      field: "cgst",
      header: "CGST",
      key: "cgst",
      sortable: true,
      body: (rowData) => `${Number(rowData.cgst || 0)}%`,
    },
    {
      field: "sgst",
      header: "SGST",
      key: "sgst",
      sortable: true,
      body: (rowData) => `${Number(rowData.sgst || 0)}%`,
    },
    {
      field: "igst",
      header: "IGST",
      key: "igst",
      sortable: true,
      body: (rowData) => `${Number(rowData.igst || 0)}%`,
    },
    {
      field: "erpCode",
      header: "ERP Code",
      key: "erpCode",
      sortable: true,
      body: (rowData) => rowData.erpCode || "—",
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
            title="View unit"
            onClick={() => openTaxModal("view", data)}
          >
            <i className="feather icon-eye" />
          </button>

          <button
            type="button"
            className="btn btn-sm btn-light me-2"
            title="Edit unit"
            onClick={() => openTaxModal("edit", data)}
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

  // Summary
  const activeCount = taxes.filter(
    (tax) => getStatus(tax.status) === "Active",
  ).length;

  const inactiveCount = taxes.filter(
    (tax) => getStatus(tax.status) === "Inactive",
  ).length;

  return (
    <>
      <div className="page-wrapper">
        <div className="content">
          {/* Page Header */}
          <div className="page-header">
            <div className="add-item d-flex">
              <div className="page-title">
                <h4 className="fw-bold">GST Rate Master</h4>
                <h6>Manage GST rates, tax components and ERP codes</h6>
              </div>
            </div>

            <TableTopHead />

            <div className="page-btn">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => openTaxModal("add")}
              >
                <i className="ti ti-circle-plus me-1" />
                Add GST Rate
              </button>
            </div>
          </div>

          {/* Summary Cards */}
          <div className="row g-3 mb-4">
            {[
              {
                label: "Total Tax Rates",
                count: totalRecords,
                icon: "ti ti-percentage",
                color: "primary",
              },
              {
                label: "Active Tax Rates",
                count: activeCount,
                icon: "ti ti-check",
                color: "success",
              },
              {
                label: "Inactive Tax Rates",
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

          {/* Tax Rate Table */}
          <div className="card table-list-card">
            <div className="card-header d-flex align-items-center justify-content-between flex-wrap row-gap-3">
              <div>
                <h5 className="mb-1">GST Rates</h5>
                <p className="text-muted mb-0">
                  View and manage configured GST slabs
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
              {loading && (
                <div className="text-center py-3">
                  <span className="spinner-border spinner-border-sm me-2" />
                  Loading GST rates...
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
                  selectionMode="checkbox"
                  selection={selectedTaxes}
                  onSelectionChange={(e) => setSelectedTaxes(e.value)}
                  dataKey="id"
                />
              </div>
            </div>
          </div>
        </div>

        <CommonFooter />
      </div>

      <DeleteModal />
    </>
  );
};

export default TaxRateList;
