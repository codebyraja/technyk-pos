import React from "react";

import CommonSelect from "../../../../components/select/common-select";
import { useAddItemForm } from "../../../../core/hooks/useItemMaster";

const DIETARY_OPTIONS = [
  { value: "Veg", label: "Veg", color: "#16a34a", shape: "circle" },
  { value: "Non-Veg", label: "Non-Veg", color: "#dc2626", shape: "triangle" },
  { value: "Egg", label: "Egg", color: "#d97706", shape: "circle" },
];

const DietaryIcon = ({ color, shape }) => (
  <span
    className="d-inline-flex align-items-center justify-content-center flex-shrink-0"
    style={{
      width: 14,
      height: 14,
      border: `1.5px solid ${color}`,
      borderRadius: 3,
      backgroundColor: "#ffffff",
    }}
  >
    {shape === "triangle" ? (
      <span
        style={{
          width: 0,
          height: 0,
          borderLeft: "4px solid transparent",
          borderRight: "4px solid transparent",
          borderBottom: `7px solid ${color}`,
        }}
      />
    ) : (
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: "50%",
          backgroundColor: color,
        }}
      />
    )}
  </span>
);

const MenuAddItem = () => {
  const {
    form,
    isEdit,
    isView,
    fileInputRef,
    imagePreview,
    loading,
    mastersLoading,
    mainGroupOptions,
    groupOptions,
    subGroupOptions,
    unitOptions,
    gstRateOptions,
    handleChange,
    handleSelectChange,
    handleImageSelect,
    handleRemoveImage,
    handleSave,
    handleReset,
    handleBackToList,
  } = useAddItemForm({ redirectPath: "/menu-management/items" });

  return (
    <div className="bg-white border rounded-3 overflow-hidden">
      {/* =========================================================
          TOP FORM HEADER BAR (Inside Menu Management Tab Area)
      ========================================================= */}
      <div
        className="d-flex flex-wrap align-items-center justify-content-between gap-3 px-4 py-3 border-bottom"
        style={{ backgroundColor: "#f8fafc" }}
      >
        <div className="d-flex align-items-center gap-3">
          <div
            className="d-flex align-items-center justify-content-center rounded-2"
            style={{
              width: 38,
              height: 38,
              backgroundColor: "#ecfdf5",
              color: "#059669",
            }}
          >
            <i
              className={`ti ${isView ? "ti-eye" : isEdit ? "ti-edit" : "ti-plus"} fs-18`}
            />
          </div>
          <div>
            <h5 className="fw-bold text-dark mb-0" style={{ fontSize: "16px" }}>
              {isView
                ? "View Menu Item"
                : isEdit
                  ? "Edit Menu Item"
                  : "Add New Menu Item"}
            </h5>
            <span className="text-muted" style={{ fontSize: "12.5px" }}>
              Configure item details, dish image, category mapping & POS
              visibility
            </span>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-white border fw-medium d-inline-flex align-items-center gap-2 px-3"
          style={{ height: 38, fontSize: "13px" }}
          onClick={handleBackToList}
        >
          <i className="ti ti-arrow-left fs-15" />
          <span>Back to Items</span>
        </button>
      </div>

      {/* =========================================================
          SINGLE UNIFIED FORM BODY
      ========================================================= */}
      <form onSubmit={handleSave}>
        <div className="p-4">
          {/* SECTION 1: BASIC DETAILS + ITEM IMAGE */}
          <div className="pb-4 mb-4 border-bottom">
            <div className="d-flex align-items-center gap-2 mb-3">
              <span
                className="rounded-pill"
                style={{ width: 4, height: 16, backgroundColor: "#059669" }}
              />
              <h6
                className="fw-bold text-dark mb-0"
                style={{ fontSize: "14px" }}
              >
                Basic Details & Item Image
              </h6>
            </div>

            <div className="row g-3 align-items-start">
              {/* Left 9 Columns: Form Inputs */}
              <div className="col-lg-9">
                <div className="row g-3">
                  <div className="col-md-5">
                    <label className="form-label fw-semibold text-dark small mb-1">
                      Item Name <span className="text-danger">*</span>
                    </label>
                    <input
                      className="form-control px-3"
                      style={{ height: 40, fontSize: "13.5px" }}
                      name="itemName"
                      value={form.itemName}
                      onChange={handleChange}
                      placeholder="e.g. Cold Coffee"
                      maxLength={150}
                      disabled={isView || loading}
                    />
                  </div>

                  <div className="col-md-3">
                    <label className="form-label fw-semibold text-dark small mb-1">
                      Item Code
                    </label>
                    <input
                      className="form-control px-3"
                      style={{ height: 40, fontSize: "13.5px" }}
                      name="itemCode"
                      value={form.itemCode}
                      onChange={handleChange}
                      placeholder="e.g. ITM-001"
                      maxLength={50}
                      disabled={isView || loading}
                    />
                  </div>

                  <div className="col-md-4">
                    <label className="form-label fw-semibold text-dark small mb-1">
                      Unit <span className="text-danger">*</span>
                    </label>
                    <CommonSelect
                      value={form.unitId || null}
                      options={unitOptions}
                      placeholder={
                        mastersLoading ? "Loading..." : "Select Unit"
                      }
                      onChange={handleSelectChange("unitId")}
                      className="w-100"
                      disabled={isView || loading || mastersLoading}
                      filter={true}
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label fw-semibold text-dark small mb-1">
                      Description
                    </label>
                    <input
                      type="text"
                      className="form-control px-3"
                      style={{ height: 40, fontSize: "13.5px" }}
                      name="description"
                      value={form.description}
                      onChange={handleChange}
                      placeholder="Short description shown on POS or online menu (optional)"
                      maxLength={500}
                      disabled={isView || loading}
                    />
                  </div>
                </div>
              </div>

              {/* Right 3 Columns: Compact Image Upload Box */}
              <div className="col-lg-3">
                <label className="form-label fw-semibold text-dark small mb-1">
                  Item Image
                </label>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png, image/jpeg, image/webp"
                  className="d-none"
                  onChange={handleImageSelect}
                  disabled={isView || loading}
                />

                {!imagePreview ? (
                  <div
                    onClick={() => !isView && fileInputRef.current?.click()}
                    className={`d-flex flex-column align-items-center justify-content-center text-center rounded-3 p-3 ${
                      !isView ? "cursor-pointer" : ""
                    }`}
                    style={{
                      height: 112,
                      border: "1.5px dashed #cbd5e1",
                      backgroundColor: "#f8fafc",
                      transition: "all 0.2s ease",
                    }}
                  >
                    <div
                      className="d-flex align-items-center justify-content-center rounded-circle mb-1"
                      style={{
                        width: 34,
                        height: 34,
                        backgroundColor: "#ecfdf5",
                        color: "#059669",
                      }}
                    >
                      <i className="ti ti-photo-plus fs-18" />
                    </div>
                    <span
                      className="fw-semibold text-dark"
                      style={{ fontSize: "12.5px" }}
                    >
                      {isView ? "No image uploaded" : "Click to upload image"}
                    </span>
                    {!isView && (
                      <small
                        className="text-muted"
                        style={{ fontSize: "11px" }}
                      >
                        PNG, JPG or WEBP (Max 2MB)
                      </small>
                    )}
                  </div>
                ) : (
                  <div
                    className="position-relative border rounded-3 overflow-hidden d-flex align-items-center justify-content-between p-2 bg-light"
                    style={{ height: 112 }}
                  >
                    <img
                      src={imagePreview}
                      alt="Item Preview"
                      className="rounded-2 object-fit-cover"
                      style={{ width: 92, height: 92 }}
                    />

                    {!isView && (
                      <div className="d-flex flex-column gap-2 px-2 flex-grow-1">
                        <button
                          type="button"
                          className="btn btn-sm btn-white border fw-medium w-100"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={loading}
                        >
                          <i className="ti ti-upload me-1" />
                          Change
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger fw-medium w-100"
                          onClick={handleRemoveImage}
                          disabled={loading}
                        >
                          <i className="ti ti-trash me-1" />
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* SECTION 2: MENU CLASSIFICATION & DIETARY */}
          <div className="pb-4 mb-4 border-bottom">
            <div className="d-flex align-items-center gap-2 mb-3">
              <span
                className="rounded-pill"
                style={{ width: 4, height: 16, backgroundColor: "#059669" }}
              />
              <h6
                className="fw-bold text-dark mb-0"
                style={{ fontSize: "14px" }}
              >
                Menu Classification & Dietary
              </h6>
            </div>

            <div className="row g-3">
              <div className="col-md-6 col-xl-3">
                <label className="form-label fw-semibold text-dark small mb-1">
                  Main Category <span className="text-danger">*</span>
                </label>
                <CommonSelect
                  value={form.mainGroupId || null}
                  options={mainGroupOptions}
                  placeholder={
                    mastersLoading ? "Loading..." : "Select Main Category"
                  }
                  onChange={handleSelectChange("mainGroupId")}
                  className="w-100"
                  disabled={isView || loading || mastersLoading}
                  filter={true}
                />
              </div>

              <div className="col-md-6 col-xl-3">
                <label className="form-label fw-semibold text-dark small mb-1">
                  Category <span className="text-danger">*</span>
                </label>
                <CommonSelect
                  value={form.groupId || null}
                  options={groupOptions}
                  placeholder="Select Category"
                  onChange={handleSelectChange("groupId")}
                  className="w-100"
                  disabled={
                    isView || loading || !form.mainGroupId || mastersLoading
                  }
                  filter={true}
                />
              </div>

              <div className="col-md-6 col-xl-3">
                <label className="form-label fw-semibold text-dark small mb-1">
                  Group
                </label>
                <CommonSelect
                  value={form.subGroupId || null}
                  options={subGroupOptions}
                  placeholder="Select Group"
                  onChange={handleSelectChange("subGroupId")}
                  className="w-100"
                  disabled={
                    isView || loading || !form.groupId || mastersLoading
                  }
                  filter={true}
                />
              </div>

              <div className="col-md-6 col-xl-3">
                <label className="form-label fw-semibold text-dark small mb-1">
                  Display Order
                </label>
                <input
                  type="number"
                  min="0"
                  className="form-control px-3"
                  style={{ height: 40, fontSize: "13.5px" }}
                  name="displayOrder"
                  value={form.displayOrder}
                  onChange={handleChange}
                  placeholder="0"
                  disabled={isView || loading}
                />
              </div>

              {/* Dietary (Veg / Non-Veg / Egg) */}
              <div className="col-md-6 col-xl-3">
                <label className="form-label fw-semibold text-dark small mb-1">
                  Dietary
                </label>
                <div
                  className="d-flex align-items-center justify-content-between gap-2 border rounded-2 px-3 bg-light-subtle"
                  style={{ height: 40 }}
                >
                  {DIETARY_OPTIONS.map((opt) => (
                    <label
                      key={opt.value}
                      className={`form-check mb-0 d-inline-flex align-items-center gap-2 ${
                        !isView ? "cursor-pointer" : ""
                      }`}
                    >
                      <input
                        type="radio"
                        className="form-check-input mt-0 cursor-pointer"
                        name="dietaryType"
                        value={opt.value}
                        checked={form.dietaryType === opt.value}
                        onChange={handleChange}
                        disabled={isView || loading}
                      />
                      <DietaryIcon color={opt.color} shape={opt.shape} />
                      <span className="form-check-label fw-medium text-dark fs-13">
                        {opt.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Clean GST Supply Type */}
              <div className="col-md-6 col-xl-3">
                <label className="form-label fw-semibold d-flex align-items-center gap-1">
                  GST Supply Type <span className="text-danger">*</span>
                </label>

                <div className="d-flex align-items-center gap-2">
                  {[
                    {
                      value: "Goods",
                      label: "Goods",
                      icon: "ti ti-box",
                    },
                    {
                      value: "Services",
                      label: "Services",
                      icon: "ti ti-concierge",
                    },
                  ].map((opt) => {
                    const isSelected = form.gstSupplyType === opt.value;
                    return (
                      <label
                        key={opt.value}
                        className={`d-flex align-items-center justify-content-center gap-2 border rounded-2 px-3 flex-grow-1 mb-0 ${
                          !isView ? "cursor-pointer" : ""
                        }`}
                        style={{
                          height: 40,
                          backgroundColor: isSelected ? "#ecfdf5" : "#ffffff",
                          borderColor: isSelected ? "#059669" : "#dee2e6",
                          transition: "all 0.15s ease",
                        }}
                      >
                        <input
                          type="radio"
                          className="form-check-input m-0 cursor-pointer"
                          name="gstSupplyType"
                          value={opt.value}
                          checked={isSelected}
                          onChange={handleChange}
                          disabled={isView || loading}
                        />
                        <i
                          className={`${opt.icon} fs-15 ${
                            isSelected ? "text-success" : "text-muted"
                          }`}
                        />
                        <span
                          className={`fs-13 ${
                            isSelected
                              ? "fw-semibold text-dark"
                              : "fw-medium text-secondary"
                          }`}
                        >
                          {opt.label}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 3: TAX & COST DETAILS */}
          <div className="pb-4 mb-4 border-bottom">
            <div className="d-flex align-items-center gap-2 mb-3">
              <span
                className="rounded-pill"
                style={{ width: 4, height: 16, backgroundColor: "#059669" }}
              />
              <h6
                className="fw-bold text-dark mb-0"
                style={{ fontSize: "14px" }}
              >
                Tax & Cost Details
              </h6>
            </div>

            <div className="row g-3">
              <div className="col-md-6 col-xl-3">
                <label className="form-label fw-semibold text-dark small mb-1">
                  Tax Slab <span className="text-danger">*</span>
                </label>
                <CommonSelect
                  value={form.gstRateId || null}
                  options={gstRateOptions}
                  placeholder={mastersLoading ? "Loading..." : "Select Tax"}
                  onChange={handleSelectChange("gstRateId")}
                  className="w-100"
                  disabled={isView || loading || mastersLoading}
                  filter={true}
                />
              </div>

              <div className="col-md-6 col-xl-3">
                <label className="form-label fw-semibold text-dark small mb-1">
                  HSN / SAC Code
                </label>
                <input
                  type="text"
                  className="form-control px-3"
                  style={{ height: 40, fontSize: "13.5px" }}
                  name="hsnCode"
                  value={form.hsnCode}
                  onChange={(e) => {
                    const cleanVal = e.target.value.replace(
                      /[^a-zA-Z0-9]/g,
                      "",
                    );
                    handleChange({
                      target: {
                        name: "hsnCode",
                        value: cleanVal,
                        type: "text",
                      },
                    });
                  }}
                  placeholder="e.g. 21069099"
                  maxLength={12}
                  disabled={isView || loading}
                />
              </div>

              <div className="col-md-6 col-xl-3">
                <label className="form-label fw-semibold text-dark small mb-1">
                  Purchase Cost (₹)
                </label>
                <div className="input-group" style={{ height: 40 }}>
                  <span className="input-group-text bg-light text-muted px-3">
                    ₹
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className="form-control px-3"
                    style={{ height: 40, fontSize: "13.5px" }}
                    name="rate"
                    value={form.rate}
                    onChange={handleChange}
                    placeholder="0.00"
                    disabled={isView || loading}
                  />
                </div>
              </div>

              <div className="col-md-6 col-xl-3">
                <label className="form-label fw-semibold text-dark small mb-1">
                  ERP Code
                </label>
                <input
                  className="form-control px-3"
                  style={{ height: 40, fontSize: "13.5px" }}
                  name="code"
                  value={form.code}
                  onChange={handleChange}
                  placeholder="Optional ERP reference"
                  maxLength={50}
                  disabled={isView || loading}
                />
              </div>
            </div>
          </div>

          {/* SECTION 4: AVAILABILITY & STATUS */}
          <div>
            <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
              <div className="d-flex align-items-center gap-2">
                <span
                  className="rounded-pill"
                  style={{ width: 4, height: 16, backgroundColor: "#059669" }}
                />
                <h6
                  className="fw-bold text-dark mb-0"
                  style={{ fontSize: "14px" }}
                >
                  Channel Availability & Settings
                </h6>
              </div>

              {/* Status Toggle Switch */}
              <div className="d-flex align-items-center gap-2 bg-light-subtle border rounded-2 px-3 py-1">
                <span className="small fw-semibold text-muted">Status:</span>
                <span
                  className={`fw-semibold fs-12 ${
                    form.status === "Active" ? "text-success" : "text-danger"
                  }`}
                >
                  {form.status || "Active"}
                </span>
                <div className="form-check form-switch mb-0 ms-1">
                  <input
                    className="form-check-input cursor-pointer"
                    type="checkbox"
                    role="switch"
                    checked={form.status === "Active"}
                    onChange={(e) =>
                      handleChange({
                        target: {
                          name: "status",
                          value: e.target.checked ? "Active" : "Inactive",
                          type: "text",
                        },
                      })
                    }
                    disabled={isView || loading}
                  />
                </div>
              </div>
            </div>

            <div className="row g-3">
              {[
                {
                  name: "isInventoryItem",
                  label: "Track Inventory",
                  desc: "Maintain stock balance",
                },
                {
                  name: "isModifierApplicable",
                  label: "Allow Addons / Modifiers",
                  desc: "Enable extra toppings/options",
                },
                {
                  name: "isAvailablePOS",
                  label: "POS Billing",
                  desc: "Visible on counter terminal",
                },
                {
                  name: "isAvailableOnline",
                  label: "Online Ordering",
                  desc: "Visible on QR / web menu",
                },
              ].map((item) => (
                <div className="col-md-6 col-xl-3" key={item.name}>
                  <label
                    className={`d-flex align-items-center justify-content-between border rounded-2 px-3 py-2 h-100 ${
                      !isView ? "cursor-pointer" : ""
                    }`}
                    style={{
                      backgroundColor: form[item.name] ? "#f0fdf4" : "#ffffff",
                      borderColor: form[item.name] ? "#86efac" : "#e2e8f0",
                    }}
                  >
                    <div className="pe-2">
                      <span
                        className="fw-semibold text-dark d-block"
                        style={{ fontSize: "13px" }}
                      >
                        {item.label}
                      </span>
                      <small
                        className="text-muted"
                        style={{ fontSize: "11.5px" }}
                      >
                        {item.desc}
                      </small>
                    </div>
                    <div className="form-check form-switch mb-0">
                      <input
                        className="form-check-input cursor-pointer"
                        type="checkbox"
                        role="switch"
                        name={item.name}
                        checked={form[item.name]}
                        onChange={handleChange}
                        disabled={isView || loading}
                      />
                    </div>
                  </label>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* =========================================================
            ORIGINAL INLINE FOOTER ACTION BAR
        ========================================================= */}
        <div
          className="d-flex flex-wrap align-items-center justify-content-between gap-3 px-4 py-3 border-top"
          style={{ backgroundColor: "#f8fafc" }}
        >
          {!isView ? (
            <button
              type="button"
              className="btn btn-white border fw-medium d-inline-flex align-items-center gap-2 px-3"
              style={{ height: 40 }}
              onClick={handleReset}
              disabled={loading}
            >
              <i className="ti ti-refresh fs-15" />
              <span>Reset Form</span>
            </button>
          ) : (
            <div />
          )}

          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              className="btn btn-white border fw-medium px-4"
              style={{ height: 40 }}
              onClick={handleBackToList}
            >
              {isView ? "Close" : "Cancel"}
            </button>

            {!isView && (
              <button
                type="submit"
                className="btn btn-primary fw-semibold d-inline-flex align-items-center gap-2 px-4 shadow-sm"
                style={{
                  height: 40,
                  backgroundColor: "#059669",
                  borderColor: "#059669",
                }}
                disabled={loading}
              >
                <i className="ti ti-device-floppy fs-16" />
                <span>
                  {loading
                    ? isEdit
                      ? "Updating..."
                      : "Saving..."
                    : isEdit
                      ? "Update Item"
                      : "Save Item"}
                </span>
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
};

export default MenuAddItem;
