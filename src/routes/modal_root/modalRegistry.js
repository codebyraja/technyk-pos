// modalRegistry.js

import { MODAL_TYPES } from "./modalTypes";

import OutletSelectionModal from "../../core/modals/outlet/OutletSelectionModal";

import Addunits from "../../core/modals/inventory/addunits";
import AddCategory from "../../core/modals/inventory/addcategory";
import AddCustomer from "../../core/modals/peoples/addcustomer";
import AddUsers from "../../core/modals/usermanagement/addusers";
import AddBrand from "../../core/modals/inventory/addbrand";
import AddTaxRate from "../../core/modals/inventory/addtaxrate";
import AddSubCategory from "../../core/modals/inventory/addsubcategory";
import AddWaiter from "../../core/modals/restaurant/addwaiter";
import AddTable from "../../core/modals/restaurant/addtable";
import LinkTableLocation from "../../core/modals/restaurant/linktablelocation";
import LinkWaiterLocation from "../../core/modals/restaurant/linkwaiterlocation";
import AddLocation from "../../core/modals/restaurant/addlocation";
import AddParentCategory from "../../core/modals/inventory/AddParentCategory";
import AddGroup from "../../core/modals/inventory/addgroup";
import AddHSNMaster from "../../core/modals/inventory/addHSN";
import AddUnitConversion from "../../core/modals/inventory/AddUnitConversion";
import AddCounter from "../../core/modals/restaurant/addcounter";

export const MODAL_REGISTRY = {
  [MODAL_TYPES.OUTLET_SELECTION]: OutletSelectionModal,
  [MODAL_TYPES.PARENT_CATEGORY]: AddParentCategory,
  [MODAL_TYPES.CATEGORY]: AddCategory,
  [MODAL_TYPES.GROUP]: AddGroup,

  [MODAL_TYPES.SUBCATEGORY]: AddSubCategory,
  [MODAL_TYPES.BRAND]: AddBrand,
  [MODAL_TYPES.TAX_RATE]: AddTaxRate,
  [MODAL_TYPES.UNIT]: Addunits,
  [MODAL_TYPES.UNIT_CONVERSION]: AddUnitConversion,
  [MODAL_TYPES.HSN_SAC]: AddHSNMaster,

  [MODAL_TYPES.WAITER]: AddWaiter,
  [MODAL_TYPES.TABLE]: AddTable,
  [MODAL_TYPES.LOCATION]: AddLocation,
  [MODAL_TYPES.COUNTER]: AddCounter,

  [MODAL_TYPES.WAITER_LOCATION_LINK]: LinkWaiterLocation,
  [MODAL_TYPES.TABLE_LOCATION_LINK]: LinkTableLocation,

  [MODAL_TYPES.CUSTOMER]: AddCustomer,
  [MODAL_TYPES.USER]: AddUsers,
};
