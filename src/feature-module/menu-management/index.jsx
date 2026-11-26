import React from "react";
import { Outlet } from "react-router-dom";

import RefreshIcon from "../../components/tooltip-content/refresh";
import CollapesIcon from "../../components/tooltip-content/collapes";
import MenuManagementSideBar from "./menusettings/MenuTopBar";

const MenuManagement = () => {
  return (
    <div className="page-wrapper">
      <div className="content settings-content">
        {/* Page Heading */}
        <div className="page-header settings-pg-header">
          <div className="add-item d-flex">
            <div className="page-title">
              <h4 className="fw-bold">Menu Management</h4>
              <h6>Manage your menu items and products</h6>
            </div>
          </div>

          <ul className="table-top-head">
            <RefreshIcon />
            <CollapesIcon />
          </ul>
        </div>

        {/* Top Tabs - Only Once */}
        <MenuManagementSideBar />

        {/* Child Page */}
        <Outlet />
      </div>
    </div>
  );
};

export default MenuManagement;
