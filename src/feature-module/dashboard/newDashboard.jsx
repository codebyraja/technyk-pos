import React, { useState } from "react";
import Chart from "react-apexcharts";
import CountUp from "react-countup";
import { Link } from "react-router-dom";
import { all_routes } from "../../routes/all_routes";
import {
  dash1,
  dash2,
  dash3,
  dash4,
  stockImg01,
  stockImg02,
  stockImg03,
  stockImg06,
  expireProduct01,
  expireProduct02,
  expireProduct03,
  expireProduct04,
} from "../../utils/imagepath";

const NewDashboard = () => {
  const route = all_routes;
  const [viewType, setViewType] = useState("graph");
  const [metricFilter, setMetricFilter] = useState("gross");
  const [outletFilter, setOutletFilter] = useState("top");

  const [chartOptions] = useState({
    chart: {
      type: "area",
      height: 310,
      toolbar: { show: false },
      zoom: { enabled: false },
    },
    colors: ["#28C76F", "#0284c7"],
    fill: {
      type: "gradient",
      gradient: {
        shadeIntensity: 1,
        opacityFrom: 0.35,
        opacityTo: 0.05,
        stops: [0, 90, 100],
      },
    },
    stroke: {
      curve: "smooth",
      width: 2.5,
    },
    dataLabels: { enabled: false },
    xaxis: {
      categories: ["8 AM", "10 AM", "12 PM", "2 PM", "4 PM", "6 PM", "8 PM", "10 PM"],
      labels: {
        style: { colors: "#6b7280", fontSize: "12px" },
      },
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
    yaxis: {
      min: 0,
      max: 50000,
      tickAmount: 5,
      labels: {
        formatter: (val) => `₹${val.toLocaleString()}`,
        style: { colors: "#6b7280", fontSize: "12px" },
      },
    },
    grid: {
      borderColor: "#f1f5f9",
      strokeDashArray: 3,
    },
    tooltip: {
      y: {
        formatter: (val) => `₹${val.toLocaleString()}`,
      },
    },
  });

  const chartSeries = [
    {
      name: "Gross Sales",
      data: [3500, 7200, 18500, 24000, 19200, 31000, 48920, 15000],
    },
  ];

  return (
    <div className="page-wrapper">
      <div className="content">
        {/* 1. TOP SNAPSHOT ALERT BANNER */}
        <div
          className="alert alert-dismissible fade show border-0 rounded-3 shadow-sm d-flex align-items-center justify-content-between p-3 mb-4"
          style={{
            background: "linear-gradient(90deg, #ecfdf5 0%, #f0fdf4 100%)",
            borderLeft: "4px solid #059669",
          }}
        >
          <div className="d-flex align-items-center gap-3">
            <span
              className="badge d-flex align-items-center justify-content-center rounded-circle"
              style={{ width: "36px", height: "36px", background: "#059669", color: "#fff" }}
            >
              <i className="feather icon-zap" />
            </span>
            <div>
              <div className="d-flex align-items-center gap-2">
                <h6 className="mb-0 fw-bold text-dark fs-14">
                  Today's Snapshot is ready across all outlets
                </h6>
                <span className="badge bg-success text-white fs-10 px-2 py-1 rounded-pill">
                  NEW
                </span>
              </div>
              <p className="mb-0 text-muted fs-12">
                Sales, orders, brand performance and store status for yesterday
              </p>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-success rounded-pill px-3 py-1 fw-semibold d-flex align-items-center gap-1"
          >
            View Snapshot <i className="feather icon-chevron-right" />
          </button>
        </div>

        {/* 2. SECTION TITLE & HEADER ACTION BUTTONS */}
        <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
          <div>
            <h5 className="card-title mb-0">All Outlet Statistics</h5>
          </div>
          <div className="d-flex align-items-center gap-2">
            <div className="btn btn-white btn-sm border d-flex align-items-center gap-2 shadow-none">
              <i className="feather icon-calendar text-muted" />
              <span>17th Oct</span>
            </div>
            <button type="button" className="btn btn-white btn-sm border d-flex align-items-center gap-1 shadow-none">
              <i className="feather icon-map-pin text-muted" />
              Create Zone
            </button>
            <button type="button" className="btn btn-white btn-sm border d-flex align-items-center gap-1 shadow-none">
              <i className="feather icon-download text-muted" />
              Export Data
            </button>
          </div>
        </div>

        {/* 3. 5 PETPOOJA-STYLE METRIC CARDS */}
        <div className="row g-3 mb-4">
          <div className="col-xl col-md-4 col-sm-6 col-12 d-flex">
            <div className="card dash-widget w-100 mb-0 shadow-sm">
              <div className="card-body p-3">
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <span className="text-muted fs-13 fw-semibold">Gross Sales</span>
                  <img src={dash1} alt="icon" style={{ width: "24px", height: "24px" }} />
                </div>
                <h4 className="fw-bold text-dark my-1">
                  <CountUp start={0} end={48920} duration={2} prefix="₹" />
                </h4>
                <p className="text-muted fs-11 mb-0">Total Sales of 1 outlet</p>
              </div>
            </div>
          </div>

          <div className="col-xl col-md-4 col-sm-6 col-12 d-flex">
            <div className="card dash-widget dash1 w-100 mb-0 shadow-sm">
              <div className="card-body p-3">
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <span className="text-muted fs-13 fw-semibold">Net Sales</span>
                  <img src={dash2} alt="icon" style={{ width: "24px", height: "24px" }} />
                </div>
                <h4 className="fw-bold text-dark my-1">
                  <CountUp start={0} end={44200} duration={2} prefix="₹" />
                </h4>
                <p className="text-muted fs-11 mb-0">Total Sales of 1 outlet</p>
              </div>
            </div>
          </div>

          <div className="col-xl col-md-4 col-sm-6 col-12 d-flex">
            <div className="card dash-widget dash2 w-100 mb-0 shadow-sm">
              <div className="card-body p-3">
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <span className="text-muted fs-13 fw-semibold">Online Sales</span>
                  <i className="feather icon-globe text-muted" />
                </div>
                <h4 className="fw-bold text-dark my-1">
                  <CountUp start={0} end={18500} duration={2} prefix="₹" />
                </h4>
                <p className="text-muted fs-11 mb-0">37.8% generated from Online</p>
              </div>
            </div>
          </div>

          <div className="col-xl col-md-4 col-sm-6 col-12 d-flex">
            <div className="card dash-widget dash3 w-100 mb-0 shadow-sm">
              <div className="card-body p-3">
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <span className="text-muted fs-13 fw-semibold">Offline Sales</span>
                  <img src={dash3} alt="icon" style={{ width: "24px", height: "24px" }} />
                </div>
                <h4 className="fw-bold text-dark my-1">
                  <CountUp start={0} end={30420} duration={2} prefix="₹" />
                </h4>
                <p className="text-muted fs-11 mb-0">62.2% generated from Dine-in</p>
              </div>
            </div>
          </div>

          <div className="col-xl col-md-4 col-sm-6 col-12 d-flex">
            <div className="card dash-widget w-100 mb-0 shadow-sm">
              <div className="card-body p-3">
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <span className="text-muted fs-13 fw-semibold">Cash Collected</span>
                  <img src={dash4} alt="icon" style={{ width: "24px", height: "24px" }} />
                </div>
                <h4 className="fw-bold text-dark my-1">
                  <CountUp start={0} end={12350} duration={2} prefix="₹" />
                </h4>
                <p className="text-muted fs-11 mb-0">Collected via Cash Desk</p>
              </div>
            </div>
          </div>
        </div>

        {/* 4. OUTLET STATISTICS GRAPH SECTION */}
        <div className="card shadow-sm mb-4">
          <div className="card-header border-bottom-0 pb-0">
            <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
              <h5 className="card-title mb-0">Outlet Statistics</h5>

              {/* Graph / List Switcher Button Group */}
              <div className="btn-group btn-group-sm p-1 bg-light rounded" role="group">
                <button
                  type="button"
                  className={`btn rounded-2 px-3 fw-semibold border-0 ${
                    viewType === "graph" ? "btn-white shadow-sm text-primary" : "text-muted"
                  }`}
                  onClick={() => setViewType("graph")}
                >
                  {viewType === "graph" && <span className="me-1">✓</span>} Graph
                </button>
                <button
                  type="button"
                  className={`btn rounded-2 px-3 fw-semibold border-0 ${
                    viewType === "list" ? "btn-white shadow-sm text-primary" : "text-muted"
                  }`}
                  onClick={() => setViewType("list")}
                >
                  {viewType === "list" && <span className="me-1">✓</span>} List
                </button>
              </div>
            </div>

            {/* Filter Dropdowns */}
            <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mt-3 pt-2 border-top">
              <div className="d-flex align-items-center gap-2">
                <select
                  className="form-select form-select-sm"
                  style={{ width: "140px" }}
                  value={metricFilter}
                  onChange={(e) => setMetricFilter(e.target.value)}
                >
                  <option value="gross">Gross Sales</option>
                  <option value="net">Net Sales</option>
                  <option value="orders">Orders</option>
                </select>

                <select
                  className="form-select form-select-sm"
                  style={{ width: "140px" }}
                  value={outletFilter}
                  onChange={(e) => setOutletFilter(e.target.value)}
                >
                  <option value="top">↓↑ Top Outlets</option>
                  <option value="bottom">↓↑ Lowest Outlets</option>
                </select>
              </div>

              <div className="d-flex align-items-center gap-2">
                <button type="button" className="btn btn-sm btn-white border d-flex align-items-center gap-1 shadow-none">
                  <i className="feather icon-columns text-muted" /> Compare Outlets
                </button>
                <i className="feather icon-info text-muted cursor-pointer" title="Store summary info" />
              </div>
            </div>
          </div>

          <div className="card-body pt-2">
            {viewType === "graph" ? (
              <div id="sales_charts">
                <Chart
                  options={chartOptions}
                  series={chartSeries}
                  type="area"
                  height={310}
                />
              </div>
            ) : (
              <div className="table-responsive dataview">
                <table className="table table-hover">
                  <thead className="thead-light">
                    <tr>
                      <th>Outlet Name</th>
                      <th>Gross Sales</th>
                      <th>Net Sales</th>
                      <th>Orders</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="fw-bold">Main Express Counter (Kiosk 01)</td>
                      <td>₹48,920</td>
                      <td>₹44,200</td>
                      <td>384</td>
                      <td>
                        <span className="badge bg-success">Online</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewDashboard;