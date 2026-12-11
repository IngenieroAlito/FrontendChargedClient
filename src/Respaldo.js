const CLAVE_PENDIENTES = 'pendientes_bd';
const CAMPOS_SENSIBLES = ['contraseña', 'password', 'clave'];
const Normalizar = (texto) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const EsSensible = (campo) =>
  CAMPOS_SENSIBLES.some((palabra) => Normalizar(campo).includes(Normalizar(palabra)));
export function MostrarAviso(texto) {
  const aviso = document.createElement('div');
  aviso.textContent = texto;
  aviso.setAttribute('role', 'status');
  Object.assign(aviso.style, {
    position: 'fixed', right: '24px', bottom: '24px', zIndex: 9999,
    padding: '12px 16px', maxWidth: '360px', fontWeight: '600',
    border: '2px solid #1f2a24', boxShadow: '4px 4px 0 #1f2a24',
    background: '#3f7a32', color: '#fff',
  });
  document.body.appendChild(aviso);
  setTimeout(() => aviso.remove(), 3000);
}
export function LeerPendientes() {
  try { return JSON.parse(localStorage.getItem(CLAVE_PENDIENTES)) || []; } catch { return []; }
}
export function Resguardar(metodo, ruta, datos) {
  const limpio = Object.fromEntries(
    Object.entries(datos || {}).filter(([campo]) => !EsSensible(campo))
  );
  const lista = [...LeerPendientes(), { metodo, ruta, datos: limpio, fecha: new Date().toISOString() }].slice(-50);
  try { localStorage.setItem(CLAVE_PENDIENTES, JSON.stringify(lista)); } catch {}
}