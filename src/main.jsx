import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ProveedorAutenticacion } from './Autenticador.jsx';
import Aplicacion from './App.jsx';
import './styles.css';
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ProveedorAutenticacion>
        <Aplicacion />
      </ProveedorAutenticacion>
    </BrowserRouter>
  </StrictMode>
);