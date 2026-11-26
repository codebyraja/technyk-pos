import BaseModal from "../../common/modal/baseModal";
import useForm from "../../hooks/useForm";
import { accountFormSchema } from "../../forms/formSchemas";
import CommonSelect from "../../../components/select/common-select";

const AddAccount = () => {
  const { form, setForm, handleChange } = useForm(accountFormSchema);

  console.log("form", form);

  return (
    <BaseModal
      title="Add Account"
      footer={
        <button
          type="submit"
          form="accountForm"
          className="btn btn-primary fs-13 fw-medium p-2 px-3"
        >
          Save Account
        </button>
      }
    >
      <form id="accountForm">
        <div className="row">
          {/* BASIC INFO */}
          <div className="col-12 mb-3">
            <h6 className="fw-semibold text-primary">Basic Info</h6>
          </div>

          <div className="col-lg-6 mb-2">
            <label className="form-label">
              Account Name<span className="text-danger">*</span>
            </label>
            <input
              type="text"
              name="name"
              className="form-control"
              placeholder="e.g. ABC Traders Pvt Ltd"
              value={form.name}
              onChange={handleChange}
            />
          </div>

          <div className="col-lg-6 mb-2">
            <label className="form-label">Alias</label>
            <input
              type="text"
              name="alias"
              className="form-control"
              placeholder="e.g. ABC"
              value={form.alias}
              onChange={handleChange}
            />
          </div>

          {/* <div className="col-lg-6 mb-2">
            <label className="form-label">
              Account Group<span className="text-danger ms-1">*</span>
            </label>
            <CommonSelect
              className="form-control"
              // options={categories}
              // value={selectedCategory}
              // onChange={(e) => setSelectedCategory(e.value)}
              placeholder="Choose"
              filter={false}
            />
          </div> */}
          {/* TAX */}
          <div className="col-12 mt-3 mb-2">
            <h6 className="fw-semibold text-primary">Tax & Compliance</h6>
          </div>

          <div className="col-lg-6 mb-2">
            <label className="form-label">GST Number</label>
            <input
              type="text"
              name="gst"
              className="form-control"
              placeholder="e.g. 22ABCDE1234F1Z5"
              value={form.gst}
              onChange={handleChange}
            />
          </div>

          <div className="col-lg-6 mb-2">
            <label className="form-label">PAN Number</label>
            <input
              type="text"
              name="pan"
              className="form-control"
              placeholder="e.g. ABCDE1234F"
              value={form.pan}
              onChange={handleChange}
            />
          </div>

          {/* ADDRESS */}
          <div className="col-12 mt-3 mb-2">
            <h6 className="fw-semibold text-primary">Address</h6>
          </div>

          <div className="col-12 mb-2">
            <label className="form-label">Address</label>

            <textarea
              name="address"
              className="form-control"
              placeholder="Address"
              value={form.address}
              onChange={handleChange}
            />
          </div>

          <div className="col-lg-4 mb-2">
            <label className="form-label">City</label>
            <input
              type="text"
              name="city"
              className="form-control"
              placeholder="Enter city name"
              value={form.city}
              onChange={handleChange}
            />
          </div>
          <div className="col-lg-4 mb-2">
            <label className="form-label">State</label>

            <input
              type="text"
              name="state"
              className="form-control"
              placeholder="Enter state name"
              value={form.state}
              onChange={handleChange}
            />
          </div>

          <div className="col-lg-4 mb-2">
            <label className="form-label">Pincode</label>

            <input
              type="text"
              name="pincode"
              className="form-control"
              placeholder="Enter pincode"
              value={form.pincode}
              onChange={handleChange}
            />
          </div>

          {/* CONTACT */}
          <div className="col-12 mt-3 mb-2">
            <h6 className="fw-semibold text-primary">Contact</h6>
          </div>

          <div className="col-lg-6 mb-2">
            <label className="form-label">Mobile</label>
            <input
              type="text"
              name="mobile"
              className="form-control"
              placeholder="e.g. 9876543210"
              value={form.mobile}
              onChange={handleChange}
            />
          </div>

          <div className="col-lg-6 mb-2">
            <label className="form-label">Email</label>
            <input
              type="email"
              name="email"
              className="form-control"
              placeholder="e.g. ram@gmail.com"
              value={form.email}
              onChange={handleChange}
            />
          </div>

          {/* BANK */}
          <div className="col-12 mt-3 mb-2">
            <h6 className="fw-semibold text-primary">Bank Details</h6>
          </div>

          <div className="col-lg-4 mb-2">
            <label className="form-label">Bank Name</label>

            <input
              type="text"
              name="bankName"
              className="form-control"
              placeholder="Enter bank name"
              value={form.bankName}
              onChange={handleChange}
            />
          </div>

          <div className="col-lg-4 mb-2">
            <label className="form-label">Account Number</label>

            <input
              type="text"
              name="accountNo"
              className="form-control"
              placeholder="Enter account number"
              value={form.accountNo}
              onChange={handleChange}
            />
          </div>

          <div className="col-lg-4 mb-2">
            <label className="form-label">IFSC Code</label>

            <input
              type="text"
              name="ifsc"
              className="form-control"
              placeholder="e.g. SBIN0001234"
              value={form.ifsc}
              onChange={handleChange}
            />
          </div>

          {/* ACCOUNTING */}
          {/* <div className="col-12 mt-3 mb-2">
            <h6 className="fw-semibold text-primary">Accounting</h6>
          </div>

          <div className="col-lg-4 mb-2">
            <label className="form-label">Opening Balance</label>

            <input
              type="number"
              name="openingBalance"
              className="form-control"
              placeholder="0.00"
              value={form.openingBalance}
              onChange={handleChange}
            />
          </div>

          <div className="col-lg-4 mb-2">
            <label className="form-label">Balance Type</label>
            <select
              name="drcr"
              className="form-control"
              value={form.drcr}
              onChange={handleChange}
            >
              <option value="Dr">Dr (Debit)</option>
              <option value="Cr">Cr (Credit)</option>
            </select>
          </div>

          <div className="col-lg-4 mb-2">
            <label className="form-label">Credit Days</label>

            <input
              type="number"
              name="creditDays"
              className="form-control"
              placeholder="Enter credit days"
              value={form.creditDays}
              onChange={handleChange}
            />
          </div> */}

          {/* STATUS */}
          <div className="col-12 mt-3">
            <div className="status-toggle modal-status d-flex justify-content-between align-items-center">
              <span>Status</span>
              <input
                id="accStatus"
                type="checkbox"
                name="status"
                className="check"
                checked={form.status}
                onChange={handleChange}
              />
              <label htmlFor="accStatus" className="checktoggle" />
            </div>
          </div>
        </div>
      </form>
    </BaseModal>
  );
};

export default AddAccount;
