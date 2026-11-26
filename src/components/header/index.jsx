import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

import { all_routes } from "../../routes/all_routes";
import {
  avator1,
  logoPng,
  logoSmallPng,
  logoWhitePng,
} from "../../utils/imagepath";
import { MODAL_TYPES } from "../../routes/modal_root/modalTypes";
import useAppModal from "../../core/hooks/useAppModal";
import useOutlet from "../../core/hooks/useOutlet";

const Header = () => {
  const route = all_routes;
  const location = useLocation();
  const { openModal, open } = useAppModal();
  const triggerModal = openModal || open;

  const { selectedOutlet, outletId } = useOutlet();

  const [toggle, setToggle] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const handleOpenOutletModal = () => {
    triggerModal(MODAL_TYPES.OUTLET_SELECTION, {
      currentOutletId: outletId,
    });
  };

  // =========================================================
  // EXCLUDED ROUTES
  // =========================================================
  const exclusionArray = ["/dream-pos/index-three", "/dream-pos/index-one"];
  if (exclusionArray.includes(location.pathname)) {
    return null;
  }

  // =========================================================
  // FULLSCREEN & SIDEBAR CONTROLS
  // =========================================================
  const toggleFullscreen = () => {
    const doc = document;
    const elem = doc.documentElement;

    if (!doc.fullscreenElement) {
      elem.requestFullscreen?.() ||
        elem.webkitRequestFullscreen?.() ||
        elem.msRequestFullscreen?.();
    } else {
      doc.exitFullscreen?.() ||
        doc.webkitExitFullscreen?.() ||
        doc.msExitFullscreen?.();
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  const handleSidebar = () => {
    document.body.classList.toggle("mini-sidebar");
    setToggle((prev) => !prev);
  };

  const sidebarOverlay = () => {
    document.querySelector(".main-wrapper")?.classList.toggle("slide-nav");
    document.querySelector(".sidebar-overlay")?.classList.toggle("opened");
    document.querySelector("html")?.classList.toggle("menu-opened");
  };

  useEffect(() => {
    document.querySelector(".main-wrapper")?.classList.remove("slide-nav");
    document.querySelector(".sidebar-overlay")?.classList.remove("opened");
    document.querySelector("html")?.classList.remove("menu-opened");
  }, [location.pathname]);

  // =========================================================
  // REDUX SETTINGS
  // =========================================================
  const { expandMenus } = useSelector(
    (state) => state.themeSetting?.expandMenus || {},
  );
  const dataLayout = useSelector((state) => state.themeSetting?.dataLayout);

  const expandMenu = () => document.body.classList.remove("expand-menu");
  const expandMenuOpen = () => document.body.classList.add("expand-menu");

  // =========================================================
  // RENDER
  // =========================================================
  return (
    <div className="header border-bottom shadow-xs">
      <div className="main-header d-flex align-items-center justify-content-between">
        {/* LOGO & SIDEBAR TOGGLE */}
        <div
          className={`header-left ${toggle ? "" : "active"} ${
            expandMenus || dataLayout === "layout-hovered" ? "expand-menu" : ""
          }`}
          onMouseLeave={expandMenu}
          onMouseOver={expandMenuOpen}
        >
          <Link to="/dashboard" className="logo logo-normal">
            <img src={logoPng} alt="Technyk POS" />
          </Link>

          <Link to="/dashboard" className="logo logo-white">
            <img src={logoWhitePng} alt="Technyk POS" />
          </Link>

          <Link to="/dashboard" className="logo-small">
            <img src={logoSmallPng} alt="Technyk POS" />
          </Link>

          <button
            id="toggle_btn"
            type="button"
            className="border-0 bg-transparent"
            onClick={handleSidebar}
          >
            <i className="feather icon-chevrons-left feather-16" />
          </button>
        </div>

        {/* MOBILE SIDEBAR BUTTON */}
        <Link
          id="mobile_btn"
          className="mobile_btn"
          to="#"
          onClick={sidebarOverlay}
        >
          <span className="bar-icon">
            <span />
            <span />
            <span />
          </span>
        </Link>

        {/* TOP POS NAVIGATION BAR (Left Outlet + Right Controls) */}
        <ul
          className="nav user-menu d-flex align-items-center justify-content-between flex-grow-1 px-3"
          style={{ marginLeft: 0 }}
        >
          {/* LEFT SIDE: POS OUTLET / BRANCH SWITCHER */}
          <li className="nav-item me-auto">
            <button
              type="button"
              onClick={handleOpenOutletModal}
              className="btn bg-white border rounded-3 d-flex align-items-center gap-2 px-3 py-1 shadow-xs"
              style={{ height: 42 }}
              title="Click to switch branch / outlet"
            >
              <span
                className="d-flex align-items-center justify-content-center rounded-2 bg-soft-primary text-primary"
                style={{ width: 30, height: 30 }}
              >
                <i className="ti ti-building-store fs-17" />
              </span>

              <div className="text-start lh-1">
                <div className="d-flex align-items-center gap-1 mb-1">
                  <span
                    className="text-muted fw-medium text-uppercase"
                    style={{ fontSize: "9.5px", letterSpacing: "0.4px" }}
                  >
                    Outlet
                  </span>
                  {selectedOutlet?.city && selectedOutlet.city !== "All" && (
                    <span
                      className="badge bg-soft-success text-success px-1 py-0"
                      style={{ fontSize: "9.5px" }}
                    >
                      {selectedOutlet.city}
                    </span>
                  )}
                </div>
                <span
                  className="fw-bold text-dark d-block text-truncate"
                  style={{ fontSize: "13px", maxWidth: "170px" }}
                >
                  {selectedOutlet?.name || "Select Outlet"}
                </span>
              </div>

              <span className="ms-1 px-1 py-0 rounded bg-light text-muted border">
                <i className="ti ti-arrows-exchange fs-13" />
              </span>
            </button>
          </li>

          {/* RIGHT SIDE: POS CONTROLS & PROFILE */}
          <div className="d-flex align-items-center gap-2 ms-auto">
            {/* TERMINAL ONLINE STATUS */}
            <li className="nav-item d-none d-xl-flex align-items-center">
              <div
                className="d-flex align-items-center gap-2 bg-soft-success border border-success border-opacity-25 px-3 rounded-pill"
                style={{ height: 36 }}
              >
                <span
                  className="rounded-circle bg-success"
                  style={{
                    width: 8,
                    height: 8,
                    boxShadow: "0 0 0 3px rgba(16, 185, 129, 0.2)",
                  }}
                />
                <span className="fs-12 fw-semibold text-success">
                  POS #01 · Online
                </span>
              </div>
            </li>

            {/* QUICK LAUNCH: POS BILLING */}
            <li className="nav-item d-none d-md-flex align-items-center">
              <Link
                to={route.pos}
                className="btn btn-primary fw-semibold d-inline-flex align-items-center gap-2 px-3 rounded-3 shadow-xs"
                style={{ height: 38, fontSize: "13px" }}
              >
                <i className="ti ti-device-ipad-horizontal-dollar fs-16" />
                <span>POS Billing</span>
              </Link>
            </li>

            {/* QUICK LAUNCH: KITCHEN DISPLAY (KDS) */}
            <li className="nav-item nav-item-box d-none d-lg-flex">
              <Link
                to="/kds"
                title="Kitchen Display System (KDS)"
                className="d-flex align-items-center justify-content-center"
              >
                <i className="ti ti-tools-kitchen-2" />
              </Link>
            </li>

            {/* FULLSCREEN TOGGLE */}
            <li className="nav-item nav-item-box">
              <button
                type="button"
                id="btnFullscreen"
                onClick={toggleFullscreen}
                className="btn border-0 bg-transparent"
                title={isFullscreen ? "Exit Fullscreen" : "Fullscreen Mode"}
              >
                <i
                  className={isFullscreen ? "ti ti-minimize" : "ti ti-maximize"}
                />
              </button>
            </li>

            {/* SYSTEM SETTINGS */}
            <li className="nav-item nav-item-box">
              <Link to={route.generalsettings} title="POS & System Settings">
                <i className="feather icon-settings" />
              </Link>
            </li>

            {/* USER PROFILE DROPDOWN */}
            <li className="nav-item dropdown has-arrow main-drop profile-nav">
              <Link
                to="#"
                className="nav-link userset"
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                <span className="user-info p-0">
                  <span className="user-letter">
                    <img
                      src={avator1}
                      alt="Admin Profile"
                      className="img-fluid"
                    />
                  </span>
                </span>
              </Link>

              <div className="dropdown-menu menu-drop-user shadow border-0 rounded-3">
                <div className="profileset d-flex align-items-center p-3 border-bottom bg-light">
                  <span className="user-img me-2">
                    <img src={avator1} alt="Admin" className="rounded-circle" />
                  </span>
                  <div>
                    <h6 className="fw-bold mb-0 text-dark">Technyk</h6>
                    <small className="text-muted">Super Admin</small>
                  </div>
                </div>

                <Link className="dropdown-item py-2" to={route.profile}>
                  <i className="ti ti-user-circle me-2 text-muted" />
                  Edit Profile
                </Link>

                <Link className="dropdown-item py-2" to={route.salesreport}>
                  <i className="ti ti-file-text me-2 text-muted" />
                  Terms & Conditions
                </Link>

                <Link className="dropdown-item py-2" to={route.generalsettings}>
                  <i className="ti ti-settings-2 me-2 text-muted" />
                  Privacy Policy
                </Link>

                <hr className="my-1" />

                <Link
                  className="dropdown-item py-2 text-danger fw-semibold"
                  to={route.signin}
                >
                  <i className="ti ti-logout me-2" />
                  Logout
                </Link>
              </div>
            </li>
          </div>
        </ul>

        {/* MOBILE USER MENU */}
        <div className="dropdown mobile-user-menu">
          <Link
            to="#"
            className="nav-link dropdown-toggle"
            data-bs-toggle="dropdown"
            aria-expanded="false"
          >
            <i className="fa fa-ellipsis-v" />
          </Link>

          <div className="dropdown-menu dropdown-menu-right">
            <button
              type="button"
              className="dropdown-item"
              onClick={handleOpenOutletModal}
            >
              Switch Outlet ({selectedOutlet?.name || "Main"})
            </button>
            <Link className="dropdown-item" to={route.pos}>
              Open POS Billing
            </Link>
            <Link className="dropdown-item" to="/kds">
              Kitchen Display
            </Link>
            <Link className="dropdown-item" to="/order-status">
              Order Status Display
            </Link>
            <Link className="dropdown-item" to={route.profile}>
              My Profile
            </Link>
            <Link className="dropdown-item" to={route.generalsettings}>
              Settings
            </Link>
            <Link className="dropdown-item text-danger" to={route.signin}>
              Logout
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Header;
