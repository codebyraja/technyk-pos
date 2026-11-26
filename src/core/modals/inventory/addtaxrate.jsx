import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import BaseModal from "../common/baseModal";
import useForm from "../../hooks/useForm";
import { taxRateFormSchema } from "../../forms/formSchemas";
import useModal from "../../../routes/modal_root/useModal";
import Loader from "../../../components/loader/Loader";
import { default_client_id, default_tenant_id } from "../../../environment";
import { saveTax } from "../../../services/APIs/masterApi";

const INITIAL_FORM = {
  name: "",
  taxType: "GST",
  rate: "",
  cgst: 0,
  sgst: 0,
  igst: 0,
  vat: 0,
  cess: 0,
  erpCode: "",
  description: "",
  status: true,
};

const calculateGST = (value) => {
  const rate = Number(value) || 0;

  return {
    cgst: Number((rate / 2).toFixed(2)),
    sgst: Number((rate / 2).toFixed(2)),
    igst: Number(rate.toFixed(2)),
  };
};

const normalizeStatus = (status) =>
  status === true || status === 1 || String(status).toLowerCase() === "active";

const AddTaxRate = () => {
  const { close, payload } = useModal();

  const { form, setForm, handleChange, resetForm } = useForm(taxRateFormSchema);

  const [loading, setLoading] = useState(false);

  const isView = payload?.mode === "view";
  const isEdit =
    !isView &&
    (payload?.mode === "edit" ||
      Boolean(
        payload?.data?.id || payload?.data?.taxId || payload?.data?.TaxId,
      ));

  const isGST = (form.taxType || "GST") === "GST";

  const tenantId = payload?.tenantId || default_tenant_id;
  const clientId = Number(payload?.clientId || default_client_id);

  // --------------------------------------------------
  // POPULATE EXISTING DATA ON EDIT / VIEW
  // --------------------------------------------------
  useEffect(() => {
    if (payload?.data) {
      const tax = payload.data;
      const taxType = String(
        tax.taxType ?? tax.TaxType ?? tax.tax_type ?? "GST",
      ).toUpperCase();

      const resolvedRate =
        tax.rate ?? tax.taxRate ?? tax.TaxRate ?? tax.taxPercentage ?? "";

      setForm({
        ...INITIAL_FORM,
        name: tax.name ?? tax.taxName ?? tax.TaxName ?? "",
        taxType: ["GST", "VAT"].includes(taxType) ? taxType : "GST",
        rate: resolvedRate,
        cgst: tax.cgst ?? tax.cgstRate ?? tax.CGSTRate ?? 0,
        sgst: tax.sgst ?? tax.sgstRate ?? tax.SGSTRate ?? 0,
        igst: tax.igst ?? tax.igstRate ?? tax.IGSTRate ?? 0,
        vat:
          tax.vat ??
          tax.vatRate ??
          tax.vat_rate ??
          (taxType === "VAT" ? Number(resolvedRate) || 0 : 0),
        cess: tax.cess ?? tax.cessRate ?? 0,
        erpCode: tax.erpCode ?? tax.ERPCode ?? tax.erp_code ?? "",
        description: tax.description ?? tax.Description ?? "",
        status: normalizeStatus(tax.status ?? tax.Status ?? true),
      });
    } else {
      resetForm();
      setForm({ ...INITIAL_FORM });
    }
  }, [payload?.data]);

  const handleTaxTypeChange = (e) => {
    const taxType = e.target.value;

    setForm((previous) => {
      const rate = Number(previous.rate) || 0;

      if (taxType === "VAT") {
        return {
          ...previous,
          taxType,
          vat: rate,
          cgst: 0,
          sgst: 0,
          igst: 0,
          cess: 0,
        };
      }

      return {
        ...previous,
        taxType,
        vat: 0,
        ...calculateGST(rate),
      };
    });
  };

  const handleRateChange = (e) => {
    const rate = e.target.value;
    const numericRate = Number(rate) || 0;

    setForm((previous) => {
      if (previous.taxType === "VAT") {
        return {
          ...previous,
          rate,
          vat: numericRate,
          cgst: 0,
          sgst: 0,
          igst: 0,
          cess: 0,
        };
      }

      return {
        ...previous,
        rate,
        ...calculateGST(rate),
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isView || loading) return;

    const name = form.name?.trim() || "";
    const taxType = String(form.taxType || "GST").toUpperCase();
    const rate = Number(form.rate);
    const erpCode = form.erpCode?.trim() || "";
    const cess = form.cess === "" ? 0 : Number(form.cess);

    // Validation
    if (!name) {
      toast.error("Tax name is required");
      return;
    }

    if (!["GST", "VAT"].includes(taxType)) {
      toast.error("Invalid tax type");
      return;
    }

    if (form.rate === "" || !Number.isFinite(rate) || rate < 0 || rate > 100) {
      toast.error("Enter a valid tax rate between 0 and 100");
      return;
    }

    if (
      taxType === "GST" &&
      (!Number.isFinite(cess) || cess < 0 || cess > 100)
    ) {
      toast.error("Enter a valid Cess rate between 0 and 100");
      return;
    }

    const existingId = Number(
      payload?.data?.id ?? payload?.data?.taxId ?? payload?.data?.TaxId ?? 0,
    );

    // Duplicate Tax Name check
    const existingTaxes = payload?.taxes || [];
    const isDuplicate = existingTaxes.some((item) => {
      const itemId = Number(item.id ?? item.taxId ?? item.TaxId ?? 0);
      if (isEdit && itemId === existingId) return false;
      const existingName = (item.name || item.taxName || item.TaxName || "")
        .trim()
        .toLowerCase();
      return existingName === name.toLowerCase();
    });

    if (isDuplicate) {
      toast.error("Tax name already exists");
      return;
    }

    setLoading(true);

    try {
      const calculated =
        taxType === "GST" ? calculateGST(rate) : { cgst: 0, sgst: 0, igst: 0 };

      const existingCode =
        payload?.data?.taxCode ?? payload?.data?.TaxCode ?? "";

      const requestData = {
        TaxId: isEdit ? existingId : 0,
        TenantId: tenantId,
        ClientId: clientId,

        TaxCode: isEdit && existingCode ? existingCode : `TX-${name}`,
        TaxName: name,
        TaxType: taxType,

        TaxRate: rate,
        CGSTRate: calculated.cgst,
        SGSTRate: calculated.sgst,
        IGSTRate: calculated.igst,

        IsInclusive: Boolean(payload?.data?.isInclusive ?? false),
        IsCompound: Boolean(payload?.data?.isCompound ?? false),
        IsITCApplicable: Boolean(payload?.data?.isITCApplicable ?? false),

        Description: form.description?.trim() || null,
        ERPCode: erpCode || null,

        Status: form.status ? "Active" : "Inactive",
        CreatedBy: payload?.createdBy ?? null,
      };

      const response = await saveTax(requestData);
      const data = response?.data ?? response;

      if (
        data?.Status === 0 ||
        data?.status === 0 ||
        data?.Success === 0 ||
        data?.success === 0
      ) {
        toast.error(
          data?.Msg ||
            data?.Message ||
            data?.message ||
            "Unable to save tax rate",
        );
        return;
      }

      toast.success(
        data?.Msg ||
          data?.Message ||
          `Tax rate ${isEdit ? "updated" : "saved"} successfully`,
      );

      await payload?.onSuccess?.();
      close();
    } catch (error) {
      console.error("Tax Rate save failed:", error);
      toast.error(
        error?.message || "Something went wrong while saving tax rate",
      );
    } finally {
      setLoading(false);
    }
  };

  const title = isView
    ? "View Tax Rate"
    : isEdit
      ? "Edit Tax Rate"
      : "Add Tax Rate";

  return (
    <>
      {loading && <Loader loading={loading} />}

      <BaseModal
        title={title}
        onClose={close}
        footer={
          isView ? (
            <button
              type="button"
              className="btn btn-light fs-13 fw-medium px-3"
              onClick={close}
            >
              Close
            </button>
          ) : (
            <>
              <button
                type="button"
                className="btn btn-light fs-13 fw-medium px-3 me-2"
                onClick={close}
                disabled={loading}
              >
                Cancel
              </button>

              <button
                type="submit"
                form="taxRateForm"
                className="btn btn-primary fs-13 fw-medium px-3"
                disabled={loading}
              >
                {loading
                  ? "Saving..."
                  : isEdit
                    ? "Update Tax Rate"
                    : "Save Tax Rate"}
              </button>
            </>
          )
        }
      >
        <div className="new-employee-field">
          <form id="taxRateForm" onSubmit={handleSubmit}>
            <div className="row">
              {/* Tax Name */}
              <div className="col-md-6 mb-3">
                <label className="form-label">
                  Tax Name <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  className="form-control"
                  placeholder="Enter tax name"
                  value={form.name || ""}
                  onChange={handleChange}
                  maxLength={100}
                  required
                  disabled={isView || loading}
                />
              </div>

              {/* Tax Type */}
              <div className="col-md-6 mb-3">
                <label className="form-label">
                  Tax Type <span className="text-danger">*</span>
                </label>
                <select
                  name="taxType"
                  className="form-select"
                  value={form.taxType || "GST"}
                  onChange={handleTaxTypeChange}
                  disabled={isView || loading}
                >
                  <option value="GST">GST</option>
                  <option value="VAT">VAT</option>
                </select>
              </div>

              {/* Tax Rate */}
              <div className="col-md-6 mb-3">
                <label className="form-label">
                  {isGST ? "GST Rate (%)" : "VAT Rate (%)"}
                  <span className="text-danger"> *</span>
                </label>
                <div className="input-group">
                  <input
                    type="number"
                    name="rate"
                    className="form-control"
                    placeholder="Enter tax rate"
                    value={form.rate ?? ""}
                    onChange={handleRateChange}
                    min="0"
                    max="100"
                    step="0.01"
                    required
                    disabled={isView || loading}
                  />
                  <span className="input-group-text">%</span>
                </div>
              </div>

              {/* Cess - GST Only */}
              {isGST && (
                <div className="col-md-6 mb-3">
                  <label className="form-label">Cess (%)</label>
                  <div className="input-group">
                    <input
                      type="number"
                      name="cess"
                      className="form-control"
                      value={form.cess ?? 0}
                      onChange={handleChange}
                      min="0"
                      max="100"
                      step="0.01"
                      disabled={isView || loading}
                    />
                    <span className="input-group-text">%</span>
                  </div>
                </div>
              )}

              {/* GST Breakdown */}
              {isGST && (
                <>
                  <div className="col-md-4 mb-3">
                    <label className="form-label">CGST (%)</label>
                    <input
                      type="number"
                      className="form-control bg-light"
                      value={form.cgst ?? 0}
                      readOnly
                    />
                  </div>

                  <div className="col-md-4 mb-3">
                    <label className="form-label">SGST (%)</label>
                    <input
                      type="number"
                      className="form-control bg-light"
                      value={form.sgst ?? 0}
                      readOnly
                    />
                  </div>

                  <div className="col-md-4 mb-3">
                    <label className="form-label">IGST (%)</label>
                    <input
                      type="number"
                      className="form-control bg-light"
                      value={form.igst ?? 0}
                      readOnly
                    />
                  </div>
                </>
              )}

              {/* ERP Code */}
              <div className="col-12 mb-3">
                <label className="form-label">ERP Code</label>
                <input
                  type="text"
                  name="erpCode"
                  className="form-control"
                  placeholder="Enter ERP code"
                  value={form.erpCode ?? ""}
                  onChange={handleChange}
                  maxLength={50}
                  disabled={isView || loading}
                />
              </div>

              {/* Description */}
              <div className="col-12 mb-3">
                <label className="form-label">Description</label>
                <textarea
                  name="description"
                  className="form-control"
                  rows={2}
                  placeholder="Enter tax description"
                  value={form.description || ""}
                  onChange={handleChange}
                  maxLength={500}
                  disabled={isView || loading}
                />
              </div>

              {/* Status */}
              <div className="col-12 mt-1">
                <div className="status-toggle modal-status d-flex justify-content-between align-items-center">
                  <div>
                    <span className="status-label fw-medium">
                      Tax Rate Status
                    </span>
                    <div className="text-muted fs-12">
                      {form.status ? "Active" : "Inactive"}
                    </div>
                  </div>

                  <div className="d-flex align-items-center">
                    <input
                      id="taxRateStatus"
                      name="status"
                      type="checkbox"
                      className="check"
                      checked={Boolean(form.status)}
                      onChange={handleChange}
                      disabled={isView || loading}
                    />
                    <label htmlFor="taxRateStatus" className="checktoggle" />
                  </div>
                </div>
              </div>
            </div>
          </form>
        </div>
      </BaseModal>
    </>
  );
};

export default AddTaxRate;
