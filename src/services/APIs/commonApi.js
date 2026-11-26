import apiClient from "./apiClient";

export const getOutletList = (data) =>
  apiClient.post("Master/GetOutletList", data);
