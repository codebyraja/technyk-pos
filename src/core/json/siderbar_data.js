import { all_routes } from "../../routes/all_routes";

export const SidebarData = [
  // Dashboard
  {
    label: "Main",
    submenuOpen: true,
    showSubRoute: false,
    submenuItems: [
      {
        label: "Dashboard",
        link: "/index",
        icon: "layout-grid",
        submenu: false,
        showSubRoute: false,
      },
    ],
  },

  // Daily Operations
  {
    label: "Daily Operations",
    submenuOpen: true,
    showSubRoute: false,
    submenuItems: [
      {
        label: "Live Orders",
        link: "/account-list",
        icon: "clock",
        submenu: false,
        showSubRoute: false,
      },
      {
        label: "All Orders",
        link: "/account-group-list",
        icon: "box",
        submenu: false,
        showSubRoute: false,
      },
      {
        label: "KOT",
        link: "/product-list",
        icon: "clipboard-list",
        submenu: false,
        showSubRoute: false,
      },
    ],
  },

  // Menu Management
  {
    label: "Menu Management",
    submenuOpen: true,
    showSubRoute: false,
    submenuHdr: "Menu Management",
    submenuItems: [
      {
        label: "Menu Management",
        link: "/menu-management",
        icon: "briefcase",
        submenu: false,
        showSubRoute: false,
      },
    ],
  },

  // Inventory
  {
    label: "Inventory",
    submenu: true,
    submenuOpen: false,
    submenuHdr: "Inventory Management",
    showSubRoute: false,
    submenuItems: [
      {
        label: "Product Masters",
        icon: "package",
        submenu: true,
        showSubRoute: false,
        submenuItems: [
          {
            label: "Product Master",
            link: "/products",
            showSubRoute: false,
          },
          {
            label: "Category",
            link: "/categories",
            showSubRoute: false,
          },
          {
            label: "Unit Master",
            link: "/units",
            showSubRoute: false,
          },
          {
            label: "Unit Conversion",
            link: "/unit-conversions",
            showSubRoute: false,
          },
        ],
      },
    ],
  },

  // Management
  {
    label: "Management",
    submenu: true,
    submenuOpen: false,
    submenuHdr: "Masters & Configuration",
    showSubRoute: false,
    submenuItems: [
      {
        label: "Restaurant Masters",
        icon: "map-pin",
        submenu: true,
        showSubRoute: false,
        submenuItems: [
          {
            label: "Outlet Master",
            link: "/outlets",
            showSubRoute: false,
          },
          {
            label: "Location Master",
            link: "/locations",
            showSubRoute: false,
          },
          // {
          //   label: "Counter Master",
          //   link: "/counters",
          //   showSubRoute: false,
          // },
          {
            label: "Table Master",
            link: "/tables",
            showSubRoute: false,
          },
          {
            label: "Waiter Master",
            link: "/waiters",
            showSubRoute: false,
          },
        ],
      },

      // Restaurant Mapping
      {
        label: "Restaurant Mapping",
        icon: "git-branch",
        submenu: true,
        showSubRoute: false,
        submenuItems: [
          {
            label: "Location Mapping",
            link: "/location-mapping",
            showSubRoute: false,
          },
          // {
          //   label: "Table Mapping",
          //   link: "/table-mapping",
          //   showSubRoute: false,
          // },
          // {
          //   label: "Waiter Mapping",
          //   link: "/waiter-mapping",
          //   showSubRoute: false,
          // },
          // {
          //   label: "Payment Mode Mapping",
          //   link: "/payment-mode-mapping",
          //   showSubRoute: false,
          // },
        ],
      },

      // Tax & Compliance
      {
        label: "Tax & Compliance",
        icon: "file-text",
        submenu: true,
        showSubRoute: false,
        submenuItems: [
          {
            label: "Tax / GST Master",
            link: "/tax-rates",
            showSubRoute: false,
          },
          {
            label: "HSN / SAC Master",
            link: "/hsn-sac",
            showSubRoute: false,
          },
        ],
      },

      // POS Configuration
      {
        label: "POS Configuration",
        icon: "settings",
        submenu: true,
        showSubRoute: false,
        submenuItems: [
          {
            label: "Payment Mode",
            link: "/payment-modes",
            showSubRoute: false,
          },
          {
            label: "Payment Settlement",
            link: "/payment-settlement",
            showSubRoute: false,
          },
          {
            label: "Modifier Master",
            link: "/modifiers",
            showSubRoute: false,
          },
          {
            label: "Service Charge",
            link: "/service-charge",
            showSubRoute: false,
          },
        ],
      },

      // User Management
      {
        label: "User Management",
        icon: "users",
        submenu: true,
        showSubRoute: false,
        submenuItems: [
          {
            label: "Users",
            link: "/users",
            showSubRoute: false,
          },
          {
            label: "Role & Permission",
            link: "/roles-permissions",
            showSubRoute: false,
          },
        ],
      },
    ],
  },
];

export const AllOutletsSidebarData = [
  // Dashboard
  {
    label: "Main",
    submenuOpen: true,
    showSubRoute: false,
    submenuItems: [
      {
        label: "Consolidated Dashboard",
        link: "/index",
        icon: "layout-grid",
        submenu: false,
        showSubRoute: false,
      },
    ],
  },

  // Sales & Operations
  {
    label: "Sales & Operations",
    submenuOpen: true,
    showSubRoute: false,
    submenuItems: [
      {
        label: "All Outlet Orders",
        link: "/account-group-list",
        icon: "shopping-bag",
        submenu: false,
        showSubRoute: false,
      },
      {
        label: "Sales Report",
        link: "/sales-report",
        icon: "chart-bar",
        submenu: false,
        showSubRoute: false,
      },
      {
        label: "Outlet Performance",
        link: "/outlet-performance",
        icon: "chart-line",
        submenu: false,
        showSubRoute: false,
      },
      {
        label: "Outlet Comparison",
        link: "/outlet-comparison",
        icon: "git-compare",
        submenu: false,
        showSubRoute: false,
      },
    ],
  },

  // Inventory Overview
  {
    label: "Inventory",
    submenuOpen: true,
    showSubRoute: false,
    submenuItems: [
      {
        label: "Inventory Overview",
        link: "/inventory-overview",
        icon: "package",
        submenu: false,
        showSubRoute: false,
      },
    ],
  },

  // Reports
  {
    label: "Reports",
    submenuOpen: true,
    showSubRoute: false,
    submenuItems: [
      {
        label: "Management Reports",
        link: "/management-reports",
        icon: "report-analytics",
        submenu: false,
        showSubRoute: false,
      },
    ],
  },
];

//   // Menu Management - Single Clickable Page
//   {
//     label: "Menu Management",
//     submenuOpen: true,
//     showSubRoute: false,
//     submenuHdr: "Menu Management",
//     submenuItems: [
//       {
//         label: "Menu Management",
//         link: "/menu-management",
//         icon: "utensils",
//         submenu: false,
//         showSubRoute: false,
//       },
//     ],
//   },

//   // Inventory
//   {
//     label: "Inventory",
//     submenu: true,
//     submenuOpen: false,
//     submenuHdr: "Inventory Management",
//     showSubRoute: false,
//     submenuItems: [
//       {
//         label: "Product Masters",
//         icon: "package",
//         submenu: true,
//         showSubRoute: false,
//         submenuItems: [
//           {
//             label: "Product Master",
//             link: "/products",
//             showSubRoute: false,
//           },
//           {
//             label: "Category",
//             link: "/categories",
//             showSubRoute: false,
//           },
//           {
//             label: "Unit Master",
//             link: "/units",
//             showSubRoute: false,
//           },
//           {
//             label: "Unit Conversion",
//             link: "/unit-conversions",
//             showSubRoute: false,
//           },
//         ],
//       },
//     ],
//   },

//   // Management
//   {
//     label: "Management",
//     submenu: true,
//     submenuOpen: false,
//     submenuHdr: "Masters & Configuration",
//     showSubRoute: false,
//     submenuItems: [
//       {
//         label: "Restaurant Masters",
//         icon: "store",
//         submenu: true,
//         showSubRoute: false,
//         submenuItems: [
//           {
//             label: "Waiter Master",
//             link: "/waiters",
//             showSubRoute: false,
//           },
//           {
//             label: "Table Master",
//             link: "/tables",
//             showSubRoute: false,
//           },
//           {
//             label: "Location Master",
//             link: "/locations",
//             showSubRoute: false,
//           },
//           {
//             label: "Location Menu",
//             link: "/location-menu",
//             showSubRoute: false,
//           },
//         ],
//       },
//       {
//         label: "Tax & Compliance",
//         icon: "file-text",
//         submenu: true,
//         showSubRoute: false,
//         submenuItems: [
//           {
//             label: "Tax / GST Master",
//             link: "/tax-rates",
//             showSubRoute: false,
//           },
//           {
//             label: "HSN / SAC Master",
//             link: "/hsn-sac",
//             showSubRoute: false,
//           },
//         ],
//       },
//       {
//         label: "POS Configuration",
//         icon: "settings",
//         submenu: true,
//         showSubRoute: false,
//         submenuItems: [
//           {
//             label: "Payment Mode",
//             link: "/payment-modes",
//             showSubRoute: false,
//           },
//           {
//             label: "Modifier Master",
//             link: "/modifiers",
//             showSubRoute: false,
//           },
//           {
//             label: "Service Charge",
//             link: "/service-charge",
//             showSubRoute: false,
//           },
//         ],
//       },
//       {
//         label: "User Management",
//         icon: "users",
//         submenu: true,
//         showSubRoute: false,
//         submenuItems: [
//           {
//             label: "Users",
//             link: "/users",
//             showSubRoute: false,
//           },
//         ],
//       },
//     ],
//   },
// ];
