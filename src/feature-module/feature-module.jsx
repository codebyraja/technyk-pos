import { useSelector } from "react-redux";
import { Outlet, useLocation, matchPath, useNavigate } from "react-router";
import Header from "../components/header";
import Sidebar from "../components/sidebar";
import ThemeSettings from "../components/layouts/themeSettings";
import { authRoutes, posPages, unAuthRoutes } from "../routes/path";
import { useEffect, useRef, useState } from "react";
import TwoColumnSidebar from "../components/layouts/two-column";
import HorizontalSidebar from "../components/layouts/horizontalSidebar";
import PosHeader from "./pos/posHeader";
import { Toaster } from "react-hot-toast";
import ModalRoot from "../routes/modal_root/modal_root";
import useOutlet from "../core/hooks/useOutlet";
import { all_routes } from "../routes/all_routes";

const FeatureModule = () => {
  const location = useLocation();
  const { outletId } = useOutlet();

  const navigate = useNavigate();
  const previousOutletId = useRef(outletId);

  const { toggleHeader } = useSelector((state) => state.sidebar);

  const [showLoader, setShowLoader] = useState(true);
  const data = useSelector((state) => state.rootReducer.toggle_header);
  const dataWidth = useSelector((state) => state.themeSetting.dataWidth);
  const dataLayout = useSelector((state) => state.themeSetting.dataLayout);
  const dataSidebarAll = useSelector(
    (state) => state.themeSetting.dataSidebarAll,
  );
  const dataColorAll = useSelector((state) => state.themeSetting.dataColorAll);
  const dataTopBarColorAll = useSelector(
    (state) => state.themeSetting.dataTopBarColorAll,
  );
  const dataTopbarAll = useSelector(
    (state) => state.themeSetting.dataTopbarAll,
  );

  useEffect(() => {
    const outletChanged = previousOutletId.current !== outletId;

    previousOutletId.current = outletId;

    // Outlet selection change nahi hua
    if (!outletChanged) return;

    // All Outlets select hone par Dashboard par redirect
    if (outletId === 0) {
      navigate(all_routes.newdashboard, { replace: true });
    }
  }, [outletId, navigate]);

  useEffect(() => {
    // Show the loader when navigating to a new route
    setShowLoader(true);

    // Hide the loader after 2 seconds
    const timeoutId = setTimeout(() => {
      setShowLoader(false);
    }, 2000);

    window.scrollTo(0, 0);
    return () => {
      clearTimeout(timeoutId); // Clear the timeout when component unmounts
    };
  }, [location.pathname]);

  const Preloader = () => {
    return (
      <div id="global-loader">
        <div className="whirly-loader"> </div>
      </div>
    );
  };

  // const isUnAuthRoute = unAuthRoutes.some((route) =>
  //   matchPath(
  //     { path: typeof route === "string" ? route : route.path, end: true },
  //     location.pathname,
  //   ),
  // );

  const isUnAuthRoute = unAuthRoutes?.some((route) => {
    const path = typeof route === "string" ? route : route?.path;
    if (!path) return false;

    return matchPath({ path, end: true }, location.pathname);
  });

  const isPosPage = posPages?.some((route) =>
    matchPath(
      { path: typeof route === "string" ? route : route.path, end: true },
      location.pathname,
    ),
  );

  // const isAuthRoute = authRoutes?.some((route) =>
  //   matchPath(
  //     { path: typeof route === "string" ? route : route.path, end: true },
  //     location.pathname,
  //   ),
  // );

  const isAuthRoute = authRoutes?.some((route) => {
    const path = typeof route === "string" ? route : route?.path;
    if (!path) return false;
    return matchPath({ path, end: true }, location.pathname);
  });

  // console.log(unAuthRoutes);
  // console.log(posPages);
  // console.log(authRoutes);

  if (isUnAuthRoute) {
    return <Outlet key={outletId} />;
  }

  if (isPosPage) {
    return (
      <div className={`main-wrapper ${toggleHeader ? "header-collapse" : ""}`}>
        <PosHeader />
        <ThemeSettings />
        <Outlet key={outletId} />
      </div>
    );
  }

  if (isAuthRoute) {
    return (
      <>
        <style>
          {`
         :root {
           --sidebar--rgb-picr: ${dataSidebarAll};
           --topbar--rgb-picr:${dataTopbarAll};
           --topbarcolor--rgb-picr:${dataTopBarColorAll};
           --primary-rgb-picr:${dataColorAll};
         }
       `}
        </style>

        <div
          className={`
          ${
            dataLayout === "horizontal" ||
            dataLayout === "horizontal-single" ||
            dataLayout === "horizontal-overlay" ||
            dataLayout === "horizontal-box"
              ? "menu-horizontal"
              : ""
          }
         ${dataWidth === "box" ? "layout-box-mode" : ""} 
       
         
         `}
        >
          <>
            {/* {showLoader && <Preloader />} */}
            <div className={`main-wrapper ${data ? "header-collapse" : ""}`}>
              {/* <Loader /> */}
              <Header />
              <Sidebar />
              <TwoColumnSidebar />
              <HorizontalSidebar />
              <Outlet key={outletId} />
              <ModalRoot />
              <Toaster position="top-right" reverseOrder={false} />
              {/* {location.pathname.includes("layout") ? <></> : <ThemeSettings />} */}
            </div>
          </>
        </div>
      </>
    );
  }

  return <Outlet key={outletId} />;
};

export default FeatureModule;
