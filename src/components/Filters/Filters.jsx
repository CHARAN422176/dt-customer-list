import React, { useState } from 'react';
import { FiSearch, FiFilter } from 'react-icons/fi';
import './Filters.css';

function Filters({ searchTerm, setSearchTerm }) {
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  return (
    <div className="filter-bar">
      <div className="search-container">
        <FiSearch className="search-icon" />
        <input
          type="text"
          placeholder="Search Customers (Name, Email, or Phone)"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
      </div>
      <div className="filter-dropdown-container">
        <button
          className="filter-button"
          onClick={() => setIsFilterOpen(!isFilterOpen)}
        >
          <FiFilter className="filter-icon" />
          <span>Add Filters</span>
        </button>
        {isFilterOpen && (
          <div className="filter-dropdown-menu">
            <div>Filter 1</div>
            <div>Filter 2</div>
            <div>Filter 3</div>
            <div>Filter 4</div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Filters;