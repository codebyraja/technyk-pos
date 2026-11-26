import React, { useMemo } from "react";
import LocationEntityMapping from "./LocationEntityMapping";
import {
  getTableList,
  getTableLocationMapping,
  saveTableLocationMapping,
} from "../../../services/APIs/masterApi";
import {
  normalizeId,
  isActive,
  extractList,
  parseApiResponse,
} from "../../../utils/common/apiResponse";

const TableLocationMapping = (props) => {
  const config = useMemo(
    () => ({
      entityLabel: "Table",
      entityPlural: "Tables",
      sectionTitle: "All Tables",
      sectionSubtitle: "Select tables to assign to the chosen location",
      emptyIcon: "ti ti-table-off",
      emptyMessage:
        "No tables found for this outlet. Please add tables in Restaurant Masters first.",
      cardIcon: "ti ti-table",
      ruleBadge: "Table → One Location",
      ruleDescription: "Each table can be assigned to one location at a time.",

      fetchEntities: async () => {
        const res = await getTableList({
          tableId: 0,
          status: null,
          searchText: "",
          pageNumber: 1,
          pageSize: 500,
        });

        return extractList(res)
          .map((item) => {
            const id = normalizeId(
              item.TableId ?? item.tableId ?? item.Id ?? item.id ?? "",
            );
            const tableNo =
              item.TableNo ??
              item.tableNo ??
              item.TableName ??
              item.tableName ??
              "";
            const alias =
              item.Alias ??
              item.alias ??
              item.ExtraInformation ??
              item.extraInformation ??
              "";
            const capacity =
              item.NoOfPersons ??
              item.noOfPersons ??
              item.Capacity ??
              item.capacity ??
              null;

            return {
              id,
              title: tableNo || "Table",
              subtitle: alias ? `Alias: ${alias}` : "Dining Table",
              badgeIcon: "ti ti-users",
              badgeText: capacity ? `${capacity} Seats` : "Standard",
              rawName: tableNo,
            };
          })
          .filter((t) => t.id);
      },

      fetchMappings: async (locationId) => {
        const res = await getTableLocationMapping({
          locationId: Number(locationId),
        });

        return extractList(res)
          .filter((item) => isActive(item.Status ?? item.status))
          .map((item) =>
            normalizeId(
              item.TableId ?? item.tableId ?? item.Id ?? item.id ?? "",
            ),
          )
          .filter(Boolean);
      },

      saveMappings: async ({ locationId, selectedIds, entities }) => {
        const tables = entities
          .filter((e) => selectedIds.includes(e.id))
          .map((e) => ({
            tableId: Number(e.id),
            tableName: e.rawName,
          }));

        const res = await saveTableLocationMapping({
          locationId: Number(locationId),
          tables,
          createdBy: 1,
        });

        return parseApiResponse(res);
      },
    }),
    [],
  );

  return <LocationEntityMapping {...props} config={config} />;
};

export default TableLocationMapping;
