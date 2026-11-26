import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";

import BaseModal from "../common/baseModal";
import useForm from "../../hooks/useForm";
import { brandFormSchema } from "../../forms/formSchemas";
import useModal from "../../../routes/modal_root/useModal";
import Loader from "../../../components/loader/Loader";
import { api_url } from "../../../environment";

const MAX_FILE_SIZE = 2 * 1024 * 1024;
const ALLOWED_FILE_TYPES = ["image/jpeg", "image/png", "image/jpg"];

const INITIAL_FORM = {
  name: "",
  alias: "",
  description: "",
  status: true,
};

const AddBrand = () => {
  const { close, payload } = useModal();
  const { form, setForm, handleChange, resetForm } = useForm(brandFormSchema);

  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const fileInputRef = useRef(null);

  const isEdit = Boolean(payload?.data);
  const isView = payload?.mode === "view";

  useEffect(() => {
    if (payload?.data) {
      setForm({
        ...INITIAL_FORM,
        name: payload.data.name || "",
        alias: payload.data.alias || "",
        description: payload.data.description || "",
        status:
          payload.data.status === true ||
          payload.data.status === "Active" ||
          payload.data.status === 1,
      });

      setPreview(payload.data.image || "");
    } else {
      resetForm();
      setFile(null);
      setPreview("");
    }
  }, [payload?.data]);

  useEffect(() => {
    return () => {
      if (preview?.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0];

    if (!selectedFile) return;

    if (!ALLOWED_FILE_TYPES.includes(selectedFile.type)) {
      toast.error("Only JPG and PNG images are allowed");
      e.target.value = "";
      return;
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      toast.error("Image size must not exceed 2 MB");
      e.target.value = "";
      return;
    }

    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
  };

  const removeImage = () => {
    setFile(null);
    setPreview("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isView || loading) return;

    if (!form.name?.trim()) {
      toast.error("Brand name is required");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();

      if (isEdit) {
        formData.append("id", payload.data.id);
      }

      formData.append("code", isEdit ? payload.data.code || "" : "");
      formData.append("name", form.name.trim());
      formData.append("alias", form.alias?.trim() || "");
      formData.append("description", form.description?.trim() || "");
      formData.append("masterType", 7);
      formData.append("status", form.status);

      if (file) {
        formData.append("image", file);
      }

      const response = await fetch(`${api_url}/saveMaster`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok || data.status !== 1) {
        toast.error(data.msg || "Unable to save brand");
        return;
      }

      toast.success(
        data.msg || `Brand ${isEdit ? "updated" : "saved"} successfully`,
      );

      payload?.onSuccess?.();

      if (isEdit) {
        close();
      } else {
        resetForm();
        setFile(null);
        setPreview("");

        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      }
    } catch (error) {
      console.error("Brand save failed:", error);
      toast.error("Something went wrong while saving brand");
    } finally {
      setLoading(false);
    }
  };

  const modalTitle = isView
    ? "View Brand"
    : isEdit
      ? "Edit Brand"
      : "Add Brand";

  return (
    <>
      {loading && <Loader loading={loading} />}

      <BaseModal
        title={modalTitle}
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
                form="brandForm"
                className="btn btn-primary fs-13 fw-medium px-3"
                disabled={loading}
              >
                {loading ? "Saving..." : isEdit ? "Update Brand" : "Save Brand"}
              </button>
            </>
          )
        }
      >
        <div className="new-employee-field">
          <form id="brandForm" onSubmit={handleSubmit}>
            <div className="row">
              {/* Brand Image */}
              <div className="col-12 mb-4">
                <label className="form-label">Brand Logo</label>

                <div className="d-flex align-items-center gap-3 flex-wrap">
                  <div
                    className="border rounded d-flex align-items-center justify-content-center bg-light"
                    style={{
                      width: "90px",
                      height: "90px",
                      overflow: "hidden",
                    }}
                  >
                    {preview ? (
                      <img
                        src={preview}
                        alt="Brand preview"
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "contain",
                        }}
                      />
                    ) : (
                      <i className="ti ti-photo fs-30 text-muted" />
                    )}
                  </div>

                  <div>
                    {!isView && (
                      <>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/png,image/jpeg"
                          className="d-none"
                          onChange={handleFileChange}
                          disabled={loading}
                        />

                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary me-2"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={loading}
                        >
                          <i className="ti ti-upload me-1" />
                          Upload Image
                        </button>

                        {preview && (
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={removeImage}
                            disabled={loading}
                          >
                            <i className="ti ti-trash me-1" />
                            Remove
                          </button>
                        )}
                      </>
                    )}

                    <div className="text-muted fs-12 mt-2">
                      JPG or PNG. Maximum file size: 2 MB.
                    </div>
                  </div>
                </div>
              </div>

              {/* Brand Name */}
              <div className="col-md-6 mb-3">
                <label className="form-label">
                  Brand Name <span className="text-danger">*</span>
                </label>

                <input
                  type="text"
                  name="name"
                  className="form-control"
                  placeholder="Enter brand name"
                  value={form.name || ""}
                  onChange={handleChange}
                  maxLength={100}
                  required
                  disabled={isView || loading}
                />
              </div>

              {/* Brand Alias */}
              <div className="col-md-6 mb-3">
                <label className="form-label">Brand Alias</label>

                <input
                  type="text"
                  name="alias"
                  className="form-control"
                  placeholder="Enter brand alias"
                  value={form.alias || ""}
                  onChange={handleChange}
                  maxLength={50}
                  disabled={isView || loading}
                />
              </div>

              {/* Description */}
              <div className="col-12 mb-3">
                <label className="form-label">Description</label>

                <textarea
                  name="description"
                  className="form-control"
                  rows={3}
                  placeholder="Enter brand description"
                  value={form.description || ""}
                  onChange={handleChange}
                  maxLength={500}
                  disabled={isView || loading}
                />

                <small className="text-muted">Maximum 500 characters.</small>
              </div>

              {/* Status */}
              <div className="col-12">
                <div className="status-toggle modal-status d-flex justify-content-between align-items-center">
                  <div>
                    <span className="status-label fw-medium">Brand Status</span>
                    <div className="text-muted fs-12">
                      {form.status ? "Brand is active" : "Brand is inactive"}
                    </div>
                  </div>

                  <div className="d-flex align-items-center">
                    <input
                      id="brandStatus"
                      name="status"
                      type="checkbox"
                      className="check"
                      checked={Boolean(form.status)}
                      onChange={handleChange}
                      disabled={isView || loading}
                    />
                    <label htmlFor="brandStatus" className="checktoggle" />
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

export default AddBrand;
