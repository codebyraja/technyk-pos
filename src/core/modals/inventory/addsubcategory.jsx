import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import BaseModal from "../common/baseModal";
import Loader from "../../../components/loader/Loader";
import useModal from "../../../routes/modal_root/useModal";

const INITIAL_FORM = {
  subCategoryName: "",
  mainCategoryId: "",
  categoryId: "",
  erpCode: "",
  description: "",
  displayOrder: 1,
  status: "Active",
};

const AddSubCategory = () => {
  const { close, payload } = useModal();

  const [form, setForm] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);

  const isEdit = Boolean(payload?.data);
  const isView = payload?.mode === "view";

  const mainCategories = (payload?.mainCategories || []).filter(
    (item) => String(item.status).toLowerCase() === "active",
  );

  const categories = (payload?.categories || []).filter(
    (item) =>
      String(item.mainCategoryId) === String(form.mainCategoryId) &&
      String(item.status).toLowerCase() === "active",
  );

  useEffect(() => {
    if (payload?.data) {
      setForm({
        subCategoryName: payload.data.subCategoryName || "",
        mainCategoryId: payload.data.mainCategoryId
          ? String(payload.data.mainCategoryId)
          : "",
        categoryId: payload.data.categoryId
          ? String(payload.data.categoryId)
          : "",
        erpCode: payload.data.erpCode || "",
        description: payload.data.description || "",
        displayOrder: payload.data.displayOrder ?? 1,
        status: payload.data.status || "Active",
      });
    } else {
      setForm(INITIAL_FORM);
    }
  }, [payload?.data]);

  const handleChange = ({ target }) => {
    const { name, value } = target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "mainCategoryId" ? { categoryId: "" } : {}),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isView || loading) return;

    const subCategoryName = form.subCategoryName.trim();

    if (!subCategoryName) {
      toast.error("Sub category name is required");
      return;
    }

    if (!form.mainCategoryId) {
      toast.error("Please select main category");
      return;
    }

    if (!form.categoryId) {
      toast.error("Please select category");
      return;
    }

    const duplicate = (payload?.subCategories || []).some(
      (item) =>
        String(item.id) !== String(payload?.data?.id) &&
        String(item.categoryId) === String(form.categoryId) &&
        item.subCategoryName?.trim().toLowerCase() ===
          subCategoryName.toLowerCase(),
    );

    if (duplicate) {
      toast.error("Sub category already exists in this category");
      return;
    }

    setLoading(true);

    try {
      // UI-first implementation. Connect API when contract is ready.
      const subCategory = {
        ...(payload?.data || {}),
        subCategoryName,
        mainCategoryId: Number(form.mainCategoryId),
        categoryId: Number(form.categoryId),
        erpCode: form.erpCode.trim(),
        description: form.description.trim(),
        displayOrder: Number(form.displayOrder) || 1,
        status: form.status,
      };

      payload?.onSuccess?.(subCategory);

      toast.success(
        `Sub category ${isEdit ? "updated" : "added"} successfully`,
      );

      close();
    } catch (error) {
      console.error("Sub category save failed:", error);
      toast.error("Unable to save sub category");
    } finally {
      setLoading(false);
    }
  };

  const title = isView
    ? "View Sub Category"
    : isEdit
      ? "Edit Sub Category"
      : "Add Sub Category";

  return (
    <>
      {loading && <Loader loading={loading} />}

      <BaseModal
        title={title}
        footer={
          isView ? (
            <button type="button" className="btn btn-light" onClick={close}>
              Close
            </button>
          ) : (
            <>
              <button
                type="button"
                className="btn btn-light me-2"
                onClick={close}
                disabled={loading}
              >
                Cancel
              </button>

              <button
                type="submit"
                form="subCategoryForm"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading
                  ? "Saving..."
                  : isEdit
                    ? "Update Sub Category"
                    : "Save Sub Category"}
              </button>
            </>
          )
        }
      >
        <form id="subCategoryForm" onSubmit={handleSubmit}>
          <div className="row">
            {/* Main Category */}
            <div className="col-md-6 mb-3">
              <label className="form-label">
                Main Category <span className="text-danger">*</span>
              </label>

              <select
                name="mainCategoryId"
                className="form-select"
                value={form.mainCategoryId}
                onChange={handleChange}
                required
                disabled={isView || loading}
              >
                <option value="">Select Main Category</option>

                {mainCategories.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.categoryName}
                  </option>
                ))}
              </select>
            </div>

            {/* Category */}
            <div className="col-md-6 mb-3">
              <label className="form-label">
                Category <span className="text-danger">*</span>
              </label>

              <select
                name="categoryId"
                className="form-select"
                value={form.categoryId}
                onChange={handleChange}
                required
                disabled={isView || loading || !form.mainCategoryId}
              >
                <option value="">Select Category</option>

                {categories.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.categoryName}
                  </option>
                ))}
              </select>
            </div>

            {/* Sub Category Name */}
            <div className="col-md-6 mb-3">
              <label className="form-label">
                Sub Category Name <span className="text-danger">*</span>
              </label>

              <input
                type="text"
                name="subCategoryName"
                className="form-control"
                placeholder="Enter sub category name"
                value={form.subCategoryName}
                onChange={handleChange}
                maxLength={100}
                required
                autoFocus={!isView}
                disabled={isView || loading}
              />
            </div>

            {/* ERP Code */}
            <div className="col-md-6 mb-3">
              <label className="form-label">ERP Code</label>

              <input
                type="text"
                name="erpCode"
                className="form-control"
                placeholder="Enter ERP code"
                value={form.erpCode}
                onChange={handleChange}
                maxLength={100}
                disabled={isView || loading}
              />

              <small className="text-muted">
                Used for ERP integration and data synchronization.
              </small>
            </div>

            {/* Display Order */}
            <div className="col-md-6 mb-3">
              <label className="form-label">Display Order</label>

              <input
                type="number"
                name="displayOrder"
                className="form-control"
                min="1"
                value={form.displayOrder}
                onChange={handleChange}
                disabled={isView || loading}
              />
            </div>

            {/* Status */}
            <div className="col-md-6 mb-3">
              <label className="form-label">Status</label>

              <select
                name="status"
                className="form-select"
                value={form.status}
                onChange={handleChange}
                disabled={isView || loading}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            {/* Description */}
            <div className="col-12 mb-3">
              <label className="form-label">Description</label>

              <textarea
                name="description"
                className="form-control"
                rows={3}
                placeholder="Enter sub category description"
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
