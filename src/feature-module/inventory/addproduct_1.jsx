import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import toast from "react-hot-toast";
import CommonFooter from "../../components/footer/commonFooter";

const INITIAL_FORM = {
  productName: "",
  productCode: "",
  erpCode: "",
  barcode: "",
  productType: "Standard",
  categoryId: "",
  subCategoryId: "",
  brandId: "",
  unitId: "",
  taxRateId: "",
  hsnCode: "",
  description: "",
  purchasePrice: "",
  sellingPrice: "",
  mrp: "",
  minimumStock: "",
  maximumStock: "",
  trackInventory: true,
  availableForPOS: true,
  availableForOnline: false,
  kotRequired: false,
  allowPriceOverride: false,
  status: true,
};

const productTypes = [
  "Standard",
  "Raw Material",
  "Service",
  "Combo / Package",
  "Non-Inventory",
];

const AddProduct_1 = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);

  // Temporary dropdown data.
  // Replace these arrays with master API data later.
  const categories = [];
  const subCategories = [];
  const brands = [];
  const units = [];
  const taxRates = [];

  const isInventoryProduct = !["Service", "Non-Inventory"].includes(
    form.productType,
  );

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const totalMargin = useMemo(() => {
    const purchase = Number(form.purchasePrice) || 0;
    const selling = Number(form.sellingPrice) || 0;

    if (!purchase || !selling) return 0;

    return Number((((selling - purchase) / purchase) * 100).toFixed(2));
  }, [form.purchasePrice, form.sellingPrice]);

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!form.productName.trim()) {
      toast.error("Product name is required");
      return;
    }

    if (!form.productType) {
      toast.error("Please select product type");
      return;
    }

    if (form.sellingPrice !== "" && Number(form.sellingPrice) < 0) {
      toast.error("Selling price cannot be negative");
      return;
    }

    // UI-only for now. Connect the actual save API here.
    toast.success("Product form is ready. API integration is pending.");
  };

  const handleReset = () => {
    setForm(INITIAL_FORM);
  };

  const FieldLabel = ({ children, required = false }) => (
    <label className="form-label">
      {children}
      {required && <span className="text-danger"> *</span>}
    </label>
  );

  return (
    <div className="page-wrapper">
      <div className="content">
        {/* PAGE HEADER */}
        <div className="d-md-flex d-block align-items-center justify-content-between mb-3">
          <div className="my-auto mb-2">
            <h3 className="page-title mb-1">Add Product</h3>

            <nav>
              <ol className="breadcrumb mb-0">
                <li className="breadcrumb-item">
                  <Link to="/dashboard">Dashboard</Link>
                </li>
                <li className="breadcrumb-item">
                  <Link to="/products">Product Master</Link>
                </li>
                <li className="breadcrumb-item active">Add Product</li>
              </ol>
            </nav>
          </div>

          <div className="mb-2">
            <Link to="/products" className="btn btn-outline-light border">
              <i className="ti ti-arrow-left me-1" />
              Back to Products
            </Link>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="row">
            {/* LEFT CONTENT */}
            <div className="col-xl-8 col-lg-8">
              {/* BASIC INFORMATION */}
              <div className="card">
                <div className="card-header">
                  <h5 className="card-title mb-0">
                    <i className="ti ti-package me-2" />
                    Basic Information
                  </h5>
                </div>

                <div className="card-body">
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <FieldLabel required>Product Name</FieldLabel>
                      <input
                        type="text"
                        name="productName"
                        className="form-control"
                        placeholder="Enter product name"
                        value={form.productName}
                        onChange={handleChange}
                        maxLength={150}
                        required
                      />
                    </div>

                    <div className="col-md-6 mb-3">
                      <FieldLabel>Product Code / SKU</FieldLabel>
                      <input
                        type="text"
                        name="productCode"
                        className="form-control"
                        placeholder="Auto-generated or enter SKU"
                        value={form.productCode}
                        onChange={handleChange}
                        maxLength={50}
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <FieldLabel>ERP Code</FieldLabel>
                      <input
                        type="text"
                        name="erpCode"
                        className="form-control"
                        placeholder="Enter ERP Code"
                        value={form.erpCode}
                        onChange={handleChange}
                        maxLength={50}
                      />
                    </div>
                    <div className="col-md-6 mb-3">
                      <FieldLabel>Barcode</FieldLabel>
                      <div className="input-group">
                        <input
                          type="text"
                          name="barcode"
                          className="form-control"
                          placeholder="Scan or enter barcode"
                          value={form.barcode}
                          onChange={handleChange}
                          maxLength={100}
                        />
                        <span className="input-group-text">
                          <i className="ti ti-barcode" />
                        </span>
                      </div>
                    </div>

                    <div className="col-md-6 mb-3">
                      <FieldLabel required>Product Type</FieldLabel>
                      <select
                        name="productType"
                        className="form-select"
                        value={form.productType}
                        onChange={handleChange}
                        required
                      >
                        {productTypes.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-md-6 mb-3">
                      <FieldLabel>HSN / SAC Code</FieldLabel>
                      <input
                        type="text"
                        name="hsnCode"
                        className="form-control"
                        placeholder="Enter HSN / SAC code"
                        value={form.hsnCode}
                        onChange={handleChange}
                        maxLength={20}
                      />
                    </div>

                    <div className="col-md-6 mb-3">
                      <FieldLabel>Product Image</FieldLabel>
                      <input
                        type="file"
                        className="form-control"
                        accept="image/png,image/jpeg,image/webp"
                        disabled
                      />
                      <small className="text-muted">
                        Image upload will be enabled with API integration.
                      </small>
                    </div>

                    <div className="col-12 mb-0">
                      <FieldLabel>Description</FieldLabel>
                      <textarea
                        name="description"
                        className="form-control"
                        rows={3}
                        placeholder="Enter product description"
                        value={form.description}
                        onChange={handleChange}
                        maxLength={500}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* CATEGORY & CLASSIFICATION */}
              <div className="card">
                <div className="card-header">
                  <h5 className="card-title mb-0">
                    <i className="ti ti-category me-2" />
                    Category & Classification
                  </h5>
                </div>

                <div className="card-body">
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <FieldLabel>Category</FieldLabel>
                      <select
                        name="categoryId"
                        className="form-select"
                        value={form.categoryId}
                        onChange={handleChange}
                      >
                        <option value="">Select Category</option>
                        {categories.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-md-6 mb-3">
                      <FieldLabel>Subcategory</FieldLabel>
                      <select
                        name="subCategoryId"
                        className="form-select"
                        value={form.subCategoryId}
                        onChange={handleChange}
                        disabled={!form.categoryId}
                      >
                        <option value="">Select Subcategory</option>
                        {subCategories.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-md-6 mb-0">
                      <FieldLabel>Brand</FieldLabel>
                      <select
                        name="brandId"
                        className="form-select"
                        value={form.brandId}
                        onChange={handleChange}
                      >
                        <option value="">Select Brand</option>
                        {brands.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-md-6 mb-0">
                      <FieldLabel>Base Unit</FieldLabel>
                      <select
                        name="unitId"
                        className="form-select"
                        value={form.unitId}
                        onChange={handleChange}
                      >
                        <option value="">Select Unit</option>
                        {units.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* PRICING & TAX */}
              <div className="card">
                <div className="card-header">
                  <h5 className="card-title mb-0">
                    <i className="ti ti-currency-rupee me-2" />
                    Pricing & Tax
                  </h5>
                </div>

                <div className="card-body">
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <FieldLabel>Purchase Price</FieldLabel>
                      <div className="input-group">
                        <span className="input-group-text">₹</span>
                        <input
                          type="number"
                          name="purchasePrice"
                          className="form-control"
                          placeholder="0.00"
                          value={form.purchasePrice}
                          onChange={handleChange}
                          min="0"
                          step="0.01"
                        />
                      </div>
                    </div>

                    <div className="col-md-6 mb-3">
                      <FieldLabel required>Selling Price</FieldLabel>
                      <div className="input-group">
                        <span className="input-group-text">₹</span>
                        <input
                          type="number"
                          name="sellingPrice"
                          className="form-control"
                          placeholder="0.00"
                          value={form.sellingPrice}
                          onChange={handleChange}
                          min="0"
                          step="0.01"
                          required
                        />
                      </div>
                    </div>

                    <div className="col-md-6 mb-3">
                      <FieldLabel>MRP</FieldLabel>
                      <div className="input-group">
                        <span className="input-group-text">₹</span>
                        <input
                          type="number"
                          name="mrp"
                          className="form-control"
                          placeholder="0.00"
                          value={form.mrp}
                          onChange={handleChange}
                          min="0"
                          step="0.01"
                        />
                      </div>
                    </div>

                    <div className="col-md-6 mb-3">
                      <FieldLabel>Tax Rate</FieldLabel>
                      <select
                        name="taxRateId"
                        className="form-select"
                        value={form.taxRateId}
                        onChange={handleChange}
                      >
                        <option value="">Select GST / VAT Rate</option>
                        {taxRates.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.name} ({item.rate}%)
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-12">
                      <div className="alert alert-light border mb-0 d-flex justify-content-between align-items-center">
                        <span className="text-muted">Estimated margin</span>
                        <strong
                          className={
                            totalMargin < 0 ? "text-danger" : "text-success"
                          }
                        >
                          {totalMargin}%
                        </strong>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* INVENTORY */}
              <div className="card">
                <div className="card-header">
                  <h5 className="card-title mb-0">
                    <i className="ti ti-box-seam me-2" />
                    Inventory Configuration
                  </h5>
                </div>

                <div className="card-body">
                  <div className="form-check form-switch mb-3">
                    <input
                      type="checkbox"
                      className="form-check-input"
                      id="trackInventory"
                      name="trackInventory"
                      checked={form.trackInventory}
                      onChange={handleChange}
                      disabled={!isInventoryProduct}
                    />
                    <label
                      className="form-check-label"
                      htmlFor="trackInventory"
                    >
                      Track Inventory
                    </label>
                    <small className="text-muted d-block">
                      Enable stock tracking for this product.
                    </small>
                  </div>

                  {form.trackInventory && isInventoryProduct && (
                    <div className="row">
                      <div className="col-md-6 mb-0">
                        <FieldLabel>Minimum Stock</FieldLabel>
                        <input
                          type="number"
                          name="minimumStock"
                          className="form-control"
                          placeholder="Enter minimum stock"
                          value={form.minimumStock}
                          onChange={handleChange}
                          min="0"
                          step="0.001"
                        />
                      </div>

                      <div className="col-md-6 mb-0">
                        <FieldLabel>Maximum Stock</FieldLabel>
                        <input
                          type="number"
                          name="maximumStock"
                          className="form-control"
                          placeholder="Enter maximum stock"
                          value={form.maximumStock}
                          onChange={handleChange}
                          min="0"
                          step="0.001"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* POS CONFIGURATION */}
              <div className="card">
                <div className="card-header">
                  <h5 className="card-title mb-0">
                    <i className="ti ti-device-desktop me-2" />
                    POS Configuration
                  </h5>
                </div>

                <div className="card-body">
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <div className="form-check form-switch">
                        <input
                          type="checkbox"
                          className="form-check-input"
                          id="availableForPOS"
                          name="availableForPOS"
                          checked={form.availableForPOS}
                          onChange={handleChange}
                        />
                        <label
                          className="form-check-label"
                          htmlFor="availableForPOS"
                        >
                          Available for POS
                        </label>
                      </div>
                    </div>

                    <div className="col-md-6 mb-3">
                      <div className="form-check form-switch">
                        <input
                          type="checkbox"
                          className="form-check-input"
                          id="availableForOnline"
                          name="availableForOnline"
                          checked={form.availableForOnline}
                          onChange={handleChange}
                        />
                        <label
                          className="form-check-label"
                          htmlFor="availableForOnline"
                        >
                          Available for Online Ordering
                        </label>
                      </div>
                    </div>

                    <div className="col-md-6 mb-3">
                      <div className="form-check form-switch">
                        <input
                          type="checkbox"
                          className="form-check-input"
                          id="kotRequired"
                          name="kotRequired"
                          checked={form.kotRequired}
                          onChange={handleChange}
                        />
                        <label
                          className="form-check-label"
                          htmlFor="kotRequired"
                        >
                          KOT Required
                        </label>
                      </div>
                    </div>

                    <div className="col-md-6 mb-0">
                      <div className="form-check form-switch">
                        <input
                          type="checkbox"
                          className="form-check-input"
                          id="allowPriceOverride"
                          name="allowPriceOverride"
                          checked={form.allowPriceOverride}
                          onChange={handleChange}
                        />
                        <label
                          className="form-check-label"
                          htmlFor="allowPriceOverride"
                        >
                          Allow Price Override
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT SUMMARY */}
            <div className="col-xl-4 col-lg-4">
              <div className="card">
                <div className="card-header">
                  <h5 className="card-title mb-0">
                    <i className="ti ti-clipboard-list me-2" />
                    Product Summary
                  </h5>
                </div>

                <div className="card-body">
                  <div className="mb-3">
                    <small className="text-muted d-block">Product Name</small>
                    <strong>{form.productName || "Not entered"}</strong>
                  </div>

                  <div className="mb-3">
                    <small className="text-muted d-block">Product Code</small>
                    <strong>{form.productCode || "Not generated"}</strong>
                  </div>

                  <div className="mb-3">
                    <small className="text-muted d-block">Product Type</small>
                    <strong>{form.productType}</strong>
                  </div>

                  <div className="mb-3">
                    <small className="text-muted d-block">Barcode</small>
                    <strong>{form.barcode || "-"}</strong>
                  </div>

                  <hr />

                  <div className="d-flex justify-content-between mb-3">
                    <span className="text-muted">Purchase Price</span>
                    <strong>
                      ₹{Number(form.purchasePrice || 0).toFixed(2)}
                    </strong>
                  </div>

                  <div className="d-flex justify-content-between mb-3">
                    <span className="text-muted">Selling Price</span>
                    <strong>
                      ₹{Number(form.sellingPrice || 0).toFixed(2)}
                    </strong>
                  </div>

                  <div className="d-flex justify-content-between mb-3">
                    <span className="text-muted">MRP</span>
                    <strong>₹{Number(form.mrp || 0).toFixed(2)}</strong>
                  </div>

                  <hr />

                  <div className="d-flex justify-content-between align-items-center">
                    <span className="fw-semibold">Margin</span>
                    <h4 className="text-primary mb-0">{totalMargin}%</h4>
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="card-header">
                  <h5 className="card-title mb-0">Product Availability</h5>
                </div>

                <div className="card-body">
                  <div className="d-flex justify-content-between mb-3">
                    <span>POS</span>
                    <strong
                      className={
                        form.availableForPOS ? "text-success" : "text-muted"
                      }
                    >
                      {form.availableForPOS ? "Enabled" : "Disabled"}
                    </strong>
                  </div>

                  <div className="d-flex justify-content-between mb-3">
                    <span>Online Ordering</span>
                    <strong
                      className={
                        form.availableForOnline ? "text-success" : "text-muted"
                      }
                    >
                      {form.availableForOnline ? "Enabled" : "Disabled"}
                    </strong>
                  </div>

                  <div className="d-flex justify-content-between mb-3">
                    <span>KOT</span>
                    <strong>
                      {form.kotRequired ? "Required" : "Not Required"}
                    </strong>
                  </div>

                  <hr />

                  <div className="d-flex justify-content-between align-items-center">
                    <span className="fw-medium">Product Status</span>
                    <div className="form-check form-switch mb-0">
                      <input
                        type="checkbox"
                        className="form-check-input"
                        id="productStatus"
                        name="status"
                        checked={form.status}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  <small className="text-muted">
                    {form.status ? "Active" : "Inactive"}
                  </small>
                </div>
              </div>
            </div>
          </div>

          {/* BOTTOM ACTIONS */}
          <div className="card">
            <div className="card-body d-flex justify-content-end gap-2 flex-wrap">
              <button
                type="button"
                className="btn btn-outline-light border"
                onClick={() => navigate("/products")}
              >
                Cancel
              </button>

              <button
                type="button"
                className="btn btn-light border"
                onClick={handleReset}
              >
                Reset
              </button>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                <i className="ti ti-device-floppy me-1" />
                Save Product
              </button>
            </div>
          </div>
        </form>
      </div>

      <CommonFooter />
    </div>
  );
};

export default AddProduct_1;
