import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import BaseModal from "../common/baseModal";
import Loader from "../../../components/loader/Loader";
import useModal from "../../../routes/modal_root/useModal";

import { getTaxList, saveHSNSAC } from "../../../services/APIs/masterApi";
import { default_client_id, default_tenant_id } from "../../../environment";

const INITIAL_FORM = {
  HSNId: 0,
  codeType: "HSN",
  hsnCode: "",
  hsnName: "",
  description: "",
  gstRate: "",
  cessRate: "",
  erpCode: "",
  status: "Active",
};

const AddHSNMaster = () => {
  const { close, payload } = useModal();

  const [form, setForm] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);

  const [gstRates, setGstRates] = useState([]);
  const [gstLoading, setGstLoading] = useState(false);

  const isEdit = payload?.mode === "edit";
  const isView = payload?.mode === "view";

  // Load existing data in Edit / View mode
  useEffect(() => {
    const data = payload?.data;
    console.log("data", data);

    if (data) {
      setForm({
        HSNId: data.id,
        codeType: data.codeType || "HSN",
        hsnCode: data.hsnCode || "",
        description: data.description || "",
        gstRate:
          data.gstRate !== undefined && data.gstRate !== null
            ? String(data.gstRate)
            : "",
        cessRate:
          data.cessRate !== undefined && data.cessRate !== null
            ? String(data.cessRate)
            : "",
        erpCode: data.erpCode || "",
        status: data.status || "Active",
      });
    } else {
      setForm(INITIAL_FORM);
    }
  }, [payload?.data]);

  // Form input change
  const handleChange = ({ target }) => {
    const { name, value } = target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isView || loading) return;

    const code = form.hsnCode.trim();
    const description = form.description.trim();
    const gstRate = Number(form.gstRate);

    // Validation
    if (!code) {
      toast.error("Please enter HSN/SAC Code");
      return;
    }

    if (!description) {
      toast.error("Please enter Description");
      return;
    }

    if (form.gstRate === "" || isNaN(gstRate) || gstRate < 0 || gstRate > 100) {
      toast.error("Please select a valid GST Rate");
      return;
    }

    // Duplicate validation
    const duplicate = (payload?.hsnList || []).some((item) => {
      const itemId = item.HSNId ?? item.hsnId ?? item.id;

      return (
        Number(itemId) !==
          Number(payload?.data?.HSNId ?? payload?.data?.hsnId ?? 0) &&
        String(item.HSNCode ?? item.hsnCode ?? "")
          .trim()
          .toLowerCase() === code.toLowerCase() &&
        String(item.HSNType ?? item.hsnType ?? "").toLowerCase() ===
          form.codeType.toLowerCase()
      );
    });

    if (duplicate) {
      toast.error(`${form.codeType} Code already exists`);
      return;
    }

    // GST breakup
    const cgstRate = gstRate / 2;
    const sgstRate = gstRate / 2;
    const igstRate = gstRate;

    // API payload
    const requestData = {
      HSNId: isEdit
        ? Number(payload?.data?.id ?? payload?.data?.hsnId ?? 0)
        : 0,

      TenantId: default_tenant_id,
      ClientId: Number(default_client_id),
      HSNCode: code,
      HSNName: code,
      HSNType: form.codeType,
      Description: description,
      GSTPercentage: gstRate,
      CGSTRate: cgstRate,
      SGSTRate: sgstRate,
      IGSTRate: igstRate,

      ERPCode: form.erpCode.trim() || null,
      Status: form.status,

      CreatedBy: null,
    };

    try {
      setLoading(true);

      const response = await saveHSNSAC(requestData);

      // Handle API response
      const result = response?.data ?? response;

      if (
        result?.Success === 0 ||
        result?.Status === 0 ||
        result?.status === 0
      ) {
        throw new Error(
          result?.Message ||
            result?.Msg ||
            result?.message ||
            "Unable to save HSN/SAC",
        );
      }

      payload?.onSuccess?.(result);

      toast.success(
        isEdit ? "HSN/SAC updated successfully" : "HSN/SAC saved successfully",
      );

      close();
    } catch (error) {
      console.error("Save HSN/SAC Error:", error);

      toast.error(
        error?.response?.data?.Message ||
          error?.response?.data?.message ||
          error?.message ||
          "Something went wrong while saving HSN/SAC",
      );
    } finally {
      setLoading(false);
    }
  };

  const title = isView
    ? "View HSN / SAC Master"
    : isEdit
      ? "Edit HSN / SAC Master"
      : "Add HSN / SAC Master";

  const extractList = (res) => {
    if (Array.isArray(res)) return res;

    return res?.Data || res?.data || res?.Result || res?.result || [];
  };

  const loadGstRates = async () => {
    try {
      setGstLoading(true);

      const response = await getTaxList({
        taxId: 0,
        tenantId: default_tenant_id || null,
        clientId: default_client_id || 0,
        taxType: "",
        status: "Active",
        searchText: "",
        pageNumber: 1,
        pageSize: 500,
      });

      if (response?.Status === 0 || response?.status === 0) {
        throw new Error(
          response?.Msg || response?.Message || "Unable to load GST rates",
        );
      }

      const data = extractList(response);

      const uniqueRates = [
        ...new Map(
          data
            .filter((item) => item.TaxRate != null || item.taxRate != null)
            .map((item) => {
              const rate = Number(item.TaxRate ?? item.taxRate);
              return [rate, rate];
            }),
        ).values(),
      ].sort((a, b) => a - b);

      setGstRates(uniqueRates);
    } catch (error) {
      console.error("GST rates loading failed:", error);
      toast.error("Unable to load GST rates");
      setGstRates([]);
    } finally {
      setGstLoading(false);
    }
  };

  useEffect(() => {
    loadGstRates();
  }, []);

  return (
    <>
      {loading && <Loader loading={loading} />}

      <BaseModal
        title={title}
        size="lg"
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
                form="hsnMasterForm"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading
                  ? "Saving..."
                  : isEdit
                    ? "Update HSN / SAC"
                    : "Save HSN / SAC"}
              </button>
            </>
          )
        }
      >
        <form id="hsnMasterForm" onSubmit={handleSubmit}>
          <div className="row">
            {/* Code Type */}
            <div className="col-md-6 mb-3">
              <label className="form-label">
                Code Type <span className="text-danger">*</span>
              </label>

              <select
                name="codeType"
                className="form-select"
                value={form.codeType}
                onChange={handleChange}
                disabled={isView || loading}
              >
                <option value="HSN">HSN - Goods</option>
                <option value="SAC">SAC - Services</option>
              </select>
            </div>

            {/* HSN / SAC Code */}
            <div className="col-md-6 mb-3">
              <label className="form-label">
                {form.codeType} Code <span className="text-danger">*</span>
              </label>

              <input
                type="text"
                name="hsnCode"
                className="form-control"
                placeholder={`Enter ${form.codeType} code`}
                value={form.hsnCode}
                onChange={handleChange}
                maxLength={8}
                required
                disabled={isView || loading}
                autoFocus={!isView}
              />
            </div>

            {/* GST Rate */}
            <div className="col-md-6 mb-3">
              <label className="form-label">
                GST Rate (%) <span className="text-danger">*</span>
              </label>

              <select
                name="gstRate"
                className="form-select"
                value={form.gstRate}
                onChange={handleChange}
                required
                disabled={isView || loading || gstLoading}
              >
                <option value="">
                  {gstLoading ? "Loading GST Rates..." : "Select GST Rate"}
                </option>

                {gstRates.map((rate) => (
                  <option key={rate} value={String(rate)}>
                    {rate}%
                  </option>
                ))}
              </select>
            </div>

            {/* Cess Rate */}
            <div className="col-md-6 mb-3">
              <label className="form-label">Cess Rate (%)</label>

              <input
                type="number"
                name="cessRate"
                className="form-control"
                placeholder="Enter cess rate"
                value={form.cessRate}
                onChange={handleChange}
                min="0"
                max="100"
                step="0.01"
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
              <label className="form-label">
                Description <span className="text-danger">*</span>
              </label>

              <textarea
                name="description"
                className="form-control"
                rows={3}
                placeholder="Enter HSN / SAC description"
                value={form.description}
                onChange={handleChange}
                maxLength={500}
                required
                disabled={isView || loading}
              />
            </div>
          </div>
        </form>
      </BaseModal>
    </>
  );
};

export default AddHSNMaster;
