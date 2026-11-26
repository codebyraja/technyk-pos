import React, { useMemo } from "react";
import LocationEntityMapping from "./LocationEntityMapping";
import {
  getWaiterList,
  getWaiterLocationMapping,
  saveWaiterLocationMapping,
} from "../../../services/APIs/masterApi";
import {
  normalizeId,
  isActive,
  extractList,
  parseApiResponse,
} from "../../../utils/common/apiResponse";

const WaiterLocationMapping = (props) => {
  const config = useMemo(
    () => ({
      entityLabel: "Waiter",
      entityPlural: "Waiters",
      sectionTitle: "All Waiters",
      sectionSubtitle: "Select waiters to assign to the chosen location",
      emptyIcon: "ti ti-user-off",
      emptyMessage:
        "No active waiters found for this outlet. Please add waiters in Restaurant Masters first.",
      cardIcon: "ti ti-user",
      ruleBadge: "Waiter → Multiple Locations",
      ruleDescription:
        "Assign waiters to the locations where they can take orders.",

      fetchEntities: async () => {
        const res = await getWaiterList({
          waiterId: 0,
          status: "Active",
          searchText: "",
          pageNumber: 1,
          pageSize: 500,
        });

        return extractList(res)
          .map((item) => {
            const id = normalizeId(
              item.WaiterId ??
                item.waiterId ??
                item.EmployeeId ??
                item.employeeId ??
                item.Id ??
                item.id ??
                "",
            );
            const waiterName =
              item.WaiterName ??
              item.waiterName ??
              item.EmployeeName ??
              item.employeeName ??
              item.Name ??
              item.name ??
              "Waiter";
            const waiterCode =
              item.WaiterCode ??
              item.waiterCode ??
              item.EmployeeCode ??
              item.employeeCode ??
              item.Code ??
              item.code ??
              "";
            const mobileNumber =
              item.MobileNumber ??
              item.mobileNumber ??
              item.Phone ??
              item.phone ??
              "";

            return {
              id,
              title: waiterName,
              subtitle: waiterCode ? `Code: ${waiterCode}` : "Staff / Waiter",
              badgeIcon: "ti ti-phone",
              badgeText: mobileNumber || "No Contact",
              rawName: waiterName,
            };
          })
          .filter((w) => w.id);
      },

      fetchMappings: async (locationId) => {
        const res = await getWaiterLocationMapping({
          locationId: Number(locationId),
        });

        return extractList(res)
          .filter((item) => isActive(item.Status ?? item.status))
          .map((item) =>
            normalizeId(
              item.WaiterId ??
                item.waiterId ??
                item.EmployeeId ??
                item.employeeId ??
                item.Id ??
                item.id ??
                "",
            ),
          )
          .filter(Boolean);
      },

      saveMappings: async ({ locationId, selectedIds, entities }) => {
        const waiters = entities
          .filter((e) => selectedIds.includes(e.id))
          .map((e) => ({
            waiterId: Number(e.id),
            waiterName: e.rawName,
          }));

        const res = await saveWaiterLocationMapping({
          locationId: Number(locationId),
          waiters,
          status: "Active",
          createdBy: 1,
        });

        return parseApiResponse(res);
      },
    }),
    [],
  );

  return <LocationEntityMapping {...props} config={config} />;
};

export default WaiterLocationMapping;
