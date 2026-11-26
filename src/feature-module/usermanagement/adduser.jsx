import React from "react";

import CommonSelect from "../../components/select/common-select";
import FormStickyHeader from "../../components/header/FormStickyHeader";
import FormStickyFooter from "../../components/footer/FormStickyFooter";
import { useAddUserForm } from "../../core/hooks/useUserManagement";

const AddUser = ({ tenantId, clientId, createdBy, mode }) => {
  const {
    form,
    isView,
    isEdit,
    pageTitle,
    isStatusActive,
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
  } = useAddUserForm({ tenantId, clientId, createdBy, propMode: mode });

  return (
    <div className="page-wrapper">
      <form id="addUserForm" onSubmit={handleSubmit}>
        {/* 1. DYNAMIC STICKY HEADER */}
        <FormStickyHeader
          title={pageTitle}
          badgeText="Staff RBAC"
          icon={
            isView
              ? "ti ti-user-check"
              : isEdit
                ? "ti ti-user-edit"
                : "ti ti-user-plus"
          }
          onBack={handleBackToList}
          backLabel="Back"
        />

        {/* 2. SCROLLABLE FORM BODY */}
        <div className="p-3 p-md-4">
          <div className="bg-white border rounded-3 p-3 p-md-4 shadow-xs">
            {/* ROW 1: 4-COLUMN COMPACT FIELDS */}
            <div className="row g-3 pb-3 mb-3 border-bottom">
              <div className="col-xl-3 col-md-6">
                <label className="form-label fw-semibold text-dark fs-12 mb-1">
                  Full Name <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  name="fullName"
                  className="form-control form-control-sm"
                  style={{ height: 38 }}
                  placeholder="Enter full name"
                  value={form.fullName}
                  onChange={handleChange}
                  maxLength={100}
                  disabled={isView || loading}
                />
              </div>

              <div className="col-xl-3 col-md-6">
                <label className="form-label fw-semibold text-dark fs-12 mb-1">
                  User Role <span className="text-danger">*</span>
                </label>
                <CommonSelect
                  value={form.roleId || null}
                  options={roleOptions}
                  placeholder="Select Role"
                  onChange={handleRoleChange}
                  className="w-100"
                  disabled={isView || loading}
                  filter={true}
                />
              </div>

              <div className="col-xl-3 col-md-6">
                <label className="form-label fw-semibold text-dark fs-12 mb-1">
                  Mobile Number <span className="text-danger">*</span>
                </label>
                <input
                  type="tel"
                  name="mobileNumber"
                  className="form-control form-control-sm"
                  style={{ height: 38 }}
                  placeholder="e.g. 9876543210"
                  value={form.mobileNumber}
                  onChange={handleChange}
                  maxLength={15}
                  disabled={isView || loading}
                />
              </div>

              <div className="col-xl-3 col-md-6">
                <label className="form-label fw-semibold text-dark fs-12 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  className="form-control form-control-sm"
                  style={{ height: 38 }}
                  placeholder="rahul@restaurant.com"
                  value={form.email}
                  onChange={handleChange}
                  maxLength={150}
                  disabled={isView || loading}
                />
              </div>

              <div className="col-xl-3 col-md-6">
                <label className="form-label fw-semibold text-dark fs-12 mb-1">
                  Username / Staff ID <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  name="username"
                  className="form-control form-control-sm"
                  style={{ height: 38 }}
                  placeholder="e.g. cashier_01"
                  value={form.username}
                  onChange={handleChange}
                  maxLength={50}
                  autoComplete="off"
                  disabled={isView || loading}
                />
              </div>

              <div className="col-xl-3 col-md-6">
                <label className="form-label fw-semibold text-dark fs-12 mb-1">
                  Password {!isEdit && <span className="text-danger">*</span>}
                </label>
                <div
                  className="input-group input-group-sm"
                  style={{ height: 38 }}
                >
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

              <div className="col-xl-3 col-md-6">
                <label className="form-label fw-semibold text-dark fs-12 mb-1">
                  Quick POS PIN (4-6 Digits)
                </label>
                <div
                  className="input-group input-group-sm"
                  style={{ height: 38 }}
                >
                  <input
                    type={showPin ? "text" : "password"}
                    name="posPin"
                    className="form-control"
                    placeholder="e.g. 1234"
                    maxLength={6}
                    value={form.posPin}
                    onChange={(e) => handlePosPinChange(e.target.value)}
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
              </div>

              {/* Status Switch Column */}
              <div className="col-xl-3 col-md-6">
                <label className="form-label fw-semibold text-dark fs-12 mb-1">
                  Account Status
                </label>
                <div
                  className="d-flex align-items-center justify-content-between border rounded-2 px-3 bg-light-subtle"
                  style={{ height: 38 }}
                >
                  <span
                    className={`fw-semibold fs-12 ${
                      isStatusActive ? "text-success" : "text-danger"
                    }`}
                  >
                    {form.status}
                  </span>

                  <div className="form-check form-switch mb-0">
                    <input
                      className="form-check-input cursor-pointer"
                      type="checkbox"
                      role="switch"
                      checked={isStatusActive}
                      onChange={(e) => handleStatusSwitch(e.target.checked)}
                      disabled={isView || loading}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* ROW 2: BRANCH / OUTLET ACCESS (Left) + ADD PHOTO BOX (Right) */}
            <div className="row g-3 align-items-stretch">
              <div className="col-lg-8">
                <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-2">
                  <div className="d-flex align-items-center gap-2">
                    <h6 className="fw-bold text-dark mb-0 fs-13">
                      Branch / Outlet Access
                    </h6>
                    {!form.isAllOutlets && outlets.length > 0 && (
                      <span className="badge bg-soft-primary text-primary fs-11">
                        {form.assignedOutletIds.length} / {outlets.length}{" "}
                        Selected
                      </span>
                    )}
                  </div>

                  <div className="form-check form-switch mb-0">
                    <input
                      className="form-check-input cursor-pointer"
                      type="checkbox"
                      role="switch"
                      id="petpoojaAllOutletsSwitch"
                      name="isAllOutlets"
                      checked={form.isAllOutlets}
                      onChange={handleChange}
                      disabled={isView || loading}
                    />
                    <label
                      className="form-check-label fw-semibold text-dark fs-12 cursor-pointer"
                      htmlFor="petpoojaAllOutletsSwitch"
                    >
                      Grant Access to All Outlets
                    </label>
                  </div>
                </div>

                {form.isAllOutlets ? (
                  <div className="alert alert-success py-3 px-3 mb-0 fs-12 d-flex align-items-center gap-2">
                    <i className="ti ti-building-store fs-18" />
                    <span>
                      User has unrestricted branch access across{" "}
                      <strong>all current & future outlets</strong>.
                    </span>
                  </div>
                ) : outletsLoading ? (
                  <div className="text-muted fs-12 py-3">
                    Loading branches...
                  </div>
                ) : outlets.length === 0 ? (
                  <div className="text-muted fs-12 bg-light border rounded-2 p-4 text-center">
                    No active outlets found for this client.
                  </div>
                ) : (
                  <div className="border rounded-2 p-3 bg-light-subtle">
                    <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-2">
                      <input
                        type="text"
                        className="form-control form-control-sm bg-white"
                        style={{ maxWidth: 230 }}
                        placeholder="Search branch..."
                        value={outletSearch}
                        onChange={(e) => setOutletSearch(e.target.value)}
                      />

                      {!isView && (
                        <button
                          type="button"
                          className="btn btn-xs btn-outline-primary px-2 py-1 fs-11"
                          onClick={handleSelectAllOutlets}
                        >
                          {form.assignedOutletIds.length === outlets.length
                            ? "Deselect All"
                            : `Select All (${outlets.length})`}
                        </button>
                      )}
                    </div>

                    <div
                      className="row g-2"
                      style={{ maxHeight: 155, overflowY: "auto" }}
                    >
                      {filteredOutlets.map((outlet) => {
                        const isChecked = form.assignedOutletIds.includes(
                          outlet.id,
                        );

                        return (
                          <div className="col-md-4 col-sm-6" key={outlet.id}>
                            <div
                              onClick={() => handleToggleOutlet(outlet.id)}
                              className={`d-flex align-items-center justify-content-between border rounded-2 px-2 py-1 ${
                                isChecked
                                  ? "border-primary bg-soft-primary"
                                  : "bg-white"
                              }`}
                              style={{
                                cursor: isView ? "default" : "pointer",
                                minHeight: 38,
                              }}
                            >
                              <div className="overflow-hidden pe-2">
                                <div className="fw-semibold text-dark fs-12 text-truncate">
                                  {outlet.name}
                                </div>
                                {outlet.code && (
                                  <small className="text-muted fs-10 d-block">
                                    {outlet.code}
                                  </small>
                                )}
                              </div>

                              <input
                                type="checkbox"
                                className="form-check-input m-0 flex-shrink-0"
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

              {/* Right Side: Add Photo Card */}
              <div className="col-lg-4 d-flex flex-column">
                <label className="form-label fw-bold text-dark fs-13 text-center mb-2">
                  Add Photo
                </label>

                <div
                  className="border rounded-2 p-3 d-flex flex-column align-items-center justify-content-center flex-grow-1 bg-white"
                  style={{ minHeight: 155 }}
                >
                  <div
                    onClick={() =>
                      !isView && !loading && fileInputRef.current?.click()
                    }
                    className={`rounded-2 border bg-light-subtle d-flex align-items-center justify-content-center overflow-hidden mb-2 ${
                      !isView ? "cursor-pointer" : ""
                    }`}
                    style={{
                      width: 82,
                      height: 82,
                      borderStyle: imagePreview ? "solid" : "dashed",
                      borderColor: "#cbd5e1",
                    }}
                  >
                    {imagePreview ? (
                      <img
                        src={imagePreview}
                        alt="User"
                        className="w-100 h-100"
                        style={{ objectFit: "cover" }}
                      />
                    ) : (
                      <i className="ti ti-photo-plus fs-26 text-muted" />
                    )}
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
                    <div className="d-flex align-items-center gap-2">
                      <button
                        type="button"
                        className="btn btn-sm btn-white border fw-medium px-3 py-1 fs-12 d-inline-flex align-items-center gap-1"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={loading}
                      >
                        <i className="ti ti-upload fs-13" />
                        <span>
                          {imagePreview ? "Change Image" : "Upload Image"}
                        </span>
                      </button>

                      {imagePreview && (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger px-2 py-1 fs-12"
                          onClick={handleRemoveImage}
                          disabled={loading}
                          title="Remove Photo"
                        >
                          <i className="ti ti-trash fs-13" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3. REUSABLE STICKY FOOTER COMPONENT */}
        <FormStickyFooter
          formId="addUserForm"
          onCancel={handleBackToList}
          saveLabel={isEdit ? "Update" : "Save"}
          loading={loading}
          isView={isView}
        />
      </form>
    </div>
  );
};

export default AddUser;
