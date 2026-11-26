import apiClient from "./apiClient";

// ==================== UNIT MASTER ====================

export const getUnitList = (data) => apiClient.post("Master/GetUnitList", data);

export const saveUnit = (data) => apiClient.post("Master/SaveUnit", data);

// ==================== UNIT CONVERSION MASTER ====================

export const getUnitConversionList = (data) =>
  apiClient.post("Master/GetUnitConversionList", data);

export const saveUnitConversion = (data) =>
  apiClient.post("Master/SaveUnitConversion", data);

// ==================== TAX MASTER ====================

export const getTaxList = (data) => apiClient.post("Master/GetTaxList", data);

export const saveTax = (data) => apiClient.post("Master/SaveTax", data);

// ==================== HSN / SAC MASTER ====================

export const getHSNList = (data) =>
  apiClient.post("Master/GetHSNSACList", data);

export const saveHSNSAC = (data) => apiClient.post("Master/SaveHSNSAC", data);

// ==================== ITEM MASTER ====================

export const getItemList = (data) => apiClient.post("Master/GetItemList", data);

export const saveItem = (data) => apiClient.post("Master/SaveItem", data);

// ==================== OUTLET MASTER ====================

export const getOutletList = (data) =>
  apiClient.post("Master/GetOutletList", data);

export const saveOutlet = async (payload) => {
  return await apiClient.post("Master/SaveOutlet", payload);
};

// ==================== LOCATION MASTER ====================

export const getLocationList = (data) =>
  apiClient.post("Master/GetLocationList", data);

export const saveLocation = (data) =>
  apiClient.post("Master/SaveLocation", data);

// ==================== TABLE MASTER ====================

export const getTableList = (data) =>
  apiClient.post("Master/GetTableList", data);

export const saveTable = (data) => apiClient.post("Master/SaveTable", data);

// ==================== PAYMENT MODE MASTER ====================

export const getPaymentModeList = (data) =>
  apiClient.post("Master/GetPaymentModeList", data);

export const savePaymentMode = (data) =>
  apiClient.post("Master/SavePaymentMode", data);

// ==================== WAITER MASTER ====================

export const getWaiterList = (data) =>
  apiClient.post("Master/GetWaiterList", data);

export const saveWaiter = (data) => apiClient.post("Master/SaveWaiter", data);

// ==================== TABLE LOCATION MAPPING ====================

export const getTableLocationMapping = (data) =>
  apiClient.post("Master/GetTableLocationMapping", data);

export const saveTableLocationMapping = (data) =>
  apiClient.post("Master/SaveTableLocationMapping", data);

// ==================== WAITER LOCATION MAPPING ====================

export const getWaiterLocationMapping = (data) =>
  apiClient.post("Master/GetWaiterLocationMapping", data);

export const saveWaiterLocationMapping = (data) =>
  apiClient.post("Master/SaveWaiterLocationMapping", data);

// ==================== COUNTER LOCATION MAPPING ====================

export const getCounterLocationMapping = (data) =>
  apiClient.post("Master/GetCounterLocationMapping", data);

export const saveCounterLocationMapping = (data) =>
  apiClient.post("Master/SaveCounterLocationMapping", data);

// ==================== PAYMENT MODE LOCATION MAPPING ====================

export const getPaymentModeLocationMapping = (data) =>
  apiClient.post("Master/GetPaymentModeLocationMapping", data);

export const savePaymentModeLocationMapping = (data) =>
  apiClient.post("Master/SavePaymentModeLocationMapping", data);

export const getCounterList = (data) =>
  apiClient.post("Master/getCounterList", data);

export const saveCounter = (data) => apiClient.post("Master/saveCounter", data);
