import BaseModal from "../../common/modal/baseModal";
import useForm from "../../hooks/useForm";

const AddDeduction = () => {
  const { form, handleChange } = useForm({
    initialValues: {
      name: "",
      type: "Percentage",
      value: "",
      ledger: "",
      status: true,
    },
  });

  return (
    <BaseModal
      title="Add Deduction"
      footer={
        <button
          type="submit"
          form="deductionForm"
          className="btn btn-primary fs-13 fw-medium p-2 px-3"
        >
          Save Deduction
        </button>
      }
    >
      <form id="deductionForm">
        <div className="row">

          {/* NAME */}
          <div className="col-lg-12 mb-2">
            <label className="form-label">Deduction Name *</label>
            <input
              name="name"
              className="form-control"
              placeholder="e.g. TDS"
              value={form.name}
              onChange={handleChange}
            />
          </div>

          {/* TYPE */}
          <div className="col-lg-6 mb-2">
            <label className="form-label">Deduction Type</label>
            <select
              name="type"
              className="form-control"
              value={form.type}
              onChange={handleChange}
            >
              <option value="Percentage">Percentage (%)</option>
              <option value="Fixed">Fixed Amount</option>
            </select>
          </div>

          {/* VALUE */}
          <div className="col-lg-6 mb-2">
            <label className="form-label">Default Value</label>
            <input
              type="number"
              name="value"
              className="form-control"
              placeholder="Enter value"
              value={form.value}
              onChange={handleChange}
            />
          </div>

          {/* LEDGER */}
          <div className="col-lg-12 mb-2">
            <label className="form-label">Ledger Account</label>
            <select
              name="ledger"
              className="form-control"
              value={form.ledger}
              onChange={handleChange}
            >
              <option>Select Ledger</option>
            </select>
          </div>

          {/* STATUS */}
          <div className="col-12 mt-3">
            <div className="status-toggle modal-status d-flex justify-content-between align-items-center">
              <span>Status</span>
              <input
                type="checkbox"
                name="status"
                checked={form.status}
                onChange={handleChange}
              />
              <label className="checktoggle" />
            </div>
          </div>

        </div>
      </form>
    </BaseModal>
  );
};

export default AddDeduction;