import React, { useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";

import useAppModal from "../../../core/hooks/useAppModal";
import { default_client_id, default_tenant_id } from "../../../environment";
import BaseModal from "../common/baseModal";
import CommonSelect from "../../../components/select/common-select";

const INITIAL_FORM = {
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

const DEFAULT_ROLES = [
  { roleId: 1, roleName: "Super Admin", allowAllOutlets: true },
  { roleId: 2, roleName: "Outlet Manager", allowAllOutlets: false },
  { roleId: 3, roleName: "Cashier", allowAllOutlets: false },
  { roleId: 4, roleName: "Waiter / Captain", allowAllOutlets: false },
];

const UserModal = () => {
  const { modalProps, close } = useAppModal();
  const fileInputRef = useRef(null);

  const {
    mode = "add",
    data = null,
    roles = DEFAULT_ROLES,
    outlets = [],
    tenantId = default_tenant_id,
    clientId = default_client_id,
    createdBy = null,
    onSave,
    onSuccess,
  } = modalProps || {};

  const isView = mode === "view";
  const isEdit = mode === "edit";

  const [form, setForm] = useState(INITIAL_FORM);
  const [userImage, setUserImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [imageBase64, setImageBase64] = useState("");
  const [imageRemoved, setImageRemoved] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showPin, setShowPin] = useState(false);
  const [outletSearch, setOutletSearch] = useState("");
  const [loading, setLoading] = useState(false);

  // Pre-fill data for Edit / View modes
  useEffect(() => {
    if ((isEdit || isView) && data) {
      const existingImage =
        data.imagePath ||
        data.ImagePath ||
        data.profileImage ||
        data.avatar ||
        "";

      setForm({
        fullName: data.fullName ?? data.FullName ?? "",
        username: data.username ?? data.Username ?? data.userName ?? "",
        mobileNumber: data.mobileNumber ?? data.MobileNumber ?? "",
        email: data.email ?? data.Email ?? "",
        roleId: String(data.roleId ?? data.RoleId ?? ""),
        password: "",
        posPin: data.posPin ?? data.PosPin ?? "",
        isAllOutlets: Boolean(data.isAllOutlets ?? data.IsAllOutlets ?? false),
        assignedOutletIds: (data.assignedOutletIds ?? data.outletIds ?? []).map(
          (id) => String(id),
        ),
        status: data.status ?? data.Status ?? "Active",
      });

      setUserImage(null);
      setImageRemoved(false);
      setImagePreview(existingImage);
      setImageBase64(existingImage);
    } else {
      setForm(INITIAL_FORM);
      setUserImage(null);
      setImagePreview("");
      setImageBase64("");
      setImageRemoved(false);
    }

    setOutletSearch("");
    setShowPassword(false);
    setShowPin(false);
  }, [isEdit, isView, data]);

  // Cleanup object URL on unmount or image change
  useEffect(() => {
    return () => {
      if (imagePreview && imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  // Role Options for CommonSelect
  const roleOptions = useMemo(
    () =>
      (roles || []).map((r) => ({
        label: r.roleName ?? r.RoleName ?? "",
        value: String(r.roleId ?? r.RoleId ?? ""),
      })),
    [roles],
  );

  // Normalized Outlets
  const normalizedOutlets = useMemo(
    () =>
      (outlets || []).map((o) => ({
        id: String(o.outletId ?? o.OutletId ?? o.id ?? o.Id ?? ""),
        name:
          o.outletName ?? o.OutletName ?? o.name ?? o.Name ?? "Unnamed Outlet",
        code: o.outletCode ?? o.OutletCode ?? o.code ?? "",
      })),
    [outlets],
  );

  const filteredOutlets = useMemo(() => {
    const q = outletSearch.trim().toLowerCase();
    if (!q) return normalizedOutlets;
    return normalizedOutlets.filter(
      (o) =>
        o.name.toLowerCase().includes(q) || o.code.toLowerCase().includes(q),
    );
  }, [normalizedOutlets, outletSearch]);

  // --------------------------------------------------
  // IMAGE HANDLERS
  // --------------------------------------------------
  const handleImageChange = (e) => {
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
    setImagePreview((previous) => {
      if (previous && previous.startsWith("blob:")) {
        URL.revokeObjectURL(previous);
      }
      return previewUrl;
    });

    const reader = new FileReader();
    reader.onloadend = () => {
      setImageBase64(reader.result || "");
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    if (imagePreview && imagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }

    setUserImage(null);
    setImagePreview("");
    setImageBase64("");
    setImageRemoved(true);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // --------------------------------------------------
  // FORM HANDLERS
  // --------------------------------------------------
  const handleChange = ({ target: { name, value, type, checked } }) => {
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
  };

  const handleRoleChange = (e) => {
    const selectedRoleId = e?.value ?? "";
    const matchedRole = roles.find(
      (r) => String(r.roleId ?? r.RoleId) === String(selectedRoleId),
    );

    setForm((prev) => ({
      ...prev,
      roleId: selectedRoleId,
      isAllOutlets: matchedRole?.allowAllOutlets ? true : prev.isAllOutlets,
      assignedOutletIds: matchedRole?.allowAllOutlets
        ? []
        : prev.assignedOutletIds,
    }));
  };

  const handleToggleOutlet = (outletId) => {
    if (isView || loading) return;
    setForm((prev) => ({
      ...prev,
      assignedOutletIds: prev.assignedOutletIds.includes(outletId)
        ? prev.assignedOutletIds.filter((id) => id !== outletId)
        : [...prev.assignedOutletIds, outletId],
    }));
  };

  const handleSelectAllOutlets = () => {
    if (isView || loading) return;
    const allIds = normalizedOutlets.map((o) => o.id);
    const isAllChecked =
      allIds.length > 0 &&
      allIds.every((id) => form.assignedOutletIds.includes(id));

    setForm((prev) => ({
      ...prev,
      assignedOutletIds: isAllChecked ? [] : allIds,
    }));
  };

  const validateForm = () => {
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
      normalizedOutlets.length > 0 &&
      form.assignedOutletIds.length === 0
    ) {
      return "Please assign at least one outlet or enable All Outlets access.";
    }

    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isView || loading) return;

    const validationError = validateForm();
    if (validationError) {
      toast.error(validationError);
      return;
    }

    const resolvedImagePath = imageRemoved ? null : imageBase64 || null;

    const payload = {
      userId: isEdit ? Number(data?.userId ?? data?.id ?? 0) : 0,
      tenantId: tenantId || null,
      clientId: clientId || 0,
      fullName: form.fullName.trim(),
      username: form.username.trim(),
      mobileNumber: form.mobileNumber.trim(),
      email: form.email.trim() || null,
      roleId: Number(form.roleId),
      password: form.password.trim() || null,
      posPin: form.posPin.trim() || null,
      imagePath: resolvedImagePath,
      imageFile: userImage,
      imageRemoved,
      isAllOutlets: form.isAllOutlets,
      outletIds: form.isAllOutlets
        ? []
        : form.assignedOutletIds.map((id) => Number(id)),
      status: form.status,
      createdBy: createdBy ?? null,
    };

    try {
      setLoading(true);

      if (typeof onSave === "function") {
        await onSave(payload, mode, data);
      } else {
        console.log("User Payload:", payload);
      }

      toast.success(
        isEdit ? "User updated successfully." : "User created successfully.",
      );
      onSuccess?.();
      close();
    } catch (error) {
      console.error("Save User Error:", error);
      toast.error(error?.message || "Unable to save user.");
    } finally {
      setLoading(false);
    }
  };

  const title = isView
    ? "User Details"
    : isEdit
      ? "Edit Staff User"
      : "Add New Staff User";

  const isStatusActive = form.status === "Active";

  return (
    <BaseModal
      title={title}
      size="lg"
      onClose={close}
      footer={
        isView ? (
          <button
            type="button"
            className="btn btn-light border fs-13 fw-medium px-4"
            onClick={close}
          >
            Close
          </button>
        ) : (
          <div className="d-flex align-items-center justify-content-end gap-2 w-100">
            <button
              type="button"
              className="btn btn-light border fs-13 fw-medium px-4"
              onClick={close}
              disabled={loading}
            >
              Cancel
            </button>

            <button
              type="submit"
              form="userForm"
              className="btn btn-primary fs-13 fw-semibold px-4"
              style={{ backgroundColor: "#059669", borderColor: "#059669" }}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" />
                  Saving...
                </>
              ) : (
                <>
                  <i className="ti ti-device-floppy me-1" />
                  {isEdit ? "Update User" : "Save User"}
                </>
              )}
            </button>
          </div>
        )
      }
    >
      <form id="userForm" onSubmit={handleSubmit}>
        {/* TOP SECTION: USER PROFILE PHOTO UPLOAD */}
        <div
          className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 p-3 rounded-3 border mb-4"
          style={{ backgroundColor: "#f8fafc" }}
        >
          <div className="d-flex align-items-center gap-3">
            <div
              onClick={() =>
                !isView && !loading && fileInputRef.current?.click()
              }
              className={`rounded-circle border bg-white d-flex align-items-center justify-content-center overflow-hidden flex-shrink-0 ${
                !isView ? "cursor-pointer" : ""
              }`}
              style={{
                width: 74,
                height: 74,
                borderStyle: imagePreview ? "solid" : "dashed",
                borderWidth: "1.5px",
                borderColor: imagePreview ? "#cbd5e1" : "#059669",
              }}
              title={!isView ? "Click to select profile photo" : "User Photo"}
            >
              {imagePreview ? (
                <img
                  src={imagePreview}
                  alt="User Preview"
                  className="w-100 h-100"
                  style={{ objectFit: "cover" }}
                />
              ) : (
                <div
                  className="d-flex flex-column align-items-center justify-content-center text-center"
                  style={{ color: "#059669" }}
                >
                  <i className="ti ti-user-plus fs-22" />
                  <span style={{ fontSize: "9.5px", fontWeight: 600 }}>
                    Photo
                  </span>
                </div>
              )}
            </div>

            <div>
              <h6
                className="fw-bold text-dark mb-1"
                style={{ fontSize: "14px" }}
              >
                Staff Profile Photo
              </h6>
              <p className="text-muted small mb-1">
                {userImage
                  ? userImage.name
                  : imagePreview
                    ? "Current staff profile photo"
                    : "Upload a profile photo for POS terminal & staff directory"}
              </p>
              <span className="text-muted" style={{ fontSize: "11.5px" }}>
                Supports JPG, PNG, WEBP · Max 2 MB
              </span>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            className="d-none"
            accept="image/png,image/jpeg,image/jpg,image/webp"
            onChange={handleImageChange}
            disabled={isView || loading}
          />

          {!isView && (
            <div className="d-flex align-items-center gap-2 flex-shrink-0">
              <button
                type="button"
                className="btn btn-sm btn-white border fw-semibold px-3 py-2 d-inline-flex align-items-center gap-1"
                onClick={() => fileInputRef.current?.click()}
                disabled={loading}
              >
                <i className="ti ti-upload fs-14" />
                <span>{imagePreview ? "Change" : "Choose Photo"}</span>
              </button>

              {imagePreview && (
                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger fw-medium px-3 py-2 d-inline-flex align-items-center gap-1"
                  onClick={handleRemoveImage}
                  disabled={loading}
                >
                  <i className="ti ti-trash fs-14" />
                  <span>Remove</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* SECTION 1: STAFF PROFILE & ROLE */}
        <div className="pb-3 mb-3 border-bottom">
          <div className="d-flex align-items-center gap-2 mb-3">
            <span
              className="rounded-pill"
              style={{ width: 4, height: 16, backgroundColor: "#059669" }}
            />
            <h6 className="fw-bold text-dark mb-0 fs-14">
              Staff Details & Role
            </h6>
          </div>

          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label fw-semibold text-dark small mb-1">
                Full Name <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                name="fullName"
                className="form-control"
                style={{ height: 40 }}
                placeholder="e.g. Rahul Sharma"
                value={form.fullName}
                onChange={handleChange}
                maxLength={100}
                disabled={isView || loading}
              />
            </div>

            <div className="col-md-6">
              <label className="form-label fw-semibold text-dark small mb-1">
                User Role <span className="text-danger">*</span>
              </label>
              <CommonSelect
                value={form.roleId || null}
                options={roleOptions}
                placeholder="Select Role (Admin, Manager, Cashier...)"
                onChange={handleRoleChange}
                className="w-100"
                disabled={isView || loading}
                filter={true}
              />
            </div>

            <div className="col-md-6">
              <label className="form-label fw-semibold text-dark small mb-1">
                Mobile Number <span className="text-danger">*</span>
              </label>
              <input
                type="tel"
                name="mobileNumber"
                className="form-control"
                style={{ height: 40 }}
                placeholder="e.g. 9876543210"
                value={form.mobileNumber}
                onChange={handleChange}
                maxLength={15}
                disabled={isView || loading}
              />
            </div>

            <div className="col-md-6">
              <label className="form-label fw-semibold text-dark small mb-1">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                className="form-control"
                style={{ height: 40 }}
                placeholder="e.g. rahul@restaurant.com"
                value={form.email}
                onChange={handleChange}
                maxLength={150}
                disabled={isView || loading}
              />
            </div>
          </div>
        </div>

        {/* SECTION 2: LOGIN & POS TERMINAL CREDENTIALS */}
        <div className="pb-3 mb-3 border-bottom">
          <div className="d-flex align-items-center gap-2 mb-3">
            <span
              className="rounded-pill"
              style={{ width: 4, height: 16, backgroundColor: "#059669" }}
            />
            <h6 className="fw-bold text-dark mb-0 fs-14">
              Login & POS Terminal Credentials
            </h6>
          </div>

          <div className="row g-3">
            <div className="col-md-4">
              <label className="form-label fw-semibold text-dark small mb-1">
                Username / Staff ID <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                name="username"
                className="form-control"
                style={{ height: 40 }}
                placeholder="e.g. cashier_01"
                value={form.username}
                onChange={handleChange}
                maxLength={50}
                autoComplete="off"
                disabled={isView || loading}
              />
            </div>

            <div className="col-md-4">
              <label className="form-label fw-semibold text-dark small mb-1">
                Password {!isEdit && <span className="text-danger">*</span>}
              </label>
              <div className="input-group" style={{ height: 40 }}>
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  className="form-control"
                  placeholder={isEdit ? "Leave blank to keep" : "Min 6 chars"}
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  disabled={isView || loading}
                />
                <button
                  type="button"
                  className="btn btn-light border px-2 text-muted"
                  onClick={() => setShowPassword((prev) => !prev)}
                  tabIndex={-1}
                >
                  <i
                    className={`ti ${showPassword ? "ti-eye-off" : "ti-eye"}`}
                  />
                </button>
              </div>
            </div>

            <div className="col-md-4">
              <label className="form-label fw-semibold text-dark small mb-1">
                Quick POS PIN (4-6 Digits)
              </label>
              <div className="input-group" style={{ height: 40 }}>
                <input
                  type={showPin ? "text" : "password"}
                  name="posPin"
                  className="form-control"
                  placeholder="e.g. 1234"
                  maxLength={6}
                  value={form.posPin}
                  onChange={(e) => {
                    const digitsOnly = e.target.value.replace(/\D/g, "");
                    setForm((prev) => ({ ...prev, posPin: digitsOnly }));
                  }}
                  disabled={isView || loading}
                />
                <button
                  type="button"
                  className="btn btn-light border px-2 text-muted"
                  onClick={() => setShowPin((prev) => !prev)}
                  tabIndex={-1}
                >
                  <i className={`ti ${showPin ? "ti-eye-off" : "ti-eye"}`} />
                </button>
              </div>
              <small className="text-muted fs-11">
                Used for fast billing switch & override
              </small>
            </div>
          </div>
        </div>

        {/* SECTION 3: BRANCH / OUTLET ACCESS */}
        <div className="pb-3 mb-3 border-bottom">
          <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
            <div className="d-flex align-items-center gap-2">
              <span
                className="rounded-pill"
                style={{ width: 4, height: 16, backgroundColor: "#059669" }}
              />
              <h6 className="fw-bold text-dark mb-0 fs-14">
                Branch / Outlet Access
              </h6>
            </div>

            <div className="form-check form-switch mb-0">
              <input
                className="form-check-input"
                type="checkbox"
                role="switch"
                id="userAllOutletsSwitch"
                name="isAllOutlets"
                checked={form.isAllOutlets}
                onChange={handleChange}
                disabled={isView || loading}
              />
              <label
                className="form-check-label fw-semibold text-dark fs-12"
                htmlFor="userAllOutletsSwitch"
              >
                Grant Access to All Outlets
              </label>
            </div>
          </div>

          {form.isAllOutlets ? (
            <div className="alert alert-success py-2 px-3 mb-0 fs-12 d-flex align-items-center gap-2">
              <i className="ti ti-building-store fs-16" />
              <span>
                This user can view and switch across{" "}
                <strong>all current and future branches</strong>.
              </span>
            </div>
          ) : normalizedOutlets.length === 0 ? (
            <div className="text-muted fs-12 bg-light border rounded-2 p-3 text-center">
              No outlets list provided. Assigned outlets can be mapped once
              outlets are loaded.
            </div>
          ) : (
            <div className="border rounded-3 p-3 bg-light-subtle">
              <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  style={{ maxWidth: 240 }}
                  placeholder="Search branch..."
                  value={outletSearch}
                  onChange={(e) => setOutletSearch(e.target.value)}
                />

                {!isView && (
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-primary"
                    onClick={handleSelectAllOutlets}
                  >
                    {form.assignedOutletIds.length === normalizedOutlets.length
                      ? "Deselect All"
                      : `Select All (${normalizedOutlets.length})`}
                  </button>
                )}
              </div>

              <div
                className="row g-2"
                style={{ maxHeight: 165, overflowY: "auto" }}
              >
                {filteredOutlets.map((outlet) => {
                  const isChecked = form.assignedOutletIds.includes(outlet.id);

                  return (
                    <div className="col-md-6" key={outlet.id}>
                      <div
                        onClick={() => handleToggleOutlet(outlet.id)}
                        className={`d-flex align-items-center justify-content-between border rounded-2 px-3 py-2 ${
                          isChecked
                            ? "border-primary bg-soft-primary"
                            : "bg-white"
                        }`}
                        style={{
                          cursor: isView ? "default" : "pointer",
                        }}
                      >
                        <div className="overflow-hidden pe-2">
                          <div className="fw-semibold text-dark fs-13 text-truncate">
                            {outlet.name}
                          </div>
                          {outlet.code && (
                            <small className="text-muted fs-11">
                              Code: {outlet.code}
                            </small>
                          )}
                        </div>

                        <input
                          type="checkbox"
                          className="form-check-input m-0"
                          checked={isChecked}
                          onChange={() => {}}
                          disabled={isView || loading}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* SECTION 4: ACCOUNT STATUS (SWITCH) */}
        <div className="d-flex align-items-center justify-content-between p-3 rounded-3 border bg-light-subtle">
          <div>
            <span className="fw-semibold text-dark fs-13 d-block">
              Account Status
            </span>
            <small className="text-muted fs-12">
              Inactive users cannot sign in to POS or backoffice
            </small>
          </div>

          <div className="d-flex align-items-center gap-2">
            <span
              className={`badge rounded-pill px-2 py-1 fs-11 ${
                isStatusActive
                  ? "bg-soft-success text-success border border-success border-opacity-25"
                  : "bg-soft-danger text-danger border border-danger border-opacity-25"
              }`}
            >
              {form.status}
            </span>

            <div className="form-check form-switch mb-0">
              <input
                className="form-check-input cursor-pointer"
                type="checkbox"
                role="switch"
                id="userAccountStatusSwitch"
                style={{ width: "2.4em", height: "1.25em" }}
                checked={isStatusActive}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    status: e.target.checked ? "Active" : "Inactive",
                  }))
                }
                disabled={isView || loading}
              />
            </div>
          </div>
        </div>
      </form>
    </BaseModal>
  );
};

export default UserModal;
