import * as Yup from "yup";

export const accountFormSchema = {
  initialValues: {
    name: "",
    alias: "",
    group: "",
    type: "Vendor",

    gst: "",
    pan: "",

    address: "",
    city: "",
    state: "",
    pincode: "",

    mobile: "",
    email: "",

    bankName: "",
    accountNo: "",
    ifsc: "",

    openingBalance: "",
    drcr: "Dr",
    creditDays: "",

    status: true,
  },

  validationSchema: Yup.object({
    name: Yup.string().required("Account name is required"),

    group: Yup.string().required("Account group is required"),

    type: Yup.string().required(),

    gst: Yup.string()
      .matches(/^[0-9A-Z]{15}$/, "Invalid GST number (15 characters required)")
      .nullable(),

    pan: Yup.string()
      .matches(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, "Invalid PAN format")
      .nullable(),

    mobile: Yup.string()
      .matches(/^[0-9]{10}$/, "Mobile must be 10 digits")
      .nullable(),

    email: Yup.string().email("Invalid email").nullable(),

    pincode: Yup.string()
      .matches(/^[0-9]{6}$/, "Pincode must be 6 digits")
      .nullable(),

    // openingBalance: Yup.number()
    //   .typeError("Opening balance must be number")
    //   .min(0, "Cannot be negative")
    //   .nullable(),

    // creditDays: Yup.number()
    //   .typeError("Must be number")
    //   .min(0, "Cannot be negative")
    //   .nullable(),

    ifsc: Yup.string()
      .matches(/^[A-Z]{4}0[A-Z0-9]{6}$/, "Invalid IFSC Code")
      .nullable(),
  }),
};

export const categoryFormSchema = {
  code: 0,
  name: "",
  alias: "",
  status: true,
};

export const subCategoryFormSchema = {
  categoryId: null,
  code: 0,
  name: "",
  alias: "",
  description: "",
  image: null,
  status: true,
};

export const brandFormSchema = {
  code: 0,
  name: "",
  alias: "",
  image: null,
  status: true,
};

export const taxRateFormSchema = {
  name: "",
  rate: "",
  cgst: 0,
  sgst: 0,
  igst: 0,
  cess: 0,
  erpCode: "",
  description: "",
  status: true,
};

export const unitFormSchema = {
  code: 0,
  name: "",
  alias: "",
  status: true,
};

export const productFormSchema = {
  storeId: null,
  warehouseId: null,
  productName: "",
  slug: "",
  sku: "",
  categoryId: null,
  subCategoryId: null,
  brandId: null,
  unitId: null,
  barcode: "",
  description: "",
  price: "",
  quantity: "",
  discountType: "",
  discountValue: "",
  taxType: "",
};

export const userFormSchema = {
  username: "",
  phone: "",
  email: "",
  role: "",
  password: "",
  confirmPassword: "",
  description: "",
  avatar: null,
};

export const customerFormSchema = {
  name: "",
  email: "",
  phone: "",
  address: "",
  status: true,
};
