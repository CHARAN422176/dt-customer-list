import { useState, useEffect } from 'react';
import { db } from './db';
import { checkAndGenerateData } from './dataGenerator';
import Header from './components/Header/Header';
import Filters from './components/Filters/Filters';
import CustomerTable from './components/CustomerTable/CustomerTable';
import './App.css';

function App() {
  const [loadingMessage, setLoadingMessage] = useState(
    'Initializing database...'
  );
  const [isDataReady, setIsDataReady] = useState(false);
  const [totalCustomers, setTotalCustomers] = useState(0);

  // State for search and sort
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({
    key: 'lastMessageAt',
    direction: 'desc',
  });

  // Check and generate data on mount
  useEffect(() => {
    async function setup() {
      const ready = await checkAndGenerateData(setLoadingMessage);
      setIsDataReady(ready);
      if (ready) {
        const count = await db.customers.count();
        setTotalCustomers(count);
      }
    }
    setup();
  }, []);

  // Effect to update status when data generation finishes
  useEffect(() => {
    if (loadingMessage.startsWith('Generation complete')) {
      setIsDataReady(true);
      db.customers.count().then(setTotalCustomers);
    }
  }, [loadingMessage]);

  return (
    <div className="app-container">
      <Header totalCustomers={totalCustomers} />
      
      {!isDataReady ? (
        <div className="loading-container">
          <h2>Loading Customer Data</h2>
          <p>{loadingMessage}</p>
          <div className="spinner"></div>
        </div>
      ) : (
        <>
          <Filters searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
          <div className="table-wrapper">
            <CustomerTable
              searchTerm={searchTerm}
              sortConfig={sortConfig}
              setSortConfig={setSortConfig}
            />
          </div>
        </>
      )}
    </div>
  );
}

export default App;