
import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import toast from "react-hot-toast";
import Loader from "../../components/loader/Loader";

const getId = (item) =>
  item?.id ??
  item?.Id ??
  item?.locationId ??
  item?.LocationId ??
  item?.mainGroupId ??
  item?.MainGroupId ??
  item?.groupId ??
  item?.GroupId ??
  "";

const getLocationName = (item) =>
  item?.locationName ?? item?.LocationName ?? item?.name ?? item?.Name ?? "";

const getMainGroupName = (item) =>
  item?.mainGroupName ?? item?.MainGroupName ?? item?.name ?? item?.Name ?? "";

const getGroupName = (item) =>
  item?.groupName ?? item?.GroupName ?? item?.name ?? item?.Name ?? "";

const getErpCode = (item) =>
  item?.erpCode ?? item?.erp_code ?? item?.ERPCode ?? "";

const normalizeMapping = (item, location = {}) => ({
  id: item.id ?? item.Id ?? item.mappingId ?? item.MappingId ?? null,
  locationId: item.locationId ?? item.LocationId ?? getId(location),
  locationName:
    item.locationName ?? item.LocationName ?? getLocationName(location),
  erpCode: getErpCode(item) || getErpCode(location),
  mainGroupId: item.mainGroupId ?? item.MainGroupId ?? "",
  mainGroupName: item.mainGroupName ?? item.MainGroupName ?? "",
  groupId: item.groupId ?? item.GroupId ?? "",
  groupName: item.groupName ?? item.GroupName ?? "",
});

const AddLocationMenu = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();

  const pageData = location.state || {};

  const locations = pageData.locations || [];
  const mainGroups = pageData.mainGroups || [];
  const groups = pageData.groups || [];

  const isEdit = Boolean(id);
  const isView = pageData.mode === "view";

  const [locationId, setLocationId] = useState("");
  const [mainGroupId, setMainGroupId] = useState("");
  const [groupId, setGroupId] = useState("");
  const [mappingRows, setMappingRows] = useState([]);
  const [loading, setLoading] = useState(false);

  const selectedLocation = useMemo(
    () => locations.find((item) => String(getId(item)) === String(locationId)),
    [locations, locationId]
  );

  const selectedMainGroup = useMemo(
    () =>
      mainGroups.find(
        (item) => String(getId(item)) === String(mainGroupId)
      ),
    [mainGroups, mainGroupId]
  );

  const filteredGroups = useMemo(
    () =>
      groups.filter(
        (item) =>
          String(item.mainGroupId ?? item.MainGroupId) ===
          String(mainGroupId)
      ),
    [groups, mainGroupId]
  );

  useEffect(() => {
    const data = pageData.data;

    if (!data) return;

    const existingRows = Array.isArray(data.groups)
      ? data.groups
      : data.groupId || data.GroupId
        ? [data]
        : [];

    const normalizedRows = existingRows.map((item) =>
      normalizeMapping(item, data)
    );

    setLocationId(
      String(data.locationId ?? data.LocationId ?? "")
    );

    setMappingRows(normalizedRows);

    setMainGroupId(
      String(
        data.mainGroupId ??
          data.MainGroupId ??
          normalizedRows[0]?.mainGroupId ??
          ""
      )
    );
  }, [pageData.data]);

  const handleLocationChange = (value) => {
    setLocationId(value);
    setMainGroupId("");
    setGroupId("");
    setMappingRows([]);
  };

  const handleMainGroupChange = (value) => {
    setMainGroupId(value);
    setGroupId("");
  };

  const handleAddGroup = () => {
    if (!locationId) {
      toast.error("Please select location");
      return;
    }

    if (!mainGroupId) {
      toast.error("Please select main group");
      return;
    }

    if (!groupId) {
      toast.error("Please select group");
      return;
    }

    if (!selectedLocation || !selectedMainGroup) {
      toast.error("Invalid location or main group");
      return;
    }

    const selectedGroup = filteredGroups.find(
      (item) => String(getId(item)) === String(groupId)
    );

    if (!selectedGroup) {
      toast.error("Selected group not found");
      return;
    }

    const duplicate = mappingRows.some(
      (item) =>
        String(item.mainGroupId) === String(mainGroupId) &&
        String(item.groupId) === String(groupId)
    );

    if (duplicate) {
      toast.error("This group is already added");
      return;
    }

    setMappingRows((previous) => [
      ...previous,
      {
        id: null,
        locationId: getId(selectedLocation),
        locationName: getLocationName(selectedLocation),
        erpCode: getErpCode(selectedLocation),
        mainGroupId: getId(selectedMainGroup),
        mainGroupName: getMainGroupName(selectedMainGroup),
        groupId: getId(selectedGroup),
        groupName: getGroupName(selectedGroup),
      },
    ]);

    setGroupId("");
  };

  const handleRemoveGroup = (group) => {
    setMappingRows((previous) =>
      previous.filter(
        (item) =>
          !(
            String(item.mainGroupId) === String(group.mainGroupId) &&
            String(item.groupId) === String(group.groupId)
          )
      )
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isView || loading) return;

    if (!locationId) {
      toast.error("Please select location");
      return;
    }

    if (mappingRows.length === 0) {
      toast.error("Please add at least one group");
      return;
    }

    const requestData = {
      id: pageData.data?.id ?? pageData.data?.Id ?? id ?? null,
      locationId,
      locationName: getLocationName(selectedLocation),
      erpCode: getErpCode(selectedLocation),
      groups: mappingRows.map((item) => ({
        id: item.id,
        locationId: item.locationId,
        mainGroupId: item.mainGroupId,
        groupId: item.groupId,
      })),
    };

    // Save API integration is pending because the existing modal
    // received its save handler through payload.onSave.
    console.log("Location Menu Request:", requestData);
    toast.error("Save API integration is pending");
  };

  const title = isView
    ? "View Location Menu"
    : isEdit
      ? "Edit Location Menu"
      : "Add Location Menu";

  return (
    <>
      {loading && <Loader loading={loading} />}

      <div className="page-wrapper">
        <div className="content">
          <div className="page-header">
            <div className="page-title">
              <h4>{title}</h4>
              <h6>Manage location wise menu groups</h6>
            </div>

            <div className="page-btn">
              <button
                type="button"
                className="btn btn-light"
                onClick={() => navigate("/location-menu")}
              >
                <i className="ti ti-arrow-left me-1" />
                Back to List
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="row">
              <div className="col-lg-4 col-md-5">
                <div className="card h-100 mb-3">
                  <div className="card-header">
                    <h6 className="mb-0">Location Menu Details</h6>
                  </div>

                  <div className="card-body">
                    <div className="mb-3">
                      <label className="form-label">
                        Location <span className="text-danger">*</span>
                      </label>

                      <select
                        className="form-select"
                        value={locationId}
                        onChange={(e) =>
                          handleLocationChange(e.target.value)
                        }
                        disabled={isView || loading || isEdit}
                        required
                      >
                        <option value="">Select Location</option>
                        {locations.map((item) => (
                          <option key={getId(item)} value={getId(item)}>
                            {getLocationName(item)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="mb-3">
                      <label className="form-label">ERP Code</label>
                      <input
                        type="text"
                        className="form-control"
                        value={getErpCode(selectedLocation)}
                        placeholder="ERP Code"
                        readOnly
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label">
                        Main Group <span className="text-danger">*</span>
                      </label>

                      <select
                        className="form-select"
                        value={mainGroupId}
                        onChange={(e) =>
                          handleMainGroupChange(e.target.value)
                        }
                        disabled={isView || loading || !locationId}
                      >
                        <option value="">Select Main Group</option>
                        {mainGroups.map((item) => (
                          <option key={getId(item)} value={getId(item)}>
                            {getMainGroupName(item)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="mb-3">
                      <label className="form-label">
                        Group <span className="text-danger">*</span>
                      </label>

                      <select
                        className="form-select"
                        value={groupId}
                        onChange={(e) => setGroupId(e.target.value)}
                        disabled={isView || loading || !mainGroupId}
                      >
                        <option value="">Select Group</option>
                        {filteredGroups.map((item) => (
                          <option key={getId(item)} value={getId(item)}>
                            {getGroupName(item)}
                          </option>
                        ))}
                      </select>
                    </div>

                    {!isView && (
                      <button
                        type="button"
                        className="btn btn-primary w-100"
                        onClick={handleAddGroup}
                        disabled={loading}
                      >
                        <i className="ti ti-plus me-1" />
                        Add Group
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="col-lg-8 col-md-7">
                <div className="card mb-3">
                  <div className="card-header d-flex justify-content-between align-items-center">
                    <h6 className="mb-0">Mapped Groups</h6>
                    <span className="badge badge-soft-primary">
                      Total: {mappingRows.length}
                    </span>
                  </div>

                  <div className="card-body">
                    <div className="table-responsive">
                      <table className="table table-bordered table-hover">
                        <thead>
                          <tr>
                            <th style={{ width: "55px" }}>S.No.</th>
                            <th>Main Group</th>
                            <th>Group Name</th>
                            <th>Location</th>
                            <th>ERP Code</th>
                            {!isView && (
                              <th style={{ width: "75px" }}>Action</th>
                            )}
                          </tr>
                        </thead>

                        <tbody>
                          {mappingRows.length === 0 ? (
                            <tr>
                              <td
                                colSpan={isView ? 5 : 6}
                                className="text-center text-muted py-4"
                              >
                                <i className="ti ti-folder-open fs-24 d-block mb-2" />
                                No groups added yet
                              </td>
                            </tr>
                          ) : (
                            mappingRows.map((item, index) => (
                              <tr
                                key={`${item.mainGroupId}-${item.groupId}`}
                              >
                                <td>{index + 1}</td>
                                <td>{item.mainGroupName || "—"}</td>
                                <td>{item.groupName || "—"}</td>
                                <td>
                                  {item.locationName ||
                                    getLocationName(selectedLocation) ||
                                    "—"}
                                </td>
                                <td>
                                  {item.erpCode ||
                                    getErpCode(selectedLocation) ||
                                    "—"}
                                </td>

                                {!isView && (
                                  <td>
                                    <button
                                      type="button"
                                      className="btn btn-sm btn-outline-danger"
                                      title="Remove Group"
                                      onClick={() =>
                                        handleRemoveGroup(item)
                                      }
                                      disabled={loading}
                                    >
                                      <i className="ti ti-trash" />
                                    </button>
                                  </td>
                                )}
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>

                    <div className="d-flex justify-content-between align-items-center mt-2">
                      <span className="text-muted fs-13">
                        Record Count: {mappingRows.length}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="text-end mt-3">
              <button
                type="button"
                className="btn btn-light me-2"
                onClick={() => navigate("/location-menu")}
                disabled={loading}
              >
                {isView ? "Back" : "Cancel"}
              </button>

              {!isView && (
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading}
                >
                  {loading ? "Saving..." : isEdit ? "Update" : "Save"}
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default AddLocationMenu;
