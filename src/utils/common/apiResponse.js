// apiResponse.js

// ============================================================================
// 1. COMMON API RESPONSE & MASTER LIST HELPERS
// ============================================================================

export const getResponse = (response) => {
  if (Array.isArray(response)) return response;

  const list =
    response?.Data ?? response?.data ?? response?.Result ?? response?.result;

  return Array.isArray(list) ? list : [];
};

export const isApiSuccess = (response) =>
  !!response &&
  response.Status !== 0 &&
  response.status !== 0 &&
  response.Success !== 0 &&
  response.success !== 0 &&
  response.Success !== false &&
  response.success !== false;

export const getTotalRecords = (response, list = []) =>
  response?.TotalRecords ??
  response?.totalRecords ??
  response?.Data?.TotalRecords ??
  list?.[0]?.TotalRecords ??
  list.length;

export const getFieldValue = (item, ...keys) => {
  for (const key of keys) {
    if (item?.[key] !== undefined && item?.[key] !== null) {
      return item[key];
    }
  }

  return "";
};

export const normalizeCommonMasterRow = (item) => ({
  erpCode: getFieldValue(item, "erpCode", "ERPCode"),
  description: getFieldValue(item, "description", "Description"),
  imagePath: getFieldValue(item, "imagePath", "ImagePath"),
  displayOrder: Number(
    getFieldValue(item, "displayOrder", "DisplayOrder", "SortOrder") || 0,
  ),
  status: getFieldValue(item, "status", "Status") || "Inactive",
  createdOn: getFieldValue(
    item,
    "createdOn",
    "CreatedOn",
    "CreatedDate",
    "CreatedAt",
  ),
});

// ============================================================================
// 2. LOCATION MAPPING & ENTITY NORMALIZATION HELPERS
// ============================================================================

export const normalizeId = (id) => String(id ?? "");

export const isActive = (status) => {
  if (status === undefined || status === null || status === "") return true;

  return (
    status === true ||
    status === 1 ||
    String(status).toLowerCase() === "active" ||
    String(status).toLowerCase() === "true" ||
    String(status) === "1"
  );
};

export const normalizeStatus = (status) =>
  isActive(status) ? "Active" : "Inactive";

export const parseApiResponse = (response) => {
  const result = response?.data ?? response;

  if (
    result?.success === false ||
    result?.Success === false ||
    result?.success === 0 ||
    result?.Success === 0 ||
    result?.status === 0 ||
    result?.Status === 0
  ) {
    throw new Error(
      result?.message ||
        result?.Message ||
        result?.msg ||
        result?.Msg ||
        "API request failed.",
    );
  }

  return result;
};

export const extractList = (response) => {
  let data = parseApiResponse(response);

  for (let i = 0; i < 5 && data && !Array.isArray(data); i += 1) {
    const next =
      data.Data ??
      data.data ??
      data.Result ??
      data.result ??
      data.Items ??
      data.items ??
      data.Records ??
      data.records;

    if (next === undefined || next === data) break;
    data = next;
  }

  return Array.isArray(data) ? data : [];
};

export const formatLocation = (item) => ({
  locationId: item.LocationId ?? item.locationId ?? item.Id ?? item.id ?? 0,
  locationName:
    item.LocationName ??
    item.locationName ??
    item.AreaName ??
    item.areaName ??
    item.Name ??
    item.name ??
    "",
  status: normalizeStatus(item.Status ?? item.status),
});
