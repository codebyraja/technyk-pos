import apiClient from "./apiClient";

// =====================================
// MAIN CATEGORY
// =====================================

export const getMainCategoryList = (data) =>
  apiClient.post("Master/GetMainCategoryList", data);

export const saveMainCategory = (data) =>
  apiClient.post("Master/SaveMainCategory", data);

// =====================================
// CATEGORY
// =====================================

export const getCategoryList = (data) =>
  apiClient.post("Master/GetCategoryList", data);

export const saveCategory = (data) =>
  apiClient.post("Master/SaveCategory", data);

// =====================================
// GROUP
// =====================================

export const getGroupList = (data) =>
  apiClient.post("Master/GetGroupList", data);

export const saveGroup = (data) => apiClient.post("Master/SaveGroup", data);
