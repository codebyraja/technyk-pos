import React from "react";

import TableLocationMapping from "./TableLocationMapping";
import WaiterLocationMapping from "./WaiterLocationMapping";
import CounterLocationMapping from "./CounterLocationMapping";
import PaymentModeMapping from "./PaymentModeMapping";

import RefreshIcon from "../../../components/tooltip-content/refresh";
import CollapesIcon from "../../../components/tooltip-content/collapes";
import { useLocationMappingPage } from "../../../core/hooks/useLocationMapping";

const MAPPING_TABS = [
  {
    id: "table",
    label: "Table Mapping",
    icon: "ti ti-table",
  },
  {
    id: "waiter",
    label: "Waiter Mapping",
    icon: "ti ti-users",
  },
  // {
  //   id: "counter",
  //   label: "Counter Mapping",
  //   icon: "ti ti-device-desktop",
  // },
  {
    id: "payment",
    label: "Payment Mode Mapping",
    icon: "ti ti-credit-card",
  },
];

const LocationMapping = () => {
  const {
    activeTab,
    setActiveTab,
    refreshKey,
    activeOutletId,
    normalizedSelectedOutlet,
    handleOpenOutletModal,
    handleRefresh,
  } = useLocationMappingPage();

  const sharedTabProps = {
    outletId: activeOutletId,
    selectedOutlet: normalizedSelectedOutlet,
    outlets: normalizedSelectedOutlet ? [normalizedSelectedOutlet] : [],
    outletsLoading: false,
  };

  return (
    <div className="page-wrapper">
      <div className="content">
        {/* PAGE HEADER */}
        <div className="page-header settings-pg-header">
          <div className="add-item d-flex">
            <div className="page-title">
              <h4 className="fw-bold">Location Mapping</h4>
              <h6>Manage tables, waiters and counters assigned to locations</h6>
            </div>
          </div>

          <ul className="table-top-head">
            <RefreshIcon onClick={handleRefresh} />
            <CollapesIcon />
          </ul>
        </div>

        <div className="card">
          <div className="card-body p-4">
            {/* TABS ROW */}
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3">
              <ul className="nav nav-tabs nav-tabs-bottom border-bottom-0 mb-0">
                {MAPPING_TABS.map((tab) => (
                  <li className="nav-item" key={tab.id}>
                    <button
                      type="button"
                      className={`nav-link ${
                        activeTab === tab.id ? "active" : ""
                      }`}
                      onClick={() => setActiveTab(tab.id)}
                    >
                      <i className={`${tab.icon} me-1`} />
                      {tab.label}
                    </button>
                  </li>
                ))}
              </ul>

              {/* SELECTED OUTLET BADGE */}
              {normalizedSelectedOutlet && (
                <div>
                  <span className="badge bg-soft-primary text-primary border border-primary border-opacity-25 px-3 py-2 rounded-pill fs-12 d-inline-flex align-items-center gap-1">
                    <i className="ti ti-building-store fs-14" />
                    <span>{normalizedSelectedOutlet.outletName}</span>
                  </span>
                </div>
              )}
            </div>

            {/* MAPPING SECTION */}
            <div className="border rounded-3 p-4 bg-white">
              {!normalizedSelectedOutlet ? (
                <div className="text-center py-5">
                  <div className="fs-1 mb-2">🏬</div>

                  <h5 className="fw-bold text-dark mb-1">
                    Specific Branch Required
                  </h5>

                  <p className="text-muted fs-13 mb-3">
                    "All Outlets" is currently active. Please choose a specific
                    branch to configure location mappings.
                  </p>

                  <button
                    type="button"
                    className="btn btn-primary px-4"
                    onClick={handleOpenOutletModal}
                  >
                    <i className="ti ti-building-store me-1" />
                    Select Branch
                  </button>
                </div>
              ) : (
                <>
                  {activeTab === "table" && (
                    <TableLocationMapping
                      key={`table-${activeOutletId}-${refreshKey}`}
                      {...sharedTabProps}
                    />
                  )}

                  {activeTab === "waiter" && (
                    <WaiterLocationMapping
                      key={`waiter-${activeOutletId}-${refreshKey}`}
                      {...sharedTabProps}
                    />
                  )}

                  {activeTab === "counter" && (
                    <CounterLocationMapping
                      key={`counter-${activeOutletId}-${refreshKey}`}
                      {...sharedTabProps}
                    />
                  )}

                  {activeTab === "payment" && (
                    <PaymentModeMapping
                      key={`payment-${activeOutletId}-${refreshKey}`}
                      {...sharedTabProps}
                    />
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LocationMapping;
