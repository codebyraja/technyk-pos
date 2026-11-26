import BaseModal from "../../common/modal/baseModal";
import useForm from "../../hooks/useForm";

const AddAccountGroup = () => {
  const { form, handleChange } = useForm({
    initialValues: {
      name: "",
      parentId: "",
      description: "",
      status: true,
    },
  });

  return (
    <BaseModal
      title="Add Account Group"
      footer={
        <button
          type="submit"
          form="accountGroupForm"
          className="btn btn-primary fs-13 fw-medium p-2 px-3"
        >
          Save Group
        </button>
      }
    >
      <form id="accountGroupForm">
        <div className="row">
          {/* GROUP NAME */}
          <div className="col-lg-12 mb-2">
            <label className="form-label">
              Group Name <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              name="name"
              className="form-control"
              placeholder="e.g. Sundry Creditors"
              value={form.name}
              onChange={handleChange}
            />
          </div>
          <div className="col-lg-12 mb-2">
            <label className="form-label">
              Group Alias <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              name="alias"
              className="form-control"
              placeholder="e.g. SC001"
              value={form.alias}
              onChange={handleChange}
            />
          </div>

          {/* PARENT GROUP */}
          <div className="col-lg-12 mb-2">
            <label className="form-label">Parent Group</label>
            <select
              name="parentId"
              className="form-control"
              value={form.parentId}
              onChange={handleChange}
            >
              <option value="">Select Parent Group</option>
              {/* API se bind hoga */}
              <option value="1">Assets</option>
              <option value="2">Liabilities</option>
              <option value="3">Expenses</option>
              <option value="4">Income</option>
            </select>
          </div>

          {/* DESCRIPTION */}
          <div className="col-lg-12 mb-2">
            <label className="form-label">Description</label>
            <textarea
              name="description"
              className="form-control"
              placeholder="Enter group description"
              value={form.description}
              onChange={handleChange}
            />
          </div>

          {/* STATUS */}
          <div className="col-12 mt-3">
            <div className="status-toggle modal-status d-flex justify-content-between align-items-center">
              <span>Status</span>
              <input
                id="grpStatus"
                type="checkbox"
                name="status"
                className="check"
                checked={form.status}
                onChange={handleChange}
              />
              <label htmlFor="grpStatus" className="checktoggle" />
            </div>
          </div>
        </div>
      </form>
    </BaseModal>
  );
};

export default AddAccountGroup;
