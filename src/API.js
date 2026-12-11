import { MostrarAviso, Resguardar } from './Respaldo.js';
const BASE_URL = import.meta.env.VITE_API_URL || '';
export const ObtenerToken = () => localStorage.getItem('token');
const MENSAJES_EXITO = {
  POST: 'Creado correctamente',
  PUT: 'Cambios guardados correctamente',
  DELETE: 'Eliminado correctamente',
};
const NO_GUARDADO = ' Los cambios no se guardaron y quedaron resguardados en este navegador.';
const ErrorEstado = (mensaje, estado) => Object.assign(new Error(mensaje), { status: estado });
const SinConexion = (estado, datos) => [502, 503, 504].includes(estado) || (estado >= 500 && !datos);
export async function API(ruta, { method: metodo = 'GET', body: cuerpo } = {}) {
  const token = ObtenerToken();
  const escritura = metodo !== 'GET' && !ruta.startsWith('/autenticacion');
  let respuesta;
  try {
    respuesta = await fetch(`${BASE_URL}/api${ruta}`, {
      method: metodo,
      headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
      body: cuerpo && JSON.stringify(cuerpo),
    });
  } catch {
    if (escritura) Resguardar(metodo, ruta, cuerpo);
    throw ErrorEstado('No se pudo conectar con el servidor.' + (escritura ? NO_GUARDADO : ''));
  }
  const datos = respuesta.status === 204 ? null : await respuesta.json().catch(() => null);
  if (!respuesta.ok) {
    if (respuesta.status === 401) window.dispatchEvent(new Event('sesion-vencida'));
    if (SinConexion(respuesta.status, datos)) {
      const motivo = datos?.code === 'BD_NO_DISPONIBLE'
        ? 'No se pudo conectar con la base de datos.'
        : 'No se pudo conectar con el servidor.';
      if (escritura) Resguardar(metodo, ruta, cuerpo);
      throw ErrorEstado(motivo + (escritura ? NO_GUARDADO : ''), respuesta.status);
    }
    throw ErrorEstado(datos?.error || 'No se pudo conectar con el servidor', respuesta.status);
  }
  if (escritura) MostrarAviso(MENSAJES_EXITO[metodo] || 'Guardado correctamente');
  return datos;
}
export function WebSocketURL() {
  const base = BASE_URL ? BASE_URL.replace(/^http/, 'ws') : `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}`;
  return `${base}/ws?token=${ObtenerToken()}`;
}