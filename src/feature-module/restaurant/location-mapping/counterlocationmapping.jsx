import React, { useMemo } from "react";
import LocationEntityMapping from "./LocationEntityMapping";
import {
  getCounterList,
  getCounterLocationMapping,
  saveCounterLocationMapping,
} from "../../../services/APIs/masterApi";
import {
  normalizeId,
  isActive,
  extractList,
  parseApiResponse,
} from "../../../utils/common/apiResponse";

const CounterLocationMapping = (props) => {
  const config = useMemo(
    () => ({
      entityLabel: "Counter",
      entityPlural: "Counters",
      sectionTitle: "All Counters",
      sectionSubtitle: "Select counters to assign to the chosen location",
      emptyIcon: "ti ti-device-desktop-off",
      emptyMessage:
        "No active counters found for this outlet. Please add counters in Restaurant Masters first.",
      cardIcon: "ti ti-device-desktop",
      ruleBadge: "Counter → Multiple Locations",
      ruleDescription: "Each counter can be assigned to multiple locations.",

      fetchEntities: async () => {
        const res = await getCounterList({
          counterId: 0,
          status: "Active",
          searchText: "",
          pageNumber: 1,
          pageSize: 500,
        });

        return extractList(res)
          .filter((item) =>
            isActive(
              item.CounterStatus ??
                item.counterStatus ??
                item.Status ??
                item.status ??
                "",
            ),
          )
          .map((item) => {
            const id = normalizeId(
              item.CounterId ?? item.counterId ?? item.Id ?? item.id ?? "",
            );
            const counterName =
              item.CounterName ??
              item.counterName ??
              item.Name ??
              item.name ??
              "";
            const counterCode =
              item.CounterCode ??
              item.counterCode ??
              item.Code ??
              item.code ??
              "";
            const deviceName =
              item.DeviceName ??
              item.deviceName ??
              item.TerminalName ??
              item.terminalName ??
              "";

            return {
              id,
              title: counterName || "Counter",
              subtitle: counterCode
                ? `Code: ${counterCode}`
                : "Billing Counter",
              badgeIcon: "ti ti-device-laptop",
              badgeText: deviceName || "Terminal",
              rawName: counterName,
            };
          })
          .filter((c) => c.id);
      },

      fetchMappings: async (locationId) => {
        const res = await getCounterLocationMapping({
          LocationId: Number(locationId),
          CounterId: null,
          Search: null,
          Status: null,
        });

        return extractList(res)
          .filter(
            (item) =>
              isActive(item.Status ?? item.status) &&
              (!item.LocationId && !item.locationId
                ? true
                : normalizeId(item.LocationId ?? item.locationId) ===
                  normalizeId(locationId)),
          )
          .map((item) =>
            normalizeId(
              item.CounterId ?? item.counterId ?? item.Id ?? item.id ?? "",
            ),
          )
          .filter(Boolean);
      },

      saveMappings: async ({
        locationId,
        selectedIds,
        entities,
        createdBy,
      }) => {
        // Fetch current mappings to find unchecked ones for deactivation
        const currentRes = await getCounterLocationMapping({
          LocationId: Number(locationId),
          CounterId: null,
          Search: null,
          Status: null,
        });

        const currentMappings = extractList(currentRes).filter((item) =>
          !item.LocationId && !item.locationId
            ? true
            : normalizeId(item.LocationId ?? item.locationId) ===
              normalizeId(locationId),
        );

        const inactiveCountersToSave = [
          ...new Map(
            currentMappings
              .filter(
                (m) =>
                  isActive(m.Status ?? m.status) &&
                  !selectedIds.includes(
                    normalizeId(m.CounterId ?? m.counterId ?? m.Id ?? m.id),
                  ),
              )
              .map((m) => {
                const counterId = Number(
                  m.CounterId ?? m.counterId ?? m.Id ?? m.id,
                );
                const entity = entities.find((e) => Number(e.id) === counterId);

                return [
                  counterId,
                  {
                    counterId,
                    counterName:
                      entity?.rawName || m.CounterName || m.counterName || "",
                  },
                ];
              }),
          ).values(),
        ];

        const activeCountersToSave = entities
          .filter((e) => selectedIds.includes(e.id))
          .map((e) => ({
            counterId: Number(e.id),
            counterName: e.rawName,
          }));

        if (
          activeCountersToSave.length === 0 &&
          inactiveCountersToSave.length === 0
        ) {
          throw new Error("No changes to save.");
        }

        const resolvedCreatedBy =
          createdBy !== null && createdBy !== undefined && createdBy !== ""
            ? Number(createdBy)
            : 1;

        let lastResponse = null;

        // Step 1: Deactivate previously assigned, unchecked counters
        if (inactiveCountersToSave.length > 0) {
          const res = await saveCounterLocationMapping({
            locationId: Number(locationId),
            counters: inactiveCountersToSave,
            status: "Inactive",
            createdBy: resolvedCreatedBy,
          });
          lastResponse = parseApiResponse(res);
        }

        // Step 2: Activate currently selected counters
        if (activeCountersToSave.length > 0) {
          const res = await saveCounterLocationMapping({
            locationId: Number(locationId),
            counters: activeCountersToSave,
            status: "Active",
            createdBy: resolvedCreatedBy,
          });
          lastResponse = parseApiResponse(res);
        }

        return lastResponse;
      },
    }),
    [],
  );

  return <LocationEntityMapping {...props} config={config} />;
};

export default CounterLocationMapping;
