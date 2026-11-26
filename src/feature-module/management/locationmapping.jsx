import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import Loader from "../../../components/loader/Loader";
import { api_url } from "../../../environment";

const LocationMapping = ({ outlets = [], onSuccess, initialOutletId = "" }) => {
  const [outletId, setOutletId] = useState(String(initialOutletId));
  const [locations, setLocations] = useState([]);
  const [selectedLocations, setSelectedLocations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (initialOutletId) {
      setOutletId(String(initialOutletId));
    }
  }, [initialOutletId]);

  useEffect(() => {
    if (outletId) {
      getLocations();
    } else {
      setLocations([]);
      setSelectedLocations([]);
    }
  }, [outletId]);

  const getLocations = async () => {
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("outletId", outletId);
      formData.append("masterType", "LOCATION");

      const response = await fetch(`${api_url}/getMasterList`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok || Number(data.status ?? data.Status) !== 1) {
        toast.error(data.msg || data.Msg || "Unable to load locations");
        return;
      }

      const list = data.data || data.Data || [];

      setLocations(list);

      // Existing mapped locations API se milne par yahan set karein.
      setSelectedLocations(
        list
          .filter((item) => item.isMapped === true || item.isMapped === 1)
          .map((item) => String(item.locationId ?? item.LocationId ?? item.id)),
      );
    } catch (error) {
      console.error("Location loading failed:", error);
      toast.error("Unable to load locations");
    } finally {
      setLoading(false);
    }
  };

  const handleLocationChange = (locationId) => {
    setSelectedLocations((previous) =>
      previous.includes(String(locationId))
        ? previous.filter((id) => id !== String(locationId))
        : [...previous, String(locationId)],
    );
  };

  const handleSelectAll = (checked) => {
    setSelectedLocations(
      checked
        ? locations.map((item) =>
            String(item.locationId ?? item.LocationId ?? item.id),
          )
        : [],
    );
  };

  const handleSave = async () => {
    if (!outletId) {
      toast.error("Please select outlet");
      return;
    }

    if (selectedLocations.length === 0) {
      toast.error("Please select at least one location");
      return;
    }

    setSaving(true);

    try {
      const formData = new FormData();

      formData.append("outletId", outletId);
      formData.append("locationIds", JSON.stringify(selectedLocations));

      const response = await fetch(`${api_url}/saveOutletLocationMapping`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok || Number(data.status ?? data.Status) !== 1) {
        toast.error(data.msg || data.Msg || "Unable to save mapping");
        return;
      }

      toast.success(
        data.msg || data.Msg || "Location mapping saved successfully",
      );

      onSuccess?.();
    } catch (error) {
      console.error("Location mapping failed:", error);
      toast.error("Something went wrong while saving mapping");
    } finally {
      setSaving(false);
    }
  };

  const selectedCount = selectedLocations.length;

  return (
    <>
      {(loading || saving) && <Loader loading={loading || saving} />}

      <div className="card">
        <div className="card-header">
          <div className="d-flex justify-content-between align-items-center flex-wrap">
            <div>
              <h5 className="mb-1">Location Mapping</h5>
              <p className="text-muted mb-0 fs-13">
                Assign locations to an outlet
              </p>
            </div>

            <span className="badge bg-primary">{selectedCount} Selected</span>
          </div>
        </div>

        <div className="card-body">
          <div className="row mb-4">
            <div className="col-md-6">
              <label className="form-label">
                Select Outlet <span className="text-danger">*</span>
              </label>

              <select
                className="form-select"
                value={outletId}
                onChange={(e) => setOutletId(e.target.value)}
                disabled={loading || saving}
              >
                <option value="">Select Outlet</option>

                {outlets.map((outlet) => {
                  const id = outlet.outletId ?? outlet.OutletId;

                  return (
                    <option key={id} value={id}>
                      {outlet.outletName ?? outlet.OutletName}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          <div className="d-flex justify-content-between align-items-center mb-3">
            <h6 className="mb-0">Available Locations</h6>

            {locations.length > 0 && (
              <div className="form-check">
                <input
                  type="checkbox"
                  className="form-check-input"
                  id="selectAllLocations"
                  checked={
                    locations.length > 0 && selectedCount === locations.length
                  }
                  onChange={(e) => handleSelectAll(e.target.checked)}
                  disabled={loading || saving}
                />

                <label
                  className="form-check-label"
                  htmlFor="selectAllLocations"
                >
                  Select All
                </label>
              </div>
            )}
          </div>

          {!outletId ? (
            <div className="text-center text-muted py-4">
              Please select an outlet to view locations.
            </div>
          ) : !loading && locations.length === 0 ? (
            <div className="text-center text-muted py-4">
              No locations found for this outlet.
            </div>
          ) : (
            <div className="row">
              {locations.map((location) => {
                const id = String(
                  location.locationId ?? location.LocationId ?? location.id,
                );

                return (
                  <div className="col-md-4 col-sm-6 mb-3" key={id}>
                    <div className="border rounded p-3 h-100">
                      <div className="form-check">
                        <input
                          type="checkbox"
                          className="form-check-input"
                          id={`location-${id}`}
                          checked={selectedLocations.includes(id)}
                          onChange={() => handleLocationChange(id)}
                          disabled={loading || saving}
                        />

                        <label
                          className="form-check-label fw-medium"
                          htmlFor={`location-${id}`}
                        >
                          {location.locationName ??
                            location.LocationName ??
                            location.name}
                        </label>
                      </div>

                      <div className="text-muted fs-12 mt-2">
                        Code:{" "}
                        {location.locationCode ?? location.LocationCode ?? "-"}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="d-flex justify-content-end mt-3">
            <button
              type="button"
              className="btn btn-light me-2"
              onClick={() => setSelectedLocations([])}
              disabled={saving || selectedCount === 0}
            >
              Clear
            </button>

            <button
              type="button"
              className="btn btn-primary"
              onClick={handleSave}
              disabled={saving || loading || !outletId}
            >
              {saving ? "Saving..." : "Save Mapping"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default LocationMapping;
