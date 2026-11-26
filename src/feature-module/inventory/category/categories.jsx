import React, { useState } from "react";
import TableTopHead from "../../../components/table-top-head";

import MainGroupList from "./MainGroupList";
import GroupList from "./GroupList";
import SubGroupList from "./SubGroupList";
import PageHeader from "../../../components/common/pageheader";

const TABS = [
  {
    key: "parent",
    label: "Main Group",
    icon: "ti ti-folder",
    addLabel: "Add Main Group",
  },
  {
    key: "category",
    label: "Group",
    icon: "ti ti-category",
    addLabel: "Add Group",
  },
  {
    key: "group",
    label: "Sub Group",
    icon: "ti ti-layers-subtract",
    addLabel: "Add Sub Group",
  },
];

const CategoryList = () => {
  const [activeTab, setActiveTab] = useState("parent");
  const [addTriggers, setAddTriggers] = useState({
    parent: 0,
    category: 0,
    group: 0,
  });

  const currentTab = TABS.find((t) => t.key === activeTab) || TABS[0];

  const handleAddClick = () => {
    setAddTriggers((prev) => ({
      ...prev,
      [activeTab]: prev[activeTab] + 1,
    }));
  };

  const handleAddTriggerReset = (tabKey) => {
    setAddTriggers((prev) => ({
      ...prev,
      [tabKey]: 0,
    }));
  };

  return (
    <div className="page-wrapper">
      <div className="content">
        {/* Page Header */}
        <PageHeader
          title="Category & Group Management"
          description="Manage main groups, groups, and sub-groups"
          actions={[
            {
              key: "add",
              label: currentTab.addLabel,
              icon: "ti ti-circle-plus",
              className: "btn btn-primary",
              onClick: handleAddClick,
            },
          ]}
        />

        {/* Section Tabs */}
        <div className="mb-4">
          <div
            className="d-inline-flex flex-wrap align-items-center gap-2 p-2 bg-white border rounded-3 shadow-xs"
            role="tablist"
          >
            {TABS.map((tab) => {
              const isActive = activeTab === tab.key;

              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.key)}
                  className={`btn d-inline-flex align-items-center gap-2 px-4 py-2 rounded-2 fw-semibold border-0 transition-all ${
                    isActive
                      ? "btn-primary text-white shadow-sm"
                      : "btn-light bg-transparent text-secondary"
                  }`}
                  style={{
                    height: 40,
                    minWidth: 155,
                    justifyContent: "center",
                  }}
                >
                  <i className={`${tab.icon} fs-16`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Section Component */}
        {activeTab === "parent" && (
          <MainGroupList
            addTrigger={addTriggers.parent}
            onAddTriggerReset={() => handleAddTriggerReset("parent")}
          />
        )}

        {activeTab === "category" && (
          <GroupList
            addTrigger={addTriggers.category}
            onAddTriggerReset={() => handleAddTriggerReset("category")}
          />
        )}

        {activeTab === "group" && (
          <SubGroupList
            addTrigger={addTriggers.group}
            onAddTriggerReset={() => handleAddTriggerReset("group")}
          />
        )}
      </div>
    </div>
  );
};

export default CategoryList;
