import React from "react";
import { NavLink } from "react-router-dom";
import { all_routes } from "../../../routes/all_routes";

const MenuManagementTopBar = () => {
  const route = all_routes;

  const menuItems = [
    { label: "Items", path: route.menuitems, icon: "ti-tools-kitchen-2" },
    { label: "Categories", path: route.menucategories, icon: "ti-category" },
    // { label: "Variants", path: route.menuvariants, icon: "ti-layers-subtract" },
    { label: "Units", path: route.menuunits, icon: "ti-layers-subtract" },

    { label: "Addons", path: route.menuaddons, icon: "ti-circle-plus" },
    {
      label: "Tables / Areas",
      path: route.menutablesareas,
      icon: "ti-armchair",
    },
    { label: "Taxes", path: route.menutaxes, icon: "ti-receipt-tax" },
    { label: "Discounts", path: route.menudiscounts, icon: "ti-discount-2" },
  ];

  return (
    <div className="card mb-3">
      <div className="card-body p-2">
        <ul className="nav nav-pills nav-fill flex-nowrap overflow-auto gap-2 mb-0">
          {menuItems.map((item) => (
            <li className="nav-item flex-shrink-0" key={item.path}>
              <NavLink
                to={item.path}
                end
                className={({ isActive }) =>
                  `nav-link d-flex align-items-center justify-content-center gap-2 ${
                    isActive ? "active" : ""
                  }`
                }
                style={{ whiteSpace: "nowrap" }}
              >
                <i className={item.icon}></i>
                <span>{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default MenuManagementTopBar;
