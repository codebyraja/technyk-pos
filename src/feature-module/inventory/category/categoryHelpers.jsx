import React from "react";
import { formatDateTime } from "../../../utils/common/formatters";

export const PAGE_SIZE_DEFAULT = 10;

export const normalizeRowByTab = (item, tabKey) => {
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

export const buildSavePayload = ({
  tabKey,
  formData,
  mode,
  existingData,
  createdBy,
}) => {
  const base = {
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

export const getCommonTailColumns = ({
  label,
  openRowModal,
  handleStatusChange,
}) => [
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
    body: (data) => <span>{formatDateTime(data.createdOn) || "-"}</span>,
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
          title={`View ${label}`}
          onClick={() => openRowModal("view", data)}
        >
          <i className="feather icon-eye" />
        </button>

        <button
          type="button"
          className="btn btn-sm btn-light me-2"
          title={`Edit ${label}`}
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
];
