import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import toast from "react-hot-toast";

import {
  getItemList,
  getUnitList,
  getTaxList,
  saveItem,
} from "../../services/APIs/masterApi";
import {
  getMainCategoryList,
  getCategoryList,
  getGroupList,
} from "../../services/APIs/categoryApi";
import { default_client_id, default_tenant_id } from "../../environment";
import {
  getFieldValue,
  getResponse,
  getTotalRecords,
  isApiSuccess,
  normalizeStatus,
} from "../../utils/common/apiResponse";

// ============================================================================
// SHARED CONSTANTS
// ============================================================================
export const INITIAL_ITEM_FORM = {
  mainGroupId: "",
  groupId: "",
  subGroupId: "",
  code: "",
  itemCode: "",
  itemName: "",
  gstSupplyType: "Goods", // "Goods" | "Services"
  dietaryType: "Veg", // "Veg" | "Non-Veg" | "Egg"
  description: "",
  aliasCode: "",
  status: "Active",
  rate: "",
  unitId: "",
  gstRateId: "",
  hsnCode: "",
  itemImage: "",
  displayOrder: "0",
  isInventoryItem: true,
  isModifierApplicable: false,
  isAvailablePOS: true,
  isAvailableOnline: true,
};

// ============================================================================
// 1. HOOK FOR ADD / EDIT / VIEW ITEM PAGE
// ============================================================================
export const useAddItemForm = ({
  tenantId = default_tenant_id,
  clientId = default_client_id,
} = {}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();
  const fileInputRef = useRef(null);

  const itemId = Number(id || 0);
  const isEdit = itemId > 0 && !location.pathname.includes("/view/");
  const isView = itemId > 0 && location.pathname.includes("/view/");

  const [form, setForm] = useState(INITIAL_ITEM_FORM);
  const [imagePreview, setImagePreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [mastersLoading, setMastersLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  // Master Dropdown States
  const [mainGroups, setMainGroups] = useState([]);
  const [allGroups, setAllGroups] = useState([]);
  const [allSubGroups, setAllSubGroups] = useState([]);
  const [units, setUnits] = useState([]);
  const [gstRates, setGstRates] = useState([]);

  // 1. Load Master Dropdowns
  const loadMasterDropdowns = useCallback(async () => {
    try {
      setMastersLoading(true);
      const baseReq = {
        tenantId,
        clientId,
        status: "Active",
        searchText: "",
        pageNumber: 1,
        pageSize: 500,
      };

      const [mainRes, grpRes, subGrpRes, unitRes, taxRes] =
        await Promise.allSettled([
          getMainCategoryList?.({ ...baseReq, mainCategoryId: 0 }),
          getCategoryList?.({ ...baseReq, categoryId: 0, mainCategoryId: 0 }),
          getGroupList?.({
            ...baseReq,
            groupId: 0,
            categoryId: 0,
            mainCategoryId: 0,
          }),
          getUnitList?.({ ...baseReq, unitId: 0 }),
          getTaxList?.({ ...baseReq, taxId: 0 }),
        ]);

      if (mainRes.status === "fulfilled") {
        setMainGroups(
          getResponse(mainRes.value).map((m) => ({
            id: getFieldValue(m, "MainCategoryId", "mainCategoryId", "id"),
            name: getFieldValue(
              m,
              "MainCategoryName",
              "mainCategoryName",
              "name",
            ),
          })),
        );
      }

      if (grpRes.status === "fulfilled") {
        setAllGroups(
          getResponse(grpRes.value).map((c) => ({
            id: getFieldValue(c, "CategoryId", "categoryId", "id"),
            name: getFieldValue(c, "CategoryName", "categoryName", "name"),
            mainGroupId:
              getFieldValue(
                c,
                "MainCategoryId",
                "mainCategoryId",
                "ParentCategoryId",
                "parentCategoryId",
              ) || 0,
          })),
        );
      }

      if (subGrpRes.status === "fulfilled") {
        setAllSubGroups(
          getResponse(subGrpRes.value).map((g) => ({
            id: getFieldValue(g, "GroupId", "groupId", "id"),
            name: getFieldValue(g, "GroupName", "groupName", "name"),
            groupId: getFieldValue(g, "CategoryId", "categoryId") || 0,
          })),
        );
      }

      if (unitRes.status === "fulfilled") {
        setUnits(
          getResponse(unitRes.value).map((u) => {
            const unitName = getFieldValue(u, "UnitName", "unitName");
            const unitSymbol = getFieldValue(u, "UnitSymbol", "unitSymbol");
            return {
              id: getFieldValue(u, "UnitId", "unitId", "id"),
              name:
                unitSymbol && unitName
                  ? `${unitName} (${unitSymbol})`
                  : unitName || unitSymbol,
            };
          }),
        );
      }

      if (taxRes.status === "fulfilled") {
        setGstRates(
          getResponse(taxRes.value).map((t) => ({
            id: getFieldValue(t, "TaxId", "taxId", "id"),
            name: getFieldValue(t, "TaxName", "taxName") || "Tax",
            rate: getFieldValue(t, "TaxRate", "taxRate") || 0,
          })),
        );
      }
    } catch (error) {
      console.error("Failed to load form masters:", error);
      toast.error("Unable to load master dropdowns.");
    } finally {
      setMastersLoading(false);
    }
  }, [tenantId, clientId]);

  useEffect(() => {
    loadMasterDropdowns();
  }, [loadMasterDropdowns]);

  // 2. Load Item Details in Edit / View Mode
  const loadItemDetails = useCallback(async () => {
    if (!itemId) return;

    try {
      setLoading(true);
      const response = await getItemList({
        itemId,
        mainCategoryId: 0,
        categoryId: 0,
        groupId: 0,
        unitId: 0,
        taxId: 0,
        hsnId: 0,
        tenantId,
        clientId,
        itemType: "",
        status: "",
        searchText: "",
        pageNumber: 1,
        pageSize: 1,
      });

      const item = getResponse(response)[0];

      if (!item) {
        toast.error("Item not found.");
        navigate("/products");
        return;
      }

      const existingImage = getFieldValue(
        item,
        "ImagePath",
        "imagePath",
        "ItemImage",
        "itemImage",
      );
      const rawMainCatId = getFieldValue(
        item,
        "MainCategoryId",
        "mainCategoryId",
      );
      const rawCatId = getFieldValue(item, "CategoryId", "categoryId");
      const rawGrpId = getFieldValue(item, "GroupId", "groupId");
      const rawUnitId = getFieldValue(item, "UnitId", "unitId");
      const rawTaxId = getFieldValue(item, "TaxId", "taxId");
      const rawItemType = getFieldValue(item, "ItemType", "itemType");

      setForm({
        mainGroupId: rawMainCatId ? String(rawMainCatId) : "",
        groupId: rawCatId ? String(rawCatId) : "",
        subGroupId: rawGrpId ? String(rawGrpId) : "",
        code: getFieldValue(item, "ERPCode", "erpCode"),
        itemCode: getFieldValue(item, "ItemCode", "itemCode"),
        itemName: getFieldValue(item, "ItemName", "itemName"),
        description: getFieldValue(item, "Description", "description"),
        aliasCode: getFieldValue(item, "AliasCode", "aliasCode"),
        status: normalizeStatus(getFieldValue(item, "Status", "status")),
        rate: String(getFieldValue(item, "PurchasePrice", "purchasePrice")),
        unitId: rawUnitId ? String(rawUnitId) : "",
        gstRateId: rawTaxId ? String(rawTaxId) : "",
        hsnCode: String(getFieldValue(item, "HSNCode", "hsnCode")),
        gstSupplyType:
          getFieldValue(item, "GSTSupplyType", "gstSupplyType") ||
          (rawItemType === "Service" ? "Services" : "Goods"),
        dietaryType:
          getFieldValue(item, "DietaryType", "dietaryType", "FoodType") ||
          "Veg",
        itemImage: existingImage,
        displayOrder: String(
          getFieldValue(item, "DisplayOrder", "displayOrder") || "0",
        ),
        isInventoryItem: Boolean(
          item.IsInventoryItem ?? item.isInventoryItem ?? true,
        ),
        isModifierApplicable: Boolean(
          item.IsModifierApplicable ?? item.isModifierApplicable ?? false,
        ),
        isAvailablePOS: Boolean(
          item.IsAvailablePOS ?? item.isAvailablePOS ?? true,
        ),
        isAvailableOnline: Boolean(
          item.IsAvailableOnline ?? item.isAvailableOnline ?? true,
        ),
      });

      if (existingImage) {
        setImagePreview(existingImage);
      }
    } catch (error) {
      console.error("Failed to load item details:", error);
      toast.error("Unable to load item details.");
    } finally {
      setLoading(false);
    }
  }, [itemId, tenantId, clientId, navigate]);

  useEffect(() => {
    loadItemDetails();
  }, [loadItemDetails]);

  // 3. Cascading Dropdown Filters
  const groups = useMemo(() => {
    if (!form.mainGroupId) return [];
    return allGroups.filter(
      (g) => String(g.mainGroupId) === String(form.mainGroupId),
    );
  }, [allGroups, form.mainGroupId]);

  const subGroups = useMemo(() => {
    if (!form.groupId) return [];
    return allSubGroups.filter(
      (sg) => String(sg.groupId) === String(form.groupId),
    );
  }, [allSubGroups, form.groupId]);

  // Formatted options for CommonSelect
  const mainGroupOptions = useMemo(
    () =>
      mainGroups.map((item) => ({
        label: item.name,
        value: String(item.id),
      })),
    [mainGroups],
  );

  const groupOptions = useMemo(
    () =>
      groups.map((item) => ({
        label: item.name,
        value: String(item.id),
      })),
    [groups],
  );

  const subGroupOptions = useMemo(
    () =>
      subGroups.map((item) => ({
        label: item.name,
        value: String(item.id),
      })),
    [subGroups],
  );

  const unitOptions = useMemo(
    () =>
      units.map((item) => ({
        label: item.name,
        value: String(item.id),
      })),
    [units],
  );

  // const hsnOptions = useMemo(
  //   () =>
  //     hsnList.map((item) => ({
  //       label: item.name,
  //       value: String(item.id),
  //     })),
  //   [hsnList],
  // );

  const gstRateOptions = useMemo(
    () =>
      gstRates.map((item) => ({
        label: item.rate != null ? `${item.name} (${item.rate}%)` : item.name,
        value: String(item.id),
      })),
    [gstRates],
  );

  // 4. Image Handlers
  const handleImageSelect = useCallback((event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const validTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type)) {
      toast.error("Please select JPG, PNG, or WEBP image only.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image size must be less than 2 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result || "";
      setImagePreview(base64String);
      setForm((prev) => ({
        ...prev,
        itemImage: base64String,
      }));
    };
    reader.readAsDataURL(file);
  }, []);

  const handleRemoveImage = useCallback(() => {
    setImagePreview("");
    setForm((prev) => ({ ...prev, itemImage: "" }));
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, []);

  // 5. Form Change, Validation & Submit
  const handleChange = useCallback(
    ({ target: { name, value, type, checked } }) => {
      setForm((prev) => {
        const nextValue = type === "checkbox" ? checked : value;

        if (name === "mainGroupId") {
          return {
            ...prev,
            mainGroupId: nextValue,
            groupId: "",
            subGroupId: "",
          };
        }
        if (name === "groupId") {
          return { ...prev, groupId: nextValue, subGroupId: "" };
        }
        return { ...prev, [name]: nextValue };
      });
    },
    [],
  );

  const handleSelectChange = useCallback(
    (fieldName) => (selected) => {
      handleChange({
        target: {
          name: fieldName,
          value: selected?.value ?? "",
          type: "select-one",
        },
      });
    },
    [handleChange],
  );

  const validateForm = useCallback(() => {
    if (!form.mainGroupId) return "Please select Main Group";
    if (!form.groupId) return "Please select Group";
    if (!form.itemName.trim()) return "Item name is required";
    if (!form.unitId) return "Please select Unit";
    if (!form.gstRateId) return "Please select GST Rate";
    if (form.rate !== "" && Number(form.rate) < 0)
      return "Rate cannot be negative";
    return "";
  }, [form]);

  const handleBackToList = useCallback(() => {
    navigate("/products");
  }, [navigate]);

  const handleSave = useCallback(
    async (event) => {
      event.preventDefault();
      if (isView || loading) return;

      const error = validateForm();
      if (error) {
        toast.error(error);
        return;
      }

      const payload = {
        itemId: isEdit ? itemId : 0,
        tenantId,
        clientId,
        itemCode: form.itemCode.trim() || form.aliasCode.trim(),
        itemName: form.itemName.trim(),
        mainCategoryId: Number(form.mainGroupId),
        categoryId: Number(form.groupId),
        groupId: Number(form.subGroupId || 0),
        unitId: Number(form.unitId),
        taxId: Number(form.gstRateId || 0),
        hsnId: 0,
        hsnCode: form.hsnCode.trim() || null,
        gstSupplyType: form.gstSupplyType || "Goods",
        dietaryType: form.dietaryType || "Veg",
        itemType: form.gstSupplyType === "Services" ? "Service" : "Product",
        imagePath: form.itemImage || null,
        itemImage: form.itemImage || null,
        description: form.description.trim() || null,
        purchasePrice: Number(form.rate || 0),
        isInventoryItem: Boolean(form.isInventoryItem),
        isModifierApplicable: Boolean(form.isModifierApplicable),
        isAvailablePOS: Boolean(form.isAvailablePOS),
        isAvailableOnline: Boolean(form.isAvailableOnline),
        displayOrder: Number(form.displayOrder || 0),
        erpCode: form.code.trim() || null,
        status: form.status || "Active",
      };

      try {
        setLoading(true);
        const response = await saveItem(payload);

        if (!isApiSuccess(response)) {
          throw new Error(
            response?.Msg || response?.Message || "Unable to save item.",
          );
        }

        toast.success(
          response?.Msg ||
            response?.Message ||
            `Item ${isEdit ? "updated" : "saved"} successfully!`,
        );
        navigate("/products");
      } catch (err) {
        console.error("Save Item Error:", err);
        toast.error(err?.message || "Something went wrong while saving item.");
      } finally {
        setLoading(false);
      }
    },
    [
      isView,
      loading,
      validateForm,
      isEdit,
      itemId,
      tenantId,
      clientId,
      form,
      navigate,
    ],
  );

  const handleReset = useCallback(() => {
    if (isEdit) {
      loadItemDetails();
    } else {
      setForm(INITIAL_ITEM_FORM);
      handleRemoveImage();
      setShowPreview(false);
    }
  }, [isEdit, loadItemDetails, handleRemoveImage]);

  const pageTitle = isView
    ? "View Item"
    : isEdit
      ? "Edit Item"
      : "Add New Item";

  return {
    form,
    isEdit,
    isView,
    pageTitle,
    fileInputRef,
    imagePreview,
    loading,
    mastersLoading,
    showPreview,
    setShowPreview,
    mainGroups,
    groups,
    subGroups,
    units,
    gstRates,
    handleChange,
    handleImageSelect,
    handleRemoveImage,
    handleSave,
    handleReset,
    handleBackToList,

    mainGroupOptions,
    groupOptions,
    subGroupOptions,
    unitOptions,
    // hsnOptions,
    gstRateOptions,
    handleSelectChange,
  };
};

// ============================================================================
// 2. SHARED HOOK FOR PRODUCT LIST & MENU PRODUCTS PAGE
// ============================================================================
export const useProductListPage = ({
  tenantId = default_tenant_id,
  clientId = default_client_id,
  basePath = "/products",
  defaultPageSize = 10,
} = {}) => {
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [groupOptions, setGroupOptions] = useState([]);
  const [dirtyIds, setDirtyIds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [rows, setRows] = useState(defaultPageSize);
  const [totalRecords, setTotalRecords] = useState(0);

  const [searchQuery, setSearchQuery] = useState("");
  const [groupFilter, setGroupFilter] = useState("0");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedGroup, setSelectedGroup] = useState("All");
  const [hideEmptyGroups, setHideEmptyGroups] = useState(false);

  const hasUnsavedChanges = dirtyIds.length > 0;

  // Fetch Categories for Filter
  const fetchGroups = useCallback(async () => {
    try {
      const response = await getCategoryList({
        categoryId: 0,
        mainCategoryId: 0,
        tenantId,
        clientId,
        status: "Active",
        searchText: "",
        pageNumber: 1,
        pageSize: 500,
      });

      setGroupOptions(
        getResponse(response)
          .map((category) => ({
            id: String(
              getFieldValue(category, "CategoryId", "categoryId", "id"),
            ),
            name: getFieldValue(
              category,
              "CategoryName",
              "categoryName",
              "name",
            ),
          }))
          .filter((category) => category.id && category.name),
      );
    } catch (err) {
      console.error("Failed to load categories:", err);
    }
  }, [tenantId, clientId]);

  // Fetch Items
  const fetchItems = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getItemList({
        itemId: 0,
        mainCategoryId: 0,
        categoryId: Number(groupFilter) || 0,
        groupId: 0,
        unitId: 0,
        taxId: 0,
        hsnId: 0,
        tenantId,
        clientId,
        itemType: null,
        status: statusFilter === "All" ? null : statusFilter,
        searchText: searchQuery.trim() || null,
        pageNumber: currentPage,
        pageSize: rows,
      });

      if (!isApiSuccess(response)) {
        throw new Error(
          response?.Msg || response?.Message || "Unable to fetch items.",
        );
      }

      const rawList = getResponse(response);
      const formattedItems = rawList.map((item) => {
        const taxName = getFieldValue(item, "TaxName", "taxName");
        const taxRate = item.TaxRate ?? item.taxRate;

        return {
          id: getFieldValue(item, "ItemId", "itemId") || 0,
          itemName: getFieldValue(item, "ItemName", "itemName"),
          code: getFieldValue(item, "ItemCode", "itemCode"),
          aliasCode: getFieldValue(
            item,
            "AliasCode",
            "aliasCode",
            "ERPCode",
            "erpCode",
          ),
          mainCategoryId:
            getFieldValue(item, "MainCategoryId", "mainCategoryId") || 0,
          mainGroupName: getFieldValue(
            item,
            "MainCategoryName",
            "mainCategoryName",
          ),
          categoryId: getFieldValue(item, "CategoryId", "categoryId") || 0,
          groupName: getFieldValue(item, "CategoryName", "categoryName"),
          groupId: getFieldValue(item, "GroupId", "groupId") || 0,
          subGroupName: getFieldValue(item, "GroupName", "groupName"),
          unitId: getFieldValue(item, "UnitId", "unitId") || 0,
          unitName: getFieldValue(
            item,
            "UnitSymbol",
            "UnitName",
            "unitSymbol",
            "unitName",
          ),
          rate: Number(
            getFieldValue(item, "PurchasePrice", "purchasePrice", "Rate") || 0,
          ),
          gstRate: taxName
            ? `${taxName} (${taxRate ?? 0}%)`
            : taxRate != null
              ? `${taxRate}%`
              : "",
          taxId: getFieldValue(item, "TaxId", "taxId") || 0,
          hsnId: getFieldValue(item, "HSNId", "hsnId") || 0,
          ledgerCode: getFieldValue(item, "LedgerCode", "ledgerCode"),
          hsnCode: getFieldValue(item, "HSNCode", "hsnCode"),
          itemType: getFieldValue(item, "ItemType", "itemType") || "Product",
          gstSupplyType:
            getFieldValue(item, "GSTSupplyType", "gstSupplyType") || "Goods",
          dietaryType:
            getFieldValue(item, "DietaryType", "dietaryType", "FoodType") ||
            "Veg",
          description: getFieldValue(item, "Description", "description"),
          displayOrder: Number(
            getFieldValue(item, "DisplayOrder", "displayOrder") || 0,
          ),
          erpCode: getFieldValue(item, "ERPCode", "erpCode"),
          status: normalizeStatus(getFieldValue(item, "Status", "status")),
        };
      });

      setItems(formattedItems);
      setDirtyIds([]);
      setTotalRecords(Number(getTotalRecords(response, rawList)));
    } catch (err) {
      console.error("GetItemList Error:", err);
      setError(err?.message || "Failed to load items.");
      setItems([]);
      setTotalRecords(0);
    } finally {
      setLoading(false);
    }
  }, [
    tenantId,
    clientId,
    groupFilter,
    statusFilter,
    searchQuery,
    currentPage,
    rows,
  ]);

  useEffect(() => {
    fetchGroups();
  }, [fetchGroups]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  // Inline Field Edit & Status Toggle
  const handleFieldChange = useCallback((id, field, value) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)),
    );
    setDirtyIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  const handleStatusChange = useCallback((item) => {
    if (!item?.id) return;
    const newStatus = item.status === "Active" ? "Inactive" : "Active";
    setItems((prev) =>
      prev.map((current) =>
        current.id === item.id ? { ...current, status: newStatus } : current,
      ),
    );
    setDirtyIds((prev) => (prev.includes(item.id) ? prev : [...prev, item.id]));
  }, []);

  // Batch Save Modified Items (For Inline Edit Mode)
  const handleSaveMenu = useCallback(async () => {
    if (!hasUnsavedChanges || saving) return;

    const modifiedItems = items.filter((item) => dirtyIds.includes(item.id));
    if (modifiedItems.length === 0) return;

    try {
      setSaving(true);
      await Promise.all(
        modifiedItems.map((item) =>
          saveItem({
            itemId: Number(item.id),
            tenantId,
            clientId,
            itemCode: item.code,
            aliasCode: item.aliasCode || null,
            itemName: item.itemName.trim(),
            mainCategoryId: Number(item.mainCategoryId || 0),
            categoryId: Number(item.categoryId || 0),
            groupId: Number(item.groupId || 0),
            unitId: Number(item.unitId || 0),
            taxId: Number(item.taxId || 0),
            hsnId: Number(item.hsnId || 0),
            hsnCode: item.hsnCode || null,
            gstSupplyType: item.gstSupplyType || "Goods",
            dietaryType: item.dietaryType || "Veg",
            itemType: item.itemType || "Product",
            description: item.description || "",
            purchasePrice: Number(item.rate || 0),
            displayOrder: Number(item.displayOrder || 0),
            erpCode: item.erpCode || "",
            status: item.status,
          }),
        ),
      );

      toast.success(`${modifiedItems.length} item(s) updated successfully.`);
      setDirtyIds([]);
      await fetchItems();
    } catch (err) {
      console.error("Save Menu Items Error:", err);
      toast.error(err?.message || "Failed to save item changes.");
    } finally {
      setSaving(false);
    }
  }, [
    hasUnsavedChanges,
    saving,
    items,
    dirtyIds,
    tenantId,
    clientId,
    fetchItems,
  ]);

  // Derived Counts & Group Sidebar List
  const activeCount = useMemo(
    () =>
      items.filter((item) => String(item.status).toLowerCase() === "active")
        .length,
    [items],
  );

  const inactiveCount = useMemo(
    () =>
      items.filter((item) => String(item.status).toLowerCase() === "inactive")
        .length,
    [items],
  );

  const mainGroupCount = useMemo(
    () => new Set(items.map((item) => item.mainGroupName).filter(Boolean)).size,
    [items],
  );

  const groupList = useMemo(() => {
    const groups = [
      ...new Set(items.map((item) => item.groupName).filter(Boolean)),
    ].sort();

    return groups.map((name) => ({
      name,
      count: items.filter((item) => item.groupName === name).length,
    }));
  }, [items]);

  const filteredItems = useMemo(() => {
    if (selectedGroup === "All") return items;
    return items.filter((item) => item.groupName === selectedGroup);
  }, [items, selectedGroup]);

  // Navigation & Filter Handlers
  const handleAdd = useCallback(
    () => navigate(`${basePath}/add`),
    [navigate, basePath],
  );
  const handleEdit = useCallback(
    (item) => navigate(`${basePath}/edit/${item?.id ?? item}`),
    [navigate, basePath],
  );
  const handleView = useCallback(
    (item) => navigate(`${basePath}/view/${item?.id ?? item}`),
    [navigate, basePath],
  );

  const handleSearchChange = useCallback((value) => {
    setSearchQuery(value || "");
    setCurrentPage(1);
  }, []);

  const handleStatusFilterChange = useCallback((value) => {
    setStatusFilter(value);
    setCurrentPage(1);
  }, []);

  const handleGroupSelect = useCallback((groupName) => {
    setSelectedGroup(groupName);
    setCurrentPage(1);
  }, []);

  const handleRowsChange = useCallback((value) => {
    setRows(value);
    setCurrentPage(1);
  }, []);

  const handleResetFilters = useCallback(() => {
    setSearchQuery("");
    setStatusFilter("All");
    setGroupFilter("0");
    setSelectedGroup("All");
    setCurrentPage(1);
  }, []);

  const filters = useMemo(
    () => [
      {
        key: "group",
        type: "select",
        label: "Group",
        value: groupFilter,
        width: 165,
        onChange: (value) => {
          setGroupFilter(value);
          setCurrentPage(1);
        },
        options: [
          { value: "0", label: "All Groups" },
          ...groupOptions.map((group) => ({
            value: group.id,
            label: group.name,
          })),
        ],
      },
      {
        key: "status",
        type: "select",
        label: "Status",
        value: statusFilter,
        width: 145,
        onChange: (value) => {
          setStatusFilter(value);
          setCurrentPage(1);
        },
        options: [
          { value: "All", label: "All Statuses" },
          { value: "Active", label: "Active" },
          { value: "Inactive", label: "Inactive" },
        ],
      },
    ],
    [groupFilter, statusFilter, groupOptions],
  );

  return {
    items,
    filteredItems,
    groupList,
    dirtyIds,
    hasUnsavedChanges,
    loading,
    saving,
    error,
    fetchItems,
    currentPage,
    setCurrentPage,
    rows,
    setRows,
    totalRecords,
    activeCount,
    inactiveCount,
    mainGroupCount,
    searchQuery,
    statusFilter,
    selectedGroup,
    hideEmptyGroups,
    setHideEmptyGroups,
    filters,
    handleFieldChange,
    handleStatusChange,
    handleSaveMenu,
    handleGroupSelect,
    handleSearchChange,
    handleStatusFilterChange,
    handleRowsChange,
    handleResetFilters,
    handleAdd,
    handleEdit,
    handleView,
  };
};
