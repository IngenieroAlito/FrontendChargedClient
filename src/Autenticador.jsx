import { createContext, useContext, useEffect, useState } from 'react';
import { API, ObtenerToken } from './API.js';
const ContextoAutenticacion = createContext(null);
export const useAuth = () => useContext(ContextoAutenticacion);
export function ProveedorAutenticacion({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [listo, setListo] = useState(false);
  useEffect(() => {
    const cerrarPorVencimiento = () => { localStorage.removeItem('token'); setUsuario(null); };
    window.addEventListener('sesion-vencida', cerrarPorVencimiento);
    (ObtenerToken() ? API('/autenticacion/yo').then(setUsuario).catch(() => {}) : Promise.resolve()).finally(() => setListo(true));
    return () => window.removeEventListener('sesion-vencida', cerrarPorVencimiento);
  }, []);
  const autenticar = async (ruta, cuerpo) => {
    const { token, user: usuarioAutenticado } = await API(ruta, { method: 'POST', body: cuerpo });
    localStorage.setItem('token', token);
    setUsuario(usuarioAutenticado);
  };
  const cerrarSesion = () => { localStorage.removeItem('token'); setUsuario(null); };
  return listo ? <ContextoAutenticacion.Provider value={{ user: usuario, login: autenticar, logout: cerrarSesion }}>{children}</ContextoAutenticacion.Provider> : null;
}