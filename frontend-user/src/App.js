import React from 'react';
import { Provider, useSelector } from 'react-redux';
import { store } from './store';
import LoginPage from './pages/LoginPage';
import CheckPage from './pages/CheckPage';
import './App.css';

const AppContent = () => {
  const { token } = useSelector((s) => s.auth);
  return token ? <CheckPage /> : <LoginPage />;
};

function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
}

export default App;
