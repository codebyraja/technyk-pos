import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import BaseModal from "../common/baseModal";
import useModal from "../../../routes/modal_root/useModal";
import Loader from "../../../components/loader/Loader";

const INITIAL_FORM = {
  billingLocationId: "",
  tableLocationId: "",
  tableId: "",
  paxAllowed: "",
};

const LinkTableLocation = () => {
  const { close, payload } = useModal();

  const [form, setForm] = useState({ ...INITIAL_FORM });
  const [linkedTables, setLinkedTables] = useState([]);
  const [loading, setLoading] = useState(false);

  // Data passed from TableList through modal payload.
  const locations = payload?.locations || [];
  const tables = payload?.tables || [];
  const existingLinks = payload?.data || [];

  useEffect(() => {
    setLinkedTables(existingLinks);
  }, [payload?.data]);

  const getLocationName = (id) =>
    locations.find((location) => Number(location.id) === Number(id))
      ?.locationName || "—";

  const availableTables = useMemo(() => {
    if (!form.tableLocationId) return [];

    return tables.filter(
      (table) =>
        String(table.status).toLowerCase() === "active" &&
        Number(table.locationId) === Number(form.tableLocationId),
    );
  }, [tables, form.tableLocationId]);

  const selectedTable = useMemo(
    () => tables.find((table) => Number(table.id) === Number(form.tableId)),
    [tables, form.tableId],
  );

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
      ...(name === "tableLocationId" ? { tableId: "", paxAllowed: "" } : {}),
    }));
  };

  const handleTableChange = (e) => {
    const tableId = e.target.value;

    const table = tables.find((item) => Number(item.id) === Number(tableId));

    setForm((previous) => ({
      ...previous,
      tableId,
      paxAllowed: table ? String(table.capacity ?? "") : "",
    }));
  };

  const handleAddTable = () => {
    if (!form.billingLocationId) {
      toast.error("Please select Billing Location");
      return;
    }

    if (!form.tableLocationId) {
      toast.error("Please select Table Location");
      return;
    }

    if (!form.tableId) {
      toast.error("Please select Table");
      return;
    }

    if (!form.paxAllowed || Number(form.paxAllowed) <= 0) {
      toast.error("Please enter valid PAX Allowed");
      return;
    }

    const duplicate = linkedTables.some(
      (item) =>
        Number(item.billingLocationId) === Number(form.billingLocationId) &&
        Number(item.tableId) === Number(form.tableId),
    );

    if (duplicate) {
      toast.error("This table is already added for this billing location");
      return;
    }

    if (!selectedTable) {
      toast.error("Selected table not found");
      return;
    }

    const newLink = {
      id: `${Date.now()}-${selectedTable.id}`,
      billingLocationId: Number(form.billingLocationId),
      tableLocationId: Number(form.tableLocationId),
      tableId: Number(selectedTable.id),
      tableName: selectedTable.tableName,
      tableCode: selectedTable.tableCode,
      paxAllowed: Number(form.paxAllowed),
    };

    setLinkedTables((previous) => [...previous, newLink]);

    // Keep billing location selected for adding more tables.
    setForm((previous) => ({
      ...INITIAL_FORM,
      billingLocationId: previous.billingLocationId,
    }));

    toast.success("Table added to mapping");
  };

  const handleRemove = (id) => {
    setLinkedTables((previous) => previous.filter((item) => item.id !== id));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    if (linkedTables.length === 0) {
      toast.error("Please add at least one table");
      return;
    }

    setLoading(true);

    try {
      // Pass mappings to the parent callback.
      // Connect the actual API in onSave when its contract is confirmed.
      if (typeof payload?.onSave !== "function") {
        toast.error("Table mapping save handler is not configured");
        return;
      }

      await payload.onSave(linkedTables);

      toast.success("Table mapping saved successfully");
      payload?.onSuccess?.();
      close();
    } catch (error) {
      console.error("Table mapping save failed:", error);
      toast.error("Unable to save table mapping");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {loading && <Loader loading={loading} />}

      <div className="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable">
        <BaseModal
          title="Link Table to Location"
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
                form="linkTableLocationForm"
                className="btn btn-primary px-3 py-2 fs-13 fw-semibold"
                disabled={loading || linkedTables.length === 0}
              >
                {loading ? "Saving..." : "Save Mapping"}
              </button>
            </>
          }
        >
          <div className="new-employee-field">
            <form id="linkTableLocationForm" onSubmit={handleSubmit}>
              {/* LOCATION SELECTION */}
              <div className="card border mb-3">
                <div className="card-body">
                  <div className="d-flex align-items-center mb-3">
                    <span className="avatar avatar-sm bg-primary-transparent me-2">
                      <i className="ti ti-map-pin fs-18" />
                    </span>
                    <div>
                      <h6 className="mb-0">Location Details</h6>
                      <small className="text-muted">
                        Select billing and physical table locations
                      </small>
                    </div>
                  </div>

                  <div className="row">
                    <div className="col-md-6 mb-2">
                      <label className="form-label fw-medium">
                        Billing Location
                        <span className="text-danger ms-1">*</span>
                      </label>

                      <select
                        name="billingLocationId"
                        className="form-select"
                        value={form.billingLocationId}
                        onChange={handleChange}
                        disabled={loading}
                      >
                        <option value="">Select Billing Location</option>
                        {locations.map((location) => (
                          <option key={location.id} value={location.id}>
                            {location.locationName}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-md-6 mb-2">
                      <label className="form-label fw-medium">
                        Table Location
                        <span className="text-danger ms-1">*</span>
                      </label>

                      <select
                        name="tableLocationId"
                        className="form-select"
                        value={form.tableLocationId}
                        onChange={handleChange}
                        disabled={loading}
                      >
                        <option value="">Select Table Location</option>
                        {locations.map((location) => (
                          <option key={location.id} value={location.id}>
                            {location.locationName}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* TABLE SELECTION */}
              <div className="card border mb-3">
                <div className="card-body">
                  <div className="d-flex align-items-center mb-3">
                    <span className="avatar avatar-sm bg-success-transparent me-2">
                      <i className="ti ti-layout-grid fs-18" />
                    </span>
                    <div>
                      <h6 className="mb-0">Select Table</h6>
                      <small className="text-muted">
                        Choose a table and set its guest capacity
                      </small>
                    </div>
                  </div>

                  <div className="row align-items-end">
                    <div className="col-md-6 mb-2">
                      <label className="form-label fw-medium">
                        Table No. / Description
                        <span className="text-danger ms-1">*</span>
                      </label>

                      <select
                        name="tableId"
                        className="form-select"
                        value={form.tableId}
                        onChange={handleTableChange}
                        disabled={!form.tableLocationId || loading}
                      >
                        <option value="">Select Table</option>
                        {availableTables.map((table) => (
                          <option key={table.id} value={table.id}>
                            {table.tableName} ({table.tableCode})
                          </option>
                        ))}
                      </select>

                      {form.tableLocationId && availableTables.length === 0 && (
                        <small className="text-warning">
                          No active tables available at this location.
                        </small>
                      )}
                    </div>

                    <div className="col-md-3 mb-2">
                      <label className="form-label fw-medium">
                        PAX Allowed
                        <span className="text-danger ms-1">*</span>
                      </label>

                      <input
                        type="number"
                        name="paxAllowed"
                        className="form-control"
                        placeholder="Enter PAX"
                        min="1"
                        value={form.paxAllowed}
                        onChange={handleChange}
                        disabled={!form.tableId || loading}
                      />
                    </div>

                    <div className="col-md-3 mb-2">
                      <button
                        type="button"
                        className="btn btn-primary w-100"
                        onClick={handleAddTable}
                        disabled={loading}
                      >
                        <i className="ti ti-plus me-1" />
                        Add Table
                      </button>
                    </div>
                  </div>

                  {selectedTable && (
                    <div className="alert alert-light border d-flex align-items-center justify-content-between mb-0 mt-2">
                      <div>
                        <small className="text-muted d-block">
                          Selected Table
                        </small>
                        <strong>{selectedTable.tableName}</strong>
                        <small className="text-muted ms-2">
                          {selectedTable.tableCode}
                        </small>
                      </div>
                      <span className="badge badge-soft-primary">
                        Capacity: {selectedTable.capacity} Persons
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* MAPPING LIST */}
              <div className="card border mb-0">
                <div className="card-body">
                  <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
                    <div>
                      <h6 className="mb-1">Linked Tables</h6>
                      <small className="text-muted">
                        Review tables before saving the mapping
                      </small>
                    </div>

                    <span className="badge badge-soft-primary">
                      {linkedTables.length} Records
                    </span>
                  </div>

                  <div className="table-responsive">
                    <table className="table table-hover table-bordered mb-0">
                      <thead className="table-light">
                        <tr>
                          <th>Billing Location</th>
                          <th>Table Location</th>
                          <th>Table No.</th>
                          <th>PAX</th>
                          <th className="text-center">Action</th>
                        </tr>
                      </thead>

                      <tbody>
                        {linkedTables.length > 0 ? (
                          linkedTables.map((item) => (
                            <tr key={item.id}>
                              <td>{getLocationName(item.billingLocationId)}</td>
                              <td>{getLocationName(item.tableLocationId)}</td>
                              <td>
                                <strong>{item.tableName}</strong>
                                <small className="text-muted d-block">
                                  {item.tableCode}
                                </small>
                              </td>
                              <td>{item.paxAllowed} Persons</td>
                              <td className="text-center">
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-danger"
                                  title="Remove table"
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
                            <td colSpan="5" className="text-center py-4">
                              <i className="ti ti-layout-grid-off fs-30 text-muted d-block mb-2" />
                              <span className="text-muted">
                                No tables added yet
                              </span>
                              <small className="text-muted d-block">
                                Select location and table, then click Add Table.
                              </small>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </BaseModal>
      </div>
    </>
  );
};

export default LinkTableLocation;
