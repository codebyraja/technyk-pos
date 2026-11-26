import React, { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import PrimeDataTable from "../../../../components/data-table";
import useAppModal from "../../../../core/hooks/useAppModal";
import { MODAL_TYPES } from "../../../../routes/modal_root/modalTypes";

import {
  getMainCategoryList,
  saveMainCategory,
  getCategoryList,
  saveCategory,
  getGroupList,
  saveGroup,
} from "../../../../services/APIs/categoryApi";

import { default_client_id, default_tenant_id } from "../../../../environment";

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

const getTotalRecords = (response, data) => {
  return Number(
    response?.TotalRecords ??
      response?.totalRecords ??
      response?.Data?.TotalRecords ??
      data?.[0]?.TotalRecords ??
      data?.[0]?.totalRecords ??
      data.length,
  );
};

const isApiSuccess = (response) => {
  if (!response) return false;
  if (response?.Status === 0 || response?.status === 0) return false;
  if (response?.Success === 0 || response?.success === 0) return false;
  if (response?.Success === false || response?.success === false) return false;
  return true;
};

const formatDate = (date) => {
  if (!date) return "—";
  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return date;

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const MenuCategories = ({
  tenantId = default_tenant_id,
  clientId = default_client_id,
  createdBy = null,
}) => {
  const { openModal } = useAppModal();

  // Tabs: "parent" | "category" | "grouping"
  const [activeSubTab, setActiveSubTab] = useState("category");

  // API Data
  const [parentCategories, setParentCategories] = useState([]);
  const [categories, setCategories] = useState([]);
  const [groupings, setGroupings] = useState([]);

  // Filters
  const [searchInput, setSearchInput] = useState("");
  const [groupCategoryInput, setGroupCategoryInput] = useState("All");

  const [appliedSearch, setAppliedSearch] = useState("");
  const [appliedGroupCategory, setAppliedGroupCategory] = useState("All");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [rows, setRows] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);

  const [loading, setLoading] = useState(false);

  const currentData =
    activeSubTab === "parent"
      ? parentCategories
      : activeSubTab === "category"
        ? categories
        : groupings;

  // Request Builder
  const getListRequest = useCallback(
    () => ({
      tenantId: tenantId || null,
      clientId: clientId || 0,
      status: null,
      searchText: appliedSearch || null,
      pageNumber: currentPage,
      pageSize: rows,
    }),
    [tenantId, clientId, appliedSearch, currentPage, rows],
  );

  // Fetch List API for active tab
  const fetchList = useCallback(async () => {
    if (!tenantId || !clientId) {
      setParentCategories([]);
      setCategories([]);
      setGroupings([]);
      setTotalRecords(0);
      return;
    }

    try {
      setLoading(true);
      const request = getListRequest();
      let response;

      if (activeSubTab === "parent") {
        response = await getMainCategoryList({
          ...request,
          mainCategoryId: 0,
        });
      } else if (activeSubTab === "category") {
        response = await getCategoryList({
          ...request,
          categoryId: 0,
          mainCategoryId: 0,
        });
      } else {
        response = await getGroupList({
          ...request,
          groupId: 0,
          categoryId: 0,
          mainCategoryId: 0,
        });
      }

      if (!isApiSuccess(response)) {
        throw new Error(
          response?.Msg ||
            response?.Message ||
            response?.message ||
            "Unable to load records.",
        );
      }

      const responseData = getResponseData(response);

      const normalizedData = responseData.map((item) => {
        if (activeSubTab === "parent") {
          return {
            ...item,
            id: item.MainCategoryId ?? item.mainCategoryId,
            mainCategoryId: item.MainCategoryId ?? item.mainCategoryId,
            mainCategoryName:
              item.MainCategoryName ?? item.mainCategoryName ?? "",
            mainCategoryCode:
              item.MainCategoryCode ?? item.mainCategoryCode ?? "",
            name: item.MainCategoryName ?? item.mainCategoryName ?? "",
            code: item.MainCategoryCode ?? item.mainCategoryCode ?? "",
            rank: item.DisplayOrder ?? item.displayOrder ?? 0,
            displayOrder: item.DisplayOrder ?? item.displayOrder ?? 0,
            erpCode: item.ERPCode ?? item.erpCode ?? "",
            description: item.Description ?? item.description ?? "",
            imagePath: item.ImagePath ?? item.imagePath ?? "",
            status: item.Status ?? item.status ?? "",
            createdAt: formatDate(item.CreatedDate ?? item.createdDate),
            modifiedAt: formatDate(item.ModifiedDate ?? item.modifiedDate),
          };
        }

        if (activeSubTab === "category") {
          return {
            ...item,
            id: item.CategoryId ?? item.categoryId,
            categoryId: item.CategoryId ?? item.categoryId,
            categoryName: item.CategoryName ?? item.categoryName ?? "",
            categoryCode: item.CategoryCode ?? item.categoryCode ?? "",
            mainCategoryId: item.MainCategoryId ?? item.mainCategoryId,
            parentCategory:
              item.MainCategoryName ?? item.mainCategoryName ?? "",
            groupName: item.GroupName ?? item.groupName ?? "",
            rank: item.DisplayOrder ?? item.displayOrder ?? 0,
            displayOrder: item.DisplayOrder ?? item.displayOrder ?? 0,
            erpCode: item.ERPCode ?? item.erpCode ?? "",
            description: item.Description ?? item.description ?? "",
            imagePath: item.ImagePath ?? item.imagePath ?? "",
            status: item.Status ?? item.status ?? "",
            createdAt: formatDate(item.CreatedDate ?? item.createdDate),
            modifiedAt: formatDate(item.ModifiedDate ?? item.modifiedDate),
          };
        }

        return {
          ...item,
          id: item.GroupId ?? item.groupId,
          groupId: item.GroupId ?? item.groupId,
          groupName: item.GroupName ?? item.groupName ?? "",
          groupCode: item.GroupCode ?? item.groupCode ?? "",
          categoryId: item.CategoryId ?? item.categoryId,
          categoryName: item.CategoryName ?? item.categoryName ?? "",
          mainCategoryId: item.MainCategoryId ?? item.mainCategoryId,
          mainCategoryName:
            item.MainCategoryName ?? item.mainCategoryName ?? "",
          categories: item.CategoryName ?? item.categoryName ?? "",
          rank: item.DisplayOrder ?? item.displayOrder ?? 0,
          displayOrder: item.DisplayOrder ?? item.displayOrder ?? 0,
          erpCode: item.ERPCode ?? item.erpCode ?? "",
          description: item.Description ?? item.description ?? "",
          imagePath: item.ImagePath ?? item.imagePath ?? "",
          status: item.Status ?? item.status ?? "",
          createdAt: formatDate(item.CreatedDate ?? item.createdDate),
          modifiedAt: formatDate(item.ModifiedDate ?? item.modifiedDate),
        };
      });

      if (activeSubTab === "parent") {
        setParentCategories(normalizedData);
      } else if (activeSubTab === "category") {
        setCategories(normalizedData);
      } else {
        setGroupings(normalizedData);
      }

      setTotalRecords(getTotalRecords(response, responseData));
    } catch (error) {
      console.error("Menu Category API Error:", error);
      toast.error(error?.message || "Failed to load records.");

      if (activeSubTab === "parent") {
        setParentCategories([]);
      } else if (activeSubTab === "category") {
        setCategories([]);
      } else {
        setGroupings([]);
      }
      setTotalRecords(0);
    } finally {
      setLoading(false);
    }
  }, [tenantId, clientId, activeSubTab, getListRequest]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  // Preload groups for Category tab's Group filter dropdown
  useEffect(() => {
    if (
      activeSubTab === "category" &&
      groupings.length === 0 &&
      tenantId &&
      clientId
    ) {
      getGroupList({
        groupId: 0,
        categoryId: 0,
        mainCategoryId: 0,
        tenantId,
        clientId,
        status: null,
        searchText: null,
        pageNumber: 1,
        pageSize: 500,
      })
        .then((res) => {
          const list = getResponseData(res).map((item) => ({
            id: item.GroupId ?? item.groupId,
            groupName: item.GroupName ?? item.groupName ?? "",
            categoryId: item.CategoryId ?? item.categoryId,
          }));
          setGroupings(list);
        })
        .catch(() => {});
    }
  }, [activeSubTab, groupings.length, tenantId, clientId]);

  // Group Category Dropdown Options
  const groupCategoryOptions = useMemo(() => {
    return [
      ...new Set(groupings.map((item) => item.groupName).filter(Boolean)),
    ].sort();
  }, [groupings]);

  // Tab Change
  const handleSubTabChange = (tab) => {
    if (tab === activeSubTab) return;
    setActiveSubTab(tab);
    setSearchInput("");
    setGroupCategoryInput("All");
    setAppliedSearch("");
    setAppliedGroupCategory("All");
    setCurrentPage(1);
  };

  // Search & Reset
  const handleSearchClick = () => {
    setAppliedSearch(searchInput.trim());
    setAppliedGroupCategory(groupCategoryInput);
    setCurrentPage(1);
  };

  const handleShowAllClick = () => {
    setSearchInput("");
    setGroupCategoryInput("All");
    setAppliedSearch("");
    setAppliedGroupCategory("All");
    setCurrentPage(1);
  };

  // --------------------------------------------------
  // MODAL OPEN HANDLERS (ADD / EDIT / VIEW)
  // --------------------------------------------------
  const getModalTypeForTab = useCallback(() => {
    if (activeSubTab === "parent") return MODAL_TYPES.PARENT_CATEGORY;
    if (activeSubTab === "category") return MODAL_TYPES.CATEGORY;
    return MODAL_TYPES.GROUP;
  }, [activeSubTab]);

  const handleOpenAddModal = () => {
    openModal(getModalTypeForTab(), {
      mode: "add",
      data: null,
      tenantId,
      clientId,
      createdBy,
      onSuccess: fetchList,
    });
  };

  const handleOpenRowModal = useCallback(
    (mode, item) => {
      openModal(getModalTypeForTab(), {
        mode,
        data: item,
        tenantId,
        clientId,
        createdBy,
        onSuccess: fetchList,
      });
    },
    [openModal, getModalTypeForTab, tenantId, clientId, createdBy, fetchList],
  );

  // --------------------------------------------------
  // STATUS TOGGLE VIA SAVE API
  // --------------------------------------------------
  const handleToggleStatus = useCallback(
    async (item) => {
      const nextStatus = item.status === "Active" ? "Inactive" : "Active";

      try {
        let response;
        const basePayload = {
          tenantId,
          clientId,
          description: item.description || null,
          imagePath: item.imagePath || null,
          displayOrder: Number(item.displayOrder ?? item.rank ?? 0),
          erpCode: item.erpCode || null,
          status: nextStatus,
          createdBy,
        };

        if (activeSubTab === "parent") {
          response = await saveMainCategory({
            ...basePayload,
            mainCategoryId: Number(item.mainCategoryId ?? item.id),
            mainCategoryCode: item.mainCategoryCode ?? item.code ?? "",
            mainCategoryName: item.mainCategoryName ?? item.name ?? "",
          });
        } else if (activeSubTab === "category") {
          response = await saveCategory({
            ...basePayload,
            categoryId: Number(item.categoryId ?? item.id),
            mainCategoryId: Number(item.mainCategoryId ?? 0),
            categoryCode: item.categoryCode ?? "",
            categoryName: item.categoryName ?? "",
          });
        } else {
          response = await saveGroup({
            ...basePayload,
            groupId: Number(item.groupId ?? item.id),
            mainCategoryId: Number(item.mainCategoryId ?? 0),
            categoryId: Number(item.categoryId ?? 0),
            groupCode: item.groupCode ?? "",
            groupName: item.groupName ?? "",
          });
        }

        if (!isApiSuccess(response)) {
          throw new Error(
            response?.Msg || response?.Message || "Unable to update status.",
          );
        }

        toast.success(`Status updated to ${nextStatus}`);
        fetchList();
      } catch (error) {
        console.error("Status toggle failed:", error);
        toast.error(error?.message || "Failed to update status.");
      }
    },
    [activeSubTab, tenantId, clientId, createdBy, fetchList],
  );

  // Category Group Filter
  const filteredData = useMemo(() => {
    if (activeSubTab !== "category" || appliedGroupCategory === "All") {
      return currentData;
    }

    const matchingCategoryIds = groupings
      .filter((group) => group.groupName === appliedGroupCategory)
      .map((group) => Number(group.categoryId));

    return currentData.filter((item) =>
      matchingCategoryIds.includes(Number(item.id)),
    );
  }, [activeSubTab, currentData, appliedGroupCategory, groupings]);

  // Columns
  const columns = useMemo(() => {
    const commonTailColumns = [
      {
        header: "Rank",
        field: "rank",
        key: "rank",
        sortable: true,
        body: (item) => <span className="fw-medium">{item.rank}</span>,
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
            onClick={() => handleToggleStatus(item)}
          >
            {item.status}
          </span>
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
        header: "Modified",
        field: "modifiedAt",
        key: "modifiedAt",
        sortable: true,
        body: (item) => <span className="text-muted">{item.modifiedAt}</span>,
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
              title="View Details"
              onClick={() => handleOpenRowModal("view", item)}
            >
              <i className="ti ti-eye" />
            </button>

            <button
              type="button"
              className="p-2 d-flex align-items-center border rounded bg-white"
              title="Edit"
              onClick={() => handleOpenRowModal("edit", item)}
            >
              <i className="ti ti-pencil" />
            </button>
          </div>
        ),
      },
    ];

    if (activeSubTab === "parent") {
      return [
        {
          header: "Parent Category Name",
          field: "name",
          key: "name",
          sortable: true,
          body: (item) => (
            <span className="fw-semibold text-dark">{item.name}</span>
          ),
        },
        {
          header: "Code",
          field: "code",
          key: "code",
          sortable: true,
          body: (item) => item.code || "—",
        },
        ...commonTailColumns,
      ];
    }

    if (activeSubTab === "category") {
      return [
        {
          header: "Category Name",
          field: "categoryName",
          key: "categoryName",
          sortable: true,
          body: (item) => (
            <span className="fw-semibold text-dark">{item.categoryName}</span>
          ),
        },
        {
          header: "Parent Category",
          field: "parentCategory",
          key: "parentCategory",
          sortable: true,
          body: (item) => item.parentCategory || "—",
        },
        {
          header: "Group Category",
          field: "groupName",
          key: "groupName",
          sortable: true,
          body: (item) => item.groupName || "—",
        },
        ...commonTailColumns,
      ];
    }

    return [
      {
        header: "Group Name",
        field: "groupName",
        key: "groupName",
        sortable: true,
        body: (item) => (
          <span className="fw-semibold text-dark">{item.groupName}</span>
        ),
      },
      {
        header: "Group Code",
        field: "groupCode",
        key: "groupCode",
        sortable: true,
        body: (item) => item.groupCode || "—",
      },
      {
        header: "Category",
        field: "categories",
        key: "categories",
        sortable: false,
        body: (item) => (
          <div
            style={{
              maxWidth: 420,
              whiteSpace: "normal",
              lineHeight: "1.45",
            }}
          >
            {item.categories || "—"}
          </div>
        ),
      },
      ...commonTailColumns,
    ];
  }, [activeSubTab, handleOpenRowModal, handleToggleStatus]);

  // Tab Labels
  const tabMeta = {
    parent: {
      filterLabel: "Parent category name",
      placeholder: "Enter parent category...",
      addBtnLabel: "Add Parent Category",
      noteText: "Note : Drag row to change order/rank of Parent Categories",
    },
    category: {
      filterLabel: "Category name",
      placeholder: "Enter category name...",
      addBtnLabel: "Add Category",
      noteText: "Note : Drag row to change order/rank of Categories",
    },
    grouping: {
      filterLabel: "Group / Department name",
      placeholder: "Enter group name...",
      addBtnLabel: "Add Group",
      noteText: "Note : Drag row to change order/rank of Group Categories",
    },
  }[activeSubTab];

  return (
    <div className="bg-white p-2 p-md-3">
      {/* TOP SUB-TABS BAR */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 border-bottom pb-3 mb-4">
        <ul className="nav nav-tabs border-0 gap-3 mb-0">
          <li className="nav-item">
            <button
              type="button"
              onClick={() => handleSubTabChange("parent")}
              className={`nav-link border-0 bg-transparent px-3 py-2 fw-semibold position-relative ${
                activeSubTab === "parent" ? "text-primary" : "text-dark"
              }`}
              style={{
                borderBottom:
                  activeSubTab === "parent"
                    ? "2px solid #059669"
                    : "2px solid transparent",
              }}
            >
              Parent Category
            </button>
          </li>

          <li className="nav-item">
            <button
              type="button"
              onClick={() => handleSubTabChange("category")}
              className={`nav-link border-0 bg-transparent px-3 py-2 fw-semibold position-relative ${
                activeSubTab === "category" ? "text-primary" : "text-dark"
              }`}
              style={{
                borderBottom:
                  activeSubTab === "category"
                    ? "2px solid #059669"
                    : "2px solid transparent",
              }}
            >
              Category
            </button>
          </li>

          <li className="nav-item">
            <button
              type="button"
              onClick={() => handleSubTabChange("grouping")}
              className={`nav-link border-0 bg-transparent px-3 py-2 fw-semibold position-relative ${
                activeSubTab === "grouping" ? "text-primary" : "text-dark"
              }`}
              style={{
                borderBottom:
                  activeSubTab === "grouping"
                    ? "2px solid #059669"
                    : "2px solid transparent",
              }}
            >
              Grouping
            </button>
          </li>
        </ul>

        <div className="d-flex gap-2">
          <button
            type="button"
            className="btn btn-light border"
            onClick={fetchList}
            disabled={loading}
            title="Refresh"
          >
            <i className="ti ti-refresh" />
          </button>

          <button
            type="button"
            className="btn btn-primary fw-semibold d-inline-flex align-items-center justify-content-center gap-2 px-4"
            style={{ height: 42, minWidth: 150 }}
            onClick={handleOpenAddModal}
          >
            <i className="ti ti-circle-plus fs-16" />
            <span>{tabMeta.addBtnLabel}</span>
          </button>
        </div>
      </div>

      {/* FILTER BAR */}
      <div className="bg-light border rounded-3 p-3 p-md-4 mb-4">
        <div className="d-flex flex-wrap align-items-end gap-3">
          <div>
            <label className="form-label fw-semibold text-dark small mb-2">
              {tabMeta.filterLabel}
            </label>

            <input
              type="text"
              className="form-control bg-white px-3"
              style={{ width: 250, height: 42 }}
              placeholder={tabMeta.placeholder}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearchClick()}
            />
          </div>

          {activeSubTab === "category" && (
            <div>
              <label className="form-label fw-semibold text-dark small mb-2">
                Group Category
              </label>

              <select
                className="form-select bg-white px-3"
                style={{ width: 220, height: 42 }}
                value={groupCategoryInput}
                onChange={(e) => setGroupCategoryInput(e.target.value)}
              >
                <option value="All">All</option>

                {groupCategoryOptions.map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>
            </div>
          )}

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
      <p className="text-muted small mb-3">{tabMeta.noteText}</p>

      {loading && (
        <div className="text-center py-3">
          <span className="spinner-border spinner-border-sm me-2" />
          Loading records...
        </div>
      )}

      <div className="table-responsive">
        <PrimeDataTable
          key={activeSubTab}
          column={columns}
          data={filteredData}
          rows={rows}
          setRows={(value) => {
            setRows(value);
            setCurrentPage(1);
          }}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          totalRecords={
            appliedGroupCategory !== "All" && activeSubTab === "category"
              ? filteredData.length
              : totalRecords
          }
          dataKey="id"
        />
      </div>

      {!loading && filteredData.length === 0 && (
        <div className="text-center py-5 text-muted">
          <i className="ti ti-category-2 fs-30 d-block mb-2" />
          No records found.
        </div>
      )}
    </div>
  );
};

export default MenuCategories;
