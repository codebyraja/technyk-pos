import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import BaseModal from "../common/baseModal";
import useModal from "../../../routes/modal_root/useModal";
import Loader from "../../../components/loader/Loader";

import { saveCounter } from "../../../services/APIs/masterApi";

const INITIAL_FORM = {
  counterCode: "",
  counterName: "",
  erpCode: "",
  deviceName: "",
  description: "",
  status: true,
};

const AddCounter = () => {
  const { close, payload } = useModal();

  const [form, setForm] = useState({ ...INITIAL_FORM });
  const [loading, setLoading] = useState(false);

  const isView = payload?.mode === "view";
  const isEdit = payload?.mode === "edit";

  useEffect(() => {
    const counter = payload?.data;

    if (counter) {
      const status =
        counter.status ??
        counter.Status ??
        counter.counterStatus ??
        counter.CounterStatus;

      setForm({
        counterCode: counter.counterCode ?? counter.CounterCode ?? "",
        counterName: counter.counterName ?? counter.CounterName ?? "",
        erpCode: counter.erpCode ?? counter.ERPCode ?? "",
        deviceName: counter.deviceName ?? counter.DeviceName ?? "",
        description: counter.description ?? counter.Description ?? "",
        status:
          status === true ||
          status === 1 ||
          String(status).toLowerCase() === "active",
      });
    } else {
      setForm({ ...INITIAL_FORM });
    }
  }, [payload?.data]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isView || loading) return;

    if (!form.counterCode.trim()) {
      toast.error("Counter code is required");
      return;
    }

    if (!form.counterName.trim()) {
      toast.error("Counter name is required");
      return;
    }

    setLoading(true);

    try {
      const requestData = {
        CounterId: isEdit
          ? Number(
              payload?.data?.counterId ??
                payload?.data?.CounterId ??
                payload?.data?.id ??
                0,
            )
          : 0,

        CounterCode: form.counterCode.trim(),
        CounterName: form.counterName.trim(),
        ERPCode: form.erpCode.trim() || null,
        DeviceName: form.deviceName.trim() || null,
        Description: form.description.trim() || null,
        CounterStatus: form.status ? "Active" : "Inactive",
        CreatedBy: null,
      };

      const response = await saveCounter(requestData);

      const result = response?.data ?? response;

      console.log("result", result);

      if (result?.status === 0) {
        toast.error(result?.msg || "Unable to save counter");
        return;
      }

      toast.success(
        result?.msg || `Counter ${isEdit ? "updated" : "saved"} successfully`,
      );

      payload?.onSuccess?.();
      close();
    } catch (error) {
      console.error("Counter save failed:", error);

      toast.error(
        error?.response?.data?.message ||
          error?.response?.data?.Message ||
          "Something went wrong while saving counter",
      );
    } finally {
      setLoading(false);
    }
  };

  const title = isView
    ? "View Counter"
    : isEdit
      ? "Edit Counter"
      : "Add Counter";

  return (
    <>
      {loading && <Loader loading={loading} />}

      <BaseModal
        title={title}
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
                form="counterForm"
                className="btn btn-primary fs-13 fw-medium px-3"
                disabled={loading}
              >
                {loading
                  ? "Saving..."
                  : isEdit
                    ? "Update Counter"
                    : "Save Counter"}
              </button>
            </>
          )
        }
      >
        <div className="new-employee-field">
          <form id="counterForm" onSubmit={handleSubmit}>
            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">
                  Counter Name <span className="text-danger">*</span>
                </label>

                <input
                  type="text"
                  name="counterName"
                  className="form-control"
                  placeholder="Enter counter name"
                  value={form.counterName}
                  onChange={handleChange}
                  maxLength={150}
                  required
                  disabled={isView || loading}
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">
                  Counter Code <span className="text-danger">*</span>
                </label>

                <input
                  type="text"
                  name="counterCode"
                  className="form-control"
                  placeholder="e.g. POS001"
                  value={form.counterCode}
                  onChange={handleChange}
                  maxLength={30}
                  required
                  disabled={isView || loading}
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">ERP Code</label>

                <input
                  type="text"
                  name="erpCode"
                  className="form-control"
                  placeholder="Enter ERP code"
                  value={form.erpCode}
                  onChange={handleChange}
                  maxLength={50}
                  disabled={isView || loading}
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">Device Name</label>

                <input
                  type="text"
                  name="deviceName"
                  className="form-control"
                  placeholder="e.g. POS-TERMINAL-01"
                  value={form.deviceName}
                  onChange={handleChange}
                  maxLength={150}
                  disabled={isView || loading}
                />
              </div>

              <div className="col-12 mb-3">
                <label className="form-label">Description</label>

                <textarea
                  name="description"
                  className="form-control"
                  rows={2}
                  placeholder="Enter description"
                  value={form.description}
                  onChange={handleChange}
                  maxLength={500}
                  disabled={isView || loading}
                />
              </div>

              <div className="col-12 mt-1">
                <div className="status-toggle modal-status d-flex justify-content-between align-items-center">
                  <div>
                    <span className="status-label fw-medium">
                      Counter Status
                    </span>

                    <div className="text-muted fs-12">
                      {form.status ? "Active" : "Inactive"}
                    </div>
                  </div>

                  <div className="d-flex align-items-center">
                    <input
                      id="counterStatus"
                      name="status"
                      type="checkbox"
                      className="check"
                      checked={Boolean(form.status)}
                      onChange={handleChange}
                      disabled={isView || loading}
                    />

                    <label htmlFor="counterStatus" className="checktoggle" />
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

export default AddCounter;
