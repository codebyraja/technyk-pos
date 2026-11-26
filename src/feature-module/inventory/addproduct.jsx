import React, { useMemo } from "react";

import CommonSelect from "../../components/select/common-select";
import FormStickyHeader from "../../components/header/FormStickyHeader";
import FormStickyFooter from "../../components/footer/FormStickyFooter";
import { useAddItemForm } from "../../core/hooks/useItemMaster";

const DIETARY_OPTIONS = [
  { value: "Veg", label: "Veg", color: "#16a34a", shape: "circle" },
  { value: "Non-Veg", label: "Non-Veg", color: "#dc2626", shape: "triangle" },
  { value: "Egg", label: "Egg", color: "#d97706", shape: "circle" },
];

const STATUS_OPTIONS = [
  { label: "Active", value: "Active" },
  { label: "Inactive", value: "Inactive" },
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

const AddItem = () => {
  const {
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
    hsnList,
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
    gstRateOptions,
    handleSelectChange,
  } = useAddItemForm();


  return (
    <div className="page-wrapper" style={{ backgroundColor: "#f3f4f6" }}>
      <form id="addItemForm" onSubmit={handleSave}>
        {/* 1. DYNAMIC STICKY HEADER */}
        <FormStickyHeader
          title={pageTitle}
          badgeText="Item Master"
          icon="ti ti-package"
          onBack={handleBackToList}
          backLabel="Back"
          rightActions={
            <button
              type="button"
              className="btn btn-sm btn-white border text-dark fw-medium d-inline-flex align-items-center gap-1 px-3"
              style={{ height: 34, borderRadius: 7 }}
              onClick={() => setShowPreview(true)}
            >
              <i className="ti ti-eye fs-14" />
              <span className="d-none d-sm-inline">Quick Summary</span>
            </button>
          }
        />

        {/* 2. FORM BODY */}
        <div className="p-3 p-md-4">
          <div className="bg-white border rounded-3 p-3 p-md-4 shadow-xs">
            {/* TOP ROW: BASIC FIELDS + ITEM IMAGE */}
            <div className="row g-3 align-items-start mb-3">
              <div className="col-lg-9">
                <div className="row">
                  {/* Main Group */}
                  <div className="col-xl-4 col-md-6 mb-3">
                    <label className="form-label fw-semibold">
                      Main Group <span className="text-danger ms-1">*</span>
                    </label>
                    <CommonSelect
                      value={form.mainGroupId || null}
                      options={mainGroupOptions}
                      placeholder={
                        mastersLoading ? "Loading..." : "Select Main Group"
                      }
                      onChange={handleSelectChange("mainGroupId")}
                      className="w-100"
                      disabled={isView || loading || mastersLoading}
                      filter={true}
                    />
                  </div>

                  {/* Group */}
                  <div className="col-xl-4 col-md-6 mb-3">
                    <label className="form-label fw-semibold">
                      Group <span className="text-danger ms-1">*</span>
                    </label>
                    <CommonSelect
                      value={form.groupId || null}
                      options={groupOptions}
                      placeholder="Select Group"
                      onChange={handleSelectChange("groupId")}
                      className="w-100"
                      disabled={
                        isView || loading || !form.mainGroupId || mastersLoading
                      }
                      filter={true}
                    />
                  </div>

                  {/* Sub Group */}
                  <div className="col-xl-4 col-md-6 mb-3">
                    <label className="form-label fw-semibold">Sub Group</label>
                    <CommonSelect
                      value={form.subGroupId || null}
                      options={subGroupOptions}
                      placeholder="Select Sub Group"
                      onChange={handleSelectChange("subGroupId")}
                      className="w-100"
                      disabled={
                        isView || loading || !form.groupId || mastersLoading
                      }
                      filter={true}
                    />
                  </div>

                  {/* Item Name */}
                  <div className="col-xl-8 col-md-6 mb-3">
                    <label
                      htmlFor="itemName"
                      className="form-label fw-semibold"
                    >
                      Item Name <span className="text-danger ms-1">*</span>
                    </label>
                    <input
                      id="itemName"
                      name="itemName"
                      className="form-control"
                      placeholder="Enter Item Name"
                      value={form.itemName}
                      onChange={handleChange}
                      maxLength={150}
                      disabled={isView || loading}
                      required
                    />
                  </div>

                  {/* Item Code */}
                  <div className="col-xl-4 col-md-6 mb-3">
                    <label
                      htmlFor="itemCode"
                      className="form-label fw-semibold"
                    >
                      Item Code
                    </label>
                    <input
                      id="itemCode"
                      name="itemCode"
                      className="form-control"
                      placeholder="e.g. ITM-001"
                      value={form.itemCode}
                      onChange={handleChange}
                      maxLength={50}
                      disabled={isView || loading}
                    />
                  </div>
                </div>
              </div>

              {/* Right 3 Columns: Item Image Upload */}
              <div className="col-lg-3">
                <label className="form-label fw-semibold">Item Image</label>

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
                      height: 132,
                      border: "1.5px dashed #cbd5e1",
                      backgroundColor: "#f8fafc",
                    }}
                  >
                    <div
                      className="d-flex align-items-center justify-content-center rounded-circle mb-1"
                      style={{
                        width: 36,
                        height: 36,
                        backgroundColor: "#ecfdf5",
                        color: "#059669",
                      }}
                    >
                      <i className="ti ti-photo-plus fs-18" />
                    </div>
                    <span className="fw-semibold text-dark small">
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
                    className="border rounded-3 d-flex align-items-center justify-content-between p-2 bg-light"
                    style={{ height: 132 }}
                  >
                    <img
                      src={imagePreview}
                      alt="Item Preview"
                      className="rounded-2 object-fit-cover"
                      style={{ width: 108, height: 108 }}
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

            {/* REMAINING FIELDS */}
            <div className="row">
              <div className="col-xl-6 col-md-6 mb-3">
                <label htmlFor="description" className="form-label fw-semibold">
                  Description
                </label>
                <input
                  id="description"
                  name="description"
                  className="form-control"
                  placeholder="Enter Description"
                  value={form.description}
                  onChange={handleChange}
                  maxLength={250}
                  disabled={isView || loading}
                />
              </div>

              <div className="col-xl-3 col-md-6 mb-3">
                <label htmlFor="code" className="form-label fw-semibold">
                  ERP Code
                </label>
                <input
                  id="code"
                  name="code"
                  className="form-control"
                  placeholder="Enter ERP Code"
                  value={form.code}
                  onChange={handleChange}
                  maxLength={50}
                  disabled={isView || loading}
                />
              </div>

              <div className="col-xl-3 col-md-6 mb-3">
                <label htmlFor="rate" className="form-label fw-semibold">
                  Rate
                </label>
                <div className="input-group">
                  <span className="input-group-text">₹</span>
                  <input
                    id="rate"
                    name="rate"
                    type="number"
                    className="form-control"
                    placeholder="0.00"
                    value={form.rate}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    disabled={isView || loading}
                  />
                </div>
              </div>

              {/* Unit (CommonSelect) */}
              <div className="col-xl-3 col-md-6 mb-3">
                <label className="form-label fw-semibold">
                  Unit <span className="text-danger ms-1">*</span>
                </label>
                <CommonSelect
                  value={form.unitId || null}
                  options={unitOptions}
                  placeholder={mastersLoading ? "Loading..." : "Select Unit"}
                  onChange={handleSelectChange("unitId")}
                  className="w-100"
                  disabled={isView || loading || mastersLoading}
                  filter={true}
                />
              </div>

              {/* GST Rate (CommonSelect) */}
              <div className="col-xl-3 col-md-6 mb-3">
                <label className="form-label fw-semibold">
                  GST Rate <span className="text-danger ms-1">*</span>
                </label>
                <CommonSelect
                  value={form.gstRateId || null}
                  options={gstRateOptions}
                  placeholder={
                    mastersLoading ? "Loading..." : "Select GST Rate"
                  }
                  onChange={handleSelectChange("gstRateId")}
                  className="w-100"
                  disabled={isView || loading || mastersLoading}
                  filter={true}
                />
              </div>

              {/* HSN / SAC (Direct Text Box - Petpooja Style) */}
              <div className="col-xl-3 col-md-6 mb-3">
                <label htmlFor="hsnCode" className="form-label fw-semibold">
                  HSN / SAC Code
                </label>
                <input
                  id="hsnCode"
                  name="hsnCode"
                  type="text"
                  className="form-control"
                  placeholder="e.g. 21069099 or 996331"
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
                  maxLength={12}
                  disabled={isView || loading}
                />
              </div>

              {/*  GST SUPPLY TYPE (Goods / Services) */}
              
              <div className="col-xl-3 col-md-6 mb-3">
                <label className="form-label fw-semibold d-flex align-items-center gap-1">
                  <span className="text-muted">
                    GST Supply Type <span className="text-danger">*</span>
                  </span>
                  <i
                    className="ti ti-info-circle text-muted fs-14"
                    title="Select Goods for food/retail items, or Services for dine-in/catering charges"
                  />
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

              {/* DIETARY (Veg / Non-Veg / Egg) */}
              <div className="col-xl-3 col-md-6 mb-3">
                <label className="form-label fw-semibold d-block">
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

              <div className="col-xl-3 col-md-6 mb-3">
                <label
                  htmlFor="displayOrder"
                  className="form-label fw-semibold"
                >
                  Display Order
                </label>
                <input
                  id="displayOrder"
                  name="displayOrder"
                  type="number"
                  min="0"
                  className="form-control"
                  placeholder="0"
                  value={form.displayOrder}
                  onChange={handleChange}
                  disabled={isView || loading}
                />
              </div>

              {/* Status Switch (Active / Inactive) */}
              <div className="col-xl-3 col-md-6 mb-3">
                <label className="form-label fw-semibold">Status</label>
                <div
                  className="d-flex align-items-center justify-content-between border rounded-2 px-3 bg-light-subtle"
                  style={{ height: 40 }}
                >
                  <span
                    className={`fw-semibold fs-13 ${
                      form.status === "Active" ? "text-success" : "text-danger"
                    }`}
                  >
                    {form.status || "Active"}
                  </span>

                  <div className="form-check form-switch mb-0">
                    <input
                      id="itemStatusSwitch"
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
            </div>

            {/* CHANNEL AVAILABILITY & SETTINGS */}
            <div className="border-top pt-4 mt-2">
              <div className="d-flex align-items-center gap-2 mb-3">
                <span
                  className="rounded-pill"
                  style={{
                    width: 4,
                    height: 16,
                    backgroundColor: "#059669",
                  }}
                />
                <h6
                  className="fw-bold text-dark mb-0"
                  style={{ fontSize: "14px" }}
                >
                  Channel Availability & Settings
                </h6>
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
                        backgroundColor: form[item.name]
                          ? "#f0fdf4"
                          : "#ffffff",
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
        </div>

        {/* 3. DYNAMIC STICKY FOOTER */}
        <FormStickyFooter
          formId="addItemForm"
          onCancel={handleBackToList}
          saveLabel={isEdit ? "Update" : "Save"}
          savingLabel={isEdit ? "Updating..." : "Saving..."}
          loading={loading}
          isView={isView}
          // leftContent={
          //   !isView && (
          //     <button
          //       type="button"
          //       className="btn btn-sm btn-light border text-dark fw-medium d-inline-flex align-items-center gap-1 px-3"
          //       style={{ height: 36, borderRadius: 8 }}
          //       onClick={handleReset}
          //       disabled={loading}
          //     >
          //       <i className="ti ti-refresh fs-14" />
          //       <span>Reset</span>
          //     </button>
          //   )
          // }
        />
      </form>

      {/* PREVIEW MODAL */}
      {showPreview && (
        <div
          className="modal d-block"
          tabIndex="-1"
          role="dialog"
          style={{ backgroundColor: "rgba(0,0,0,0.45)" }}
        >
          <div
            className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable"
            role="document"
          >
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Item Preview</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowPreview(false)}
                  aria-label="Close"
                />
              </div>
              <div className="modal-body">
                <div className="row">
                  {[
                    ["Item Name", form.itemName],
                    ["Item Code", form.itemCode],
                    ["ERP Code", form.code],
                    [
                      "Main Group",
                      mainGroups.find((x) => String(x.id) === form.mainGroupId)
                        ?.name,
                    ],
                    [
                      "Group",
                      groups.find((x) => String(x.id) === form.groupId)?.name,
                    ],
                    [
                      "Sub Group",
                      subGroups.find((x) => String(x.id) === form.subGroupId)
                        ?.name,
                    ],
                    ["GST Supply Type", form.gstSupplyType],
                    ["Dietary", form.dietaryType],
                    ["Description", form.description],
                    ["Status", form.status],
                    ["Rate", form.rate ? `₹ ${form.rate}` : ""],
                    [
                      "Unit",
                      units.find((x) => String(x.id) === form.unitId)?.name,
                    ],
                    [
                      "GST Rate",
                      gstRates.find((x) => String(x.id) === form.gstRateId)
                        ?.name,
                    ],
                    [
                      "HSN / SAC",
                      hsnList.find((x) => String(x.id) === form.hsnId)?.name,
                    ],
                  ].map(([label, value]) => (
                    <div className="col-md-6 mb-3" key={label}>
                      <small className="text-muted d-block">{label}</small>
                      <strong>{value || "—"}</strong>
                    </div>
                  ))}
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-light"
                  onClick={() => setShowPreview(false)}
                >
                  Close Preview
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddItem;
