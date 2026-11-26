import { all_routes } from "../../routes/all_routes";

const route = all_routes || {};

export const SidebarData = [
  {
    tittle: "Main",
    icon: "layout-grid",
    subRoutes: [
      {
        tittle: "Dashboard",
        route: "/index",
        icon: "layout-grid",
        hasSubRoute: false,
        subRoutes: [],
      },
      {
        tittle: "Live Orders",
        route: "/live-orders",
        icon: "clock",
        hasSubRoute: false,
        subRoutes: [],
      },
      {
        tittle: "Online Orders",
        route: route.onlineorder || "/online-orders",
        icon: "world",
        hasSubRoute: false,
        subRoutes: [],
      },
    ],
  },
  {
    tittle: "Masters",
    icon: "database",
    subRoutes: [
      {
        tittle: "Account",
        route: "/account-list",
        icon: "users-group",
        hasSubRoute: false,
        subRoutes: [],
      },
      {
        tittle: "Account Group",
        route: "/account-group-list",
        icon: "box",
        hasSubRoute: false,
        subRoutes: [],
      },
      {
        tittle: "Deduction Account",
        route: "/deduction-list",
        icon: "users",
        hasSubRoute: false,
        subRoutes: [],
      },
      {
        tittle: "Item",
        route: "/product-list",
        icon: "box",
        hasSubRoute: false,
        subRoutes: [],
      },
    ],
  },
  {
    tittle: "Purchases & Stock",
    icon: "shopping-cart",
    subRoutes: [
      {
        tittle: "MRN",
        route: "/purchase-list",
        icon: "shopping-bag",
        hasSubRoute: false,
        subRoutes: [],
      },
      {
        tittle: "Manage Stock",
        route: "/manage-stocks",
        icon: "stack-3",
        hasSubRoute: false,
        subRoutes: [],
      },
      {
        tittle: "Stock Transfer",
        route: "/stock-transfer",
        icon: "stack-pop",
        hasSubRoute: false,
        subRoutes: [],
      },
    ],
  },
  {
    tittle: "POS & Billing",
    icon: "device-laptop",
    subRoutes: [
      {
        tittle: "POS Terminal",
        route: "/pos",
        icon: "device-laptop",
        hasSubRoute: false,
        subRoutes: [],
      },
      {
        tittle: "Invoices",
        route: route.invoice || "/invoices",
        icon: "file-invoice",
        hasSubRoute: false,
        subRoutes: [],
      },
      {
        tittle: "Sales Return",
        route: "/sales-returns",
        icon: "receipt-refund",
        hasSubRoute: false,
        subRoutes: [],
      },
    ],
  },
  {
    tittle: "User Management",
    icon: "users",
    subRoutes: [
      {
        tittle: "Users",
        route: "/users",
        icon: "shield-up",
        hasSubRoute: false,
        subRoutes: [],
      },
      {
        tittle: "Roles & Permissions",
        route: "/roles-permissions",
        icon: "jump-rope",
        hasSubRoute: false,
        subRoutes: [],
      },
    ],
  },
];
