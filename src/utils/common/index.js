export const isActiveStatus = (status) =>
  String(status ?? "").toLowerCase() === "active";
