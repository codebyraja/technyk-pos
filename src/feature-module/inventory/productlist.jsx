import React, { useMemo } from "react";

import PrimeDataTable from "../../components/data-table";
import PageHeader from "../../components/common/pageheader";
import SummaryCard from "../../components/common/summarycard";
import SearchFilter from "../../components/common/searchfilter";
import LoadingState from "../../components/common/loadingstate";
import ErrorState from "../../components/common/errorstate";
import EmptyState from "../../components/common/emptystate";
import StatusBadge from "../../components/common/statusbadge";
import TableActions from "../../components/common/tableactions";

import { formatCurrency } from "../../utils/common/formatters";
import { isActiveStatus } from "../../utils/common";
import { useProductListPage } from "../../core/hooks/useItemMaster";

const ProductList = () => {
  const {
    items,
    loading,
    error,
    fetchItems,
    currentPage,
    setCurrentPage,
    rows,
    setRows,
    totalRecords,
    activeCount,
    inactiveCount,
    mainGroupCount,
    filters,
    handleSearchChange,
    handleRowsChange,
    handleAdd,
    handleEdit,
    handleView,
    handleStatusChange,
    
  } = useProductListPage();

  const columns = useMemo(
    () => [
      {
        header: "Item",
        field: "itemName",
        key: "itemName",
        sortable: true,
        body: (item) => (
          <div>
            <h6 className="mb-0">{item.itemName || "—"}</h6>
            <small className="text-muted">{item.code || "—"}</small>
          </div>
        ),
      },
      {
        header: "Main Group",
        field: "mainGroupName",
        key: "mainGroupName",
        sortable: true,
        body: (item) => item.mainGroupName || "—",
      },
      {
        header: "Group / Sub Group",
        field: "groupName",
        key: "groupName",
        sortable: true,
        body: (item) => (
          <div>
            <span>{item.groupName || "—"}</span>
            {item.subGroupName && (
              <small className="text-muted d-block">{item.subGroupName}</small>
            )}
          </div>
        ),
      },
      {
        header: "Alias / ERP Code",
        field: "aliasCode",
        key: "aliasCode",
        sortable: true,
        body: (item) => item.aliasCode || "—",
      },
      {
        header: "Unit",
        field: "unitName",
        key: "unitName",
        sortable: true,
        body: (item) => item.unitName || "—",
      },
      {
        header: "Rate",
        field: "rate",
        key: "rate",
        sortable: true,
        body: (item) => (
          <span className="fw-semibold">{formatCurrency(item.rate)}</span>
        ),
      },
      {
        header: "GST Rate",
        field: "gstRate",
        key: "gstRate",
        sortable: true,
        body: (item) => item.gstRate || "—",
      },
      {
        header: "HSN Code",
        field: "hsnCode",
        key: "hsnCode",
        sortable: true,
        body: (item) => item.hsnCode || "—",
      },
      {
        header: "Status",
        field: "status",
        key: "status",
        sortable: true,
        body: (item) => <StatusBadge status={item.status} />,
      },
      {
        header: "Actions",
        field: "actions",
        key: "actions",
        sortable: false,
        body: (item) => (
          <TableActions
            onView={() => handleView(item)}
            onEdit={() => handleEdit(item)}
            onStatusChange={() => handleStatusChange(item)}
            isActive={isActiveStatus(item.status)}
          />
        ),
      },
    ],
    [handleView, handleEdit, handleStatusChange],
  );

  return (
    <div className="page-wrapper">
      <div className="content">
        <PageHeader
          title="Item Master"
          description="Manage item details, groups, rates and tax information"
          actions={[
            {
              key: "add",
              label: "Add Item",
              icon: "ti ti-circle-plus",
              className: "btn btn-primary",
              onClick: handleAdd,
            },
          ]}
        />

        <div className="row">
          <SummaryCard
            title="Total Items"
            value={totalRecords}
            icon="ti ti-package"
            iconClass="bg-primary-transparent"
          />
          <SummaryCard
            title="Active Items"
            value={activeCount}
            icon="ti ti-circle-check"
            iconClass="bg-success-transparent"
          />
          <SummaryCard
            title="Inactive Items"
            value={inactiveCount}
            icon="ti ti-circle-x"
            iconClass="bg-danger-transparent"
          />
          <SummaryCard
            title="Main Groups"
            value={mainGroupCount}
            icon="ti ti-category"
            iconClass="bg-warning-transparent"
          />
        </div>

        <div className="card table-list-card">
          <div className="card-header">
            <SearchFilter
              searchCallback={handleSearchChange}
              rows={rows}
              setRows={handleRowsChange}
              filters={filters}
            />
          </div>

          <div className="card-body">
            {loading ? (
              <LoadingState message="Loading items..." />
            ) : error ? (
              <ErrorState message={error} onRetry={fetchItems} />
            ) : (
              <>
                <div className="table-responsive">
                  <PrimeDataTable
                    column={columns}
                    data={items}
                    rows={rows}
                    setRows={setRows}
                    currentPage={currentPage}
                    setCurrentPage={setCurrentPage}
                    totalRecords={totalRecords}
                    dataKey="id"
                  />
                </div>

                {items.length === 0 && (
                  <EmptyState
                    message="No items found."
                    icon="ti ti-package-off"
                  />
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductList;
