import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";

import BaseModal from "../common/baseModal";
import useModal from "../../../routes/modal_root/useModal";
import Loader from "../../../components/loader/Loader";

import {
  getLocationList,
  saveTable,
  saveTableLocationMapping,
  getTableLocationMapping,
} from "../../../services/APIs/masterApi";

import CommonSelect from "../../../components/select/common-select";

const INITIAL_FORM = {
  tableNo: "",
  alias: "",
  locationId: "",
  seatingCapacity: "",
  displayOrder: "0",
  erpCode: "",
  description: "",
  status: true,
};

// API response se list safely nikalna
const getResponseList = (response) => {
  if (Array.isArray(response)) return response;

  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.Data)) return response.Data;

  if (Array.isArray(response?.data?.data)) {
    return response.data.data;
  }

  if (Array.isArray(response?.data?.Data)) {
    return response.data.Data;
  }

  return [];
};

// API response se success check karna
const isApiSuccess = (response) => {
  const result =
    response?.Status ??
    response?.status ??
    response?.Success ??
    response?.success;

  // Agar API status return nahi karti, exception-based response maanenge
  if (result === undefined || result === null) {
    return true;
  }

  return Number(result) === 1 || result === true;
};

// TableId response se extract karna
const getSavedTableId = (response) => {
  return Number(
    response?.TableId ??
      response?.tableId ??
      response?.Data?.TableId ??
      response?.Data?.tableId ??
      response?.data?.TableId ??
      response?.data?.tableId ??
      response?.data?.data?.TableId ??
      response?.data?.data?.tableId ??
      0,
  );
};

// Existing status ko boolean mein convert karna
const getStatusValue = (status) => {
  if (status === true || status === 1) return true;
  if (status === false || status === 0) return false;

  return String(status ?? "Active").toLowerCase() === "active";
};

const AddTable = () => {
  const { close, payload } = useModal();

  const [form, setForm] = useState(INITIAL_FORM);

  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);

  const [locations, setLocations] = useState([]);

  const isEdit = payload?.mode === "edit";
  const isView = payload?.mode === "view";

  const tableId = Number(
    payload?.data?.tableId ?? payload?.data?.TableId ?? payload?.data?.id ?? 0,
  );

  // -----------------------------------------
  // Load active locations
  // -----------------------------------------

  const fetchLocations = useCallback(async () => {
    try {
      setLocationLoading(true);

      const response = await getLocationList({
        Search: "",
        Status: "Active",
      });

      const locationList = getResponseList(response);

      const formattedLocations = locationList
        .filter(
          (item) =>
            String(item.Status ?? item.status ?? "Active").toLowerCase() ===
            "active",
        )
        .map((item) => ({
          label: item.LocationName ?? item.locationName ?? "",
          value: String(item.LocationId ?? item.locationId ?? ""),
        }))
        .filter((item) => item.value && item.label);

      setLocations(formattedLocations);
    } catch (error) {
      console.error("Get Location List Error:", error);

      setLocations([]);

      toast.error(
        error?.response?.data?.Message ||
          error?.response?.data?.message ||
          "Unable to load locations",
      );
    } finally {
      setLocationLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLocations();
  }, [fetchLocations]);

  // -----------------------------------------
  // Load table data in Edit / View mode
  // -----------------------------------------

  useEffect(() => {
    if (payload?.data) {
      const table = payload.data;

      setForm({
        tableNo:
          table.tableCode ??
          table.TableCode ??
          table.tableNo ??
          table.TableNo ??
          "",

        alias:
          table.tableName ??
          table.TableName ??
          table.alias ??
          table.Alias ??
          "",

        locationId: "",

        seatingCapacity: String(
          table.seatingCapacity ?? table.SeatingCapacity ?? table.Capacity ?? "",
        ),
        erpCode: table.erpCode ?? table.ERPCode ?? "",
        displayOrder: String(table.displayOrder ?? table.DisplayOrder ?? 0),

        description: table.description ?? table.Description ?? "",

        status: getStatusValue(table.status ?? table.Status),
      });
    } else {
      setForm({ ...INITIAL_FORM });
    }
  }, [payload?.data]);

  // -----------------------------------------
  // Load existing table-location mapping
  // -----------------------------------------

  useEffect(() => {
    const loadTableLocation = async () => {
      if (!isEdit && !isView) {
        setForm((previous) => ({
          ...previous,
          locationId: "",
        }));
        return;
      }

      if (!tableId) return;

      try {
        const response = await getTableLocationMapping({
          LocationId: null,
          Search: null,
          Status: "Active",
        });

        const mappings = getResponseList(response);

        const activeMapping = mappings.find((item) => {
          const mappingTableId = Number(
            item.TableId ?? item.tableId ?? item.TableID ?? 0,
          );

          const mappingStatus =
            item.Status ??
            item.status ??
            item.MappingStatus ??
            item.mappingStatus;

          const isActive =
            mappingStatus === undefined ||
            mappingStatus === null ||
            mappingStatus === "" ||
            mappingStatus === true ||
            mappingStatus === 1 ||
            String(mappingStatus).toLowerCase() === "active";

          return mappingTableId === tableId && isActive;
        });

        if (activeMapping) {
          const locationId =
            activeMapping.LocationId ?? activeMapping.locationId;

          setForm((previous) => ({
            ...previous,
            locationId: locationId ? String(locationId) : "",
          }));
        }
      } catch (error) {
        console.error("Get Table Location Mapping Error:", error);
      }
    };

    loadTableLocation();
  }, [tableId, isEdit, isView]);

  // -----------------------------------------
  // Common input change handler
  // -----------------------------------------

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // -----------------------------------------
  // Save / Update Table
  // -----------------------------------------

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isView || loading) return;

    const tableNo = form.tableNo.trim();
    const alias = form.alias.trim();

    // Table number validation
    if (!tableNo) {
      toast.error("Table number is required");
      return;
    }

    // Location validation
    if (!form.locationId) {
      toast.error("Please select a location");
      return;
    }

    // Seating Capacity validation
    const seatingCapacity = Number(form.seatingCapacity);

    if (
      !form.seatingCapacity ||
      !Number.isInteger(seatingCapacity) ||
      seatingCapacity <= 0
    ) {
      toast.error("Seating Capacity must be a positive whole number.");
      return;
    }

    // Display Order validation
    const displayOrder = Number(form.displayOrder);

    if (
      form.displayOrder === "" ||
      !Number.isInteger(displayOrder) ||
      displayOrder < 0
    ) {
      toast.error("Display Order must be zero or a positive whole number.");
      return;
    }

    setLoading(true);

    try {
      const requestData = {
        TableId: isEdit ? tableId : 0,

        TableCode: tableNo,
        TableName: alias || tableNo,

        SeatingCapacity: seatingCapacity,
        ERPCode: form.erpCode.trim() || null,

        Description: form.description.trim() || null,

        DisplayOrder: displayOrder,

        Status: form.status ? "Active" : "Inactive",

        CreatedBy: null,
      };

      // Save Table Master
      const response = await saveTable(requestData);

      if (!isApiSuccess(response)) {
        toast.error(
          response?.Message ||
            response?.message ||
            response?.Msg ||
            response?.msg ||
            "Unable to save table",
        );
        return;
      }

      // Saved TableId
      const savedTableId = isEdit ? tableId : getSavedTableId(response);

      if (!savedTableId) {
        toast.error("Table saved, but TableId was not returned by API.");
        return;
      }

      // Save Table-Location Mapping separately
      try {
        // const mappingResponse = await saveTableLocationMapping({
        //   TableMapId: 0,
        //   LocationId: Number(form.locationId),
        //   TableId: savedTableId,
        //   Status: "Active",
        //   CreatedBy: null,
        // });
        // if (!isApiSuccess(mappingResponse)) {
        //   toast.error(
        //     mappingResponse?.Message ||
        //       mappingResponse?.message ||
        //       "Table saved, but location mapping failed.",
        //   );
        //   return;
        // }
      } catch (mappingError) {
        // console.error("Save Table Location Mapping Error:", mappingError);

        // toast.error(
        //   mappingError?.response?.data?.Message ||
        //     mappingError?.response?.data?.message ||
        //     "Table saved, but location mapping failed.",
        // );
        return;
      }

      toast.success(
        response?.Message ||
          response?.message ||
          `Table ${isEdit ? "updated" : "saved"} successfully`,
      );

      await payload?.onSuccess?.();

      close();
    } catch (error) {
      console.error("Table save failed:", error);

      toast.error(
        error?.response?.data?.Message ||
          error?.response?.data?.message ||
          "Something went wrong while saving table",
      );
    } finally {
      setLoading(false);
    }
  };

  const title = isView ? "View Table" : isEdit ? "Edit Table" : "Add Table";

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
                form="tableForm"
                className="btn btn-primary fs-13 fw-medium px-3"
                disabled={loading || locationLoading}
              >
                {loading ? "Saving..." : isEdit ? "Update Table" : "Save Table"}
              </button>
            </>
          )
        }
      >
        <div className="new-employee-field">
          <form id="tableForm" onSubmit={handleSubmit}>
            <div className="row">
              {/* Table Number */}
              <div className="col-md-6 mb-3">
                <label className="form-label">
                  Table No. <span className="text-danger">*</span>
                </label>

                <input
                  type="text"
                  name="tableNo"
                  className="form-control"
                  placeholder="e.g. R1, R2, T-01"
                  value={form.tableNo}
                  onChange={handleChange}
                  maxLength={50}
                  required
                  disabled={isView || loading}
                />
              </div>

              {/* Alias / Table Name */}
              <div className="col-md-6 mb-3">
                <label className="form-label">Table Code / Alias</label>

                <input
                  type="text"
                  name="alias"
                  className="form-control"
                  placeholder="Enter table alias"
                  value={form.alias}
                  onChange={handleChange}
                  maxLength={100}
                  disabled={isView || loading}
                />
              </div>

              {/* Location */}
              <div className="col-md-6 mb-3">
                <label className="form-label">
                  Location <span className="text-danger">*</span>
                </label>

                <CommonSelect
                  value={form.locationId}
                  options={locations}
                  onChange={(e) => {
                    setForm((previous) => ({
                      ...previous,
                      locationId: String(e.value ?? ""),
                    }));
                  }}
                  placeholder={
                    locationLoading ? "Loading locations..." : "Select Location"
                  }
                  disabled={isView || loading || locationLoading}
                />
              </div>

              {/* Seating Capacity */}
              <div className="col-md-6 mb-3">
                <label className="form-label">
                  Seating Capacity <span className="text-danger">*</span>
                </label>

                <input
                  type="number"
                  name="seatingCapacity"
                  className="form-control"
                  placeholder="Enter seating capacity"
                  value={form.seatingCapacity}
                  onChange={handleChange}
                  min="1"
                  step="1"
                  required
                  disabled={isView || loading}
                />
              </div>

              {/* Display Order */}
              <div className="col-md-6 mb-3">
                <label className="form-label">Display Order</label>

                <input
                  type="number"
                  name="displayOrder"
                  className="form-control"
                  placeholder="Enter display order"
                  value={form.displayOrder}
                  onChange={handleChange}
                  min="0"
                  step="1"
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
                  placeholder="Enter ERP code for sync"
                  value={form.erpCode}
                  onChange={handleChange}
                  maxLength={50}
                  disabled={isView || loading}
                />

                <small className="text-muted">
                  Used for external ERP synchronization.
                </small>
              </div>

              {/* Description */}
              <div className="col-12 mb-3">
                <label className="form-label">Description</label>

                <textarea
                  name="description"
                  className="form-control"
                  rows={2}
                  placeholder="Enter table description"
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
                    <span className="status-label fw-medium">Table Status</span>

                    <div className="text-muted fs-12">
                      {form.status ? "Active" : "Inactive"}
                    </div>
                  </div>

                  <div className="d-flex align-items-center">
                    <input
                      id="tableStatus"
                      name="status"
                      type="checkbox"
                      className="check"
                      checked={Boolean(form.status)}
                      onChange={handleChange}
                      disabled={isView || loading}
                    />

                    <label htmlFor="tableStatus" className="checktoggle" />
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

export default AddTable;
