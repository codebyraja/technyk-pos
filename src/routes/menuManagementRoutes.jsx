import React from "react";
import { Route, Navigate } from "react-router-dom";
import MenuManagement from "../feature-module/menu-management";
import MenuItemsList from "../feature-module/menu-management/menusettings/list/menuitems";
import MenuCategories from "../feature-module/menu-management/menusettings/list/menucategories";
import MenuVariants from "../feature-module/menu-management/menusettings/list/menuvariants";
import MenuTablesAreas from "../feature-module/menu-management/menusettings/list/menutablesareas";
import MenuTaxes from "../feature-module/menu-management/menusettings/list/menutaxes";
import MenuDiscounts from "../feature-module/menu-management/menusettings/list/menudiscounts";
import MenuUnits from "../feature-module/menu-management/menusettings/list/menuunits";

import NotFound from "../feature-module/menu-management/menusettings/notfound";
import MenuAddItem from "../feature-module/menu-management/menusettings/forms/menuadditem";

const MenuManagementRoutes = (
  <Route path="menu-management" element={<MenuManagement />}>
    <Route index element={<Navigate to="items" replace />} />

    <Route path="items" element={<MenuItemsList />} />
    <Route path="items/add" element={<MenuAddItem />} />
    <Route path="items/edit/:id" element={<MenuAddItem />} />
    <Route path="items/view/:id" element={<MenuAddItem />} />

    <Route path="categories" element={<MenuCategories />} />
    <Route path="units" element={<MenuUnits />} />
    <Route path="variants" element={<MenuVariants />} />
    <Route path="tables-areas" element={<MenuTablesAreas />} />
    <Route path="taxes" element={<MenuTaxes />} />
    <Route path="discounts" element={<MenuDiscounts />} />

    {/* Not Found */}
    <Route path="*" element={<NotFound />} />
  </Route>
);

export default MenuManagementRoutes;
