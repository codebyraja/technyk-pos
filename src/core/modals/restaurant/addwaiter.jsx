import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import BaseModal from "../common/baseModal";
import useModal from "../../../routes/modal_root/useModal";
import Loader from "../../../components/loader/Loader";
import { api_url } from "../../../environment";

const INITIAL_FORM = {
  waiterName: "",
  mobile: "",
  email: "",
  joiningDate: "",
  erpCode: "",
  description: "",
  status: true,
};

const AddWaiter = () => {
  const { close, payload } = useModal();

  const [form, setForm] = useState({ ...INITIAL_FORM });
  const [loading, setLoading] = useState(false);

  const isEdit = Boolean(payload?.data);
  const isView = payload?.mode === "view";

  useEffect(() => {
    if (payload?.data) {
      const waiter = payload.data;

      setForm({
        waiterName: waiter.waiterName ?? waiter.name ?? "",
        mobile: waiter.mobile ?? "",
        email: waiter.email ?? "",
        joiningDate: waiter.joiningDate
          ? String(waiter.joiningDate).slice(0, 10)
          : "",
        erpCode: waiter.erpCode ?? waiter.erp_code ?? "",
        description: waiter.description ?? "",
        status:
          waiter.status === true ||
          waiter.status === 1 ||
          String(waiter.status).toLowerCase() === "active",
      });
    } else {
      setForm({ ...INITIAL_FORM });
    }
  }, [payload?.data]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isView || loading) return;

    const waiterName = form.waiterName.trim();
    const mobile = form.mobile.trim();
    const email = form.email.trim();

    if (!waiterName) {
      toast.error("Waiter name is required");
      return;
    }

    if (!mobile || !/^[0-9]{10}$/.test(mobile)) {
      toast.error("Enter a valid 10 digit mobile number");
      return;
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Enter a valid email address");
      return;
    }

    if (!payload?.masterType) {
      toast.error("Waiter master type is not configured");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();

      if (isEdit) {
        formData.append("id", payload.data.id);
      }

      // WaiterCode / Code backend will generate automatically.
      formData.append("waiterName", waiterName);
      formData.append("mobile", mobile);
      formData.append("email", email);
      formData.append("joiningDate", form.joiningDate || "");
      formData.append("erpCode", form.erpCode.trim());
      formData.append("description", form.description.trim());
      formData.append("masterType", payload.masterType);
      formData.append("status", Boolean(form.status));

      const response = await fetch(`${api_url}/saveMaster`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok || data.status !== 1) {
        toast.error(data?.msg || "Unable to save waiter");
        return;
      }

      toast.success(
        data.msg || `Waiter ${isEdit ? "updated" : "saved"} successfully`,
      );

      payload?.onSuccess?.();
      close();
    } catch (error) {
      console.error("Waiter save failed:", error);
      toast.error("Something went wrong while saving waiter");
    } finally {
      setLoading(false);
    }
  };

  const title = isView ? "View Waiter" : isEdit ? "Edit Waiter" : "Add Waiter";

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
                form="waiterForm"
                className="btn btn-primary fs-13 fw-medium px-3"
                disabled={loading}
              >
                {loading
                  ? "Saving..."
                  : isEdit
                    ? "Update Waiter"
                    : "Save Waiter"}
              </button>
            </>
          )
        }
      >
        <div className="new-employee-field">
          <form id="waiterForm" onSubmit={handleSubmit}>
            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">
                  Waiter Name <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  name="waiterName"
                  className="form-control"
                  placeholder="Enter waiter name"
                  value={form.waiterName}
                  onChange={handleChange}
                  maxLength={100}
                  required
                  disabled={isView || loading}
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">
                  Mobile <span className="text-danger">*</span>
                </label>
                <input
                  type="tel"
                  name="mobile"
                  className="form-control"
                  placeholder="Enter 10 digit mobile number"
                  value={form.mobile}
                  onChange={handleChange}
                  maxLength={10}
                  required
                  disabled={isView || loading}
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">Email</label>
                <input
                  type="email"
                  name="email"
                  className="form-control"
                  placeholder="Enter email address"
                  value={form.email}
                  onChange={handleChange}
                  maxLength={150}
                  disabled={isView || loading}
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">Joining Date</label>
                <input
                  type="date"
                  name="joiningDate"
                  className="form-control"
                  value={form.joiningDate}
                  onChange={handleChange}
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
                      Waiter Status
                    </span>
                    <div className="text-muted fs-12">
                      {form.status ? "Active" : "Inactive"}
                    </div>
                  </div>

                  <div className="d-flex align-items-center">
                    <input
                      id="waiterStatus"
                      name="status"
                      type="checkbox"
                      className="check"
                      checked={Boolean(form.status)}
                      onChange={handleChange}
                      disabled={isView || loading}
                    />
                    <label htmlFor="waiterStatus" className="checktoggle" />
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

export default AddWaiter;
