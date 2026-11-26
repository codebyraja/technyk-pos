import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import BaseModal from "../common/baseModal";
import Loader from "../../../components/loader/Loader";
import useModal from "../../../routes/modal_root/useModal";

import {
  getUnitList,
  saveUnitConversion,
} from "../../../services/APIs/masterApi";
import { default_client_id, default_tenant_id } from "../../../environment";

const INITIAL_FORM = {
  fromUnitId: "",
  toUnitId: "",
  conversionFactor: "",
  erpCode: "",
  description: "",
  status: "Active",
};

const extractList = (res) => {
  if (Array.isArray(res)) return res;
  return res?.Data || res?.data || res?.Result || res?.result || [];
};

const AddUnitConversion = () => {
  const { close, payload } = useModal();

  const [form, setForm] = useState(INITIAL_FORM);
  const [units, setUnits] = useState([]);
  const [unitsLoading, setUnitsLoading] = useState(false);
  const [loading, setLoading] = useState(false);

  const isEdit = payload?.mode === "edit";
  const isView = payload?.mode === "view";

  const tenantId = payload?.tenantId || default_tenant_id;
  const clientId = payload?.clientId || default_client_id;

  // --------------------------------------------------
  // LOAD ACTIVE UNITS FROM MASTER API
  // --------------------------------------------------
  const fetchUnits = useCallback(async () => {
    try {
      setUnitsLoading(true);
      const response = await getUnitList({
        unitId: 0,
        tenantId,
        clientId,
        status: "Active",
        searchText: "",
        pageNumber: 1,
        pageSize: 500,
      });

      const list = extractList(response).map((u) => ({
        id: u.UnitId ?? u.unitId ?? u.id,
        name: u.UnitName ?? u.unitName ?? "",
        symbol: u.UnitSymbol ?? u.unitSymbol ?? "",
      }));

      setUnits(list);
    } catch (error) {
      console.error("Failed to load units:", error);
      toast.error("Unable to load unit list.");
    } finally {
      setUnitsLoading(false);
    }
  }, [tenantId, clientId]);

  useEffect(() => {
    fetchUnits();
  }, [fetchUnits]);

  // --------------------------------------------------
  // POPULATE EXISTING DATA IN EDIT / VIEW MODE
  // --------------------------------------------------
  useEffect(() => {
    const data = payload?.data;

    if (data) {
      setForm({
        fromUnitId: data.fromUnitId ? String(data.fromUnitId) : "",
        toUnitId: data.toUnitId ? String(data.toUnitId) : "",
        conversionFactor:
          data.conversionFactor !== undefined && data.conversionFactor !== null
            ? String(data.conversionFactor)
            : "",
        erpCode: data.erpCode || "",
        description: data.description || "",
        status: data.status || "Active",
      });
    } else {
      setForm(INITIAL_FORM);
    }
  }, [payload?.data]);

  // --------------------------------------------------
  // INPUT CHANGE HANDLER
  // --------------------------------------------------
  const handleChange = ({ target }) => {
    const { name, value } = target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Live Formula Preview Helper
  const formulaPreview = useMemo(() => {
    const fromUnit = units.find(
      (u) => String(u.id) === String(form.fromUnitId),
    );
    const toUnit = units.find((u) => String(u.id) === String(form.toUnitId));
    const factor = Number(form.conversionFactor);

    if (!fromUnit || !toUnit || !Number.isFinite(factor) || factor <= 0) {
      return null;
    }

    const fromLabel = fromUnit.symbol || fromUnit.name;
    const toLabel = toUnit.symbol || toUnit.name;

    return `1 ${fromLabel} = ${factor.toLocaleString("en-IN", {
      maximumFractionDigits: 6,
    })} ${toLabel}`;
  }, [units, form.fromUnitId, form.toUnitId, form.conversionFactor]);

  // --------------------------------------------------
  // SUBMIT HANDLER (Matches UnitConversionSaveRequestDto)
  // --------------------------------------------------
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isView || loading) return;

    const fromUnitId = Number(form.fromUnitId);
    const toUnitId = Number(form.toUnitId);
    const conversionFactor = Number(form.conversionFactor);

    if (!fromUnitId) {
      toast.error("Please select From Unit");
      return;
    }

    if (!toUnitId) {
      toast.error("Please select To Unit");
      return;
    }

    if (fromUnitId === toUnitId) {
      toast.error("From Unit and To Unit cannot be the same");
      return;
    }

    if (
      form.conversionFactor === "" ||
      !Number.isFinite(conversionFactor) ||
      conversionFactor <= 0
    ) {
      toast.error("Conversion Factor must be greater than 0");
      return;
    }

    setLoading(true);

    try {
      const apiPayload = {
        unitConversionId: isEdit ? Number(payload?.data?.id || 0) : 0,
        tenantId,
        clientId,
        fromUnitId,
        toUnitId,
        conversionFactor,
        description: form.description.trim() || null,
        erpCode: form.erpCode.trim() || null,
        status: form.status || "Active",
        createdBy: payload?.createdBy ?? null,
      };

      const response = await saveUnitConversion(apiPayload);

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
            "Unable to save unit conversion.",
        );
      }

      toast.success(
        response?.Msg ||
          response?.Message ||
          `Unit conversion ${isEdit ? "updated" : "saved"} successfully`,
      );

      payload?.onSuccess?.();
      close();
    } catch (error) {
      console.error("Save Unit Conversion Error:", error);
      toast.error(error?.message || "Failed to save unit conversion.");
    } finally {
      setLoading(false);
    }
  };

  const title = isView
    ? "View Unit Conversion"
    : isEdit
      ? "Edit Unit Conversion"
      : "Add Unit Conversion";

  return (
    <>
      {loading && <Loader loading={loading} />}

      <BaseModal
        title={title}
        size="lg"
        footer={
          isView ? (
            <button
              type="button"
              className="btn btn-light px-4"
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
                form="unitConversionForm"
                className="btn btn-primary px-4"
                disabled={loading}
              >
                {loading
                  ? "Saving..."
                  : isEdit
                    ? "Update Conversion"
                    : "Save Conversion"}
              </button>
            </>
          )
        }
      >
        <form id="unitConversionForm" onSubmit={handleSubmit}>
          <div className="row">
            {/* From Unit */}
            <div className="col-md-6 mb-3">
              <label className="form-label fw-semibold">
                From Unit <span className="text-danger">*</span>
              </label>

              <select
                name="fromUnitId"
                className="form-select"
                value={form.fromUnitId}
                onChange={handleChange}
                required
                disabled={isView || loading || unitsLoading}
              >
                <option value="">
                  {unitsLoading ? "Loading units..." : "Select From Unit"}
                </option>
                {units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.symbol ? `${u.name} (${u.symbol})` : u.name}
                  </option>
                ))}
              </select>
            </div>

            {/* To Unit */}
            <div className="col-md-6 mb-3">
              <label className="form-label fw-semibold">
                To Unit <span className="text-danger">*</span>
              </label>

              <select
                name="toUnitId"
                className="form-select"
                value={form.toUnitId}
                onChange={handleChange}
                required
                disabled={isView || loading || unitsLoading}
              >
                <option value="">
                  {unitsLoading ? "Loading units..." : "Select To Unit"}
                </option>
                {units.map((u) => (
                  <option
                    key={u.id}
                    value={u.id}
                    disabled={String(u.id) === String(form.fromUnitId)}
                  >
                    {u.symbol ? `${u.name} (${u.symbol})` : u.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Conversion Factor */}
            <div className="col-md-6 mb-3">
              <label className="form-label fw-semibold">
                Conversion Factor <span className="text-danger">*</span>
              </label>

              <input
                type="number"
                name="conversionFactor"
                className="form-control"
                placeholder="e.g. 1000 or 0.001"
                value={form.conversionFactor}
                onChange={handleChange}
                min="0.000001"
                step="0.000001"
                required
                disabled={isView || loading}
              />

              <small className="text-muted">
                Supports up to 6 decimal places (e.g. 1 KG = 1000 GM).
              </small>
            </div>

            {/* ERP Code */}
            <div className="col-md-6 mb-3">
              <label className="form-label fw-semibold">ERP Code</label>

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
            </div>

            {/* Live Conversion Formula Preview Banner */}
            {formulaPreview && (
              <div className="col-12 mb-3">
                <div
                  className="d-flex align-items-center gap-2 px-3 py-2 rounded-2 border"
                  style={{
                    backgroundColor: "#ecfdf5",
                    borderColor: "#a7f3d0",
                    color: "#065f46",
                  }}
                >
                  <i className="ti ti-arrows-exchange fs-18" />
                  <span className="small fw-semibold">
                    Conversion Formula: <strong>{formulaPreview}</strong>
                  </span>
                </div>
              </div>
            )}

            {/* Status */}
            <div className="col-md-6 mb-3">
              <label className="form-label fw-semibold">Status</label>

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
            <div className="col-12 mb-2">
              <label className="form-label fw-semibold">Description</label>

              <textarea
                name="description"
                className="form-control"
                rows={3}
                placeholder="Enter optional notes about this conversion"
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

export default AddUnitConversion;
