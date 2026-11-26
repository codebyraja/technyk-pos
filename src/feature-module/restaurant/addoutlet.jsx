import React from "react";

import CommonFooter from "../../components/footer/commonFooter";
import CommonSelect from "../../components/select/common-select";

import {
  CURRENCY_OPTIONS,
  OUTLET_STATUS_OPTIONS,
  OUTLET_TYPE_OPTIONS,
  TIMEZONE_OPTIONS,
  useAddOutletForm,
} from "../../core/hooks/useOutletMaster";
import FormStickyHeader from "../../components/header/formstickyheader";
import FormStickyFooter from "../../components/footer/formstickyfooter";

const AddOutlet = () => {
  const {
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
  } = useAddOutletForm();

  return (
    <div className="page-wrapper">
      <div className="content">
        {/* STICKY TOP HEADER */}
        <FormStickyHeader
          title={pageTitle}
          breadcrumbs={[
            { label: "Dashboard", path: "/index" },
            { label: "Outlet Master", path: "/outlets" },
            { label: pageTitle },
          ]}
          onBack={handleBackToList}
          rightContent={
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
              onClick={() => setShowPreview(true)}
            >
              <i className="ti ti-eye" />
              <span>Quick Summary</span>
            </button>
          }
        />

        <form id="add-outlet-form" onSubmit={handleSave}>
          <div className="card">
            <div className="card-header d-flex align-items-center justify-content-between flex-wrap gap-2">
              <div className="d-flex align-items-center">
                <div className="avatar avatar-md bg-primary-transparent rounded me-2">
                  <i className="ti ti-building-store fs-20 text-primary" />
                </div>

                <div>
                  <h5 className="card-title mb-0">
                    {isView
                      ? "Outlet Details"
                      : isEdit
                        ? "Update Outlet Configuration"
                        : "Outlet Configuration"}
                  </h5>
                  <small className="text-muted">
                    Enter restaurant outlet details, location and regional
                    settings
                  </small>
                </div>
              </div>
            </div>

            <div className="card-body">
              {/* SECTION 1: BASIC OUTLET DETAILS */}
              <div className="pb-3 mb-4 border-bottom">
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
                    Basic Details & Contact
                  </h6>
                </div>

                <div className="row">
                  <div className="col-xl-3 col-md-6 mb-3">
                    <label
                      htmlFor="outletCode"
                      className="form-label fw-semibold"
                    >
                      Outlet Code <span className="text-danger">*</span>
                    </label>
                    <input
                      id="outletCode"
                      type="text"
                      name="outletCode"
                      className="form-control"
                      placeholder="e.g. OUT-001"
                      value={form.outletCode}
                      onChange={handleChange}
                      maxLength={30}
                      required
                      disabled={loading || isReadOnly}
                    />
                  </div>

                  <div className="col-xl-6 col-md-6 mb-3">
                    <label
                      htmlFor="outletName"
                      className="form-label fw-semibold"
                    >
                      Outlet Name <span className="text-danger">*</span>
                    </label>
                    <input
                      id="outletName"
                      type="text"
                      name="outletName"
                      className="form-control"
                      placeholder="Enter Outlet Name"
                      value={form.outletName}
                      onChange={handleChange}
                      maxLength={150}
                      required
                      disabled={loading || isReadOnly}
                    />
                  </div>

                  <div className="col-xl-3 col-md-6 mb-3">
                    <label htmlFor="erpCode" className="form-label fw-semibold">
                      ERP Code
                    </label>
                    <input
                      id="erpCode"
                      type="text"
                      name="erpCode"
                      className="form-control"
                      placeholder="Enter ERP Code"
                      value={form.erpCode}
                      onChange={handleChange}
                      maxLength={50}
                      disabled={loading || isReadOnly}
                    />
                  </div>

                  {/* <div className="col-xl-3 col-md-6 mb-3">
                    <label className="form-label fw-semibold">
                      Outlet Type
                    </label>
                    <CommonSelect
                      value={form.outletType}
                      options={OUTLET_TYPE_OPTIONS}
                      placeholder="Select Outlet Type"
                      onChange={handleSelectChange("outletType")}
                      disabled={loading || isReadOnly}
                      className="w-100"
                    />
                  </div> */}

                  <div className="col-xl-3 col-md-6 mb-3">
                    <label
                      htmlFor="contactPerson"
                      className="form-label fw-semibold"
                    >
                      Contact Person
                    </label>
                    <input
                      id="contactPerson"
                      type="text"
                      name="contactPerson"
                      className="form-control"
                      placeholder="Enter Contact Person"
                      value={form.contactPerson}
                      onChange={handleChange}
                      maxLength={100}
                      disabled={loading || isReadOnly}
                    />
                  </div>

                  <div className="col-xl-3 col-md-6 mb-3">
                    <label
                      htmlFor="mobileNumber"
                      className="form-label fw-semibold"
                    >
                      Mobile Number <span className="text-danger">*</span>
                    </label>
                    <input
                      id="mobileNumber"
                      type="tel"
                      name="mobileNumber"
                      className="form-control"
                      placeholder="Enter Mobile Number"
                      value={form.mobileNumber}
                      onChange={handleChange}
                      maxLength={15}
                      required
                      disabled={loading || isReadOnly}
                    />
                  </div>

                  <div className="col-xl-3 col-md-6 mb-3">
                    <label htmlFor="email" className="form-label fw-semibold">
                      Email Address
                    </label>
                    <input
                      id="email"
                      type="email"
                      name="email"
                      className="form-control"
                      placeholder="Enter Email Address"
                      value={form.email}
                      onChange={handleChange}
                      maxLength={150}
                      disabled={loading || isReadOnly}
                    />
                  </div>

                  <div className="col-xl-3 col-md-6 mb-3">
                    <label htmlFor="gstin" className="form-label fw-semibold">
                      GSTIN
                    </label>
                    <input
                      id="gstin"
                      type="text"
                      name="gstin"
                      className="form-control text-uppercase"
                      placeholder="15-digit GSTIN"
                      value={form.gstin}
                      onChange={handleChange}
                      maxLength={15}
                      disabled={loading || isReadOnly}
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 2: ADDRESS & LOCATION */}
              <div className="pb-3 mb-4 border-bottom">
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
                    Address & Location Details
                  </h6>
                </div>

                <div className="row">
                  <div className="col-xl-12 mb-3">
                    <label
                      htmlFor="completeAddress"
                      className="form-label fw-semibold"
                    >
                      Complete Address
                    </label>
                    <textarea
                      id="completeAddress"
                      name="completeAddress"
                      className="form-control"
                      rows={2}
                      placeholder="Enter Street, Building, Landmark..."
                      value={form.completeAddress}
                      onChange={handleChange}
                      maxLength={500}
                      disabled={loading || isReadOnly}
                    />
                  </div>

                  <div className="col-xl-3 col-md-6 mb-3">
                    <label htmlFor="country" className="form-label fw-semibold">
                      Country
                    </label>
                    <input
                      id="country"
                      type="text"
                      name="country"
                      className="form-control"
                      value={form.country}
                      onChange={handleChange}
                      maxLength={100}
                      disabled={loading || isReadOnly}
                    />
                  </div>

                  <div className="col-xl-3 col-md-6 mb-3">
                    <label htmlFor="state" className="form-label fw-semibold">
                      State
                    </label>
                    <input
                      id="state"
                      type="text"
                      name="state"
                      className="form-control"
                      placeholder="Enter State"
                      value={form.state}
                      onChange={handleChange}
                      maxLength={100}
                      disabled={loading || isReadOnly}
                    />
                  </div>

                  <div className="col-xl-3 col-md-6 mb-3">
                    <label htmlFor="city" className="form-label fw-semibold">
                      City
                    </label>
                    <input
                      id="city"
                      type="text"
                      name="city"
                      className="form-control"
                      placeholder="Enter City"
                      value={form.city}
                      onChange={handleChange}
                      maxLength={100}
                      disabled={loading || isReadOnly}
                    />
                  </div>

                  <div className="col-xl-3 col-md-6 mb-3">
                    <label htmlFor="pincode" className="form-label fw-semibold">
                      Pincode
                    </label>
                    <input
                      id="pincode"
                      type="text"
                      name="pincode"
                      className="form-control"
                      placeholder="Enter Pincode"
                      value={form.pincode}
                      onChange={handleChange}
                      maxLength={15}
                      disabled={loading || isReadOnly}
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 3: REGIONAL & STATUS SETTINGS */}
              <div>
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
                    Regional & Status Settings
                  </h6>
                </div>

                <div className="row">
                  <div className="col-xl-4 col-md-6 mb-3">
                    <label className="form-label fw-semibold">Time Zone</label>
                    <CommonSelect
                      value={form.timeZone}
                      options={TIMEZONE_OPTIONS}
                      placeholder="Select Time Zone"
                      onChange={handleSelectChange("timeZone")}
                      disabled
                      className="w-100"
                    />
                  </div>

                  <div className="col-xl-4 col-md-6 mb-3">
                    <label className="form-label fw-semibold">Currency</label>
                    <CommonSelect
                      value={form.currencyCode}
                      options={CURRENCY_OPTIONS}
                      placeholder="Select Currency"
                      onChange={handleSelectChange("currencyCode")}
                      disabled
                      className="w-100"
                    />
                  </div>

                  <div className="col-xl-4 col-md-6 mb-3">
                    <label className="form-label fw-semibold">
                      Outlet Status <span className="text-danger">*</span>
                    </label>
                    <CommonSelect
                      value={form.outletStatus}
                      options={OUTLET_STATUS_OPTIONS}
                      placeholder="Select Status"
                      onChange={handleSelectChange("outletStatus")}
                      disabled={loading || isReadOnly}
                      className="w-100"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* STICKY BOTTOM ACTION FOOTER */}
          <FormStickyFooter
            formId="add-outlet-form"
            loading={loading}
            isView={isView}
            isEdit={isEdit}
            saveLabel={isEdit ? "Update Outlet" : "Save Outlet"}
            onReset={handleReset}
            onClose={handleBackToList}
            onCancel={handleBackToList}
          />
        </form>

        {/* QUICK SUMMARY PREVIEW MODAL */}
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
                  <h5 className="modal-title">Outlet Summary Preview</h5>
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
                      ["Outlet Code", form.outletCode],
                      ["Outlet Name", form.outletName],
                      ["ERP Code", form.erpCode],
                      ["Outlet Type", form.outletType],
                      ["Contact Person", form.contactPerson],
                      ["Mobile Number", form.mobileNumber],
                      ["Email Address", form.email],
                      ["GSTIN", form.gstin?.toUpperCase()],
                      ["Complete Address", form.completeAddress],
                      ["City", form.city],
                      ["State", form.state],
                      ["Country", form.country],
                      ["Pincode", form.pincode],
                      ["Time Zone", form.timeZone],
                      ["Currency", form.currencyCode],
                      ["Status", form.outletStatus],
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

      <CommonFooter />
    </div>
  );
};

export default AddOutlet;
