import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";

import { getOutletList, saveOutlet } from "../../services/APIs/masterApi";
import { getTenantScope } from "../../utils/common/tenantScope";
import {
  getFieldValue,
  getResponse,
  getTotalRecords,
  isApiSuccess,
} from "../../utils/common/apiResponse";

// ============================================================================
// SHARED CONSTANTS & DROPDOWN OPTIONS
// ============================================================================
export const INITIAL_OUTLET_FORM = {
  outletCode: "",
  outletName: "",
  erpCode: "",
  outletType: "",
  contactPerson: "",
  mobileNumber: "",
  email: "",
  gstin: "",
  completeAddress: "",
  country: "India",
  state: "",
  city: "",
  pincode: "",
  timeZone: "India Standard Time",
  currencyCode: "INR",
  outletStatus: "Active",
};

export const OUTLET_TYPE_OPTIONS = [
  { label: "Restaurant", value: "Restaurant" },
  { label: "Cafe", value: "Cafe" },
  { label: "Cloud Kitchen", value: "Cloud Kitchen" },
  { label: "Quick Service Restaurant", value: "QSR" },
  { label: "Food Court", value: "Food Court" },
];

export const OUTLET_STATUS_OPTIONS = [
  { label: "Active", value: "Active" },
  { label: "Inactive", value: "Inactive" },
  { label: "Suspended", value: "Suspended" },
];

export const TIMEZONE_OPTIONS = [
  { label: "India Standard Time", value: "India Standard Time" },
  { label: "UTC", value: "UTC" },
];

export const CURRENCY_OPTIONS = [
  { label: "INR - Indian Rupee", value: "INR" },
  { label: "USD - US Dollar", value: "USD" },
  { label: "AED - UAE Dirham", value: "AED" },
];

export const normalizeOutletStatus = (status) => {
  const value = String(status || "").toLowerCase();
  if (value === "active") return "Active";
  if (value === "suspended") return "Suspended";
  return "Inactive";
};

const mapOutletRecordToForm = (data) => ({
  ...INITIAL_OUTLET_FORM,
  outletCode: getFieldValue(data, "OutletCode", "outletCode"),
  outletName: getFieldValue(data, "OutletName", "outletName"),
  erpCode: getFieldValue(data, "ERPCode", "erpCode", "erpcode"),
  outletType: getFieldValue(data, "OutletType", "outletType"),
  contactPerson: getFieldValue(data, "ContactPerson", "contactPerson"),
  mobileNumber: getFieldValue(data, "MobileNumber", "mobileNumber"),
  email: getFieldValue(data, "Email", "email"),
  gstin: getFieldValue(data, "GSTIN", "gstin"),
  completeAddress: getFieldValue(data, "CompleteAddress", "completeAddress"),
  country: getFieldValue(data, "Country", "country") || "India",
  state: getFieldValue(data, "State", "state"),
  city: getFieldValue(data, "City", "city"),
  pincode: getFieldValue(data, "Pincode", "pincode"),
  timeZone:
    getFieldValue(data, "TimeZone", "timeZone") || "India Standard Time",
  currencyCode: getFieldValue(data, "CurrencyCode", "currencyCode") || "INR",
  outletStatus: normalizeOutletStatus(
    getFieldValue(data, "OutletStatus", "outletStatus", "status"),
  ),
});

// ============================================================================
// 1. HOOK FOR ADD / EDIT / VIEW OUTLET PAGE
// ============================================================================
export const useAddOutletForm = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();

  const routeState = location.state || {};
  const outletData = routeState.data || null;

  const outletId = Number(id || outletData?.id || 0);
  const isView =
    routeState.mode === "view" ||
    (outletId > 0 && location.pathname.includes("/view/"));
  const isEdit =
    !isView &&
    (routeState.mode === "edit" ||
      (outletId > 0 && location.pathname.includes("/edit/")));
  const isReadOnly = isView;

  const [form, setForm] = useState(INITIAL_OUTLET_FORM);
  const [loading, setLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  // Load details from route state or fallback API (handles direct page refresh)
  const loadOutletDetails = useCallback(async () => {
    if (!isEdit && !isView) {
      setForm(INITIAL_OUTLET_FORM);
      return;
    }

    if (outletData) {
      setForm(mapOutletRecordToForm(outletData));
      return;
    }

    if (!outletId) return;

    try {
      setLoading(true);
      const response = await getOutletList({
        outletId,
        status: "",
        searchText: "",
        pageNumber: 1,
        pageSize: 1,
      });

      const record = getResponse(response)[0];
      if (!record) {
        toast.error("Outlet details not found.");
        navigate("/outlets");
        return;
      }

      setForm(mapOutletRecordToForm(record));
    } catch (error) {
      console.error("Failed to load outlet details:", error);
      toast.error("Unable to load outlet details.");
    } finally {
      setLoading(false);
    }
  }, [isEdit, isView, outletData, outletId, navigate]);

  useEffect(() => {
    loadOutletDetails();
  }, [loadOutletDetails]);

  const handleChange = useCallback(({ target: { name, value } }) => {
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }, []);

  const handleSelectChange = useCallback(
    (fieldName) => (selected) => {
      handleChange({
        target: {
          name: fieldName,
          value: selected?.value ?? "",
        },
      });
    },
    [handleChange],
  );

  const validateForm = useCallback(() => {
    if (!form.outletCode.trim()) return "Outlet Code is required";
    if (!form.outletName.trim()) return "Outlet Name is required";
    if (!form.mobileNumber.trim()) return "Mobile Number is required";

    if (!/^[0-9]{10,15}$/.test(form.mobileNumber.trim())) {
      return "Please enter a valid mobile number";
    }

    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      return "Please enter a valid email address";
    }

    return "";
  }, [form]);

  const handleSave = useCallback(
    async (event) => {
      event.preventDefault();
      if (loading || isView) return;

      const error = validateForm();
      if (error) {
        toast.error(error);
        return;
      }

      const payload = {
        outletId: isEdit ? outletId : 0,
        outletCode: form.outletCode.trim(),
        outletName: form.outletName.trim(),
        erpcode: form.erpCode.trim(),
        outletType: form.outletType || null,
        contactPerson: form.contactPerson.trim() || null,
        mobileNumber: form.mobileNumber.trim(),
        email: form.email.trim() || null,
        gstin: form.gstin.trim().toUpperCase() || null,
        completeAddress: form.completeAddress.trim() || null,
        country: form.country.trim() || null,
        state: form.state.trim() || null,
        city: form.city.trim() || null,
        pincode: form.pincode.trim() || null,
        timeZone: form.timeZone || null,
        currencyCode: form.currencyCode || null,
        outletStatus: form.outletStatus || "Active",
        createdBy: null,
      };

      if (isEdit && !payload.outletId) {
        toast.error("Outlet ID not found.");
        return;
      }

      try {
        setLoading(true);
        const response = await saveOutlet(payload);
        const result = response?.data ?? response;

        if (!isApiSuccess(result)) {
          throw new Error(
            result?.Msg || result?.msg || "Unable to save outlet.",
          );
        }

        toast.success(
          result?.Msg ||
            result?.msg ||
            (isEdit
              ? "Outlet updated successfully."
              : "Outlet saved successfully."),
        );
        navigate("/outlets");
      } catch (err) {
        console.error("Save Outlet Error:", err);
        toast.error(err?.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    },
    [loading, isView, validateForm, isEdit, outletId, form, navigate],
  );

  const handleReset = useCallback(() => {
    if (isEdit) {
      loadOutletDetails();
    } else {
      setForm(INITIAL_OUTLET_FORM);
    }
    setShowPreview(false);
  }, [isEdit, loadOutletDetails]);

  const handleBackToList = useCallback(() => {
    navigate("/outlets");
  }, [navigate]);

  const pageTitle = isView
    ? "View Outlet"
    : isEdit
      ? "Edit Outlet"
      : "Add Outlet";

  return {
    form,
    isEdit,
    isView,
    isReadOnly,
    pageTitle,
    loading,
    showPreview,
    setShowPreview,
    handleChange,
    handleSelectChange,
    handleSave,
    handleReset,
    handleBackToList,
  };
};

// ============================================================================
// 2. HOOK FOR OUTLET MASTER LIST PAGE
// ============================================================================
export const useOutletListPage = () => {
  const navigate = useNavigate();
  const { TenantId, ClientId } = getTenantScope();

  const [outlets, setOutlets] = useState([]);
  const [loading, setLoading] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [rows, setRows] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const requestIdRef = useRef(0);

  const fetchOutletList = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    if (!TenantId || !ClientId) {
      setOutlets([]);
      setTotalRecords(0);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const response = await getOutletList({
        outletId: 0,
        status: statusFilter === "All" ? "" : statusFilter,
        searchText: searchQuery.trim(),
        pageNumber: currentPage,
        pageSize: rows,
      });

      if (requestId !== requestIdRef.current) return;

      if (!isApiSuccess(response)) {
        throw new Error(
          response?.Msg || response?.msg || "Unable to load outlet records.",
        );
      }

      const rawList = getResponse(response);
      const formattedOutlets = rawList.map((item) => ({
        id: getFieldValue(item, "OutletId", "outletId") || 0,
        tenantId: getFieldValue(item, "TenantId", "tenantId"),
        clientId: getFieldValue(item, "ClientId", "clientId") || 0,
        clientCode: getFieldValue(item, "ClientCode", "clientCode"),
        companyName: getFieldValue(item, "CompanyName", "companyName"),
        outletCode: getFieldValue(item, "OutletCode", "outletCode"),
        outletName: getFieldValue(item, "OutletName", "outletName"),
        erpCode: getFieldValue(item, "ERPCode", "erpCode", "erpcode"),
        outletType: getFieldValue(item, "OutletType", "outletType"),
        contactPerson: getFieldValue(item, "ContactPerson", "contactPerson"),
        mobileNumber: getFieldValue(item, "MobileNumber", "mobileNumber"),
        email: getFieldValue(item, "Email", "email"),
        gstin: getFieldValue(item, "GSTIN", "gstin"),
        completeAddress: getFieldValue(
          item,
          "CompleteAddress",
          "completeAddress",
        ),
        country: getFieldValue(item, "Country", "country"),
        state: getFieldValue(item, "State", "state"),
        city: getFieldValue(item, "City", "city"),
        pincode: getFieldValue(item, "Pincode", "pincode"),
        timeZone: getFieldValue(item, "TimeZone", "timeZone"),
        currencyCode: getFieldValue(item, "CurrencyCode", "currencyCode"),
        status: normalizeOutletStatus(
          getFieldValue(item, "OutletStatus", "outletStatus", "status"),
        ),
        totalCounters: Number(
          getFieldValue(item, "TotalCounters", "totalCounters") || 0,
        ),
        createdAt: item.CreatedAt ?? item.createdAt ?? null,
        updatedAt: item.UpdatedAt ?? item.updatedAt ?? null,
      }));

      setOutlets(formattedOutlets);
      setTotalRecords(Number(getTotalRecords(response, rawList)));
    } catch (error) {
      if (requestId !== requestIdRef.current) return;
      console.error("Outlet List API Error:", error);
      toast.error(error?.message || "Failed to load outlets.");
      setOutlets([]);
      setTotalRecords(0);
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [TenantId, ClientId, statusFilter, searchQuery, currentPage, rows]);

  useEffect(() => {
    fetchOutletList();
    return () => {
      requestIdRef.current += 1;
    };
  }, [fetchOutletList]);

  const activeCount = useMemo(
    () => outlets.filter((item) => item.status === "Active").length,
    [outlets],
  );

  const inactiveCount = useMemo(
    () => outlets.filter((item) => item.status === "Inactive").length,
    [outlets],
  );

  const suspendedCount = useMemo(
    () => outlets.filter((item) => item.status === "Suspended").length,
    [outlets],
  );

  const handleSearch = useCallback((value) => {
    setSearchQuery(value || "");
    setCurrentPage(1);
  }, []);

  const handleStatusFilterChange = useCallback((value) => {
    setStatusFilter(value || "All");
    setCurrentPage(1);
  }, []);

  const handleRowsChange = useCallback((value) => {
    setRows(value);
    setCurrentPage(1);
  }, []);

  const handleStatusChange = useCallback(() => {
    toast("Outlet status update API is not connected yet.", {
      icon: "ℹ️",
    });
  }, []);

  const openOutletPage = useCallback(
    (mode, data = null) => {
      if (mode === "add") {
        navigate("/outlets/add", { state: { mode: "add" } });
        return;
      }

      const outletId = Number(data?.id);
      if (!Number.isFinite(outletId) || outletId <= 0) {
        toast.error("Outlet details not found.");
        return;
      }

      if (!["edit", "view"].includes(mode)) {
        toast.error("Invalid navigation mode.");
        return;
      }

      navigate(`/outlets/${mode}/${outletId}`, {
        state: { mode, data },
      });
    },
    [navigate],
  );

  return {
    outlets,
    loading,
    currentPage,
    setCurrentPage,
    rows,
    totalRecords,
    statusFilter,
    activeCount,
    inactiveCount,
    suspendedCount,
    handleSearch,
    handleStatusFilterChange,
    handleRowsChange,
    handleStatusChange,
    openOutletPage,
  };
};
