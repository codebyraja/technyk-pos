import React, { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import PrimeDataTable from "../../components/data-table";
import TableTopHead from "../../components/table-top-head";
import SearchFromApi from "../../components/data-table/search";

import useAppModal from "../../core/hooks/useAppModal";
import { MODAL_TYPES } from "../../routes/modal_root/modalTypes";

import {
  getMainCategoryList,
  saveMainCategory,
  getCategoryList,
  saveCategory,
  getGroupList,
  saveGroup,
} from "../../services/APIs/categoryApi";
import { default_client_id, default_tenant_id } from "../../environment";

const PAGE_SIZE_DEFAULT = 10;

const TAB_CONFIG = {
  parent: {
    label: "Main Group",
    icon: "ti ti-folder",
    title: "Main Group List",
    description: "Manage top-level main groups (Parent Categories)",
    addLabel: "Add Main Group",
    modalType: MODAL_TYPES.PARENT_CATEGORY,
    idField: "mainCategoryId",
    listApi: getMainCategoryList,
    saveApi: saveMainCategory,
  },
  category: {
    label: "Group",
    icon: "ti ti-category",
    title: "Group List",
    description: "Manage groups mapped under main groups",
    addLabel: "Add Group",
    modalType: MODAL_TYPES.CATEGORY,
    idField: "categoryId",
    listApi: getCategoryList,
    saveApi: saveCategory,
  },
  group: {
    label: "Sub Group",
    icon: "ti ti-layers-subtract",
    title: "Sub Group List",
    description: "Manage sub-groups mapped under groups & main groups",
    addLabel: "Add Sub Group",
    modalType: MODAL_TYPES.GROUP,
    idField: "groupId",
    listApi: getGroupList,
    saveApi: saveGroup,
  },
};

const getResponseData = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.Data)) return response.Data;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.Result)) return response.Result;
  if (Array.isArray(response?.result)) return response.result;
  return [];
};

const getTotalRecords = (response, rows) => {
  return (
    response?.TotalRecords ??
    response?.totalRecords ??
    response?.Data?.TotalRecords ??
    rows?.[0]?.TotalRecords ??
    rows.length
  );
};

const isApiSuccess = (response) => {
  if (!response) return false;
  if (response?.Status === 0 || response?.status === 0) return false;
  if (response?.Success === 0 || response?.success === 0) return false;
  if (response?.Success === false || response?.success === false) return false;
  return true;
};

// Normalize rows cleanly per tab without key collisions
const normalizeRowByTab = (item, tabKey) => {
  const common = {
    erpCode: item.erpCode ?? item.ERPCode ?? "",
    description: item.description ?? item.Description ?? "",
    imagePath: item.imagePath ?? item.ImagePath ?? "",
    displayOrder: Number(
      item.displayOrder ?? item.DisplayOrder ?? item.SortOrder ?? 0,
    ),
    status: item.status ?? item.Status ?? "Inactive",
    createdOn:
      item.createdOn ??
      item.CreatedOn ??
      item.CreatedDate ??
      item.CreatedAt ??
      "",
  };

  if (tabKey === "parent") {
    return {
      ...common,
      id: item.MainCategoryId ?? item.mainCategoryId ?? item.Id ?? 0,
      mainCategoryId: item.MainCategoryId ?? item.mainCategoryId ?? 0,
      mainCategoryCode: item.MainCategoryCode ?? item.mainCategoryCode ?? "",
      mainCategoryName: item.MainCategoryName ?? item.mainCategoryName ?? "",
    };
  }

  if (tabKey === "category") {
    return {
      ...common,
      id: item.CategoryId ?? item.categoryId ?? item.Id ?? 0,
      categoryId: item.CategoryId ?? item.categoryId ?? 0,
      categoryCode: item.CategoryCode ?? item.categoryCode ?? "",
      categoryName: item.CategoryName ?? item.categoryName ?? "",
      mainCategoryId: item.MainCategoryId ?? item.mainCategoryId ?? 0,
      mainCategoryName: item.MainCategoryName ?? item.mainCategoryName ?? "",
    };
  }

  return {
    ...common,
    id: item.GroupId ?? item.groupId ?? item.Id ?? 0,
    groupId: item.GroupId ?? item.groupId ?? 0,
    groupCode: item.GroupCode ?? item.groupCode ?? "",
    groupName: item.GroupName ?? item.groupName ?? "",
    categoryId: item.CategoryId ?? item.categoryId ?? 0,
    categoryName: item.CategoryName ?? item.categoryName ?? "",
    mainCategoryId: item.MainCategoryId ?? item.mainCategoryId ?? 0,
    mainCategoryName: item.MainCategoryName ?? item.mainCategoryName ?? "",
  };
};

// Build exact DTO payload expected by C# Save APIs
const buildSavePayload = ({
  tabKey,
  formData,
  mode,
  existingData,
  tenantId,
  clientId,
  createdBy,
}) => {
  const base = {
    tenantId: tenantId || null,
    clientId: clientId || 0,
    description: formData.description?.trim() || null,
    imagePath:
      formData.imagePath !== undefined
        ? formData.imagePath
        : existingData?.imagePath || null,
    displayOrder: Number(
      formData.displayOrder ?? existingData?.displayOrder ?? 0,
    ),
    erpCode: formData.erpCode?.trim() || null,
    status: formData.status || "Active",
    createdBy: createdBy ?? formData.createdBy ?? null,
  };

  if (tabKey === "parent") {
    const id =
      mode === "edit"
        ? Number(existingData?.mainCategoryId ?? existingData?.id ?? 0)
        : 0;
    return {
      ...base,
      mainCategoryId: id,
      mainCategoryCode:
        formData.mainCategoryCode ?? existingData?.mainCategoryCode ?? "",
      mainCategoryName: (
        formData.mainCategoryName ??
        formData.categoryName ??
        ""
      ).trim(),
    };
  }

  if (tabKey === "category") {
    const id =
      mode === "edit"
        ? Number(existingData?.categoryId ?? existingData?.id ?? 0)
        : 0;
    return {
      ...base,
      categoryId: id,
      mainCategoryId: Number(
        formData.mainCategoryId ?? existingData?.mainCategoryId ?? 0,
      ),
      categoryCode: formData.categoryCode ?? existingData?.categoryCode ?? "",
      categoryName: (formData.categoryName ?? "").trim(),
    };
  }

  // tabKey === "group" (Sub Group)
  const id =
    mode === "edit"
      ? Number(existingData?.groupId ?? existingData?.id ?? 0)
      : 0;
  return {
    ...base,
    groupId: id,
    mainCategoryId: Number(
      formData.mainCategoryId ?? existingData?.mainCategoryId ?? 0,
    ),
    categoryId: Number(formData.categoryId ?? existingData?.categoryId ?? 0),
    groupCode: formData.groupCode ?? existingData?.groupCode ?? "",
    groupName: (formData.groupName ?? "").trim(),
  };
};

const CategoryList121 = ({
  tenantId = default_tenant_id,
  clientId = default_client_id,
  createdBy = null,
}) => {
  const [activeTab, setActiveTab] = useState("parent");
  const [records, setRecords] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [rows, setRows] = useState(PAGE_SIZE_DEFAULT);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [loading, setLoading] = useState(false);
  const [totalRecords, setTotalRecords] = useState(0);

  const { openModal } = useAppModal();
  const currentTab = TAB_CONFIG[activeTab];

  // --------------------------------------------------
  // LIST API REQUEST
  // --------------------------------------------------
  const getListRequest = useCallback(() => {
    const baseRequest = {
      tenantId: tenantId || null,
      clientId: clientId || 0,
      status: statusFilter === "All" ? "" : statusFilter,
      searchText: searchQuery.trim() || "",
      pageNumber: currentPage,
      pageSize: rows,
    };

    if (activeTab === "parent") {
      return { ...baseRequest, mainCategoryId: 0 };
    }

    if (activeTab === "category") {
      return { ...baseRequest, categoryId: 0, mainCategoryId: 0 };
    }

    return { ...baseRequest, groupId: 0, categoryId: 0, mainCategoryId: 0 };
  }, [
    activeTab,
    tenantId,
    clientId,
    statusFilter,
    searchQuery,
    currentPage,
    rows,
  ]);

  // --------------------------------------------------
  // FETCH RECORDS FOR ACTIVE TAB
  // --------------------------------------------------
  const fetchSectionList = useCallback(async () => {
    if (!tenantId || !clientId) {
      setRecords([]);
      setTotalRecords(0);
      return;
    }

    try {
      setLoading(true);
      const response = await currentTab.listApi(getListRequest());

      if (!isApiSuccess(response)) {
        throw new Error(
          response?.Msg || response?.Message || "Unable to load records.",
        );
      }

      const rawList = getResponseData(response);
      const normalizedData = rawList.map((item) =>
        normalizeRowByTab(item, activeTab),
      );

      setRecords(normalizedData);
      setTotalRecords(getTotalRecords(response, normalizedData));
    } catch (error) {
      console.error(`${currentTab.label} list error:`, error);
      setRecords([]);
      setTotalRecords(0);
      toast.error(error?.message || `Unable to load ${currentTab.label} list.`);
    } finally {
      setLoading(false);
    }
  }, [tenantId, clientId, activeTab, currentTab, getListRequest]);

  useEffect(() => {
    fetchSectionList();
  }, [fetchSectionList]);

  // --------------------------------------------------
  // TAB & SEARCH HANDLERS
  // --------------------------------------------------
  const handleTabChange = (tab) => {
    if (tab === activeTab) return;
    setRecords([]);
    setTotalRecords(0);
    setActiveTab(tab);
    setCurrentPage(1);
    setSearchQuery("");
    setStatusFilter("All");
  };

  const handleSearch = (value) => {
    setSearchQuery(value || "");
    setCurrentPage(1);
  };

  // --------------------------------------------------
  // UNIFIED SAVE HANDLER (Called by Modals)
  // --------------------------------------------------
  const handleSave = useCallback(
    async (formData, mode = "add", existingData = null) => {
      const tab = TAB_CONFIG[activeTab];

      const payload = buildSavePayload({
        tabKey: activeTab,
        formData,
        mode,
        existingData,
        tenantId,
        clientId,
        createdBy,
      });

      const response = await tab.saveApi(payload);

      if (!isApiSuccess(response)) {
        throw new Error(
          response?.Msg || response?.Message || "Unable to save record.",
        );
      }

      await fetchSectionList();
      return response;
    },
    [activeTab, tenantId, clientId, createdBy, fetchSectionList],
  );

  // --------------------------------------------------
  // OPEN MODALS (Add / Edit / View)
  // --------------------------------------------------
  const openAddModal = () => {
    openModal(currentTab.modalType, {
      mode: "add",
      data: null,
      tenantId,
      clientId,
      createdBy,
      onSave: (formData) => handleSave(formData, "add", null),
      onSuccess: fetchSectionList,
    });
  };

  const openRowModal = useCallback(
    (mode, data) => {
      openModal(currentTab.modalType, {
        mode,
        data,
        tenantId,
        clientId,
        createdBy,
        onSave: (formData) => handleSave(formData, mode, data),
        onSuccess: fetchSectionList,
      });
    },
    [
      openModal,
      currentTab.modalType,
      tenantId,
      clientId,
      createdBy,
      handleSave,
      fetchSectionList,
    ],
  );

  // --------------------------------------------------
  // TOGGLE STATUS WITH EXACT DTO PAYLOAD
  // --------------------------------------------------
  // const handleStatusChange = useCallback(
  //   async (rowData) => {
  //     const nextStatus = rowData.status === "Active" ? "Inactive" : "Active";
  //     const tab = TAB_CONFIG[activeTab];

  //     const payload = buildSavePayload({
  //       tabKey: activeTab,
  //       formData: {
  //         ...rowData,
  //         status: nextStatus,
  //       },
  //       mode: "edit",
  //       existingData: rowData,
  //       tenantId,
  //       clientId,
  //       createdBy,
  //     });

  //     try {
  //       const response = await tab.saveApi(payload);

  //       if (!isApiSuccess(response)) {
  //         throw new Error(
  //           response?.Msg || response?.Message || "Status update failed.",
  //         );
  //       }

  //       toast.success(`Status changed to ${nextStatus}`);
  //       await fetchSectionList();
  //     } catch (error) {
  //       console.error("Status update error:", error);
  //       toast.error(error?.message || "Unable to update status.");
  //     }
  //   },
  //   [activeTab, tenantId, clientId, createdBy, fetchSectionList],
  // );

  const handleStatusChange = (unit) => {
    toast("Status update API is not connected yet.", { icon: "ℹ️" });
  };

  // --------------------------------------------------
  // COMMON TAIL COLUMNS
  // --------------------------------------------------
  const commonTailColumns = useMemo(
    () => [
      {
        header: "Description",
        field: "description",
        key: "description",
        sortable: true,
        body: (data) => (
          <span className="text-muted">{data.description || "—"}</span>
        ),
      },
      {
        header: "Rank",
        field: "displayOrder",
        key: "displayOrder",
        sortable: true,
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
            {data.status || "—"}
          </span>
        ),
      },
      {
        header: "Created On",
        field: "createdOn",
        key: "createdOn",
        sortable: true,
        body: (data) => <span>{data.createdOn || "—"}</span>,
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
              title={`View ${currentTab.label}`}
              onClick={() => openRowModal("view", data)}
            >
              <i className="feather icon-eye" />
            </button>

            <button
              type="button"
              className="btn btn-sm btn-light me-2"
              title={`Edit ${currentTab.label}`}
              onClick={() => openRowModal("edit", data)}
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
    ],
    [currentTab.label, openRowModal, handleStatusChange],
  );

  // --------------------------------------------------
  // 1. MAIN GROUP COLUMNS
  // --------------------------------------------------
  const mainGroupColumns = useMemo(
    () => [
      {
        header: "Main Group",
        field: "mainCategoryName",
        key: "mainCategoryName",
        sortable: true,
        body: (data) => (
          <div>
            <span className="fw-semibold d-block">
              {data.mainCategoryName || "—"}
            </span>
            {data.mainCategoryCode && (
              <small className="text-muted">{data.mainCategoryCode}</small>
            )}
          </div>
        ),
      },
      {
        header: "ERP Code",
        field: "erpCode",
        key: "erpCode",
        sortable: true,
        body: (data) => <span>{data.erpCode || "—"}</span>,
      },
      ...commonTailColumns,
    ],
    [commonTailColumns],
  );

  // --------------------------------------------------
  // 2. GROUP (CATEGORY) COLUMNS
  // --------------------------------------------------
  const groupColumns = useMemo(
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
      ...commonTailColumns,
    ],
    [commonTailColumns],
  );

  // --------------------------------------------------
  // 3. SUB GROUP COLUMNS
  // --------------------------------------------------
  const subGroupColumns = useMemo(
    () => [
      {
        header: "Sub Group",
        field: "groupName",
        key: "groupName",
        sortable: true,
        body: (data) => (
          <div>
            <span className="fw-semibold d-block">{data.groupName || "—"}</span>
            {data.groupCode && (
              <small className="text-muted">{data.groupCode}</small>
            )}
          </div>
        ),
      },
      {
        header: "Group",
        field: "categoryName",
        key: "categoryName",
        sortable: true,
        body: (data) => (
          <span className="badge bg-light text-dark border fw-medium">
            {data.categoryName || "—"}
          </span>
        ),
      },
      {
        header: "Main Group",
        field: "mainCategoryName",
        key: "mainCategoryName",
        sortable: true,
        body: (data) => <span>{data.mainCategoryName || "—"}</span>,
      },
      {
        header: "ERP Code",
        field: "erpCode",
        key: "erpCode",
        sortable: true,
        body: (data) => <span>{data.erpCode || "—"}</span>,
      },
      ...commonTailColumns,
    ],
    [commonTailColumns],
  );

  const activeColumns =
    activeTab === "parent"
      ? mainGroupColumns
      : activeTab === "category"
        ? groupColumns
        : subGroupColumns;

  return (
    <div className="page-wrapper">
      <div className="content">
        {/* Page Header */}
        <div className="page-header">
          <div className="add-item d-flex">
            <div className="page-title">
              <h4 className="fw-bold">Category & Group Management</h4>
              <h6>Manage main groups, groups, and sub-groups</h6>
            </div>
          </div>

          <TableTopHead />

          <div className="page-btn">
            <button
              type="button"
              className="btn btn-primary d-inline-flex align-items-center gap-2 px-4"
              style={{ height: 42 }}
              onClick={openAddModal}
            >
              <i className="ti ti-circle-plus fs-16" />
              <span>{currentTab.addLabel}</span>
            </button>
          </div>
        </div>

        {/* Section Tabs */}
        <div className="mb-4">
          <div
            className="d-inline-flex flex-wrap align-items-center gap-2 p-2 bg-white border rounded-3 shadow-xs"
            role="tablist"
          >
            {Object.entries(TAB_CONFIG).map(([key, tab]) => {
              const isActive = activeTab === key;

              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleTabChange(key)}
                  className={`btn d-inline-flex align-items-center gap-2 px-4 py-2 rounded-2 fw-semibold border-0 transition-all ${
                    isActive
                      ? "btn-primary text-white shadow-sm"
                      : "btn-light bg-transparent text-secondary"
                  }`}
                  style={{
                    height: 40,
                    minWidth: 155,
                    justifyContent: "center",
                  }}
                >
                  <i className={`${tab.icon} fs-16`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Section Table Card */}
        <div className="card table-list-card">
          <div className="card-header d-flex align-items-center justify-content-between flex-wrap row-gap-3">
            <div className="d-flex align-items-center gap-2">
              {/* <span className="avatar avatar-md bg-primary-transparent rounded d-flex align-items-center justify-content-center">
                <i className={`${currentTab.icon} fs-18 text-primary`} />
              </span> */}
              <div>
                <h5 className="mb-0 fw-bold">{currentTab.title}</h5>
                <p className="text-muted small mb-0">
                  {currentTab.description}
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
                <p className="text-muted mt-2 mb-0">
                  Loading {currentTab.label.toLowerCase()} records...
                </p>
              </div>
            ) : (
              <div className="table-responsive">
                <PrimeDataTable
                  key={activeTab}
                  column={activeColumns}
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
      </div>
    </div>
  );
};

export default CategoryList121;
