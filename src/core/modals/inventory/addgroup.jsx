import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";

import BaseModal from "../common/baseModal";
import Loader from "../../../components/loader/Loader";
import useModal from "../../../routes/modal_root/useModal";

import {
  getMainCategoryList,
  getCategoryList,
  saveGroup,
} from "../../../services/APIs/categoryApi";
import { default_client_id, default_tenant_id } from "../../../environment";

const INITIAL_FORM = {
  groupCode: "",
  groupName: "",
  mainCategoryId: "",
  categoryId: "",
  erpCode: "",
  description: "",
  displayOrder: 1,
  status: "Active",
};

const extractList = (res) => {
  if (Array.isArray(res)) return res;
  return res?.Data || res?.data || res?.Result || res?.result || [];
};

const isApiSuccess = (res) => {
  if (!res) return false;
  if (res?.Status === 0 || res?.status === 0) return false;
  if (res?.Success === 0 || res?.success === 0) return false;
  if (res?.Success === false || res?.success === false) return false;
  return true;
};

const AddSubCategory = () => {
  const { close, payload } = useModal();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [mastersLoading, setMastersLoading] = useState(false);

  const [mainGroups, setMainGroups] = useState([]);
  const [groups, setGroups] = useState([]);

  const [groupImage, setGroupImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [imageBase64, setImageBase64] = useState("");
  const [imageRemoved, setImageRemoved] = useState(false);

  const existingId = Number(
    payload?.data?.groupId ?? payload?.data?.GroupId ?? payload?.data?.id ?? 0,
  );
  const isEdit = payload?.mode === "edit" || existingId > 0;
  const isView = payload?.mode === "view";

  const tenantId = payload?.tenantId || default_tenant_id;
  const clientId = payload?.clientId || default_client_id;

  // --------------------------------------------------
  // 1. LOAD MAIN GROUPS & GROUPS FROM API
  // --------------------------------------------------
  const loadDropdownMasters = useCallback(async () => {
    try {
      setMastersLoading(true);

      const baseReq = {
        tenantId,
        clientId,
        status: "", // Load all so inactive parent in edit mode also resolves cleanly
        searchText: "",
        pageNumber: 1,
        pageSize: 500,
      };

      const [mainRes, groupRes] = await Promise.allSettled([
        getMainCategoryList({ ...baseReq, mainCategoryId: 0 }),
        getCategoryList({ ...baseReq, categoryId: 0, mainCategoryId: 0 }),
      ]);

      if (mainRes.status === "fulfilled") {
        setMainGroups(
          extractList(mainRes.value).map((item) => ({
            id: item.MainCategoryId ?? item.mainCategoryId ?? item.id,
            name:
              item.MainCategoryName ??
              item.mainCategoryName ??
              item.categoryName ??
              "",
            status: item.Status ?? item.status ?? "Active",
          })),
        );
      }

      if (groupRes.status === "fulfilled") {
        setGroups(
          extractList(groupRes.value).map((item) => ({
            id: item.CategoryId ?? item.categoryId ?? item.id,
            name: item.CategoryName ?? item.categoryName ?? item.name ?? "",
            mainCategoryId:
              item.MainCategoryId ??
              item.mainCategoryId ??
              item.parentCategoryId ??
              0,
            status: item.Status ?? item.status ?? "Active",
          })),
        );
      }
    } catch (error) {
      console.error("Failed to load Main Groups / Groups:", error);
      toast.error("Unable to load Main Group & Group options");
    } finally {
      setMastersLoading(false);
    }
  }, [tenantId, clientId]);

  useEffect(() => {
    loadDropdownMasters();
  }, [loadDropdownMasters]);

  // Active Main Groups (plus currently assigned one during edit/view)
  const availableMainGroups = useMemo(() => {
    const source =
      mainGroups.length > 0 ? mainGroups : payload?.mainCategories || [];
    return source.filter(
      (item) =>
        item.id &&
        (String(item.status).toLowerCase() === "active" ||
          String(item.id) === String(form.mainCategoryId)),
    );
  }, [mainGroups, payload?.mainCategories, form.mainCategoryId]);

  // Cascading Groups under selected Main Group
  const filteredGroups = useMemo(() => {
    if (!form.mainCategoryId) return [];
    const source = groups.length > 0 ? groups : payload?.categories || [];
    return source.filter(
      (item) =>
        item.id &&
        String(item.mainCategoryId) === String(form.mainCategoryId) &&
        (String(item.status).toLowerCase() === "active" ||
          String(item.id) === String(form.categoryId)),
    );
  }, [groups, payload?.categories, form.mainCategoryId, form.categoryId]);

  // --------------------------------------------------
  // 2. POPULATE DATA ON EDIT / VIEW
  // --------------------------------------------------
  useEffect(() => {
    const data = payload?.data;

    if (data) {
      const existingImage =
        data.imagePath ||
        data.ImagePath ||
        data.imageUrl ||
        (typeof data.groupImage === "string" ? data.groupImage : "");

      setForm({
        groupCode: data.groupCode || data.GroupCode || "",
        groupName:
          data.groupName || data.GroupName || data.subCategoryName || "",
        mainCategoryId:
          (data.mainCategoryId ?? data.MainCategoryId)
            ? String(data.mainCategoryId ?? data.MainCategoryId)
            : "",
        categoryId:
          (data.categoryId ?? data.CategoryId)
            ? String(data.categoryId ?? data.CategoryId)
            : "",
        erpCode: data.erpCode || data.ERPCode || "",
        description: data.description || data.Description || "",
        displayOrder: data.displayOrder ?? data.DisplayOrder ?? 1,
        status: data.status || data.Status || "Active",
      });

      setGroupImage(null);
      setImageRemoved(false);
      setImagePreview(existingImage);
      setImageBase64(existingImage);
    } else {
      setForm(INITIAL_FORM);
      setGroupImage(null);
      setImagePreview("");
      setImageBase64("");
      setImageRemoved(false);
    }
  }, [payload?.data]);

  // --------------------------------------------------
  // 3. INPUT & IMAGE HANDLERS
  // --------------------------------------------------
  const handleChange = ({ target }) => {
    const { name, value } = target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "mainCategoryId" ? { categoryId: "" } : {}),
    }));
  };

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

    setGroupImage(file);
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
  };

  const handleRemoveImage = () => {
    if (imagePreview && imagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(imagePreview);
    }

    setGroupImage(null);
    setImagePreview("");
    setImageBase64("");
    setImageRemoved(true);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  useEffect(() => {
    return () => {
      if (imagePreview && imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  // --------------------------------------------------
  // 4. SAVE & MODIFY HANDLER (Single Clean API Call)
  // --------------------------------------------------
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isView || loading) return;

    const groupName = form.groupName.trim();
    const mainCategoryId = Number(form.mainCategoryId);
    const categoryId = Number(form.categoryId);

    if (!mainCategoryId) {
      toast.error("Please select Main Group");
      return;
    }

    if (!categoryId) {
      toast.error("Please select Group");
      return;
    }

    if (!groupName) {
      toast.error("Sub Group name is required");
      return;
    }

    const duplicate = (payload?.subCategories || []).some((item) => {
      const itemId = Number(item.groupId ?? item.GroupId ?? item.id ?? 0);
      return (
        itemId !== existingId &&
        String(item.categoryId ?? item.CategoryId) === String(categoryId) &&
        (item.groupName || item.GroupName || item.subCategoryName)
          ?.trim()
          .toLowerCase() === groupName.toLowerCase()
      );
    });

    if (duplicate) {
      toast.error("Sub Group already exists under this Group");
      return;
    }

    setLoading(true);

    try {
      const groupId = isEdit ? existingId : 0;
      const resolvedImagePath = imageRemoved ? null : imageBase64 || null;

      const apiPayload = {
        groupId,
        tenantId,
        clientId,
        mainCategoryId,
        categoryId,
        groupCode: form.groupCode.trim() || "",
        groupName,
        description: form.description.trim() || null,
        imagePath: resolvedImagePath,
        displayOrder: Number(form.displayOrder) || 0,
        erpCode: form.erpCode.trim() || null,
        status: form.status || "Active",
        createdBy: payload?.createdBy ?? null,
      };

      // Use parent's unified onSave if provided (prevents double API call), else direct saveGroup
      if (typeof payload?.onSave === "function") {
        const response = await payload.onSave(apiPayload);
        toast.success(
          response?.Msg ||
            response?.Message ||
            `Sub Group ${isEdit ? "updated" : "added"} successfully`,
        );
      } else {
        const response = await saveGroup(apiPayload);

        if (!isApiSuccess(response)) {
          throw new Error(
            response?.Msg ||
              response?.Message ||
              response?.message ||
              "Unable to save Sub Group",
          );
        }

        toast.success(
          response?.Msg ||
            response?.Message ||
            `Sub Group ${isEdit ? "updated" : "added"} successfully`,
        );

        await payload?.onSuccess?.({
          ...apiPayload,
          id: response?.Id ?? response?.id ?? groupId,
        });
      }

      close();
    } catch (error) {
      console.error("Sub Group save/modify failed:", error);
      toast.error(error?.message || "Unable to save Sub Group");
    } finally {
      setLoading(false);
    }
  };

  const title = isView
    ? "View Sub Group"
    : isEdit
      ? "Edit Sub Group"
      : "Add Sub Group";

  return (
    <>
      {loading && <Loader loading={loading} />}

      <BaseModal
        title={title}
        size="lg"
        onClose={close}
        footer={
          isView ? (
            <button
              type="button"
              className="btn btn-light border px-4"
              onClick={close}
            >
              Close
            </button>
          ) : (
            <>
              <button
                type="button"
                className="btn btn-light border px-4 me-2"
                onClick={close}
                disabled={loading}
              >
                Cancel
              </button>

              <button
                type="submit"
                form="subCategoryForm"
                className="btn btn-primary px-4"
                style={{
                  backgroundColor: "#059669",
                  borderColor: "#059669",
                }}
                disabled={loading}
              >
                {loading
                  ? isEdit
                    ? "Updating..."
                    : "Saving..."
                  : isEdit
                    ? "Update Sub Group"
                    : "Save Sub Group"}
              </button>
            </>
          )
        }
      >
        <form id="subCategoryForm" onSubmit={handleSubmit}>
          {/* =========================================================
              TOP SECTION: SUB GROUP IMAGE UPLOAD & LIVE PREVIEW
          ========================================================= */}
          <div
            className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 p-3 rounded-3 border mb-4"
            style={{ backgroundColor: "#f8fafc" }}
          >
            <div className="d-flex align-items-center gap-3">
              <div
                onClick={() =>
                  !isView && !loading && fileInputRef.current?.click()
                }
                className={`rounded-3 border bg-white d-flex align-items-center justify-content-center overflow-hidden flex-shrink-0 ${
                  !isView ? "cursor-pointer" : ""
                }`}
                style={{
                  width: 84,
                  height: 84,
                  borderStyle: imagePreview ? "solid" : "dashed",
                  borderColor: imagePreview ? "#cbd5e1" : "#059669",
                }}
                title={!isView ? "Click to select image" : "Sub Group Image"}
              >
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="Sub Group Preview"
                    className="w-100 h-100"
                    style={{ objectFit: "cover" }}
                  />
                ) : (
                  <div
                    className="d-flex flex-column align-items-center justify-content-center text-center"
                    style={{ color: "#059669" }}
                  >
                    <i className="ti ti-photo-plus fs-24" />
                    <span style={{ fontSize: "10px", fontWeight: 600 }}>
                      Upload
                    </span>
                  </div>
                )}
              </div>

              <div>
                <h6
                  className="fw-bold text-dark mb-1"
                  style={{ fontSize: "14px" }}
                >
                  Sub Group Image
                </h6>
                <p className="text-muted small mb-1">
                  {groupImage
                    ? groupImage.name
                    : imagePreview
                      ? "Current sub-group image"
                      : "Upload a square image for POS & online menu display"}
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
                  <span>{imagePreview ? "Change" : "Choose Image"}</span>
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

          {/* =========================================================
              FORM FIELDS GRID
          ========================================================= */}
          <div className="row g-3">
            {/* Main Group */}
            <div className="col-md-6">
              <label className="form-label fw-semibold text-dark small mb-1">
                Main Group <span className="text-danger">*</span>
              </label>

              <select
                name="mainCategoryId"
                className="form-select px-3"
                style={{ height: 42 }}
                value={form.mainCategoryId}
                onChange={handleChange}
                required
                disabled={isView || loading || mastersLoading}
              >
                <option value="">
                  {mastersLoading
                    ? "Loading Main Groups..."
                    : "Select Main Group"}
                </option>

                {availableMainGroups.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>

              {!mastersLoading && availableMainGroups.length === 0 && (
                <small className="text-danger d-block mt-1">
                  No active Main Group available.
                </small>
              )}
            </div>

            {/* Group (Cascading based on Main Group) */}
            <div className="col-md-6">
              <label className="form-label fw-semibold text-dark small mb-1">
                Group <span className="text-danger">*</span>
              </label>

              <select
                name="categoryId"
                className="form-select px-3"
                style={{ height: 42 }}
                value={form.categoryId}
                onChange={handleChange}
                required
                disabled={
                  isView || loading || mastersLoading || !form.mainCategoryId
                }
              >
                <option value="">
                  {!form.mainCategoryId
                    ? "Select Main Group first"
                    : mastersLoading
                      ? "Loading Groups..."
                      : "Select Group"}
                </option>

                {filteredGroups.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>

              {form.mainCategoryId &&
                !mastersLoading &&
                filteredGroups.length === 0 && (
                  <small className="text-danger d-block mt-1">
                    No active Group found under selected Main Group.
                  </small>
                )}
            </div>

            {/* Sub Group Name */}
            <div className="col-md-6">
              <label className="form-label fw-semibold text-dark small mb-1">
                Sub Group Name <span className="text-danger">*</span>
              </label>

              <input
                type="text"
                name="groupName"
                className="form-control px-3"
                style={{ height: 42 }}
                placeholder="e.g. Cold Coffee, Veg Burger"
                value={form.groupName}
                onChange={handleChange}
                maxLength={100}
                required
                autoFocus={!isView}
                disabled={isView || loading}
              />
            </div>

            {/* Sub Group Code */}
            <div className="col-md-6">
              <label className="form-label fw-semibold text-dark small mb-1">
                Sub Group Code
              </label>

              <input
                type="text"
                name="groupCode"
                className="form-control px-3"
                style={{ height: 42 }}
                placeholder="e.g. SUB-01"
                value={form.groupCode}
                onChange={handleChange}
                maxLength={50}
                disabled={isView || loading}
              />
            </div>

            {/* Display Order */}
            <div className="col-md-4">
              <label className="form-label fw-semibold text-dark small mb-1">
                Display Order
              </label>

              <input
                type="number"
                name="displayOrder"
                className="form-control px-3"
                style={{ height: 42 }}
                min="0"
                value={form.displayOrder}
                onChange={handleChange}
                disabled={isView || loading}
              />
            </div>

            {/* ERP Code */}
            <div className="col-md-4">
              <label className="form-label fw-semibold text-dark small mb-1">
                ERP Code
              </label>

              <input
                type="text"
                name="erpCode"
                className="form-control px-3"
                style={{ height: 42 }}
                placeholder="e.g. ERP-SG-001"
                value={form.erpCode}
                onChange={handleChange}
                maxLength={100}
                disabled={isView || loading}
              />
            </div>

            {/* Status */}
            <div className="col-md-4">
              <label className="form-label fw-semibold text-dark small mb-1">
                Status
              </label>

              <select
                name="status"
                className="form-select px-3"
                style={{ height: 42 }}
                value={form.status}
                onChange={handleChange}
                disabled={isView || loading}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            {/* Description */}
            <div className="col-12">
              <label className="form-label fw-semibold text-dark small mb-1">
                Description
              </label>

              <textarea
                name="description"
                className="form-control p-3"
                rows={3}
                placeholder="Enter sub-group description (optional)"
                value={form.description}
                onChange={handleChange}
                maxLength={500}
                disabled={isView || loading}
              />
            </div>
          </div>
        </form>
      </BaseModal>
    </>
  );
};

export default AddSubCategory;
