import React, { useEffect } from 'react';
import Layout from './components/Layout';
import { useStore } from './store';

const App: React.FC = () => {
  const { loadInitialData } = useStore();

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  return <Layout />;
};

export default App;
