import React, { useMemo } from "react";
import LocationEntityMapping from "./LocationEntityMapping";
import {
  getPaymentModeList,
  getPaymentModeLocationMapping,
  savePaymentModeLocationMapping,
} from "../../../services/APIs/masterApi";
import {
  normalizeId,
  isActive,
  extractList,
  parseApiResponse,
} from "../../../utils/common/apiResponse";

const PaymentModeMapping = (props) => {
  const config = useMemo(
    () => ({
      entityLabel: "Payment Mode",
      entityPlural: "Payment Modes",
      sectionTitle: "Available Payment Modes",
      sectionSubtitle: "Select payment modes to allow at the chosen location",
      emptyIcon: "ti ti-credit-card-off",
      emptyMessage:
        "No active payment modes found. Please add payment modes in POS Configuration → Payment Mode.",
      cardIcon: "ti ti-credit-card",
      ruleBadge: "Payment Mode → Multiple Locations",
      ruleDescription: "Choose which locations can accept each payment mode.",

      fetchEntities: async () => {
        const res = await getPaymentModeList({
          Search: null,
          Status: null,
        });

        return extractList(res)
          .filter(
            (item) =>
              Number(
                item.PaymentModeId ??
                  item.paymentModeId ??
                  item.Id ??
                  item.id ??
                  0,
              ) > 0 && isActive(item.Status ?? item.status),
          )
          .map((item) => {
            const id = normalizeId(
              item.PaymentModeId ??
                item.paymentModeId ??
                item.Id ??
                item.id ??
                0,
            );
            const name =
              item.PaymentModeName ??
              item.paymentModeName ??
              item.Name ??
              item.name ??
              "";
            const code =
              item.PaymentModeCode ??
              item.paymentModeCode ??
              item.Code ??
              item.code ??
              "";
            const type =
              item.PaymentModeType ??
              item.paymentModeType ??
              item.PaymentType ??
              item.paymentType ??
              "";
            const description = item.Description ?? item.description ?? "";

            return {
              id,
              title: name,
              subtitle: description || code || "Payment Method",
              badgeIcon: null,
              badgeText: type || "Standard",
              rawName: name,
            };
          })
          .filter((m) => m.id && m.title);
      },

      fetchMappings: async (locationId) => {
        const res = await getPaymentModeLocationMapping({
          LocationId: Number(locationId),
          PaymentModeId: null,
          Search: null,
          Status: null,
        });

        return extractList(res)
          .filter(
            (item) =>
              normalizeId(item.LocationId ?? item.locationId) ===
                normalizeId(locationId) && isActive(item.Status ?? item.status),
          )
          .map((item) =>
            normalizeId(item.PaymentModeId ?? item.paymentModeId ?? 0),
          )
          .filter((id) => Number(id) > 0);
      },

      saveMappings: async ({
        locationId,
        selectedIds,
        entities,
        createdBy,
      }) => {
        // Fetch current mappings to find unchecked ones for deactivation
        const currentRes = await getPaymentModeLocationMapping({
          LocationId: Number(locationId),
          PaymentModeId: null,
          Search: null,
          Status: null,
        });

        const currentMappings = extractList(currentRes).filter(
          (item) =>
            normalizeId(item.LocationId ?? item.locationId) ===
            normalizeId(locationId),
        );

        const inactivePaymentModes = [
          ...new Map(
            currentMappings
              .filter(
                (m) =>
                  isActive(m.Status ?? m.status) &&
                  !selectedIds.includes(
                    normalizeId(m.PaymentModeId ?? m.paymentModeId),
                  ),
              )
              .map((m) => {
                const modeId = Number(m.PaymentModeId ?? m.paymentModeId);
                const entity = entities.find((e) => Number(e.id) === modeId);
                return [
                  modeId,
                  {
                    paymentModeId: modeId,
                    paymentModeName:
                      entity?.rawName ||
                      m.PaymentModeName ||
                      m.paymentModeName ||
                      "",
                  },
                ];
              }),
          ).values(),
        ];

        const activePaymentModes = entities
          .filter((e) => selectedIds.includes(e.id))
          .map((e) => ({
            paymentModeId: Number(e.id),
            paymentModeName: e.rawName,
          }));

        if (
          activePaymentModes.length === 0 &&
          inactivePaymentModes.length === 0
        ) {
          throw new Error("Please select at least one Payment Mode.");
        }

        const parsedCreatedBy =
          createdBy !== null && createdBy !== undefined && createdBy !== ""
            ? Number(createdBy)
            : null;

        let lastResponse = null;

        if (inactivePaymentModes.length > 0) {
          const res = await savePaymentModeLocationMapping({
            locationId: Number(locationId),
            paymentModes: inactivePaymentModes,
            status: "Inactive",
            createdBy: parsedCreatedBy,
          });
          lastResponse = parseApiResponse(res);
        }

        if (activePaymentModes.length > 0) {
          const res = await savePaymentModeLocationMapping({
            locationId: Number(locationId),
            paymentModes: activePaymentModes,
            status: "Active",
            createdBy: parsedCreatedBy,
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

export default PaymentModeMapping;
