/**
 * Common helper functions for:
 * Table Location Mapping
 * Counter Location Mapping
 * Waiter Location Mapping
 * Payment Mode Location Mapping
 *
 * Important:
 * - Every mapping must belong to the selected Location.
 * - Missing LocationId is NOT treated as a valid match.
 * - Old API responses must not overwrite the latest location data.
 */

// --------------------------------------------------
// 1. Normalize ID
// --------------------------------------------------

export const normalizeId = (id) => {
  if (id === null || id === undefined || id === "") {
    return "";
  }

  return String(id).trim();
};

// --------------------------------------------------
// 2. Compare IDs
// --------------------------------------------------

export const isSameId = (firstId, secondId) => {
  const first = normalizeId(firstId);
  const second = normalizeId(secondId);

  return first !== "" && second !== "" && first === second;
};

// --------------------------------------------------
// 3. Check Active / Inactive Status
// --------------------------------------------------

export const isActive = (status) => {
  if (status === true || status === 1) {
    return true;
  }

  if (
    status === false ||
    status === 0 ||
    status === null ||
    status === undefined
  ) {
    return false;
  }

  const normalizedStatus = String(status).trim().toLowerCase();

  return ["active", "1", "true", "yes"].includes(normalizedStatus);
};

// --------------------------------------------------
// 4. Filter Mappings By Selected Location
// --------------------------------------------------

export const filterMappingsByLocation = (
  mappings,
  selectedLocationId,
  options = {},
) => {
  const {
    activeOnly = true,
    locationKey = "locationId",
    statusKey = "status",
  } = options;

  const locationId = normalizeId(selectedLocationId);

  if (!locationId || !Array.isArray(mappings)) {
    return [];
  }

  return mappings.filter((mapping) => {
    if (!mapping) {
      return false;
    }

    // Strict location matching.
    // Missing LocationId must never match the selected location.
    if (!isSameId(mapping[locationKey], locationId)) {
      return false;
    }

    if (activeOnly && !isActive(mapping[statusKey])) {
      return false;
    }

    return true;
  });
};

// --------------------------------------------------
// 5. Remove Duplicate IDs
// --------------------------------------------------

export const uniqueIds = (ids = []) => {
  if (!Array.isArray(ids)) {
    return [];
  }

  const uniqueMap = new Map();

  ids.forEach((id) => {
    const normalizedId = normalizeId(id);

    if (normalizedId && !uniqueMap.has(normalizedId)) {
      uniqueMap.set(normalizedId, id);
    }
  });

  return Array.from(uniqueMap.values());
};

// --------------------------------------------------
// 6. Get IDs From Mapping List
// --------------------------------------------------

export const getMappingIds = (mappings, idKey, options = {}) => {
  const { activeOnly = true } = options;

  if (!Array.isArray(mappings) || !idKey) {
    return [];
  }

  const ids = mappings
    .filter((mapping) => {
      if (!mapping) {
        return false;
      }

      return !activeOnly || isActive(mapping.status);
    })
    .map((mapping) => mapping[idKey]);

  return uniqueIds(ids);
};

// --------------------------------------------------
// 7. Request Guard
// Prevents old API responses from updating current UI
// --------------------------------------------------

export const createRequestGuard = () => {
  let requestId = 0;

  return {
    next() {
      requestId += 1;
      return requestId;
    },

    isLatest(id) {
      return id === requestId;
    },

    invalidate() {
      requestId += 1;
    },
  };
};

// --------------------------------------------------
// 8. Check Whether Location Is Still Selected
// --------------------------------------------------

export const isSameLocation = (requestedLocationId, currentLocationId) => {
  return isSameId(requestedLocationId, currentLocationId);
};

// --------------------------------------------------
// 9. Validate Mapping Save Request
// --------------------------------------------------

export const isValidMappingRequest = ({ locationId, selectedIds }) => {
  return normalizeId(locationId) !== "" && Array.isArray(selectedIds);
};

// --------------------------------------------------
// 10. Prepare Mapping IDs For Save
// --------------------------------------------------

export const prepareMappingIds = (selectedIds = []) => {
  return uniqueIds(selectedIds);
};
