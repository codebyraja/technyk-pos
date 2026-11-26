import React, { memo } from "react";
import CommonSelect from "../../../components/select/common-select";
import { useLocationEntityMapping } from "../../../core/hooks/useLocationMapping";

// Memoized compact card so toggling 1 item out of 500 doesn't re-render all 500 cards
const MappingEntityCard = memo(
  ({ item, icon, isSelected, disabled, onToggle }) => (
    <div className="col-xxl-2 col-xl-3 col-lg-4 col-md-6 col-sm-6">
      <div
        onClick={() => !disabled && onToggle(item.id)}
        className={`p-2 px-3 rounded-3 h-100 d-flex flex-column justify-content-between position-relative ${
          isSelected
            ? "border border-2 border-primary bg-soft-primary shadow-xs"
            : "border bg-white"
        }`}
        style={{
          cursor: disabled ? "not-allowed" : "pointer",
          opacity: disabled ? 0.65 : 1,
          transition: "all 0.12s ease",
        }}
      >
        <div className="d-flex align-items-center justify-content-between gap-2">
          <div className="d-flex align-items-center gap-2 overflow-hidden">
            <span
              className={`d-flex align-items-center justify-content-center rounded-2 flex-shrink-0 ${
                isSelected
                  ? "bg-primary text-white"
                  : "bg-light text-primary border"
              }`}
              style={{ width: 32, height: 32 }}
            >
              <i className={`${icon} fs-15`} />
            </span>

            <div className="overflow-hidden">
              <h6
                className="fw-bold text-dark mb-0 text-truncate fs-13"
                title={item.title}
              >
                {item.title}
              </h6>

              <small
                className="text-muted fs-11 d-block text-truncate"
                title={item.subtitle}
              >
                {item.subtitle}
              </small>
            </div>
          </div>

          <input
            type="checkbox"
            className="form-check-input m-0 flex-shrink-0"
            checked={isSelected}
            onChange={() => onToggle(item.id)}
            onClick={(event) => event.stopPropagation()}
            disabled={disabled}
            style={{ width: 17, height: 17, cursor: "pointer" }}
          />
        </div>

        <div className="d-flex align-items-center justify-content-between mt-2 pt-2 border-top">
          <span className="text-muted fw-medium fs-11 text-truncate">
            {item.badgeIcon && <i className={`${item.badgeIcon} me-1`} />}
            {item.badgeText}
          </span>

          <span
            className={`badge rounded-pill fs-10 px-2 py-1 ${
              isSelected
                ? "bg-success text-white"
                : "bg-light text-secondary border"
            }`}
          >
            {isSelected ? "Assigned" : "Unassigned"}
          </span>
        </div>
      </div>
    </div>
  ),
);

const LocationEntityMapping = ({
  outletId = 0,
  outletsLoading = false,
  createdBy = null,
  config,
}) => {
  const {
    entityLabel = "Item",
    entityPlural = "Items",
    sectionTitle = "All Items",
    sectionSubtitle = "Select items to assign to the chosen location",
    emptyIcon = "ti ti-box-off",
    emptyMessage = "No items found for this outlet.",
    cardIcon = "ti ti-box",
    ruleBadge = "Item → Location",
    ruleDescription = "Assign items to the chosen location.",
  } = config;

  const {
    hasValidOutlet,
    locations,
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
  } = useLocationEntityMapping({ outletId, createdBy, config });

  if (outletsLoading || isLoadingLocations) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status" />
        <p className="text-muted mt-2 mb-0 fs-13">
          Loading locations and {entityPlural.toLowerCase()}...
        </p>
      </div>
    );
  }

  if (!hasValidOutlet) {
    return (
      <div className="alert alert-warning mb-0">
        Please select a valid outlet to manage {entityLabel.toLowerCase()}{" "}
        mapping.
      </div>
    );
  }

  const hasActiveFilter =
    searchQuery.trim() !== "" || assignmentFilter !== "all";

  return (
    <div>
      {/* 1. LOCATION SELECTOR BAR */}
      <div className="row align-items-end g-3 mb-3">
        <div className="col-lg-5 col-md-6">
          <label className="form-label fw-semibold text-dark mb-1">
            Select Location / Area <span className="text-danger">*</span>
          </label>

          <CommonSelect
            value={selectedLocationId || null}
            options={locationOptions}
            placeholder={
              locations.length === 0
                ? "No active locations found for this outlet"
                : "Select Location / Area"
            }
            onChange={(e) => setSelectedLocationId(e?.value ?? "")}
            className="w-100"
            disabled={locations.length === 0 || isSaving}
            filter={true}
          />
        </div>

        {/* Summary Stats Pills */}
        <div className="col-lg-7 col-md-6 d-flex flex-wrap align-items-center justify-content-md-end gap-2">
          <div className="d-inline-flex align-items-center gap-2 bg-light border rounded-pill px-3 py-1 fs-12">
            <span className="text-muted">Total:</span>
            <strong className="text-dark">{totalCount}</strong>
          </div>

          <div className="d-inline-flex align-items-center gap-2 bg-soft-success border border-success border-opacity-25 rounded-pill px-3 py-1 fs-12">
            <span className="text-success">Assigned:</span>
            <strong className="text-success">{assignedCount}</strong>
          </div>

          <div className="d-inline-flex align-items-center gap-2 bg-light border rounded-pill px-3 py-1 fs-12">
            <span className="text-muted">Unassigned:</span>
            <strong className="text-secondary">{unassignedCount}</strong>
          </div>
        </div>
      </div>

      {/* No Locations Warning */}
      {locations.length === 0 && (
        <div className="alert alert-warning d-flex align-items-center gap-2 mb-3">
          <i className="ti ti-alert-triangle fs-18" />
          <span>
            No active locations found for this outlet. Please add a location in{" "}
            <strong>Restaurant Masters</strong> first.
          </span>
        </div>
      )}

      {/* 2. MAIN ENTITIES CONTAINER */}
      <div className="border rounded-3 bg-white overflow-hidden">
        {/* Header + Search + Filter Toolbar */}
        <div className="p-3 bg-light border-bottom">
          <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
            <div>
              <h6 className="fw-bold text-dark mb-0">{sectionTitle}</h6>
              <p className="text-muted fs-12 mb-0">{sectionSubtitle}</p>
            </div>

            <button
              type="button"
              className="btn btn-outline-primary btn-sm px-3"
              onClick={handleSelectAllToggle}
              disabled={
                !selectedLocationId ||
                filteredCount === 0 ||
                isLoadingEntities ||
                isSaving
              }
            >
              <i className="ti ti-checks me-1" />
              {isAllVisibleSelected
                ? `Deselect ${hasActiveFilter ? "Filtered" : "All"} (${filteredCount})`
                : `Select ${hasActiveFilter ? "Filtered" : "All"} (${filteredCount})`}
            </button>
          </div>

          {/* Search Box & Status Filter Tabs */}
          <div className="row g-2 align-items-center">
            <div className="col-lg-5 col-md-6">
              <div className="input-group input-group-sm">
                <span className="input-group-text bg-white border-end-0 text-muted">
                  <i className="ti ti-search fs-14" />
                </span>
                <input
                  type="text"
                  className="form-control border-start-0 bg-white"
                  style={{ height: 36 }}
                  placeholder={`Search ${entityPlural.toLowerCase()} by name, code or details...`}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  disabled={!selectedLocationId || totalCount === 0}
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="btn btn-white border border-start-0 text-muted px-2"
                    onClick={() => setSearchQuery("")}
                    title="Clear search"
                  >
                    <i className="ti ti-x fs-14" />
                  </button>
                )}
              </div>
            </div>

            <div className="col-lg-7 col-md-6 d-flex flex-wrap align-items-center justify-content-md-end gap-1">
              <div className="btn-group btn-group-sm" role="group">
                <button
                  type="button"
                  className={`btn ${
                    assignmentFilter === "all"
                      ? "btn-primary"
                      : "btn-white border text-dark"
                  }`}
                  onClick={() => setAssignmentFilter("all")}
                  disabled={!selectedLocationId || totalCount === 0}
                >
                  All ({totalCount})
                </button>
                <button
                  type="button"
                  className={`btn ${
                    assignmentFilter === "assigned"
                      ? "btn-success"
                      : "btn-white border text-dark"
                  }`}
                  onClick={() => setAssignmentFilter("assigned")}
                  disabled={!selectedLocationId || totalCount === 0}
                >
                  Assigned ({assignedCount})
                </button>
                <button
                  type="button"
                  className={`btn ${
                    assignmentFilter === "unassigned"
                      ? "btn-secondary"
                      : "btn-white border text-dark"
                  }`}
                  onClick={() => setAssignmentFilter("unassigned")}
                  disabled={!selectedLocationId || totalCount === 0}
                >
                  Unassigned ({unassignedCount})
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable Cards Grid Area (Keeps page compact even with 500+ items) */}
        <div
          className="p-3"
          style={{
            maxHeight: "460px",
            overflowY: "auto",
            overflowX: "hidden",
          }}
        >
          {isLoadingEntities ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status" />
              <p className="text-muted mt-2 mb-0 fs-13">
                Loading {entityPlural.toLowerCase()}...
              </p>
            </div>
          ) : !selectedLocationId ? (
            <div className="text-center py-5 text-muted">
              <i className="ti ti-map-pin fs-28 d-block mb-2" />
              <p className="mb-0 fs-13">
                Please select a location to view {entityLabel.toLowerCase()}{" "}
                mappings.
              </p>
            </div>
          ) : totalCount === 0 ? (
            <div className="text-center py-5 text-muted">
              <i className={`${emptyIcon} fs-28 d-block mb-2`} />
              <p className="mb-0 fs-13">{emptyMessage}</p>
            </div>
          ) : filteredCount === 0 ? (
            <div className="text-center py-5 text-muted">
              <i className="ti ti-search-off fs-28 d-block mb-2" />
              <p className="mb-2 fs-13">
                No {entityPlural.toLowerCase()} match your search or filter.
              </p>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary"
                onClick={handleResetFilters}
              >
                Reset Search & Filter
              </button>
            </div>
          ) : (
            <div className="row g-2">
              {filteredEntities.map((item) => (
                <MappingEntityCard
                  key={item.id}
                  item={item}
                  icon={cardIcon}
                  isSelected={selectedIdSet.has(item.id)}
                  disabled={isSaving || isLoadingEntities}
                  onToggle={handleToggleItem}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 3. BOTTOM ACTION BAR */}
      <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mt-3 pt-2">
        <div className="d-flex align-items-center gap-2 text-muted fs-12">
          <span className="badge bg-soft-info text-info border border-info border-opacity-25 px-2 py-1 fw-semibold">
            {ruleBadge}
          </span>
          <span>{ruleDescription}</span>
        </div>

        <div className="d-flex align-items-center gap-2 ms-auto">
          <button
            type="button"
            className="btn btn-light border px-3"
            onClick={handleClearSelection}
            disabled={
              !selectedLocationId ||
              assignedCount === 0 ||
              isSaving ||
              isLoadingEntities
            }
          >
            <i className="ti ti-x me-1" />
            Clear All ({assignedCount})
          </button>

          <button
            type="button"
            className="btn btn-primary px-4"
            onClick={handleSaveMapping}
            disabled={
              isSaving ||
              isLoadingEntities ||
              !selectedLocationId ||
              totalCount === 0
            }
          >
            {isSaving ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" />
                Saving...
              </>
            ) : (
              <>
                <i className="ti ti-device-floppy me-1" />
                Save Mapping
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default LocationEntityMapping;
