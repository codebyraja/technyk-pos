import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";

import CommonFooter from "../../components/footer/commonFooter";
import PrimeDataTable from "../../components/data-table";
import TableTopHead from "../../components/table-top-head";
import SearchFromApi from "../../components/data-table/search";
import useAppModal from "../../core/hooks/useAppModal";
import { MODAL_TYPES } from "../../routes/modal_root/modalTypes";
import Loader from "../../components/loader/Loader";
import { api_url } from "../../environment";
import { formatDate } from "../../utils/common";

const SubCategories = () => {
  const { openModal } = useAppModal();

  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [rows, setRows] = useState(10);
  const [searchQuery, setSearchQuery] = useState("");

  const [subCategories, setSubCategories] = useState([]);
  const [categories, setCategories] = useState([]);
  const [mainCategories, setMainCategories] = useState([]);

  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [selectedSubcategories, setSelectedSubcategories] = useState([]);

  // Fetch Sub Categories
  const fetchSubCategories = useCallback(async () => {
    setLoading(true);

    try {
      const res = await fetch(`${api_url}/GetMaster?masterType=4`);

      if (!res.ok) {
        throw new Error("Unable to fetch sub categories");
      }

      const json = await res.json();

      const formattedData = (json?.data || []).map((row) => ({
        ...row,
        id: row.id ?? row.code,
        name: row.name || "",
        image: row.image || "",
        parentGrpName: row.parentGrpName || "",
        parentGrpCode: row.parentGrpCode || "",
        code: row.code || "",
        alias: row.alias || "",
        remark: row.remark || "",
        erpCode: row.erpCode || "",
        createdon: row.createdOn,
        status: row.deactive ? "Inactive" : "Active",
      }));

      setSubCategories(formattedData);
    } catch (error) {
      console.error("Sub category fetch error:", error);
      toast.error(error.message || "Unable to fetch sub categories");
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch Categories
  const fetchCategories = useCallback(async () => {
    try {
      const res = await fetch(`${api_url}/GetMaster?masterType=5`);

      if (!res.ok) {
        throw new Error("Unable to fetch categories");
      }

      const json = await res.json();

      const formattedData = (json?.data || []).map((item) => ({
        ...item,
        id: item.id ?? item.code,
        categoryName: item.name || "",
        label: item.name || "",
        value: item.code,
      }));

      setCategories(formattedData);
    } catch (error) {
      console.error("Category fetch error:", error);
      toast.error("Unable to fetch categories");
    }
  }, []);

  useEffect(() => {
    fetchSubCategories();
    fetchCategories();
  }, [fetchSubCategories, fetchCategories]);

  // Filter Data
  const filteredData = useMemo(() => {
    return subCategories.filter((item) => {
      const matchesSearch =
        !searchQuery ||
        [
          item.name,
          item.parentGrpName,
          item.code,
          item.erpCode,
          item.remark,
        ].some((value) =>
          String(value || "")
            .toLowerCase()
            .includes(searchQuery.toLowerCase()),
        );

      const matchesCategory =
        !selectedCategory ||
        String(item.parentGrpCode) === String(selectedCategory);

      const matchesStatus =
        selectedStatus === "All" || item.status === selectedStatus;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [subCategories, searchQuery, selectedCategory, selectedStatus]);

  // Update total records
  useEffect(() => {
    setTotalRecords(filteredData.length);
    setCurrentPage(1);
  }, [filteredData.length]);

  // Open Add/Edit Modal
  const handleOpenModal = (data = null, mode = "add") => {
    openModal(MODAL_TYPES.SUBCATEGORY, {
      data,
      mode,
      mainCategories,
      categories,
      subCategories,
      onSuccess: fetchSubCategories,
    });
  };

  // Delete placeholder
  const handleDelete = (row) => {
    console.log("Delete sub category:", row);
    // Connect delete API here.
  };

  const columns = [
    {
      field: "name",
      header: "Sub Category",
      key: "name",
      sortable: true,
      body: (rowData) => (
        <span className="productimgname">
          {rowData.image && (
            <Link to="#" className="product-img stock-img">
              <img alt="" src={rowData.image} />
            </Link>
          )}
          <span>{rowData.name}</span>
        </span>
      ),
    },
    {
      field: "parentGrpName",
      header: "Category",
      key: "parentGrpName",
      sortable: true,
    },
    {
      field: "parentGrpCode",
      header: "Category Code",
      key: "parentGrpCode",
      sortable: true,
    },
    {
      field: "erpCode",
      header: "ERP Code",
      key: "erpCode",
      sortable: true,
    },
    {
      field: "remark",
      header: "Description",
      key: "remark",
      sortable: true,
    },
    {
      header: "Created On",
      field: "createdon",
      key: "createdon",
      sortable: true,
      body: (data) => (
        <div>{data.createdon ? formatDate(data.createdon) : "-"}</div>
      ),
    },
    {
      field: "status",
      header: "Status",
      key: "status",
      sortable: true,
      body: (rowData) => (
        <span
          className={`badge fw-medium fs-10 ${
            rowData.status === "Active" ? "bg-success" : "bg-danger"
          }`}
        >
          {rowData.status}
        </span>
      ),
    },
    {
      header: "Actions",
      field: "actions",
      key: "actions",
      sortable: false,
      body: (row) => (
        <div className="edit-delete-action d-flex align-items-center">
          <Link
            className="me-2 p-2 d-flex align-items-center border rounded"
            to="#"
            onClick={(e) => {
              e.preventDefault();
              handleOpenModal(row, "view");
            }}
            title="View"
          >
            <i className="feather icon-eye" />
          </Link>

          <Link
            className="me-2 p-2 d-flex align-items-center border rounded"
            to="#"
            onClick={(e) => {
              e.preventDefault();
              handleOpenModal(row, "edit");
            }}
            title="Edit"
          >
            <i className="feather icon-edit" />
          </Link>

          <Link
            className="p-2 d-flex align-items-center border rounded"
            to="#"
            onClick={(e) => {
              e.preventDefault();
              handleDelete(row);
            }}
            title="Delete"
          >
            <i className="feather icon-trash-2" />
          </Link>
        </div>
      ),
    },
  ];

  return (
    <>
      {loading && <Loader loading={loading} />}

      <div className="page-wrapper">
        <div className="content">
          {/* Page Header */}
          <div className="page-header">
            <div className="add-item d-flex">
              <div className="page-title">
                <h4 className="fw-bold">Sub Categories</h4>
                <h6>Manage your food sub categories</h6>
              </div>
            </div>

            <TableTopHead />

            <div className="page-btn">
              <Link
                to="#"
                className="btn btn-primary"
                onClick={(e) => {
                  e.preventDefault();
                  handleOpenModal(null, "add");
                }}
              >
                <i className="ti ti-circle-plus me-1" />
                Add Sub Category
              </Link>
            </div>
          </div>

          {/* Listing */}
          <div className="card table-list-card">
            <div className="card-header d-flex align-items-center justify-content-between flex-wrap row-gap-3">
              <SearchFromApi
                callback={setSearchQuery}
                rows={rows}
                setRows={setRows}
              />

              <div className="d-flex align-items-center flex-wrap row-gap-3">
                {/* Category Filter */}
                <div className="dropdown me-2">
                  <button
                    type="button"
                    className="btn btn-white btn-md dropdown-toggle"
                    data-bs-toggle="dropdown"
                  >
                    {categories.find(
                      (item) => String(item.value) === String(selectedCategory),
                    )?.label || "All Categories"}
                  </button>

                  <ul className="dropdown-menu dropdown-menu-end p-2">
                    <li>
                      <button
                        type="button"
                        className="dropdown-item"
                        onClick={() => setSelectedCategory("")}
                      >
                        All Categories
                      </button>
                    </li>

                    {categories.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          className="dropdown-item"
                          onClick={() => setSelectedCategory(item.value)}
                        >
                          {item.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Status Filter */}
                <div className="dropdown">
                  <button
                    type="button"
                    className="btn btn-white btn-md dropdown-toggle"
                    data-bs-toggle="dropdown"
                  >
                    {selectedStatus === "All" ? "All Status" : selectedStatus}
                  </button>

                  <ul className="dropdown-menu dropdown-menu-end p-2">
                    {["All", "Active", "Inactive"].map((status) => (
                      <li key={status}>
                        <button
                          type="button"
                          className="dropdown-item"
                          onClick={() => setSelectedStatus(status)}
                        >
                          {status === "All" ? "All Status" : status}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="card-body">
              <div className="table-responsive sub-category-table">
                <PrimeDataTable
                  column={columns}
                  data={filteredData}
                  searchQuery={undefined}
                  rows={rows}
                  setRows={setRows}
                  currentPage={currentPage}
                  setCurrentPage={setCurrentPage}
                  totalRecords={filteredData.length}
                  selectionMode="checkbox"
                  selection={selectedSubcategories}
                  onSelectionChange={(e) => setSelectedSubcategories(e.value)}
                  dataKey="id"
                />
              </div>
            </div>
          </div>
        </div>

        <CommonFooter />
      </div>
    </>
  );
};

export default SubCategories;
