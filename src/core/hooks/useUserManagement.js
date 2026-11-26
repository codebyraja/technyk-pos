import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";

import { all_routes } from "../../routes/all_routes";
import { getOutletList } from "../../services/APIs/masterApi";
import { default_client_id, default_tenant_id } from "../../environment";

// ============================================================================
// SHARED CONSTANTS & HELPERS
// ============================================================================
export const DEFAULT_ROLES = [
  { roleId: 1, roleName: "Super Admin", allowAllOutlets: true },
  { roleId: 2, roleName: "Outlet Manager", allowAllOutlets: false },
  { roleId: 3, roleName: "Cashier", allowAllOutlets: false },
  { roleId: 4, roleName: "Waiter / Captain", allowAllOutlets: false },
];

const INITIAL_USER_FORM = {
  fullName: "",
  username: "",
  mobileNumber: "",
  email: "",
  roleId: "",
  password: "",
  posPin: "",
  isAllOutlets: false,
  assignedOutletIds: [],
  status: "Active",
};

const INITIAL_USERS_SEED = [
  {
    userId: 1,
    fullName: "Technyk Admin",
    username: "admin",
    mobileNumber: "9876543210",
    email: "admin@technyk.com",
    roleId: 1,
    roleName: "Super Admin",
    posPin: "1111",
    isAllOutlets: true,
    assignedOutletIds: [],
    assignedOutletNames: [],
    status: "Active",
    createdOn: "2026-11-01",
  },
  {
    userId: 2,
    fullName: "Rahul Sharma",
    username: "cashier_01",
    mobileNumber: "9811122233",
    email: "rahul@restaurant.com",
    roleId: 3,
    roleName: "Cashier",
    posPin: "1234",
    isAllOutlets: false,
    assignedOutletIds: [1],
    assignedOutletNames: ["Main Outlet"],
    status: "Active",
    createdOn: "2026-11-10",
  },
];

const extractList = (res) => {
  if (Array.isArray(res)) return res;
  return (
    res?.Data ||
    res?.data ||
    res?.Result ||
    res?.result ||
    res?.Data?.Data ||
    res?.data?.data ||
    []
  );
};

// ============================================================================
// 1. HOOK FOR ADD / EDIT / VIEW USER PAGE
// ============================================================================
export const useAddUserForm = ({
  tenantId = default_tenant_id,
  clientId = default_client_id,
  createdBy = null,
  propMode,
} = {}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();
  const fileInputRef = useRef(null);

  const resolvedMode = useMemo(() => {
    if (propMode) return propMode;
    const path = location.pathname.toLowerCase();
    if (path.includes("/view/")) return "view";
    if (id || path.includes("/edit/")) return "edit";
    return "add";
  }, [propMode, id, location.pathname]);

  const isView = resolvedMode === "view";
  const isEdit = resolvedMode === "edit";

  const [form, setForm] = useState(INITIAL_USER_FORM);
  const [roles] = useState(DEFAULT_ROLES);
  const [outlets, setOutlets] = useState([]);
  const [outletSearch, setOutletSearch] = useState("");

  const [userImage, setUserImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [imageBase64, setImageBase64] = useState("");
  const [imageRemoved, setImageRemoved] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showPin, setShowPin] = useState(false);
  const [loading, setLoading] = useState(false);
  const [outletsLoading, setOutletsLoading] = useState(false);

  // Fetch active outlets
  const fetchOutlets = useCallback(async () => {
    if (!tenantId || !clientId) return;

    try {
      setOutletsLoading(true);
      const response = await getOutletList({
        outletId: 0,
        tenantId,
        clientId,
        status: "Active",
        searchText: "",
        pageNumber: 1,
        pageSize: 500,
      });

      const normalized = extractList(response).map((o) => ({
        id: String(o.OutletId ?? o.outletId ?? o.id ?? o.Id ?? ""),
        name:
          o.OutletName ?? o.outletName ?? o.name ?? o.Name ?? "Unnamed Outlet",
        code: o.OutletCode ?? o.outletCode ?? o.code ?? "",
      }));

      setOutlets(normalized);
    } catch (error) {
      console.error("Load Outlets Error:", error);
      toast.error("Unable to load outlets list.");
    } finally {
      setOutletsLoading(false);
    }
  }, [tenantId, clientId]);

  useEffect(() => {
    fetchOutlets();
  }, [fetchOutlets]);

  // Pre-fill data in Edit / View mode
  useEffect(() => {
    const passedUser = location.state?.userData;

    if ((isEdit || isView) && passedUser) {
      const existingImage =
        passedUser.imagePath || passedUser.ImagePath || passedUser.avatar || "";

      setForm({
        fullName: passedUser.fullName ?? "",
        username: passedUser.username ?? "",
        mobileNumber: passedUser.mobileNumber ?? "",
        email: passedUser.email ?? "",
        roleId: String(passedUser.roleId ?? ""),
        password: "",
        posPin: passedUser.posPin ?? "",
        isAllOutlets: Boolean(passedUser.isAllOutlets),
        assignedOutletIds: (
          passedUser.assignedOutletIds ??
          passedUser.outletIds ??
          []
        ).map(String),
        status: passedUser.status ?? "Active",
      });

      setImagePreview(existingImage);
      setImageBase64(existingImage);
      setImageRemoved(false);
    }
  }, [isEdit, isView, location.state]);

  // Cleanup blob URL
  useEffect(() => {
    return () => {
      if (imagePreview && imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const roleOptions = useMemo(
    () =>
      roles.map((r) => ({
        label: r.roleName,
        value: String(r.roleId),
      })),
    [roles],
  );

  const filteredOutlets = useMemo(() => {
    const q = outletSearch.trim().toLowerCase();
    if (!q) return outlets;
    return outlets.filter(
      (o) =>
        o.name.toLowerCase().includes(q) || o.code.toLowerCase().includes(q),
    );
  }, [outlets, outletSearch]);

  // Image handlers
  const handleImageChange = useCallback((e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image (JPG, PNG, WEBP)");
      e.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image size should not exceed 2 MB");
      e.target.value = "";
      return;
    }

    setUserImage(file);
    setImageRemoved(false);

    const previewUrl = URL.createObjectURL(file);
    setImagePreview((prev) => {
      if (prev && prev.startsWith("blob:")) {
        URL.revokeObjectURL(prev);
      }
      return previewUrl;
    });

    const reader = new FileReader();
    reader.onloadend = () => {
      setImageBase64(reader.result || "");
    };
    reader.readAsDataURL(file);
  }, []);

  const handleRemoveImage = useCallback(() => {
    setImagePreview((prev) => {
      if (prev && prev.startsWith("blob:")) {
        URL.revokeObjectURL(prev);
      }
      return "";
    });

    setUserImage(null);
    setImageBase64("");
    setImageRemoved(true);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, []);

  // Form field handlers
  const handleChange = useCallback(
    ({ target: { name, value, type, checked } }) => {
      setForm((prev) => {
        const next = {
          ...prev,
          [name]: type === "checkbox" ? checked : value,
        };

        if (name === "isAllOutlets" && checked) {
          next.assignedOutletIds = [];
        }

        return next;
      });
    },
    [],
  );

  const handlePosPinChange = useCallback((rawValue) => {
    const digitsOnly = String(rawValue || "").replace(/\D/g, "");
    setForm((prev) => ({ ...prev, posPin: digitsOnly }));
  }, []);

  const handleStatusSwitch = useCallback((checked) => {
    setForm((prev) => ({
      ...prev,
      status: checked ? "Active" : "Inactive",
    }));
  }, []);

  const handleRoleChange = useCallback(
    (e) => {
      const selectedRoleId = e?.value ?? "";
      const matchedRole = roles.find(
        (r) => String(r.roleId) === String(selectedRoleId),
      );

      setForm((prev) => ({
        ...prev,
        roleId: selectedRoleId,
        isAllOutlets: matchedRole?.allowAllOutlets ? true : prev.isAllOutlets,
        assignedOutletIds: matchedRole?.allowAllOutlets
          ? []
          : prev.assignedOutletIds,
      }));
    },
    [roles],
  );

  const handleToggleOutlet = useCallback(
    (outletId) => {
      if (isView || loading) return;
      setForm((prev) => ({
        ...prev,
        assignedOutletIds: prev.assignedOutletIds.includes(outletId)
          ? prev.assignedOutletIds.filter((item) => item !== outletId)
          : [...prev.assignedOutletIds, outletId],
      }));
    },
    [isView, loading],
  );

  const handleSelectAllOutlets = useCallback(() => {
    if (isView || loading) return;
    const allIds = outlets.map((o) => o.id);
    const isAllChecked =
      allIds.length > 0 &&
      allIds.every((item) => form.assignedOutletIds.includes(item));

    setForm((prev) => ({
      ...prev,
      assignedOutletIds: isAllChecked ? [] : allIds,
    }));
  }, [isView, loading, outlets, form.assignedOutletIds]);

  const validateForm = useCallback(() => {
    if (!form.fullName.trim()) return "Full Name is required.";
    if (!form.username.trim()) return "Username / Staff ID is required.";
    if (!form.mobileNumber.trim()) return "Mobile Number is required.";

    if (!/^[0-9]{10,15}$/.test(form.mobileNumber.trim())) {
      return "Please enter a valid 10-15 digit mobile number.";
    }

    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      return "Please enter a valid email address.";
    }

    if (!form.roleId) return "Please select a User Role.";

    if (!isEdit && !form.password.trim()) {
      return "Password is required for a new user.";
    }

    if (form.password && form.password.trim().length < 6) {
      return "Password must be at least 6 characters.";
    }

    if (form.posPin && !/^[0-9]{4,6}$/.test(form.posPin.trim())) {
      return "POS PIN must be 4 to 6 digits.";
    }

    if (
      !form.isAllOutlets &&
      outlets.length > 0 &&
      form.assignedOutletIds.length === 0
    ) {
      return "Please assign at least one outlet or enable All Outlets access.";
    }

    return "";
  }, [form, isEdit, outlets.length]);

  const handleBackToList = useCallback(() => {
    navigate(all_routes.users || "/users");
  }, [navigate]);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      if (isView || loading) return;

      const validationError = validateForm();
      if (validationError) {
        toast.error(validationError);
        return;
      }

      const payload = {
        userId: isEdit ? Number(id || 0) : 0,
        tenantId: tenantId || null,
        clientId: clientId || 0,
        fullName: form.fullName.trim(),
        username: form.username.trim(),
        mobileNumber: form.mobileNumber.trim(),
        email: form.email.trim() || null,
        roleId: Number(form.roleId),
        password: form.password.trim() || null,
        posPin: form.posPin.trim() || null,
        imagePath: imageRemoved ? null : imageBase64 || null,
        imageFile: userImage,
        imageRemoved,
        isAllOutlets: form.isAllOutlets,
        outletIds: form.isAllOutlets
          ? []
          : form.assignedOutletIds.map((item) => Number(item)),
        status: form.status,
        createdBy: createdBy ?? null,
      };

      try {
        setLoading(true);
        // TODO: Connect saveUser(payload) C# API here

        toast.success(
          isEdit ? "User updated successfully." : "User created successfully.",
        );
        navigate(all_routes.users || "/users", {
          state: { savedUser: payload, mode: resolvedMode },
        });
      } catch (error) {
        console.error("Save User Error:", error);
        toast.error(error?.message || "Unable to save user.");
      } finally {
        setLoading(false);
      }
    },
    [
      isView,
      loading,
      validateForm,
      isEdit,
      id,
      tenantId,
      clientId,
      form,
      imageRemoved,
      imageBase64,
      userImage,
      createdBy,
      navigate,
      resolvedMode,
    ],
  );

  const pageTitle = isView
    ? "User Details"
    : isEdit
      ? "Edit Staff User"
      : "Add New Staff User";

  return {
    form,
    isView,
    isEdit,
    pageTitle,
    isStatusActive: form.status === "Active",
    roles,
    roleOptions,
    outlets,
    filteredOutlets,
    outletSearch,
    setOutletSearch,
    outletsLoading,
    fileInputRef,
    imagePreview,
    showPassword,
    setShowPassword,
    showPin,
    setShowPin,
    loading,
    handleChange,
    handlePosPinChange,
    handleStatusSwitch,
    handleRoleChange,
    handleToggleOutlet,
    handleSelectAllOutlets,
    handleImageChange,
    handleRemoveImage,
    handleBackToList,
    handleSubmit,
  };
};

// ============================================================================
// 2. HOOK FOR USERS LIST PAGE
// ============================================================================
export const useUsersListPage = ({
  tenantId = default_tenant_id,
  clientId = default_client_id,
  defaultPageSize = 10,
} = {}) => {
  const navigate = useNavigate();
  const location = useLocation();

  const [users, setUsers] = useState(INITIAL_USERS_SEED);
  const [outlets, setOutlets] = useState([]);
  const [roles] = useState(DEFAULT_ROLES);

  const [currentPage, setCurrentPage] = useState(1);
  const [rows, setRows] = useState(defaultPageSize);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [roleFilter, setRoleFilter] = useState("All");
  const [loading, setLoading] = useState(false);

  // Fetch active outlets to resolve outlet names in table badges
  const fetchOutlets = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getOutletList({
        outletId: 0,
        tenantId,
        clientId,
        status: "Active",
        searchText: "",
        pageNumber: 1,
        pageSize: 500,
      });

      const normalized = extractList(response).map((item) => ({
        outletId: item.OutletId ?? item.outletId ?? item.id ?? 0,
        outletName: item.OutletName ?? item.outletName ?? item.name ?? "Outlet",
        outletCode: item.OutletCode ?? item.outletCode ?? item.code ?? "",
      }));

      setOutlets(normalized);
    } catch (error) {
      console.error("Load Outlets Error:", error);
    } finally {
      setLoading(false);
    }
  }, [tenantId, clientId]);

  useEffect(() => {
    fetchOutlets();
  }, [fetchOutlets]);

  // Sync saved / edited user returned from AddUser page
  useEffect(() => {
    const savedUser = location.state?.savedUser;
    const savedMode = location.state?.mode;

    if (!savedUser) return;

    const matchedRole = roles.find(
      (r) => String(r.roleId) === String(savedUser.roleId),
    );

    const resolvedOutletNames = savedUser.isAllOutlets
      ? []
      : (savedUser.outletIds || []).map((outletId) => {
          const found = outlets.find(
            (o) => String(o.outletId) === String(outletId),
          );
          return found ? found.outletName : `Outlet #${outletId}`;
        });

    setUsers((prev) => {
      if (savedMode === "edit") {
        return prev.map((u) =>
          Number(u.userId) === Number(savedUser.userId)
            ? {
                ...u,
                ...savedUser,
                roleName: matchedRole?.roleName || u.roleName,
                assignedOutletIds: savedUser.outletIds || [],
                assignedOutletNames: resolvedOutletNames,
              }
            : u,
        );
      }

      const newUser = {
        ...savedUser,
        userId: savedUser.userId || Date.now(),
        roleName: matchedRole?.roleName || "Staff",
        assignedOutletIds: savedUser.outletIds || [],
        assignedOutletNames: resolvedOutletNames,
        createdOn: new Date().toISOString().split("T")[0],
      };
      return [newUser, ...prev];
    });

    navigate(location.pathname, { replace: true, state: null });
  }, [location.state, location.pathname, navigate, roles, outlets]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return users.filter((u) => {
      if (statusFilter !== "All" && u.status !== statusFilter) return false;
      if (roleFilter !== "All" && String(u.roleId) !== String(roleFilter)) {
        return false;
      }

      if (!q) return true;

      return [u.fullName, u.username, u.mobileNumber, u.email, u.roleName].some(
        (field) =>
          String(field || "")
            .toLowerCase()
            .includes(q),
      );
    });
  }, [users, searchQuery, statusFilter, roleFilter]);

  const activeCount = useMemo(
    () => users.filter((u) => u.status === "Active").length,
    [users],
  );

  const inactiveCount = useMemo(
    () => users.filter((u) => u.status === "Inactive").length,
    [users],
  );

  const handleAddUser = useCallback(() => {
    navigate(all_routes.adduser || "/user-management/users/add");
  }, [navigate]);

  const handleEditUser = useCallback(
    (user) => {
      const editPath = all_routes.edituser
        ? all_routes.edituser.replace(":id", user.userId)
        : `/user-management/users/edit/${user.userId}`;

      navigate(editPath, { state: { userData: user } });
    },
    [navigate],
  );

  const handleViewUser = useCallback(
    (user) => {
      const viewPath = all_routes.viewuser
        ? all_routes.viewuser.replace(":id", user.userId)
        : `/user-management/users/view/${user.userId}`;

      navigate(viewPath, { state: { userData: user } });
    },
    [navigate],
  );

  const handleStatusToggle = useCallback((user) => {
    const nextStatus = user.status === "Active" ? "Inactive" : "Active";
    setUsers((prev) =>
      prev.map((u) =>
        u.userId === user.userId ? { ...u, status: nextStatus } : u,
      ),
    );
    toast.success(`User status updated to ${nextStatus}`);
  }, []);

  const handleSearch = useCallback((value) => {
    setSearchQuery(value || "");
    setCurrentPage(1);
  }, []);

  const handleRoleFilterChange = useCallback((value) => {
    setRoleFilter(value);
    setCurrentPage(1);
  }, []);

  const handleStatusFilterChange = useCallback((value) => {
    setStatusFilter(value);
    setCurrentPage(1);
  }, []);

  const handleRowsChange = useCallback((value) => {
    setRows(value);
    setCurrentPage(1);
  }, []);

  return {
    users,
    filteredUsers,
    roles,
    activeCount,
    inactiveCount,
    currentPage,
    setCurrentPage,
    rows,
    setRows,
    handleRowsChange,
    statusFilter,
    handleStatusFilterChange,
    roleFilter,
    handleRoleFilterChange,
    handleSearch,
    loading,
    handleAddUser,
    handleEditUser,
    handleViewUser,
    handleStatusToggle,
  };
};
