import React from 'react';
import { Provider, useSelector } from 'react-redux';
import { store } from './store';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import './App.css';

const AppContent = () => {
  const { token } = useSelector((state) => state.auth);
  return token ? <DashboardPage /> : <AuthPage />;
};

function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
}

export default App;
