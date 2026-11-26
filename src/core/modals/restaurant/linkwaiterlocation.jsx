import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import BaseModal from "../common/baseModal";
import useModal from "../../../routes/modal_root/useModal";
import Loader from "../../../components/loader/Loader";

const LinkWaiterLocation = () => {
  const { close, payload } = useModal();

  const waiters = payload?.waiters || [];
  const locations = payload?.locations || [];

  const [waiterId, setWaiterId] = useState("");
  const [locationId, setLocationId] = useState("");
  const [linkedWaiters, setLinkedWaiters] = useState(payload?.data || []);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLinkedWaiters(payload?.data || []);
  }, [payload?.data]);

  const getWaiterName = (id) => {
    const waiter = waiters.find((item) => Number(item.id) === Number(id));

    return waiter?.waiterName || waiter?.name || "—";
  };

  const getLocationName = (id) => {
    return (
      locations.find((item) => Number(item.id) === Number(id))?.locationName ||
      "—"
    );
  };

  const handleAdd = () => {
    if (!waiterId) {
      toast.error("Please select waiter");
      return;
    }

    if (!locationId) {
      toast.error("Please select location");
      return;
    }

    const duplicate = linkedWaiters.some(
      (item) =>
        Number(item.waiterId) === Number(waiterId) &&
        Number(item.locationId) === Number(locationId),
    );

    if (duplicate) {
      toast.error("This waiter is already linked to this location");
      return;
    }

    setLinkedWaiters((previous) => [
      ...previous,
      {
        id: `${Date.now()}-${waiterId}-${locationId}`,
        waiterId: Number(waiterId),
        locationId: Number(locationId),
      },
    ]);

    setWaiterId("");
    setLocationId("");
  };

  const handleRemove = (id) => {
    setLinkedWaiters((previous) => previous.filter((item) => item.id !== id));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    if (linkedWaiters.length === 0) {
      toast.error("Please add at least one waiter mapping");
      return;
    }

    if (typeof payload?.onSave !== "function") {
      toast.error("Save handler is not configured");
      return;
    }

    try {
      setLoading(true);

      const mappings = linkedWaiters.map((item) => ({
        waiterId: Number(item.waiterId),
        locationId: Number(item.locationId),
      }));

      await payload.onSave(mappings);

      toast.success("Waiter location mapping saved successfully");
      payload?.onSuccess?.();
      close();
    } catch (error) {
      console.error("Waiter location mapping error:", error);
      toast.error("Unable to save waiter location mapping");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {loading && <Loader loading={loading} />}

      <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
        <BaseModal
          title="Link Waiter to Location"
          className="w-100"
          bodyClassName="modal-body p-4"
          footer={
            <>
              <button
                type="button"
                className="btn btn-light border px-3 py-2 fs-13 fw-semibold"
                onClick={close}
                disabled={loading}
              >
                Cancel
              </button>

              <button
                type="submit"
                form="linkWaiterForm"
                className="btn btn-primary px-3 py-2 fs-13 fw-semibold"
                disabled={loading}
              >
                {loading ? "Saving..." : "Save"}
              </button>
            </>
          }
        >
          <div className="new-employee-field">
            <form id="linkWaiterForm" onSubmit={handleSubmit}>
              <div className="row align-items-end">
                <div className="col-md-5 mb-3">
                  <label className="form-label">
                    Waiter <span className="text-danger">*</span>
                  </label>

                  <select
                    className="form-select"
                    value={waiterId}
                    onChange={(e) => setWaiterId(e.target.value)}
                    disabled={loading}
                  >
                    <option value="">Select Waiter</option>

                    {waiters
                      .filter(
                        (item) =>
                          item.status === undefined ||
                          item.status === true ||
                          item.status === 1 ||
                          String(item.status).toLowerCase() === "active",
                      )
                      .map((waiter) => (
                        <option key={waiter.id} value={waiter.id}>
                          {waiter.waiterName || waiter.name}
                          {waiter.waiterCode ? ` (${waiter.waiterCode})` : ""}
                        </option>
                      ))}
                  </select>
                </div>

                <div className="col-md-5 mb-3">
                  <label className="form-label">
                    Location <span className="text-danger">*</span>
                  </label>

                  <select
                    className="form-select"
                    value={locationId}
                    onChange={(e) => setLocationId(e.target.value)}
                    disabled={loading}
                  >
                    <option value="">Select Location</option>

                    {locations
                      .filter(
                        (item) =>
                          item.status === undefined ||
                          item.status === true ||
                          item.status === 1 ||
                          String(item.status).toLowerCase() === "active",
                      )
                      .map((location) => (
                        <option key={location.id} value={location.id}>
                          {location.locationName}
                        </option>
                      ))}
                  </select>
                </div>

                <div className="col-md-2 mb-3">
                  <button
                    type="button"
                    className="btn btn-primary w-100"
                    onClick={handleAdd}
                    disabled={loading}
                  >
                    <i className="ti ti-plus me-1" />
                    {/* Add */}
                  </button>
                </div>
              </div>

              <div className="mt-3">
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <h6 className="mb-0">Linked Waiters</h6>
                  <span className="badge badge-soft-primary">
                    Records: {linkedWaiters.length}
                  </span>
                </div>

                <div className="table-responsive">
                  <table className="table table-bordered table-hover">
                    <thead className="table-light">
                      <tr>
                        <th>Waiter</th>
                        <th>Location</th>
                        <th className="text-center">Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {linkedWaiters.length > 0 ? (
                        linkedWaiters.map((item) => (
                          <tr key={item.id}>
                            <td>{getWaiterName(item.waiterId)}</td>
                            <td>{getLocationName(item.locationId)}</td>
                            <td className="text-center">
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger"
                                title="Remove"
                                onClick={() => handleRemove(item.id)}
                                disabled={loading}
                              >
                                <i className="ti ti-trash" />
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td
                            colSpan="3"
                            className="text-center text-muted py-4"
                          >
                            No waiter linked yet
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </form>
          </div>
        </BaseModal>
      </div>
    </>
  );
};

export default LinkWaiterLocation;
