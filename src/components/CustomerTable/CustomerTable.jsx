// src/components/CustomerTable/CustomerTable.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { db } from '../../db';
import { useDebounce } from '../../hooks/useDebounce';
import { FiUser } from 'react-icons/fi';
import './CustomerTable.css';

const PAGE_SIZE = 30;

// Helper to format the date
function formatDate(isoString) {
  if (!isoString) return 'N/A';
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(isoString));
}

// Helper for dynamic JS sorting
function dynamicSort(data, key, direction) {
  return data.sort((a, b) => {
    let valA = a[key];
    let valB = b[key];

    // Handle date sorting
    if (key === 'lastMessageAt') {
      valA = new Date(valA).getTime() || 0;
      valB = new Date(valB).getTime() || 0;
    }

    let comparison = 0;
    if (valA > valB) {
      comparison = 1;
    } else if (valA < valB) {
      comparison = -1;
    }

    return direction === 'asc' ? comparison : comparison * -1;
  });
}

function CustomerTable({ searchTerm, sortConfig, setSortConfig }) {
  const [customers, setCustomers] = useState([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  const debouncedSearchTerm = useDebounce(searchTerm, 250);

  // Observer for infinite scroll
  const observer = useRef();
  const lastCustomerElementRef = useCallback(
    (node) => {
      if (isLoading || !hasMore) return;
      if (observer.current) observer.current.disconnect();
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          setPage((prevPage) => prevPage + 1);
        }
      });
      if (node) observer.current.observe(node);
    },
    [isLoading, hasMore]
  );

  // Data fetching logic
  useEffect(() => {
    async function fetchCustomers() {
      if (!hasMore && page !== 0) return;

      setIsLoading(true);
      if (page === 0) {
        setIsSearching(true);
      }

      try {
        let collection;

        if (debouncedSearchTerm) {
          // --- SEARCH IS ACTIVE ---
          const term = debouncedSearchTerm;
          collection = db.customers
            .where('name')
            .startsWithIgnoreCase(term)
            .or('email')
            .startsWithIgnoreCase(term)
            .or('phone')
            .startsWith(term);

          let searchResults = await collection.toArray();
          searchResults = dynamicSort(
            searchResults,
            sortConfig.key,
            sortConfig.direction
          );

          const paginatedData = searchResults.slice(
            page * PAGE_SIZE,
            (page + 1) * PAGE_SIZE
          );

          // **** THIS IS THE FIX ****
          // Use functional update to avoid 'customers' dependency
          setCustomers(
            (prev) => (page === 0 ? paginatedData : [...prev, ...paginatedData])
          );
          setHasMore(searchResults.length > (page + 1) * PAGE_SIZE);
        } else {
          // --- NO SEARCH ACTIVE ---
          collection = db.customers.orderBy(sortConfig.key);
          if (sortConfig.direction === 'desc') {
            collection = collection.reverse();
          }

          const newData = await collection
            .offset(page * PAGE_SIZE)
            .limit(PAGE_SIZE)
            .toArray();

          // **** THIS IS THE FIX ****
          // Use functional update to avoid 'customers' dependency
          setCustomers((prev) => (page === 0 ? newData : [...prev, ...newData]));
          setHasMore(newData.length === PAGE_SIZE);
        }
      } catch (error) {
        console.error('Failed to fetch customers:', error);
      }

      setIsLoading(false);
      setIsSearching(false);
    }

    fetchCustomers();
    
    // **** THIS IS THE FIX ****
    // Removed 'customers' from the dependency array
  }, [page, debouncedSearchTerm, sortConfig, hasMore]);

  // Reset page to 0 when search or sort changes
  useEffect(() => {
    setPage(0);
    setCustomers([]); // Clear old results
    setHasMore(true); // Reset hasMore
  }, [debouncedSearchTerm, sortConfig]);

  // Sort click handler
  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  // Helper to render the sort arrow
  const getSortArrow = (key) => {
    if (sortConfig.key !== key) return null;
    return sortConfig.direction === 'asc' ? ' ▲' : ' ▼';
  };

  return (
    <>
      {isSearching && (
        <div className="table-loader-overlay">
          <div className="spinner"></div>
        </div>
      )}
      <table className="customer-table">
        <thead>
          <tr>
            <th className="col-checkbox">
              <input type="checkbox" />
            </th>
            <th className="col-customer" onClick={() => handleSort('name')}>
              Customer {getSortArrow('name')}
            </th>
            <th className="col-score" onClick={() => handleSort('score')}>
              Score {getSortArrow('score')}
            </th>
            <th className="col-email" onClick={() => handleSort('email')}>
              Email {getSortArrow('email')}
            </th>
            <th
              className="col-last-message"
              onClick={() => handleSort('lastMessageAt')}
            >
              Last message sent at {getSortArrow('lastMessageAt')}
            </th>
            <th className="col-added-by" onClick={() => handleSort('addedBy')}>
              Added by {getSortArrow('addedBy')}
            </th>
          </tr>
        </thead>
        <tbody>
          {customers.map((customer, index) => {
            // Attach the observer to the last element
            const ref =
              index === customers.length - 1 ? lastCustomerElementRef : null;
            return (
              <tr key={customer.id} ref={ref}>
                <td className="col-checkbox">
                  <input type="checkbox" />
                </td>
                <td className="col-customer">
                  <div className="customer-cell">
                    {customer.avatar ? (
                      <img
                        src={customer.avatar}
                        alt={customer.name}
                        className="customer-avatar"
                      />
                    ) : (
                      <div className="customer-avatar-default">
                        <FiUser />
                      </div>
                    )}
                    <div className="customer-info">
                      <div className="customer-name">{customer.name}</div>
                      <div className="customer-phone">{customer.phone}</div>
                    </div>
                  </div>
                </td>
                <td className="col-score">{customer.score}</td>
                <td className="col-email">{customer.email}</td>
                <td className="col-last-message">
                  {formatDate(customer.lastMessageAt)}
                </td>
                <td className="col-added-by">
                  <FiUser className="added-by-icon" />
                  {customer.addedBy}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {isLoading && !isSearching && (
        <div className="table-loader-bottom">
          <div className="spinner"></div>
        </div>
      )}
      {!isLoading && !hasMore && customers.length > 0 && (
        <div className="table-end-message">End of results.</div>
      )}
      {!isLoading && customers.length === 0 && (
        <div className="table-end-message">No customers found.</div>
      )}
    </>
  );
}

export default CustomerTable;