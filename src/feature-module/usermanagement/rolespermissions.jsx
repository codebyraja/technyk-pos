// import { useState } from "react";
// import { Link } from "react-router-dom";
// import AddRole from "../../core/modals/usermanagement/addrole";
// import EditRole from "../../core/modals/usermanagement/editrole";
// import { all_routes } from "../../routes/all_routes";
// import PrimeDataTable from "../../components/data-table";
// import { rolesList } from "../../core/json/roles-permission-data";
// import SearchFromApi from "../../components/data-table/search";
// import TableTopHead from "../../components/table-top-head";
// import DeleteModal from "../../components/delete-modal";

// const RolesPermissions = () => {
//   const [listData, _setListData] = useState(rolesList);
//   const [currentPage, setCurrentPage] = useState(1);
//   const [totalRecords, _setTotalRecords] = useState(5);
//   const [rows, setRows] = useState(10);
//   const [_searchQuery, setSearchQuery] = useState(undefined);
// const [selectedRows, setSelectedRows] = useState([]);
//   const columns = [

//   { header: "Role", field: "role", key: "role" },
//   { header: "Created Date", field: "createdDate", key: "createdDate" },
//   {
//     header: "Status",
//     field: "status",
//     key: "status",
//     body: (row) =>
//     <span className="badge badge-success d-inline-flex align-items-center badge-xs">
//           <i className="ti ti-point-filled me-1"></i>
//           {row.status}
//         </span>

//   },
//   {
//     header: "",
//     field: "actions",
//     key: "actions",
//     sortable: false,
//     body: (_row) =>
//     <div className="action-icon d-inline-flex">
//           <Link
//         to={all_routes.permissions}
//         className="me-2 d-flex align-items-center p-2 border rounded">

//             <i className="ti ti-shield"></i>
//           </Link>
//           <Link
//         to="#"
//         className="me-2 d-flex align-items-center p-2 border rounded"
//         data-bs-toggle="modal"
//         data-bs-target="#edit-role">

//             <i className="ti ti-edit"></i>
//           </Link>
//           <Link
//         to="#"
//         data-bs-toggle="modal" data-bs-target="#delete-modal"
//         className="d-flex align-items-center p-2 border rounded">

//             <i className="ti ti-trash"></i>
//           </Link>
//         </div>

//   }];

//   const handleSearch = (value) => {
//     setSearchQuery(value);
//   };

//   return (
//     <>
//       <div className="page-wrapper">
//         <div className="content">
//           <div className="page-header">
//             <div className="add-item d-flex">
//               <div className="page-title">
//                 <h4>Roles & Permission</h4>
//                 <h6>Manage your roles</h6>
//               </div>
//             </div>
//             <TableTopHead />
//             <div className="page-btn">
//               <Link
//                 to="#"
//                 className="btn btn-primary"
//                 data-bs-toggle="modal"
//                 data-bs-target="#add-units">

//                 <i className="feather icon-plus-circle me-2" />
//                 Add Role
//               </Link>
//             </div>
//           </div>
//           {/* /product list */}
//           <div className="card table-list-card">
//             <div className="card-header d-flex align-items-center justify-content-between flex-wrap row-gap-3">
//               <SearchFromApi
//                 callback={handleSearch}
//                 rows={rows}
//                 setRows={setRows} />

//               <div className="d-flex table-dropdown my-xl-auto right-content align-items-center flex-wrap row-gap-3">
//                 <div className="dropdown me-2">
//                   <Link
//                     to="#"
//                     className="dropdown-toggle btn btn-white btn-md d-inline-flex align-items-center"
//                     data-bs-toggle="dropdown">

//                     Status
//                   </Link>
//                   <ul className="dropdown-menu  dropdown-menu-end p-3">
//                     <li>
//                       <Link to="#" className="dropdown-item rounded-1">
//                         Active
//                       </Link>
//                     </li>
//                     <li>
//                       <Link to="#" className="dropdown-item rounded-1">
//                         Inactive
//                       </Link>
//                     </li>
//                   </ul>
//                 </div>
//               </div>
//             </div>

//             <div className="card-body p-0">
//               <div className="table-responsive">
//                 <PrimeDataTable
//                   column={columns}
//                   data={listData}
//                   rows={rows}
//                   setRows={setRows}
//                   currentPage={currentPage}
//                   setCurrentPage={setCurrentPage}
//                   totalRecords={totalRecords}
//                    selectionMode="multiple"
//   selection={selectedRows}
//   onSelectionChange={(e) => setSelectedRows(e.value)} />

//               </div>
//             </div>
//           </div>
//           {/* /product list */}
//         </div>
//       </div>
//       <AddRole />
//       <EditRole />
//       <DeleteModal />
//     </>);

// };

// export default RolesPermissions;

import React, { useMemo, useState } from "react";
import toast from "react-hot-toast";

import RefreshIcon from "../../components/tooltip-content/refresh";
import CollapesIcon from "../../components/tooltip-content/collapes";
import PageHeader from "../../components/common/pageheader";

// ============================================================================
// 1. MODULE & PERMISSION DEFINITIONS (Technyk POS Modules)
// ============================================================================
const PERMISSION_MODULES = [
  {
    group: "POS & Billing Operations",
    icon: "ti ti-device-desktop",
    items: [
      {
        key: "POS_BILLING",
        name: "POS Terminal & Billing",
        description: "Create orders, punch KOT, settle bills",
        actions: ["view", "create", "edit", "delete"],
      },
      {
        key: "POS_DISCOUNT_VOID",
        name: "Discounts, Void & Reprint",
        description: "Apply discounts, void bills, reprint receipts",
        actions: ["view", "create", "edit", "delete"],
      },
      {
        key: "POS_SHIFT_CASH",
        name: "Shift & Cash Drawer",
        description: "Open/close shift, cash in/out, day-end closing",
        actions: ["view", "create", "edit"],
      },
    ],
  },
  {
    group: "Menu & Restaurant Masters",
    icon: "ti ti-tools-kitchen-2",
    items: [
      {
        key: "MENU_ITEMS",
        name: "Menu Items & Pricing",
        description: "Manage items, variants, add-ons, prices",
        actions: ["view", "create", "edit", "delete", "export"],
      },
      {
        key: "MENU_CATEGORIES",
        name: "Main Group, Group & Sub-Group",
        description: "Manage category hierarchy & display order",
        actions: ["view", "create", "edit", "delete"],
      },
      {
        key: "TABLES_LOCATIONS",
        name: "Tables, Areas & Location Mapping",
        description: "Configure dining areas, tables, waiters, counters",
        actions: ["view", "create", "edit", "delete"],
      },
    ],
  },
  {
    group: "Inventory & Purchase",
    icon: "ti ti-packages",
    items: [
      {
        key: "INVENTORY_MRN",
        name: "MRN & Purchase Invoices",
        description: "Material receipt notes, supplier bills & stock inward",
        actions: ["view", "create", "edit", "delete", "export"],
      },
      {
        key: "INVENTORY_STOCK",
        name: "Stock Ledger & Wastage",
        description: "Stock adjustments, physical audit & recipe consumption",
        actions: ["view", "create", "edit", "export"],
      },
    ],
  },
  {
    group: "Reports & Administration",
    icon: "ti ti-shield-lock",
    items: [
      {
        key: "REPORTS_SALES",
        name: "Sales, Tax & Audit Reports",
        description: "Daily sales, GST summary, void & discount audit logs",
        actions: ["view", "export"],
      },
      {
        key: "USER_ROLE_ADMIN",
        name: "Users, Roles & Outlet Settings",
        description: "Manage staff logins, roles, permissions & branches",
        actions: ["view", "create", "edit", "delete"],
      },
    ],
  },
];

const ACTION_COLUMNS = [
  { key: "view", label: "View", icon: "ti ti-eye" },
  { key: "create", label: "Add", icon: "ti ti-plus" },
  { key: "edit", label: "Edit", icon: "ti ti-pencil" },
  { key: "delete", label: "Delete", icon: "ti ti-trash" },
  { key: "export", label: "Export", icon: "ti ti-download" },
];

// ============================================================================
// 2. DEFAULT ROLE TEMPLATES
// ============================================================================
const buildFullPermissions = (allowedActions = ["view"]) => {
  const map = {};
  PERMISSION_MODULES.forEach((grp) => {
    grp.items.forEach((mod) => {
      map[mod.key] = {};
      mod.actions.forEach((act) => {
        map[mod.key][act] = allowedActions.includes(act);
      });
    });
  });
  return map;
};

const INITIAL_ROLES = [
  {
    roleId: 1,
    roleName: "Super Admin",
    roleCode: "ADMIN",
    description: "Full unrestricted access across all outlets & modules",
    usersCount: 2,
    isSystemRole: true,
    status: "Active",
    maxDiscountPercent: 100,
    allowAllOutlets: true,
    permissions: buildFullPermissions([
      "view",
      "create",
      "edit",
      "delete",
      "export",
    ]),
  },
  {
    roleId: 2,
    roleName: "Outlet Manager",
    roleCode: "MANAGER",
    description:
      "Branch operations, stock, discounts, void approvals & reports",
    usersCount: 5,
    isSystemRole: true,
    status: "Active",
    maxDiscountPercent: 25,
    allowAllOutlets: false,
    permissions: {
      ...buildFullPermissions(["view", "create", "edit", "export"]),
      USER_ROLE_ADMIN: {
        view: true,
        create: false,
        edit: false,
        delete: false,
      },
    },
  },
  {
    roleId: 3,
    roleName: "Cashier",
    roleCode: "CASHIER",
    description: "POS billing, KOT, bill print, limited discount & shift close",
    usersCount: 12,
    isSystemRole: true,
    status: "Active",
    maxDiscountPercent: 10,
    allowAllOutlets: false,
    permissions: {
      ...buildFullPermissions([]),
      POS_BILLING: { view: true, create: true, edit: true, delete: false },
      POS_DISCOUNT_VOID: {
        view: true,
        create: true,
        edit: false,
        delete: false,
      },
      POS_SHIFT_CASH: { view: true, create: true, edit: false },
      MENU_ITEMS: {
        view: true,
        create: false,
        edit: false,
        delete: false,
        export: false,
      },
      TABLES_LOCATIONS: {
        view: true,
        create: false,
        edit: false,
        delete: false,
      },
    },
  },
  {
    roleId: 4,
    roleName: "Waiter / Captain",
    roleCode: "WAITER",
    description: "Table selection, order punching & KOT dispatch only",
    usersCount: 18,
    isSystemRole: true,
    status: "Active",
    maxDiscountPercent: 0,
    allowAllOutlets: false,
    permissions: {
      ...buildFullPermissions([]),
      POS_BILLING: { view: true, create: true, edit: false, delete: false },
      MENU_ITEMS: {
        view: true,
        create: false,
        edit: false,
        delete: false,
        export: false,
      },
      TABLES_LOCATIONS: {
        view: true,
        create: false,
        edit: false,
        delete: false,
      },
    },
  },
];

// ============================================================================
// 3. MAIN COMPONENT
// ============================================================================
const RolesPermissions = () => {
  const [roles, setRoles] = useState(INITIAL_ROLES);
  const [selectedRoleId, setSelectedRoleId] = useState(INITIAL_ROLES[0].roleId);
  const [roleSearch, setRoleSearch] = useState("");
  const [moduleSearch, setModuleSearch] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Add / Clone Role Modal State
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [roleForm, setRoleForm] = useState({
    roleName: "",
    description: "",
    cloneFromRoleId: "",
  });

  const activeRole = useMemo(
    () => roles.find((r) => r.roleId === selectedRoleId) || roles[0],
    [roles, selectedRoleId],
  );

  const filteredRoles = useMemo(() => {
    const q = roleSearch.trim().toLowerCase();
    if (!q) return roles;
    return roles.filter(
      (r) =>
        r.roleName.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q),
    );
  }, [roles, roleSearch]);

  const filteredModules = useMemo(() => {
    const q = moduleSearch.trim().toLowerCase();
    if (!q) return PERMISSION_MODULES;

    return PERMISSION_MODULES.map((grp) => ({
      ...grp,
      items: grp.items.filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          grp.group.toLowerCase().includes(q),
      ),
    })).filter((grp) => grp.items.length > 0);
  }, [moduleSearch]);

  // Count total enabled permissions for active role
  const enabledCount = useMemo(() => {
    if (!activeRole) return 0;
    let count = 0;
    Object.values(activeRole.permissions || {}).forEach((modPerms) => {
      Object.values(modPerms).forEach((val) => {
        if (val) count += 1;
      });
    });
    return count;
  }, [activeRole]);

  // --------------------------------------------------------------------------
  // PERMISSION TOGGLE HANDLERS
  // --------------------------------------------------------------------------
  const updateActiveRole = (updater) => {
    setRoles((prev) =>
      prev.map((role) =>
        role.roleId === activeRole.roleId ? updater(role) : role,
      ),
    );
  };

  const handleTogglePermission = (moduleKey, actionKey) => {
    updateActiveRole((role) => {
      const currentMod = role.permissions[moduleKey] || {};
      const nextVal = !currentMod[actionKey];

      // Auto-enable "view" if user enables create/edit/delete/export
      const updatedMod = {
        ...currentMod,
        [actionKey]: nextVal,
        ...(actionKey !== "view" && nextVal ? { view: true } : {}),
        // Auto-disable all actions if "view" is unchecked
        ...(actionKey === "view" && !nextVal
          ? { create: false, edit: false, delete: false, export: false }
          : {}),
      };

      return {
        ...role,
        permissions: {
          ...role.permissions,
          [moduleKey]: updatedMod,
        },
      };
    });
  };

  const handleToggleRowAll = (mod) => {
    updateActiveRole((role) => {
      const currentMod = role.permissions[mod.key] || {};
      const isRowAllChecked = mod.actions.every((act) => currentMod[act]);
      const nextState = !isRowAllChecked;

      const updatedMod = {};
      mod.actions.forEach((act) => {
        updatedMod[act] = nextState;
      });

      return {
        ...role,
        permissions: {
          ...role.permissions,
          [mod.key]: updatedMod,
        },
      };
    });
  };

  const handleToggleAllGlobal = (enableAll) => {
    updateActiveRole((role) => ({
      ...role,
      permissions: buildFullPermissions(
        enableAll ? ["view", "create", "edit", "delete", "export"] : [],
      ),
    }));
  };

  // --------------------------------------------------------------------------
  // CREATE / CLONE ROLE
  // --------------------------------------------------------------------------
  const handleCreateRole = (e) => {
    e.preventDefault();
    if (!roleForm.roleName.trim()) {
      toast.error("Please enter a role name.");
      return;
    }

    const sourceRole = roles.find(
      (r) => String(r.roleId) === String(roleForm.cloneFromRoleId),
    );

    const newRole = {
      roleId: Date.now(),
      roleName: roleForm.roleName.trim(),
      roleCode: roleForm.roleName.trim().toUpperCase().replace(/\s+/g, "_"),
      description:
        roleForm.description.trim() || "Custom role access configuration",
      usersCount: 0,
      isSystemRole: false,
      status: "Active",
      maxDiscountPercent: sourceRole ? sourceRole.maxDiscountPercent : 0,
      allowAllOutlets: sourceRole ? sourceRole.allowAllOutlets : false,
      permissions: sourceRole
        ? JSON.parse(JSON.stringify(sourceRole.permissions))
        : buildFullPermissions(["view"]),
    };

    setRoles((prev) => [...prev, newRole]);
    setSelectedRoleId(newRole.roleId);
    setShowRoleModal(false);
    setRoleForm({ roleName: "", description: "", cloneFromRoleId: "" });
    toast.success(`Role "${newRole.roleName}" created.`);
  };

  const handleSavePermissions = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      toast.success(`Permissions updated for ${activeRole.roleName}.`);
    }, 500);
  };

  const handleAdd = () => {
    setShowRoleModal(true);
  };

  return (
    <div className="page-wrapper">
      <div className="content">
        {/* PAGE HEADER */}

        <PageHeader
          title="Roles & Permissions"
          description="Define user roles, POS action limits, and module-level access"
          actions={[
            {
              key: "add",
              label: "Add New Role",
              icon: "ti ti-circle-plus",
              className: "btn btn-primary",
              onClick: handleAdd,
            },
          ]}
        />

        {/* <div className="page-header">
          <div className="add-item d-flex">
            <div className="page-title">
              <h4 className="fw-bold">Roles & Permissions</h4>
              <h6>
                Define user roles, POS action limits, and module-level access
              </h6>
            </div>
          </div>

          <ul className="table-top-head">
            <RefreshIcon
              onClick={() => toast.success("Roles & permissions synced")}
            />
            <CollapesIcon />
          </ul>

          <div className="page-btn">
            <button
              type="button"
              className="btn btn-primary d-inline-flex align-items-center gap-2 px-4"
              style={{ height: 42 }}
              onClick={() => setShowRoleModal(true)}
            >
              <i className="ti ti-circle-plus fs-16" />
              <span>Add New Role</span>
            </button>
          </div>
        </div> */}

        {/* MAIN SPLIT LAYOUT */}
        <div className="row g-3">
          {/* LEFT PANEL: ROLES LIST */}
          <div className="col-xl-3 col-lg-4">
            <div className="card h-100 mb-0">
              <div className="card-header bg-white border-bottom p-3">
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <h6 className="fw-bold text-dark mb-0">
                    Roles ({roles.length})
                  </h6>
                  <span className="badge bg-soft-primary text-primary fs-11">
                    RBAC
                  </span>
                </div>

                <div className="input-group input-group-sm">
                  <span className="input-group-text bg-light border-end-0">
                    <i className="ti ti-search fs-14 text-muted" />
                  </span>
                  <input
                    type="text"
                    className="form-control bg-light border-start-0"
                    placeholder="Search role..."
                    value={roleSearch}
                    onChange={(e) => setRoleSearch(e.target.value)}
                  />
                </div>
              </div>

              <div
                className="card-body p-2"
                style={{ maxHeight: 580, overflowY: "auto" }}
              >
                <div className="d-flex flex-column gap-2">
                  {filteredRoles.map((role) => {
                    const isSelected = role.roleId === activeRole?.roleId;

                    return (
                      <div
                        key={role.roleId}
                        onClick={() => setSelectedRoleId(role.roleId)}
                        className={`p-3 rounded-3 border transition-all ${
                          isSelected
                            ? "border-primary bg-soft-primary shadow-xs"
                            : "bg-white border-light-subtle"
                        }`}
                        style={{ cursor: "pointer" }}
                      >
                        <div className="d-flex align-items-start justify-content-between gap-2 mb-1">
                          <div className="d-flex align-items-center gap-2">
                            <span
                              className={`d-flex align-items-center justify-content-center rounded-2 ${
                                isSelected
                                  ? "bg-primary text-white"
                                  : "bg-light text-dark border"
                              }`}
                              style={{ width: 32, height: 32 }}
                            >
                              <i className="ti ti-user-shield fs-16" />
                            </span>
                            <div>
                              <h6 className="fw-bold text-dark mb-0 fs-14">
                                {role.roleName}
                              </h6>
                              <small className="text-muted fs-11">
                                {role.usersCount} Staff Assigned
                              </small>
                            </div>
                          </div>

                          {role.isSystemRole ? (
                            <span className="badge bg-light text-secondary border fs-10">
                              Default
                            </span>
                          ) : (
                            <span className="badge bg-soft-info text-info fs-10">
                              Custom
                            </span>
                          )}
                        </div>

                        <p className="text-muted fs-12 mb-0 mt-2 line-clamp-2">
                          {role.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT PANEL: PERMISSION MATRIX */}
          <div className="col-xl-9 col-lg-8">
            <div className="card mb-0">
              {/* Role Summary & POS Controls Header */}
              <div className="card-header bg-white border-bottom p-3 p-md-4">
                <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 pb-3 mb-3 border-bottom">
                  <div>
                    <div className="d-flex align-items-center gap-2">
                      <h5 className="fw-bold text-dark mb-0">
                        {activeRole?.roleName}
                      </h5>
                      <span className="badge bg-success text-white rounded-pill fs-11">
                        {enabledCount} Permissions Active
                      </span>
                    </div>
                    <p className="text-muted fs-12 mb-0 mt-1">
                      {activeRole?.description}
                    </p>
                  </div>

                  <div className="d-flex align-items-center gap-2">
                    <button
                      type="button"
                      className="btn btn-outline-secondary btn-sm px-3"
                      onClick={() => handleToggleAllGlobal(false)}
                    >
                      Uncheck All
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-primary btn-sm px-3"
                      onClick={() => handleToggleAllGlobal(true)}
                    >
                      Grant Full Access
                    </button>
                  </div>
                </div>

                {/* POS Special Limits + Module Search */}
                <div className="row g-3 align-items-end">
                  {/* <div className="col-md-4">
                    <label className="form-label fw-semibold text-dark fs-12 mb-1">
                      Max Bill Discount Limit (%)
                    </label>
                    <div className="input-group input-group-sm">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        className="form-control"
                        value={activeRole?.maxDiscountPercent ?? 0}
                        onChange={(e) =>
                          updateActiveRole((r) => ({
                            ...r,
                            maxDiscountPercent: Math.min(
                              100,
                              Math.max(0, Number(e.target.value || 0)),
                            ),
                          }))
                        }
                      />
                      <span className="input-group-text">%</span>
                    </div>
                  </div>

                  <div className="col-md-4">
                    <div className="form-check form-switch mb-1">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="allowAllOutletsSwitch"
                        checked={Boolean(activeRole?.allowAllOutlets)}
                        onChange={(e) =>
                          updateActiveRole((r) => ({
                            ...r,
                            allowAllOutlets: e.target.checked,
                          }))
                        }
                      />
                      <label
                        className="form-check-label fw-semibold text-dark fs-12"
                        htmlFor="allowAllOutletsSwitch"
                      >
                        Allow Multi-Outlet / All Branches Switch
                      </label>
                    </div>
                  </div> */}

                  <div className="col-md-4">
                    <div className="input-group input-group-sm">
                      <span className="input-group-text bg-light border-end-0">
                        <i className="ti ti-search fs-14 text-muted" />
                      </span>
                      <input
                        type="text"
                        className="form-control bg-light border-start-0"
                        placeholder="Filter modules..."
                        value={moduleSearch}
                        onChange={(e) => setModuleSearch(e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Matrix Table */}
              <div
                className="table-responsive"
                style={{ maxHeight: 450, overflowY: "auto" }}
              >
                <table className="table table-hover align-middle mb-0">
                  <thead
                    className="table-light sticky-top"
                    style={{ zIndex: 1 }}
                  >
                    <tr>
                      <th style={{ minWidth: 260 }}>Module / Feature</th>
                      <th className="text-center" style={{ width: 80 }}>
                        All
                      </th>
                      {ACTION_COLUMNS.map((col) => (
                        <th
                          key={col.key}
                          className="text-center"
                          style={{ width: 85 }}
                        >
                          <i className={`${col.icon} me-1 text-muted`} />
                          {col.label}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {filteredModules.map((group) => (
                      <React.Fragment key={group.group}>
                        {/* Section Header Row */}
                        <tr className="bg-light-subtle">
                          <td colSpan={7} className="py-2 px-3">
                            <span className="fw-bold text-primary fs-12 text-uppercase d-inline-flex align-items-center gap-1">
                              <i className={`${group.icon} fs-15`} />
                              {group.group}
                            </span>
                          </td>
                        </tr>

                        {/* Module Rows */}
                        {group.items.map((mod) => {
                          const modPerms =
                            activeRole?.permissions?.[mod.key] || {};
                          const isRowAll = mod.actions.every(
                            (act) => modPerms[act],
                          );

                          return (
                            <tr key={mod.key}>
                              <td className="px-3">
                                <div className="fw-semibold text-dark fs-13">
                                  {mod.name}
                                </div>
                                <small className="text-muted fs-11">
                                  {mod.description}
                                </small>
                              </td>

                              {/* Row Select All */}
                              <td className="text-center">
                                <input
                                  type="checkbox"
                                  className="form-check-input"
                                  checked={isRowAll}
                                  onChange={() => handleToggleRowAll(mod)}
                                  style={{ cursor: "pointer" }}
                                />
                              </td>

                              {/* Action Checkboxes */}
                              {ACTION_COLUMNS.map((col) => {
                                const isSupported = mod.actions.includes(
                                  col.key,
                                );

                                return (
                                  <td key={col.key} className="text-center">
                                    {isSupported ? (
                                      <input
                                        type="checkbox"
                                        className="form-check-input"
                                        checked={Boolean(modPerms[col.key])}
                                        onChange={() =>
                                          handleTogglePermission(
                                            mod.key,
                                            col.key,
                                          )
                                        }
                                        style={{ cursor: "pointer" }}
                                      />
                                    ) : (
                                      <span className="text-muted opacity-50">
                                        —
                                      </span>
                                    )}
                                  </td>
                                );
                              })}
                            </tr>
                          );
                        })}
                      </React.Fragment>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Sticky Footer Action Bar */}
              <div className="card-footer bg-white d-flex align-items-center justify-content-between flex-wrap gap-2 p-3">
                <span className="text-muted fs-12">
                  <i className="ti ti-info-circle me-1 text-primary" />
                  Changes apply immediately on the user&apos;s next login or
                  terminal refresh.
                </span>

                <button
                  type="button"
                  className="btn btn-primary px-4"
                  onClick={handleSavePermissions}
                  disabled={isSaving}
                >
                  {isSaving ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <i className="ti ti-device-floppy me-1" />
                      Save Role Permissions
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ADD / CLONE ROLE MODAL */}
      {showRoleModal && (
        <div
          className="modal fade show d-block"
          style={{ backgroundColor: "rgba(15, 23, 42, 0.5)" }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <form className="modal-content" onSubmit={handleCreateRole}>
              <div className="modal-header">
                <h5 className="modal-title fw-bold">Create New Role</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowRoleModal(false)}
                />
              </div>

              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Role Name <span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Store Keeper, Kitchen Manager, Accountant"
                    value={roleForm.roleName}
                    onChange={(e) =>
                      setRoleForm((p) => ({ ...p, roleName: e.target.value }))
                    }
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Copy Permissions From (Optional)
                  </label>
                  <select
                    className="form-select"
                    value={roleForm.cloneFromRoleId}
                    onChange={(e) =>
                      setRoleForm((p) => ({
                        ...p,
                        cloneFromRoleId: e.target.value,
                      }))
                    }
                  >
                    <option value="">Start with View-Only Defaults</option>
                    {roles.map((r) => (
                      <option key={r.roleId} value={r.roleId}>
                        Clone from: {r.roleName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-0">
                  <label className="form-label fw-semibold">Description</label>
                  <textarea
                    rows={2}
                    className="form-control"
                    placeholder="Short summary of what this role handles..."
                    value={roleForm.description}
                    onChange={(e) =>
                      setRoleForm((p) => ({
                        ...p,
                        description: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-light border"
                  onClick={() => setShowRoleModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary px-4">
                  Create Role
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RolesPermissions;
