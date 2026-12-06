import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
        <Toaster position="top-center" toastOptions={{ style: { borderRadius: '14px', background: '#08282D', color: '#fff', fontSize: '14px' }, success: { iconTheme: { primary: '#FFC145', secondary: '#08282D' } } }} />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
