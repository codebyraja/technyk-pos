import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-hot-toast";

import useAppModal from "../hooks/useAppModal";
import { MODAL_TYPES } from "../../routes/modal_root/modalTypes";
import { getLocationList } from "../../services/APIs/masterApi";
import {
  normalizeId,
  isActive,
  extractList,
  formatLocation,
} from "../../utils/common/apiResponse";

const OUTLET_STORAGE_KEY = "technyk_selected_outlet";

const getStoredOutlet = () => {
  try {
    const saved = localStorage.getItem(OUTLET_STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch (error) {
    console.error("Unable to read selected outlet:", error);
    return null;
  }
};

// ============================================================================
// 1. HOOK FOR MAIN PAGE (LocationMapping.jsx)
// ============================================================================
export const useLocationMappingPage = () => {
  const [activeTab, setActiveTab] = useState("table");
  const [refreshKey, setRefreshKey] = useState(0);
  const [activeOutlet, setActiveOutlet] = useState(getStoredOutlet);

  const { openModal, open } = useAppModal();
  const triggerModal = openModal || open;

  useEffect(() => {
    const handleOutletSync = () => {
      setActiveOutlet(getStoredOutlet());
    };

    window.addEventListener("outletChanged", handleOutletSync);
    window.addEventListener("storage", handleOutletSync);

    return () => {
      window.removeEventListener("outletChanged", handleOutletSync);
      window.removeEventListener("storage", handleOutletSync);
    };
  }, []);

  const activeOutletId = Number(
    activeOutlet?.outletId ??
      activeOutlet?.OutletId ??
      activeOutlet?.id ??
      activeOutlet?.Id ??
      0,
  );

  const normalizedSelectedOutlet = useMemo(() => {
    if (!Number.isSafeInteger(activeOutletId) || activeOutletId <= 0) {
      return null;
    }

    return {
      ...activeOutlet,
      id: activeOutletId,
      outletId: activeOutletId,
      outletName:
        activeOutlet?.outletName ??
        activeOutlet?.OutletName ??
        activeOutlet?.name ??
        activeOutlet?.Name ??
        "Selected Outlet",
      outletCode:
        activeOutlet?.outletCode ??
        activeOutlet?.OutletCode ??
        activeOutlet?.code ??
        activeOutlet?.Code ??
        "",
    };
  }, [activeOutlet, activeOutletId]);

  const handleOpenOutletModal = useCallback(() => {
    triggerModal(MODAL_TYPES.OUTLET_SELECTION, {
      currentOutletId: activeOutletId,
      onSelect: (selected) => {
        setActiveOutlet(selected);
      },
    });
  }, [triggerModal, activeOutletId]);

  const handleRefresh = useCallback(() => {
    setActiveOutlet(getStoredOutlet());
    setRefreshKey((prev) => prev + 1);
  }, []);

  return {
    activeTab,
    setActiveTab,
    refreshKey,
    activeOutletId,
    normalizedSelectedOutlet,
    handleOpenOutletModal,
    handleRefresh,
  };
};

// ============================================================================
// 2. HOOK FOR ENTITY MAPPING TABS (LocationEntityMapping.jsx)
// ============================================================================
export const useLocationEntityMapping = ({
  outletId = 0,
  createdBy = null,
  config,
}) => {
  const {
    entityLabel = "Item",
    entityPlural = "Items",
    fetchEntities,
    fetchMappings,
    saveMappings,
  } = config;

  const currentOutletId = Number(outletId || 0);
  const hasValidOutlet =
    Number.isSafeInteger(currentOutletId) && currentOutletId > 0;

  const [locations, setLocations] = useState([]);
  const [entities, setEntities] = useState([]);

  const [selectedLocationId, setSelectedLocationId] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);

  // Search & Status Filter States for Large Lists (500+ items)
  const [searchQuery, setSearchQuery] = useState("");
  const [assignmentFilter, setAssignmentFilter] = useState("all"); // "all" | "assigned" | "unassigned"

  const [isLoadingLocations, setIsLoadingLocations] = useState(false);
  const [isLoadingEntities, setIsLoadingEntities] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // 1. Load Locations & All Entities for Outlet
  const loadInitialData = useCallback(async () => {
    if (!hasValidOutlet) {
      setLocations([]);
      setEntities([]);
      setSelectedLocationId("");
      setSelectedIds([]);
      return;
    }

    try {
      setIsLoadingLocations(true);
      setIsLoadingEntities(true);

      const [locationRes, entityList] = await Promise.all([
        getLocationList({
          locationId: 0,
          status: "Active",
          searchText: "",
          pageNumber: 1,
          pageSize: 500,
        }),
        fetchEntities(),
      ]);

      const locationList = extractList(locationRes)
        .map(formatLocation)
        .filter(
          (loc) =>
            Number(loc.locationId) > 0 &&
            loc.locationName &&
            isActive(loc.status),
        );

      setLocations(locationList);
      setEntities(entityList);

      setSelectedLocationId((previousId) => {
        const stillExists = locationList.some(
          (loc) => normalizeId(loc.locationId) === normalizeId(previousId),
        );
        if (stillExists) return previousId;
        return locationList.length ? String(locationList[0].locationId) : "";
      });
    } catch (error) {
      console.error(`Load ${entityLabel} Mapping Data Error:`, error);
      toast.error(
        error?.message ||
          `Unable to load locations and ${entityPlural.toLowerCase()}.`,
        { id: `${entityLabel.toLowerCase()}-mapping-load-error` },
      );
      setLocations([]);
      setEntities([]);
      setSelectedLocationId("");
      setSelectedIds([]);
    } finally {
      setIsLoadingLocations(false);
      setIsLoadingEntities(false);
    }
  }, [hasValidOutlet, fetchEntities, entityLabel, entityPlural]);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  // 2. Load Existing Mappings When Location Changes
  const loadMappings = useCallback(async () => {
    if (!hasValidOutlet || !selectedLocationId) {
      setSelectedIds([]);
      return;
    }

    try {
      setIsLoadingEntities(true);

      const mappedIds = await fetchMappings(selectedLocationId);
      const validMappedIds = mappedIds.filter((id) =>
        entities.some((item) => item.id === normalizeId(id)),
      );

      setSelectedIds([...new Set(validMappedIds.map(normalizeId))]);
    } catch (error) {
      console.error(`Load ${entityLabel} Location Mapping Error:`, error);
      toast.error(
        error?.message ||
          `Unable to load ${entityLabel.toLowerCase()} mappings.`,
        { id: `${entityLabel.toLowerCase()}-mapping-fetch-error` },
      );
      setSelectedIds([]);
    } finally {
      setIsLoadingEntities(false);
    }
  }, [
    hasValidOutlet,
    selectedLocationId,
    entities,
    fetchMappings,
    entityLabel,
  ]);

  useEffect(() => {
    setSearchQuery("");
    setAssignmentFilter("all");

    if (entities.length > 0 && selectedLocationId) {
      loadMappings();
    } else if (!selectedLocationId) {
      setSelectedIds([]);
    }
  }, [loadMappings, entities.length, selectedLocationId]);

  // 3. Fast O(1) Lookup Set & Filtered Entities
  const selectedIdSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const filteredEntities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return entities.filter((item) => {
      const isSelected = selectedIdSet.has(item.id);

      if (assignmentFilter === "assigned" && !isSelected) return false;
      if (assignmentFilter === "unassigned" && isSelected) return false;

      if (!q) return true;

      return [item.title, item.subtitle, item.badgeText].some((val) =>
        String(val || "")
          .toLowerCase()
          .includes(q),
      );
    });
  }, [entities, selectedIdSet, assignmentFilter, searchQuery]);

  // 4. Derived Options & Counts
  const locationOptions = useMemo(
    () =>
      locations.map((loc) => ({
        label: loc.locationName,
        value: String(loc.locationId),
      })),
    [locations],
  );

  const assignedCount = selectedIds.length;
  const totalCount = entities.length;
  const unassignedCount = Math.max(0, totalCount - assignedCount);
  const filteredCount = filteredEntities.length;

  const isAllVisibleSelected =
    filteredCount > 0 &&
    filteredEntities.every((item) => selectedIdSet.has(item.id));

  // 5. Selection & Save Handlers
  const handleToggleItem = useCallback((id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }, []);

  const handleSelectAllToggle = useCallback(() => {
    const visibleIds = filteredEntities.map((item) => item.id);
    if (visibleIds.length === 0) return;

    if (isAllVisibleSelected) {
      const visibleSet = new Set(visibleIds);
      setSelectedIds((prev) => prev.filter((id) => !visibleSet.has(id)));
    } else {
      setSelectedIds((prev) => [...new Set([...prev, ...visibleIds])]);
    }
  }, [filteredEntities, isAllVisibleSelected]);

  const handleClearSelection = useCallback(() => {
    setSelectedIds([]);
  }, []);

  const handleResetFilters = useCallback(() => {
    setSearchQuery("");
    setAssignmentFilter("all");
  }, []);

  const handleSaveMapping = async () => {
    if (!hasValidOutlet) {
      toast.error("Please select a valid outlet.");
      return;
    }

    if (!selectedLocationId) {
      toast.error("Please select a location first.");
      return;
    }

    try {
      setIsSaving(true);

      const result = await saveMappings({
        locationId: selectedLocationId,
        selectedIds,
        entities,
        createdBy,
      });

      toast.success(
        result?.Msg ||
          result?.Message ||
          result?.message ||
          `${entityLabel} mapping saved successfully.`,
      );

      await loadMappings();
    } catch (error) {
      console.error(`Save ${entityLabel} Mapping Error:`, error);
      toast.error(
        error?.response?.data?.Message ||
          error?.response?.data?.Msg ||
          error?.message ||
          `Unable to save ${entityLabel.toLowerCase()} mapping.`,
      );
    } finally {
      setIsSaving(false);
    }
  };

  return {
    hasValidOutlet,
    locations,
    entities,
    filteredEntities,
    locationOptions,
    selectedLocationId,
    setSelectedLocationId,
    selectedIdSet,
    searchQuery,
    setSearchQuery,
    assignmentFilter,
    setAssignmentFilter,
    assignedCount,
    unassignedCount,
    totalCount,
    filteredCount,
    isAllVisibleSelected,
    isLoadingLocations,
    isLoadingEntities,
    isSaving,
    handleToggleItem,
    handleSelectAllToggle,
    handleClearSelection,
    handleResetFilters,
    handleSaveMapping,
  };
};
