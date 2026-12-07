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
        <Toaster position="top-center" toastOptions={{ style: { borderRadius: '14px', background: '#04372B', color: '#fff', fontSize: '14px', boxShadow: '0 12px 30px -10px rgba(4,55,43,.5)' }, success: { iconTheme: { primary: '#FB923C', secondary: '#04372B' } } }} />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
