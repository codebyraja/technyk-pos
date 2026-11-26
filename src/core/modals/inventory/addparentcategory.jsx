import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";

import BaseModal from "../common/baseModal";
import Loader from "../../../components/loader/Loader";
import useModal from "../../../routes/modal_root/useModal";

import { saveMainCategory } from "../../../services/APIs/categoryApi";
import { default_client_id, default_tenant_id } from "../../../environment";

const INITIAL_FORM = {
  mainCategoryCode: "",
  mainCategoryName: "",
  erpCode: "",
  description: "",
  displayOrder: 1,
  status: "Active",
};

const AddParentCategory = () => {
  const { close, payload } = useModal();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);

  const [categoryImage, setCategoryImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [imageBase64, setImageBase64] = useState("");
  const [imageRemoved, setImageRemoved] = useState(false);

  const isEdit =
    payload?.mode === "edit" ||
    Boolean(payload?.data?.mainCategoryId || payload?.data?.id);
  const isView = payload?.mode === "view";

  const tenantId = payload?.tenantId || default_tenant_id;
  const clientId = payload?.clientId || default_client_id;

  // --------------------------------------------------
  // POPULATE EXISTING DATA ON EDIT / VIEW
  // --------------------------------------------------
  useEffect(() => {
    const data = payload?.data;

    if (data) {
      const existingImage =
        data.imagePath ||
        data.ImagePath ||
        data.imageUrl ||
        data.categoryImageUrl ||
        (typeof data.categoryImage === "string" ? data.categoryImage : "");

      setForm({
        mainCategoryCode: data.mainCategoryCode || data.MainCategoryCode || "",
        mainCategoryName:
          data.mainCategoryName ||
          data.MainCategoryName ||
          data.categoryName ||
          "",
        erpCode: data.erpCode || data.ERPCode || "",
        description: data.description || data.Description || "",
        displayOrder: data.displayOrder ?? data.DisplayOrder ?? 1,
        status: data.status || data.Status || "Active",
      });

      setCategoryImage(null);
      setImageRemoved(false);
      setImagePreview(existingImage);
      setImageBase64(existingImage);
    } else {
      setForm(INITIAL_FORM);
      setCategoryImage(null);
      setImagePreview("");
      setImageBase64("");
      setImageRemoved(false);
    }
  }, [payload?.data]);

  // --------------------------------------------------
  // INPUT & IMAGE HANDLERS
  // --------------------------------------------------
  const handleChange = ({ target }) => {
    const { name, value } = target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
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

    setCategoryImage(file);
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

    setCategoryImage(null);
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
  // SUBMIT HANDLER (API Saving + Parent List Refresh)
  // --------------------------------------------------
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isView || loading) return;

    const mainCategoryName = form.mainCategoryName.trim();
    const mainCategoryCode = form.mainCategoryCode.trim();
    const erpCode = form.erpCode.trim();

    if (!mainCategoryName) {
      toast.error("Main group name is required");
      return;
    }

    const existingId = Number(
      payload?.data?.mainCategoryId ?? payload?.data?.id ?? 0,
    );

    // Duplicate validation if list passed in payload
    const duplicate = (payload?.categories || []).some((item) => {
      const itemId = Number(item.mainCategoryId ?? item.id ?? 0);
      const itemName = (
        item.mainCategoryName ||
        item.MainCategoryName ||
        item.categoryName ||
        ""
      )
        .trim()
        .toLowerCase();

      return (
        itemId !== existingId && itemName === mainCategoryName.toLowerCase()
      );
    });

    if (duplicate) {
      toast.error("Main group already exists");
      return;
    }

    setLoading(true);

    try {
      const mainCategoryId = isEdit ? existingId : 0;
      const resolvedImagePath = imageRemoved ? null : imageBase64 || null;

      const apiPayload = {
        mainCategoryId,
        tenantId,
        clientId,
        mainCategoryCode: mainCategoryCode || "",
        mainCategoryName,
        description: form.description.trim() || null,
        imagePath: resolvedImagePath,
        displayOrder: Number(form.displayOrder) || 0,
        erpCode: erpCode || null,
        status: form.status || "Active",
        createdBy: payload?.createdBy ?? null,
      };

      const response = await saveMainCategory(apiPayload);

      if (
        response?.Status === 0 ||
        response?.status === 0 ||
        response?.Success === 0 ||
        response?.success === 0
      ) {
        throw new Error(
          response?.Msg ||
            response?.Message ||
            response?.message ||
            "Unable to save main group",
        );
      }

      toast.success(
        response?.Msg ||
          response?.Message ||
          `Main group ${isEdit ? "updated" : "added"} successfully`,
      );

      await payload?.onSuccess?.({
        ...apiPayload,
        id: response?.Id ?? response?.id ?? mainCategoryId,
        categoryName: mainCategoryName,
        imageUrl: imagePreview,
        categoryImage,
        imageRemoved,
      });

      close();
    } catch (error) {
      console.error("Main group save failed:", error);
      toast.error(error?.message || "Unable to save main group");
    } finally {
      setLoading(false);
    }
  };

  const title = isView
    ? "View Main Group"
    : isEdit
      ? "Edit Main Group"
      : "Add Main Group";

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
                form="parentCategoryForm"
                className="btn btn-primary px-4"
                style={{
                  backgroundColor: "#059669",
                  borderColor: "#059669",
                }}
                disabled={loading}
              >
                {loading
                  ? "Saving..."
                  : isEdit
                    ? "Update Main Group"
                    : "Save Main Group"}
              </button>
            </>
          )
        }
      >
        <form id="parentCategoryForm" onSubmit={handleSubmit}>
          {/* =========================================================
              TOP SECTION: IMAGE UPLOAD & LIVE PREVIEW CARD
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
                title={!isView ? "Click to select image" : "Main Group Image"}
              >
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="Main Group Preview"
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
                  Main Group Image
                </h6>
                <p className="text-muted small mb-1">
                  {categoryImage
                    ? categoryImage.name
                    : imagePreview
                      ? "Current main group image"
                      : "Upload a square image for POS & menu display"}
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
            {/* Main Group Name */}
            <div className="col-md-6">
              <label className="form-label fw-semibold text-dark small mb-1">
                Main Group Name <span className="text-danger">*</span>
              </label>

              <input
                type="text"
                name="mainCategoryName"
                className="form-control px-3"
                style={{ height: 42 }}
                placeholder="e.g. Food, Beverages"
                value={form.mainCategoryName}
                onChange={handleChange}
                maxLength={100}
                required
                disabled={isView || loading}
                autoFocus={!isView}
              />
            </div>

            {/* Main Group Code */}
            <div className="col-md-6">
              <label className="form-label fw-semibold text-dark small mb-1">
                Main Group Code
              </label>

              <input
                type="text"
                name="mainCategoryCode"
                className="form-control px-3"
                style={{ height: 42 }}
                placeholder="e.g. FOOD, BEV"
                value={form.mainCategoryCode}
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
                placeholder="e.g. ERP-MC-001"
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
                placeholder="Enter main group description (optional)"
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

export default AddParentCategory;
