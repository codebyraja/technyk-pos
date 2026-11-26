import React from "react";
import SearchFromApi from "../data-table/search";

const SearchFilter = ({ searchCallback, rows, setRows, filters = [] }) => {
  return (
    <div className="d-flex align-items-center justify-content-between flex-wrap row-gap-3">
      <SearchFromApi callback={searchCallback} rows={rows} setRows={setRows} />

      {filters.length > 0 && (
        <div className="d-flex align-items-center flex-nowrap gap-2">
          {filters.map((filter) => (
            <div key={filter.key}>
              {filter.type === "select" && (
                <select
                  className="form-select"
                  value={filter.value}
                  onChange={filter.onChange}
                  aria-label={filter.label}
                  style={{
                    width: filter.width || 160,
                    minWidth: filter.width || 160,
                  }}
                >
                  {filter.options.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchFilter;
