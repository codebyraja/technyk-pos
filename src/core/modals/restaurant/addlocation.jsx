import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import BaseModal from "../common/baseModal";
import useModal from "../../../routes/modal_root/useModal";
import Loader from "../../../components/loader/Loader";
import CommonSelect from "../../../components/select/common-select";

import { saveLocation } from "../../../services/APIs/masterApi";

const INITIAL_FORM = {
  locationName: "",
  locationCode: "",
  erpCode: "",
  locationType: "",
  description: "",
  status: true,
};

const LOCATION_TYPE_OPTIONS = [
  { label: "Dine-In", value: "Dine-In" },
  { label: "Takeaway", value: "Takeaway" },
  { label: "Delivery", value: "Delivery" },
  { label: "Kitchen", value: "Kitchen" },
  { label: "Outdoor", value: "Outdoor" },
  { label: "Bar", value: "Bar" },
];

const getLocationId = (location) =>
  location?.locationId ??
  location?.LocationId ??
  location?.id ??
  location?.Id ??
  0;

const getStatusValue = (status) => {
  if (typeof status === "boolean") return status;

  return ["active", "true", "1"].includes(
    String(status ?? "Active").toLowerCase(),
  );
};

const AddLocation = () => {
  const { close, payload } = useModal();

  const [form, setForm] = useState({ ...INITIAL_FORM });
  const [loading, setLoading] = useState(false);

  const isView = payload?.mode === "view";
  const isEdit = payload?.mode === "edit";

  useEffect(() => {
    const location = payload?.data;

    if (location) {
      setForm({
        locationName:
          location.locationName ?? location.LocationName ?? location.name ?? "",
        locationCode:
          location.locationCode ??
          location.LocationCode ??
          location.alias ??
          "",
        erpCode:
          location.erpCode ?? location.ERPCode ?? location.erp_code ?? "",
        locationType: location.locationType ?? location.LocationType ?? "",
        description: location.description ?? location.Description ?? "",
        status: getStatusValue(location.status ?? location.Status),
      });
    } else {
      setForm({ ...INITIAL_FORM });
    }
  }, [payload?.data, payload?.mode]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleLocationTypeChange = (e) => {
    setForm((previous) => ({
      ...previous,
      locationType: e?.value ?? "",
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isView || loading) return;

    const locationName = form.locationName.trim();
    const locationCode = form.locationCode.trim();

    if (!locationName) {
      toast.error("Location name is required.");
      return;
    }

    if (!locationCode) {
      toast.error("Location code is required.");
      return;
    }

    const locationId = getLocationId(payload?.data);

    if (isEdit && !locationId) {
      toast.error("Invalid location details.");
      return;
    }

    const requestData = {
      LocationId: Number(locationId),
      LocationCode: locationCode,
      LocationName: locationName,
      ERPCode: form.erpCode.trim() || null,
      LocationType: form.locationType || null,
      Description: form.description.trim() || null,
      DisplayOrder: Number(
        payload?.data?.displayOrder ?? payload?.data?.DisplayOrder ?? 0,
      ),
      Status: form.status ? "Active" : "Inactive",
      CreatedBy: null,
    };

    setLoading(true);

    try {
      const response = await saveLocation(requestData);

      const data = response?.data ?? response;

      const success =
        data?.Success === 1 ||
        data?.Success === true ||
        data?.success === 1 ||
        data?.success === true ||
        data?.Status === 1 ||
        data?.Status === true ||
        data?.status === 1 ||
        data?.status === true;

      if (!success) {
        toast.error(
          data?.Message ||
            data?.message ||
            data?.Msg ||
            data?.msg ||
            "Unable to save location.",
        );
        return;
      }

      toast.success(
        data?.Message ||
          data?.message ||
          data?.Msg ||
          data?.msg ||
          `Location ${isEdit ? "updated" : "saved"} successfully.`,
      );

      payload?.onSuccess?.();
      close();
    } catch (error) {
      console.error("Location save failed:", error);
      toast.error(
        error?.message || "Something went wrong while saving location.",
      );
    } finally {
      setLoading(false);
    }
  };

  const title = isView
    ? "View Location"
    : isEdit
      ? "Edit Location"
      : "Add Location";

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
                form="locationForm"
                className="btn btn-primary fs-13 fw-medium px-3"
                disabled={loading}
              >
                {loading
                  ? "Saving..."
                  : isEdit
                    ? "Update Location"
                    : "Save Location"}
              </button>
            </>
          )
        }
      >
        <div className="new-employee-field">
          <form id="locationForm" onSubmit={handleSubmit}>
            <div className="row">
              {/* Location Name */}
              <div className="col-md-6 mb-3">
                <label className="form-label">
                  Location Name <span className="text-danger">*</span>
                </label>

                <input
                  type="text"
                  name="locationName"
                  className="form-control"
                  placeholder="Enter location name"
                  value={form.locationName}
                  onChange={handleChange}
                  maxLength={150}
                  required
                  disabled={isView || loading}
                />
              </div>

              {/* Location Code */}
              <div className="col-md-6 mb-3">
                <label className="form-label">
                  Location Code <span className="text-danger">*</span>
                </label>

                <input
                  type="text"
                  name="locationCode"
                  className="form-control"
                  placeholder="Enter location code"
                  value={form.locationCode}
                  onChange={handleChange}
                  maxLength={30}
                  required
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
                  maxLength={50}
                  disabled={isView || loading}
                />
              </div>

              {/* Location Type */}
              <div className="col-md-6 mb-3">
                <label className="form-label">Location Type</label>

                <CommonSelect
                  value={form.locationType || null}
                  options={LOCATION_TYPE_OPTIONS}
                  placeholder="Select location type"
                  onChange={handleLocationTypeChange}
                  className="w-100"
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
                  placeholder="Enter description"
                  value={form.description}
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
                      Location Status
                    </span>

                    <div className="text-muted fs-12">
                      {form.status ? "Active" : "Inactive"}
                    </div>
                  </div>

                  <div className="d-flex align-items-center">
                    <input
                      id="locationStatus"
                      name="status"
                      type="checkbox"
                      className="check"
                      checked={Boolean(form.status)}
                      onChange={handleChange}
                      disabled={isView || loading}
                    />

                    <label htmlFor="locationStatus" className="checktoggle" />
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

export default AddLocation;
