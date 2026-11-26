import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import toast from "react-hot-toast";
import useModal from "../../../routes/modal_root/useModal";
import Loader from "../../../components/loader/Loader";

import { getOutletList } from "../../../services/APIs/commonApi";
import { default_client_id, default_tenant_id } from "../../../environment";
import useOutlet from "../../hooks/useOutlet";
import { getResponse } from "../../../utils/common/apiResponse";
import BaseModal from "../common/baseModal";

// Sabse pehla option: All Outlets (id: 0)
export const ALL_OUTLETS_OPTION = {
  id: 0,
  outletId: 0,
  name: "All Outlets",
  outletName: "All Outlets",
  outletCode: "ALL",
  city: "All",
  address: "View consolidated data across all branches",
  phone: "",
  status: "Active",
  isAllOutlets: true,
};

export const DEFAULT_OUTLETS = [ALL_OUTLETS_OPTION];

// ============================================================================
// API RESPONSE PARSER & NORMALIZER
// ============================================================================
const parseOutletsResponse = (response) => {
  return getResponse(response)
    .map((item) => {
      const id = item.OutletId ?? item.outletId ?? item.Id ?? item.id;

      const name =
        item.OutletName ??
        item.outletName ??
        item.BranchName ??
        item.branchName ??
        item.Name ??
        item.name ??
        "";

      return {
        ...item,
        id,
        outletId: id,
        name,
        outletName: name,
        outletCode:
          item.OutletCode ??
          item.outletCode ??
          item.Code ??
          item.code ??
          `#${id}`,
        city: item.City ?? item.city ?? item.CityName ?? item.cityName ?? "All",
        address:
          item.Address ?? item.address ?? item.Location ?? item.location ?? "",
        phone: item.Mobile ?? item.mobile ?? item.Phone ?? item.phone ?? "",
        status: item.Status ?? item.status ?? "Active",
      };
    })
    .filter(
      (outlet) =>
        Number(outlet.id) > 0 &&
        outlet.name &&
        String(outlet.status).toLowerCase() === "active",
    );
};

// ============================================================================
// OUTLET SELECTION MODAL
// ============================================================================
const OutletSelectionModal = () => {
  const { close, payload } = useModal();

  const initialOutlets = useMemo(() => {
    return Array.isArray(payload?.outlets) && payload.outlets.length > 0
      ? payload.outlets.filter((o) => Number(o.id) !== 0)
      : [];
  }, [payload?.outlets]);

  const [outletList, setOutletList] = useState(initialOutlets);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState("All");

  const hasFetchedRef = useRef(false);

  // Global selected outlet comes from OutletContext.
  const { changeOutlet, outletId } = useOutlet();

  // --------------------------------------------------------------------------
  // FETCH OUTLETS FROM API
  // --------------------------------------------------------------------------
  const fetchOutlets = useCallback(
    async (forceRefresh = false) => {
      if (!forceRefresh && initialOutlets.length > 0) {
        setOutletList(initialOutlets);

        return;
      }

      const resolvedTenantId = payload?.tenantId || default_tenant_id;

      const resolvedClientId = Number(
        payload?.clientId || default_client_id || 0,
      );

      if (!resolvedTenantId || !resolvedClientId) {
        setOutletList([]);

        return;
      }

      try {
        setLoading(true);

        const requestPayload = {
          outletId: 0,
          tenantId: resolvedTenantId,
          clientId: resolvedClientId,
          Status: "Active",
          searchText: "",
          pageNumber: 1,
          pageSize: 200,
        };

        const response = await getOutletList(requestPayload);
        const normalized = parseOutletsResponse(response);

        setOutletList(normalized.length > 0 ? normalized : initialOutlets);
      } catch (error) {
        console.error("Outlet fetch failed:", error?.response?.data || error);

        const validationErrors = error?.response?.data?.errors;
        const firstValidationMsg = validationErrors
          ? Object.values(validationErrors)?.flat()?.[0]
          : null;

        toast.error(
          firstValidationMsg ||
            error?.response?.data?.Message ||
            error?.response?.data?.message ||
            "Unable to load outlets",

          { id: "outlet-load-error" },
        );

        setOutletList(initialOutlets);
      } finally {
        setLoading(false);
      }
    },

    [initialOutlets, payload?.tenantId, payload?.clientId],
  );

  useEffect(() => {
    if (!hasFetchedRef.current) {
      hasFetchedRef.current = true;
      fetchOutlets(false);
    }
  }, [fetchOutlets]);

  // --------------------------------------------------------------------------
  // CITY CHIPS & SEARCH FILTERING
  // --------------------------------------------------------------------------
  const availableCities = useMemo(() => {
    const cities = new Set(["All"]);

    outletList.forEach((item) => {
      if (item.city && item.city !== "All") {
        cities.add(item.city);
      }
    });

    return Array.from(cities);
  }, [outletList]);

  const filteredOutlets = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return outletList.filter((outlet) => {
      const matchesCity =
        selectedCity === "All" ||
        String(outlet.city || "").toLowerCase() === selectedCity.toLowerCase();

      const matchesSearch =
        !query ||
        String(outlet.name || "")
          .toLowerCase()

          .includes(query) ||
        String(outlet.outletCode || "")
          .toLowerCase()

          .includes(query) ||
        String(outlet.city || "")
          .toLowerCase()

          .includes(query) ||
        String(outlet.address || "")
          .toLowerCase()

          .includes(query);

      return matchesCity && matchesSearch;
    });
  }, [outletList, selectedCity, searchQuery]);

  // Show "All Outlets" card on top when city filter is "All" and search matches or is empty
  const showAllOutletsCard = useMemo(() => {
    if (selectedCity !== "All") return false;

    const query = searchQuery.trim().toLowerCase();

    if (!query) return true;

    return (
      "all outlets".includes(query) ||
      "all branches".includes(query) ||
      "all".includes(query)
    );
  }, [selectedCity, searchQuery]);

  // --------------------------------------------------------------------------
  // SELECT & SWITCH OUTLET
  // --------------------------------------------------------------------------

  const handleSelectOutlet = (outlet) => {
    if (!outlet) return;

    changeOutlet(outlet);

    payload?.onSelect?.(outlet);

    toast.success(`Switched to ${outlet.name}`, {
      id: "outlet-switched",
    });

    close();
  };

  const isAllSelected = Number(outletId) === 0;

  return (
    <>
      {loading && <Loader loading={loading} />}

      <BaseModal
        title="Select Outlet / Branch"
        size="lg"
        footer={
          <div className="d-flex align-items-center justify-content-between w-100 gap-2">
            <span className="text-muted fs-12">
              {outletList.length} branch
              {outletList.length === 1 ? "" : "es"} available
            </span>

            <div className="d-flex align-items-center gap-2">
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-1 px-3 py-2"
                onClick={() => fetchOutlets(true)}
                disabled={loading}
              >
                <i className="ti ti-refresh fs-14" />

                <span>Refresh</span>
              </button>

              <button
                type="button"
                className="btn btn-light btn-sm px-3 py-2 fw-medium"
                onClick={close}
              >
                Close
              </button>
            </div>
          </div>
        }
      >
        <div className="outlet-selection-container">
          {/* Search & City Filter Section */}

          <div className="bg-light p-3 rounded-3 border mb-3">
            <div className="input-group bg-white rounded-2 border">
              <span className="input-group-text bg-white border-0 pe-1">
                <i className="ti ti-search text-muted fs-16" />
              </span>

              <input
                type="text"
                className="form-control border-0 shadow-none py-2 fs-13"
                placeholder="Search by branch name, code, city or address..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
              />

              {searchQuery && (
                <button
                  type="button"
                  className="btn btn-link text-muted text-decoration-none px-2"
                  onClick={() => setSearchQuery("")}
                >
                  <i className="ti ti-x" />
                </button>
              )}
            </div>

            {availableCities.length > 1 && (
              <div className="d-flex align-items-center gap-2 flex-wrap mt-2 pt-1">
                <span className="text-muted fs-12 fw-medium">City:</span>

                {availableCities.map((city) => {
                  const isCityActive = selectedCity === city;

                  return (
                    <button
                      key={city}
                      type="button"
                      onClick={() => setSelectedCity(city)}
                      className={`btn btn-sm rounded-pill px-3 py-1 fs-12 fw-medium ${
                        isCityActive
                          ? "btn-primary text-white shadow-xs"
                          : "bg-white border text-secondary"
                      }`}
                    >
                      {city}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Spacious Single-Column Outlet List */}

          <div
            style={{
              maxHeight: "350px",
              overflowY: "auto",
              overflowX: "hidden",
            }}
          >
            <div className="d-flex flex-column gap-2">
              {/* 1. ALL OUTLETS CARD (Always First) */}

              {showAllOutletsCard && (
                <div
                  onClick={() =>
                    handleSelectOutlet({
                      ...ALL_OUTLETS_OPTION,

                      totalOutlets: outletList.length,
                    })
                  }
                  className={`p-3 rounded-3 d-flex align-items-center justify-content-between gap-3 ${
                    isAllSelected
                      ? "border border-2 border-primary bg-soft-primary"
                      : "border bg-light"
                  }`}
                  style={{
                    cursor: "pointer",
                    transition: "all 0.15s ease",
                  }}
                >
                  <div className="d-flex align-items-center gap-3 overflow-hidden">
                    <div
                      className={`d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 ${
                        isAllSelected
                          ? "bg-primary text-white"
                          : "bg-white text-primary border"
                      }`}
                      style={{ width: 44, height: 44 }}
                    >
                      <i className="ti ti-layout-grid fs-20" />
                    </div>

                    <div className="overflow-hidden">
                      <div className="d-flex align-items-center gap-2 flex-wrap">
                        <h6 className="fw-bold text-dark mb-0">All Outlets</h6>
                        <span className="badge bg-soft-info text-info border border-info border-opacity-25 fw-medium fs-11">
                          {outletList.length} Branches
                        </span>
                      </div>

                      <div className="text-muted fs-12 mt-1 text-truncate">
                        View combined reports & operations across all outlets
                      </div>
                    </div>
                  </div>

                  <div className="flex-shrink-0">
                    {isAllSelected ? (
                      <span className="badge bg-primary text-white rounded-pill px-3 py-2 d-inline-flex align-items-center gap-1 fs-12">
                        <i className="ti ti-circle-check fs-14" />
                        <span>Active</span>
                      </span>
                    ) : (
                      <span className="btn btn-sm btn-outline-primary rounded-pill px-3 fs-12">
                        Select All
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Divider label when branches exist */}

              {showAllOutletsCard && filteredOutlets.length > 0 && (
                <div className="d-flex align-items-center gap-2 my-1 px-1">
                  <span
                    className="text-muted fw-semibold text-uppercase"
                    style={{ fontSize: "10.5px", letterSpacing: "0.5px" }}
                  >
                    Individual Outlets
                  </span>

                  <div className="flex-grow-1 border-bottom" />
                </div>
              )}

              {/* 2. INDIVIDUAL BRANCH CARDS */}

              {filteredOutlets.length === 0 && !showAllOutletsCard ? (
                <div className="text-center py-4 border rounded-3 bg-light">
                  <div className="fs-2 mb-1">🏪</div>
                  <h6 className="fw-bold mb-1">No Outlets Found</h6>
                  <p className="text-muted fs-13 mb-2">
                    No active branch matched "{searchQuery}".
                  </p>

                  {searchQuery && (
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-primary"
                      onClick={() => {
                        setSearchQuery("");

                        setSelectedCity("All");
                      }}
                    >
                      Reset Filters
                    </button>
                  )}
                </div>
              ) : (
                filteredOutlets.map((outlet) => {
                  const isSelected = String(outlet.id) === String(outletId);

                  return (
                    <div
                      key={outlet.id}
                      onClick={() => handleSelectOutlet(outlet)}
                      className={`p-3 rounded-3 d-flex align-items-center justify-content-between gap-3 ${
                        isSelected
                          ? "border border-2 border-primary bg-soft-primary"
                          : "border bg-white"
                      }`}
                      style={{
                        cursor: "pointer",

                        transition: "all 0.15s ease",
                      }}
                    >
                      {/* Left: Store Icon + Details */}

                      <div className="d-flex align-items-center gap-3 overflow-hidden">
                        <div
                          className={`d-flex align-items-center justify-content-center rounded-3 flex-shrink-0 ${
                            isSelected
                              ? "bg-primary text-white"
                              : "bg-light text-dark border"
                          }`}
                          style={{ width: 44, height: 44 }}
                        >
                          <i className="ti ti-building-store fs-20" />
                        </div>

                        <div className="overflow-hidden">
                          <div className="d-flex align-items-center gap-2 flex-wrap">
                            <h6 className="fw-bold text-dark mb-0 text-truncate">
                              {outlet.name}
                            </h6>

                            <span className="badge bg-light text-secondary border fw-medium fs-11">
                              {outlet.outletCode}
                            </span>
                          </div>

                          <div className="d-flex align-items-center gap-2 text-muted fs-12 mt-1 text-truncate">
                            <span className="d-inline-flex align-items-center">
                              <i className="ti ti-map-pin text-primary me-1" />
                              {outlet.city}
                            </span>

                            {outlet.address && (
                              <>
                                <span>•</span>
                                <span className="text-truncate">
                                  {outlet.address}
                                </span>
                              </>
                            )}

                            {outlet.phone && (
                              <>
                                <span>•</span>
                                <span className="text-nowrap">
                                  <i className="ti ti-phone me-1" />
                                  {outlet.phone}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Right: Status / Switch Pill */}

                      <div className="flex-shrink-0">
                        {isSelected ? (
                          <span className="badge bg-primary text-white rounded-pill px-3 py-2 d-inline-flex align-items-center gap-1 fs-12">
                            <i className="ti ti-circle-check fs-14" />

                            <span>Active</span>
                          </span>
                        ) : (
                          <span className="btn btn-sm btn-outline-secondary rounded-pill px-3 fs-12">
                            Select
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </BaseModal>
    </>
  );
};

export default OutletSelectionModal;
