import React, { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import PrimeDataTable from "../../../components/data-table";
import SearchFromApi from "../../../components/data-table/search";
import useAppModal from "../../../core/hooks/useAppModal";
import { MODAL_TYPES } from "../../../routes/modal_root/modalTypes";
import {
  getCategoryList,
  saveCategory,
} from "../../../services/APIs/categoryApi";

import {
  PAGE_SIZE_DEFAULT,
  normalizeRowByTab,
  buildSavePayload,
  getCommonTailColumns,
} from "./categoryHelpers";
import {
  getResponse,
  getTotalRecords,
  isApiSuccess,
} from "../../../utils/common/apiResponse";

const GroupList = ({ addTrigger, onAddTriggerReset }) => {
  const [records, setRecords] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [rows, setRows] = useState(PAGE_SIZE_DEFAULT);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(false);
  const [totalRecords, setTotalRecords] = useState(0);

  const { openModal } = useAppModal();

  const fetchList = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getCategoryList({
        categoryId: 0,
        mainCategoryId: 0,
        status: statusFilter === "All" ? "" : statusFilter,
        searchText: searchQuery.trim() || "",
        pageNumber: currentPage,
        pageSize: rows,
      });

      if (!isApiSuccess(response)) {
        throw new Error(
          response?.Msg || response?.Message || "Unable to load records.",
        );
      }

      const rawList = getResponse(response);
      const normalizedData = rawList.map((item) =>
        normalizeRowByTab(item, "category"),
      );

      setRecords(normalizedData);
      setTotalRecords(getTotalRecords(response, normalizedData));
    } catch (error) {
      console.error("Group list error:", error);
      setRecords([]);
      setTotalRecords(0);
      toast.error(error?.message || "Unable to load Group list.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, searchQuery, currentPage, rows]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const handleSearch = (value) => {
    setSearchQuery(value || "");
    setCurrentPage(1);
  };

  const handleSave = useCallback(
    async (formData, mode = "add", existingData = null) => {
      const payload = buildSavePayload({
        tabKey: "category",
        formData,
        mode,
        existingData,
        createdBy: null,
      });

      const response = await saveCategory(payload);

      if (!isApiSuccess(response)) {
        throw new Error(
          response?.Msg || response?.Message || "Unable to save record.",
        );
      }

      await fetchList();
      return response;
    },
    [fetchList],
  );

  const openRowModal = useCallback(
    (mode, data = null) => {
      openModal(MODAL_TYPES.CATEGORY, {
        mode,
        data,
        onSave: (formData) => handleSave(formData, mode, data),
        onSuccess: fetchList,
      });
    },
    [openModal, handleSave, fetchList],
  );

  useEffect(() => {
    if (addTrigger > 0) {
      openRowModal("add", null);
      onAddTriggerReset?.();
    }
  }, [addTrigger, openRowModal, onAddTriggerReset]);

  const handleStatusChange = useCallback(() => {
    toast("Status update API is not connected yet.", { icon: "ℹ️" });
  }, []);

  const columns = useMemo(
    () => [
      {
        header: "Group",
        field: "categoryName",
        key: "categoryName",
        sortable: true,
        body: (data) => (
          <div>
            <span className="fw-semibold d-block">
              {data.categoryName || "—"}
            </span>
            {data.categoryCode && (
              <small className="text-muted">{data.categoryCode}</small>
            )}
          </div>
        ),
      },
      {
        header: "Main Group",
        field: "mainCategoryName",
        key: "mainCategoryName",
        sortable: true,
        body: (data) => (
          <span className="badge bg-light text-dark border fw-medium">
            {data.mainCategoryName || "—"}
          </span>
        ),
      },
      {
        header: "ERP Code",
        field: "erpCode",
        key: "erpCode",
        sortable: true,
        body: (data) => <span>{data.erpCode || "—"}</span>,
      },
      ...getCommonTailColumns({
        label: "Group",
        openRowModal,
        handleStatusChange,
      }),
    ],
    [openRowModal, handleStatusChange],
  );

  return (
    <div className="card table-list-card">
      <div className="card-header d-flex align-items-center justify-content-between flex-wrap row-gap-3">
        <div className="d-flex align-items-center gap-2">
          <div>
            <h5 className="mb-0 fw-bold">Group List</h5>
            <p className="text-muted small mb-0">
              Manage groups mapped under main groups
            </p>
          </div>
        </div>

        <div className="d-flex align-items-center gap-2 flex-wrap">
          <select
            className="form-select"
            style={{ width: "150px", height: 40 }}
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
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="text-muted mt-2 mb-0">Loading group records...</p>
          </div>
        ) : (
          <div className="table-responsive">
            <PrimeDataTable
              column={columns}
              data={records}
              searchQuery={undefined}
              rows={rows}
              setRows={setRows}
              currentPage={currentPage}
              setCurrentPage={setCurrentPage}
              totalRecords={totalRecords}
              dataKey="id"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default GroupList;
