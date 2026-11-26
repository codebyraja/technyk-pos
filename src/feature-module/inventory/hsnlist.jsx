import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import PrimeDataTable from "../../components/data-table";
import TableTopHead from "../../components/table-top-head";
import SearchFromApi from "../../components/data-table/search";
import { getHSNList } from "../../services/APIs/masterApi";
import { default_client_id, default_tenant_id } from "../../environment";
import useAppModal from "../../core/hooks/useAppModal";
import { MODAL_TYPES } from "../../routes/modal_root/modalTypes";

const HSNMaster = () => {
  const { openModal } = useAppModal();

  const [hsnData, setHsnData] = useState([]);
  const [loading, setLoading] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [rows, setRows] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);

  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const getHSNRequest = useCallback(
    () => ({
      hsnId: 0,
      tenantId: default_tenant_id || null,
      clientId: default_client_id || 0,
      hsnType: typeFilter === "All" ? null : typeFilter,
      status: statusFilter === "All" ? null : statusFilter,
      searchText: searchQuery.trim() || null,
      pageNumber: currentPage,
      pageSize: rows,
    }),
    [typeFilter, statusFilter, searchQuery, currentPage, rows],
  );

  const fetchHSNList = useCallback(async () => {
    if (!default_tenant_id || !default_client_id) {
      setHsnData([]);
      setTotalRecords(0);
      return;
    }

    try {
      setLoading(true);

      const response = await getHSNList(getHSNRequest());

      if (response?.Status === 0 || response?.status === 0) {
        throw new Error(
          response?.Msg ||
            response?.Message ||
            response?.message ||
            "Unable to load HSN/SAC records.",
        );
      }

      // Same response handling pattern as Unit List
      let records = [];

      if (Array.isArray(response)) {
        records = response;
      } else if (Array.isArray(response?.Data)) {
        records = response.Data;
      } else if (Array.isArray(response?.data)) {
        records = response.data;
      } else if (Array.isArray(response?.Result)) {
        records = response.Result;
      } else if (Array.isArray(response?.result)) {
        records = response.result;
      }

      const mappedData = records.map((item) => ({
        id: item.HSNId ?? item.hsnId ?? 0,
        codeType: item.HSNType ?? item.hsnType ?? "HSN",
        hsnCode: item.HSNCode ?? item.hsnCode ?? "",
        description:
          item.Description ??
          item.description ??
          item.HSNName ??
          item.hsnName ??
          "",
        gstRate: item.GSTPercentage ?? item.gstPercentage ?? 0,
        erpCode: item.ERPCode ?? item.erpCode ?? "",
        status: item.Status ?? item.status ?? "",
        createdOn:
          item.CreatedOn ??
          item.CreatedDate ??
          item.CreatedAt ??
          item.createdOn ??
          "",
      }));

      setHsnData(mappedData);

      const apiTotalRecords =
        response?.TotalRecords ??
        response?.totalRecords ??
        response?.Data?.TotalRecords ??
        response?.data?.TotalRecords ??
        records?.[0]?.TotalRecords ??
        records?.[0]?.totalRecords;

      setTotalRecords(
        apiTotalRecords !== undefined && apiTotalRecords !== null
          ? Number(apiTotalRecords)
          : mappedData.length,
      );
    } catch (error) {
      console.error("Get HSN/SAC List Error:", error);
      toast.error(error?.message || "Failed to load HSN/SAC list.");
      setHsnData([]);
      setTotalRecords(0);
    } finally {
      setLoading(false);
    }
  }, [getHSNRequest]);

  useEffect(() => {
    fetchHSNList();
  }, [fetchHSNList]);

  const handleSearch = (value) => {
    setSearchQuery(value || "");
    setCurrentPage(1);
  };

  // Delete API is not available yet.
  const handleDelete = () => {
    toast("Delete API is not connected yet.", {
      icon: "ℹ️",
    });
  };

  // Status Change (UI only)
  const handleStatusChange = (item) => {
    setHsnData((previous) =>
      previous.map((row) =>
        row.id === item.id
          ? {
              ...row,
              status: row.status === "Active" ? "Inactive" : "Active",
            }
          : row,
      ),
    );
  };

  // Table Columns
  const columns = [
    {
      header: "HSN / SAC Code",
      field: "hsnCode",
      key: "hsnCode",
      sortable: true,
      body: (data) => <span className="fw-semibold">{data.hsnCode}</span>,
    },
    {
      header: "Code Type",
      field: "codeType",
      key: "codeType",
      sortable: true,
      body: (data) => (
        <span
          className={`badge ${
            data.codeType === "HSN" ? "bg-primary" : "bg-info"
          }`}
        >
          {data.codeType}
        </span>
      ),
    },
    {
      header: "Description",
      field: "description",
      key: "description",
      sortable: true,
    },
    {
      header: "GST Rate",
      field: "gstRate",
      key: "gstRate",
      sortable: true,
      body: (data) => `${data.gstRate}%`,
    },
    {
      header: "Cess Rate",
      field: "cessRate",
      key: "cessRate",
      sortable: true,
      body: (data) => `${data.cessRate || 0}%`,
    },
    {
      header: "ERP Code",
      field: "erpCode",
      key: "erpCode",
      sortable: true,
      body: (data) => data.erpCode || "—",
    },
    {
      header: "Status",
      field: "status",
      key: "status",
      sortable: true,
      body: (data) => (
        <span
          className={`badge ${
            data.status === "Active" ? "bg-success" : "bg-secondary"
          }`}
        >
          {data.status}
        </span>
      ),
    },
    {
      header: "Created On",
      field: "createdOn",
      key: "createdOn",
      sortable: true,
    },
    {
      header: "Actions",
      field: "actions",
      key: "actions",
      sortable: false,
      body: (data) => (
        <div className="edit-delete-action d-flex align-items-center">
          {/* View */}
          <button
            type="button"
            className="btn btn-sm btn-light me-2"
            title="View"
            onClick={() => openHSNModal("view", data)}
          >
            <i className="feather icon-eye" />
          </button>

          {/* Edit */}
          <button
            type="button"
            className="btn btn-sm btn-light me-2"
            title="Edit"
            onClick={() => openHSNModal("edit", data)}
          >
            <i className="feather icon-edit" />
          </button>

          {/* Status */}
          {/* <button
            type="button"
            className="btn btn-sm btn-light me-2"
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
          </button> */}

          {/* Delete */}
          <button
            type="button"
            className="btn btn-sm btn-light"
            title="Delete"
            onClick={() => handleDelete(data)}
          >
            <i className="feather icon-trash-2" />
          </button>
        </div>
      ),
    },
  ];

  // Summary
  const activeCount = hsnData.filter((item) => item.status === "Active").length;

  const inactiveCount = hsnData.length - activeCount;

  const summary = [
    {
      label: "Total HSN / SAC",
      count: hsnData.length,
      icon: "ti ti-list-details",
      color: "primary",
    },
    {
      label: "Active Codes",
      count: activeCount,
      icon: "ti ti-check",
      color: "success",
    },
    {
      label: "Inactive Codes",
      count: inactiveCount,
      icon: "ti ti-ban",
      color: "secondary",
    },
  ];

  // Add / Edit / View Modal
  const openHSNModal = (mode, data = null) => {
    openModal(
      MODAL_TYPES.HSN_SAC,
      {
        mode,
        data,
        tenantId: default_tenant_id,
        clientId: default_client_id,
      },
      { size: "lg" },
    );
  };

  return (
    <div className="page-wrapper">
      <div className="content">
        {/* Page Header */}
        <div className="page-header">
          <div className="add-item d-flex">
            <div className="page-title">
              <h4 className="fw-bold">HSN / SAC Master</h4>
              <h6>Manage GST classification and tax codes</h6>
            </div>
          </div>

          <TableTopHead />

          <div className="page-btn">
            <Link
              to="#"
              className="btn btn-primary"
              onClick={() => openHSNModal("add")}
            >
              <i className="ti ti-circle-plus me-1" />
              Add HSN / SAC
            </Link>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="row g-3 mb-4">
          {summary.map((item) => (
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

        {/* HSN / SAC Table */}
        <div className="card table-list-card">
          <div className="card-header d-flex align-items-center justify-content-between flex-wrap row-gap-3">
            <div>
              <h5 className="mb-1">HSN / SAC Codes</h5>
              <p className="text-muted mb-0">
                View and manage GST classification codes
              </p>
            </div>

            <div className="d-flex align-items-center gap-2 flex-wrap">
              {/* Type Filter */}
              <select
                className="form-select"
                style={{ width: "140px" }}
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="All">All Types</option>
                <option value="HSN">HSN</option>
                <option value="SAC">SAC</option>
              </select>

              {/* Status Filter */}
              <select
                className="form-select"
                style={{ width: "140px" }}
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

              {/* Search */}
              <SearchFromApi
                callback={handleSearch}
                rows={rows}
                setRows={setRows}
              />
            </div>
          </div>

          <div className="card-body">
            {loading && (
              <div className="text-center py-3">
                Loading HSN / SAC records...
              </div>
            )}
            <div className="table-responsive">
              <PrimeDataTable
                column={columns}
                data={hsnData}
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
          </div>
        </div>
      </div>
    </div>
  );
};

export default HSNMaster;
