import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import BaseModal from "../common/baseModal";
import useModal from "../../../routes/modal_root/useModal";
import Loader from "../../../components/loader/Loader";

import { saveUnit } from "../../../services/APIs/masterApi";
import { default_client_id, default_tenant_id } from "../../../environment";

const INITIAL_FORM = {
  name: "",
  alias: "",
  erpCode: "",
  decimalPlaces: 0,
  description: "",
  status: true,
};

const AddUnit = () => {
  const { close, payload } = useModal();

  const [form, setForm] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);

  const isEdit = payload?.mode === "edit" || Boolean(payload?.data?.id);
  const isView = payload?.mode === "view";

  const tenantId = payload?.tenantId || default_tenant_id;
  const clientId = payload?.clientId || default_client_id;

  console.log("payload?.data", payload?.data);
  // --------------------------------------------------
  // POPULATE DATA ON EDIT / VIEW
  // --------------------------------------------------
  useEffect(() => {
    const unit = payload?.data;

    if (unit) {
      setForm({
        name: unit.name || unit.unitName || "",
        alias: unit.alias || unit.unitSymbol || unit.shortName || "",
        erpCode: unit.erpCode || "",
        decimalPlaces:
          unit.decimalPlaces !== undefined && unit.decimalPlaces !== null
            ? Number(unit.decimalPlaces)
            : 0,
        description: unit.description || "",
        status:
          unit.status === true ||
          unit.status === 1 ||
          String(unit.status).toLowerCase() === "active",
      });
    } else {
      setForm(INITIAL_FORM);
    }
  }, [payload?.data]);

  // --------------------------------------------------
  // INPUT CHANGE HANDLER
  // --------------------------------------------------
  const handleChange = ({ target }) => {
    const { name, value, type, checked } = target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // --------------------------------------------------
  // SUBMIT HANDLER
  // --------------------------------------------------
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isView || loading) return;

    const name = form.name?.trim();
    const alias = form.alias?.trim();

    if (!name) {
      toast.error("Unit name is required");
      return;
    }

    if (!alias) {
      toast.error("Unit short name / symbol is required");
      return;
    }

    const decimalPlaces = Number(form.decimalPlaces);
    if (
      !Number.isInteger(decimalPlaces) ||
      decimalPlaces < 0 ||
      decimalPlaces > 4
    ) {
      toast.error("Decimal places must be between 0 and 4");
      return;
    }

    const existingId = Number(
      payload?.data?.id ?? payload?.data?.unitId ?? payload?.data?.UnitId ?? 0,
    );

    // Duplicate Unit Name / Symbol check
    const existingUnits = payload?.units || [];
    const isDuplicate = existingUnits.some((item) => {
      const itemId = Number(item.id ?? item.unitId ?? item.UnitId ?? 0);
      if (isEdit && itemId === existingId) return false;

      const existingName = (item.name || item.unitName || item.UnitName || "")
        .trim()
        .toLowerCase();
      const existingAlias = (
        item.alias ||
        item.unitSymbol ||
        item.UnitSymbol ||
        ""
      )
        .trim()
        .toLowerCase();

      return (
        existingName === name.toLowerCase() ||
        existingAlias === alias.toLowerCase()
      );
    });

    if (isDuplicate) {
      toast.error("Unit name or short symbol already exists");
      return;
    }

    setLoading(true);

    try {
      const unitId = isEdit ? existingId : 0;
      const existingCode =
        payload?.data?.alias ?? payload?.data?.unitCode ?? "";

      const apiPayload = {
        unitId,
        tenantId,
        clientId,
        unitCode: isEdit ? existingCode : alias.toUpperCase(),
        unitName: name,
        unitSymbol: alias.toUpperCase(),
        decimalPlaces,
        erpCode: form.erpCode?.trim() || null,
        description: form.description?.trim() || null,
        status: form.status ? "Active" : "Inactive",
        createdBy: payload?.createdBy ?? null,
      };

      const response = await saveUnit(apiPayload);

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
            "Unable to save unit",
        );
      }

      toast.success(
        response?.Msg ||
          response?.Message ||
          `Unit ${isEdit ? "updated" : "saved"} successfully`,
      );

      await payload?.onSuccess?.(apiPayload);
      close();
    } catch (error) {
      console.error("Save unit failed:", error);
      toast.error(error?.message || "Something went wrong while saving unit");
    } finally {
      setLoading(false);
    }
  };

  const title = isView ? "View Unit" : isEdit ? "Edit Unit" : "Add Unit";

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
                form="unitForm"
                className="btn btn-primary px-4"
                disabled={loading}
              >
                {loading ? "Saving..." : isEdit ? "Update Unit" : "Save Unit"}
              </button>
            </>
          )
        }
      >
        <form id="unitForm" onSubmit={handleSubmit}>
          <div className="row">
            {/* Unit Name */}
            <div className="col-md-6 mb-3">
              <label className="form-label fw-semibold">
                Unit Name <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                name="name"
                className="form-control"
                placeholder="e.g. Kilogram, Pieces"
                value={form.name}
                onChange={handleChange}
                maxLength={100}
                required
                autoFocus={!isView}
                disabled={isView || loading}
              />
            </div>

            {/* Unit Short Name / Symbol */}
            <div className="col-md-6 mb-3">
              <label className="form-label fw-semibold">
                Short Name / Symbol <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                name="alias"
                className="form-control text-uppercase"
                placeholder="e.g. KG, PCS, LTR"
                value={form.alias}
                onChange={handleChange}
                maxLength={15}
                required
                disabled={isView || loading}
              />
            </div>

            {/* Decimal Places */}
            {/* <div className="col-md-6 mb-3">
              <label className="form-label fw-semibold">
                Decimal Places <span className="text-danger">*</span>
              </label>
              <select
                name="decimalPlaces"
                className="form-select"
                value={form.decimalPlaces}
                onChange={handleChange}
                // disabled={isView || loading}
                disabled
              >
                {[0, 1, 2, 3, 4].map((value) => (
                  <option key={value} value={value}>
                    {value} {value === 1 ? "Decimal" : "Decimals"}
                  </option>
                ))}
              </select>
              <small className="text-muted">
                Quantity precision (e.g. 0 for PCS, 3 for KG/LTR).
              </small>
            </div> */}

            {/* ERP Code */}
            <div className="col-md-6 mb-3">
              <label className="form-label fw-semibold">ERP Code</label>
              <input
                type="text"
                name="erpCode"
                className="form-control"
                placeholder="Enter ERP unit code"
                value={form.erpCode}
                onChange={handleChange}
                maxLength={50}
                disabled={isView || loading}
              />
              <small className="text-muted">
                Optional external ERP mapping code.
              </small>
            </div>

            {/* Description */}
            <div className="col-12 mb-3">
              <label className="form-label fw-semibold">Description</label>
              <textarea
                name="description"
                className="form-control"
                rows={3}
                placeholder="Enter unit description"
                value={form.description}
                onChange={handleChange}
                maxLength={500}
                disabled={isView || loading}
              />
            </div>

            {/* Status */}
            <div className="col-12">
              <div className="d-flex justify-content-between align-items-center border rounded-2 px-3 py-2 bg-light">
                <div>
                  <span className="fw-semibold text-dark d-block">
                    Unit Status
                  </span>
                  <small className="text-muted">
                    {form.status
                      ? "Active and available for items & conversions"
                      : "Inactive (hidden from new items)"}
                  </small>
                </div>

                <div className="form-check form-switch mb-0">
                  <input
                    id="unitStatus"
                    name="status"
                    type="checkbox"
                    role="switch"
                    className="form-check-input cursor-pointer"
                    checked={Boolean(form.status)}
                    onChange={handleChange}
                    disabled={isView || loading}
                  />
                </div>
              </div>
            </div>
          </div>
        </form>
      </BaseModal>
    </>
  );
};

export default AddUnit;
