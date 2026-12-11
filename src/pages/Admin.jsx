import { useEffect, useState } from 'react';
import { API, WebSocketURL } from '../API.js';
import { useAuth } from '../Autenticador.jsx';
const CATEGORIAS = ['Combate', 'Movimiento', 'Render', 'Utilidad'];
const FormatearFechaHora = (fecha) => new Date(fecha).toLocaleString('es-AR', { hour12: false });
export function Usuarios() {
  const { user: usuarioActual } = useAuth();
  const [lista, setLista] = useState([]);
  const [formulario, setFormulario] = useState(null);
  const [mensajeError, setMensajeError] = useState('');
  const cargar = () => API('/usuarios').then(setLista).catch((error) => setMensajeError(error.message));
  useEffect(() => { cargar(); }, []);
  const actualizarCampo = (campo) => (evento) => setFormulario({ ...formulario, [campo]: evento.target.value });
  async function guardar(evento) {
    evento.preventDefault();
    setMensajeError('');
    const { id, ...cuerpo } = formulario;
    try {
      await API(id ? `/usuarios/${id}` : '/usuarios', { method: id ? 'PUT' : 'POST', body: cuerpo });
      setFormulario(null);
      cargar();
    } catch (error) { setMensajeError(error.message); }
  }
  async function eliminar(usuario) {
    if (!confirm(`¿Eliminar a ${usuario.nombre}? También se borran sus configuraciones y registros.`)) return;
    setMensajeError('');
    try { await API(`/usuarios/${usuario.id}`, { method: 'DELETE' }); cargar(); } catch (error) { setMensajeError(error.message); }
  }
  return (
    <section>
      <div className="head">
        <h1>Usuarios</h1>
        <button className="btn primary" onClick={() => setFormulario({ nombre: '', correo: '', rol: 'Usuario', contraseña: '' })}>Nuevo usuario</button>
      </div>
      {mensajeError && <p className="error" role="alert">{mensajeError}</p>}
      {formulario && (
        <form className="caja fila" onSubmit={guardar}>
          <label>Usuario<input value={formulario.nombre} onChange={actualizarCampo('nombre')} required /></label>
          <label>Correo<input type="email" value={formulario.correo} onChange={actualizarCampo('correo')} required /></label>
          <label>Rol
            <select value={formulario.rol} onChange={actualizarCampo('rol')}>
              <option>Usuario</option><option>Administrador</option>
            </select>
          </label>
          <label>Contraseña
            <input type="password" value={formulario.contraseña} onChange={actualizarCampo('contraseña')} minLength={8}
              placeholder={formulario.id ? 'Vacío = no cambiarla' : 'Mínimo 8 caracteres'} required={!formulario.id} autoComplete="new-password" />
          </label>
          <div className="acc">
            <button className="btn primary">{formulario.id ? 'Guardar cambios' : 'Crear usuario'}</button>
            <button type="button" className="btn" onClick={() => setFormulario(null)}>Cancelar</button>
          </div>
        </form>
      )}
      <div className="tabla">
        <table>
          <thead><tr><th>Usuario</th><th>Correo</th><th>Rol</th><th>Alta</th><th></th></tr></thead>
          <tbody>
            {lista.map((usuario) => (
              <tr key={usuario.id}>
                <td>{usuario.nombre}</td><td>{usuario.correo}</td><td>{usuario.rol}</td><td>{FormatearFechaHora(usuario.creado)}</td>
                <td className="acc">
                  <button className="btn small" onClick={() => setFormulario({ id: usuario.id, nombre: usuario.nombre, correo: usuario.correo, rol: usuario.rol, contraseña: '' })}>Editar</button>
                  {usuario.id !== usuarioActual.id && <button className="btn small danger" onClick={() => eliminar(usuario)}>Eliminar</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
export function Modulos() {
  const [lista, setLista] = useState([]);
  const [formulario, setFormulario] = useState(null);
  const [mensajeError, setMensajeError] = useState('');
  const cargar = () => API('/modulos').then(setLista).catch((error) => setMensajeError(error.message));
  useEffect(() => { cargar(); }, []);
  const actualizarCampo = (campo) => (evento) => setFormulario({ ...formulario, [campo]: evento.target.value });
  async function guardar(evento) {
    evento.preventDefault();
    setMensajeError('');
    const { id, ...cuerpo } = formulario;
    try {
      await API(id ? `/modulos/${id}` : '/modulos', { method: id ? 'PUT' : 'POST', body: cuerpo });
      setFormulario(null);
      cargar();
    } catch (error) { setMensajeError(error.message); }
  }
  async function eliminar(modulo) {
    if (!confirm(`¿Eliminar el módulo "${modulo.nombre}"?`)) return;
    setMensajeError('');
    try { await API(`/modulos/${modulo.id}`, { method: 'DELETE' }); cargar(); }
    catch (error) { setMensajeError(error.status === 409 ? `${error.message}. Si algún usuario lo usa en una configuración, no se puede borrar.` : error.message); }
  }
  return (
    <section>
      <div className="head">
        <h1>Módulos</h1>
        <button className="btn primary" onClick={() => setFormulario({ nombre: '', categoria: CATEGORIAS[0] })}>Nuevo módulo</button>
      </div>
      {mensajeError && <p className="error" role="alert">{mensajeError}</p>}
      {formulario && (
        <form className="caja fila" onSubmit={guardar}>
          <label>Nombre<input value={formulario.nombre} onChange={actualizarCampo('nombre')} maxLength={50} required /></label>
          <label>Categoría
            <select value={formulario.categoria} onChange={actualizarCampo('categoria')}>
              {CATEGORIAS.map((categoria) => <option key={categoria}>{categoria}</option>)}
            </select>
          </label>
          <div className="acc">
            <button className="btn primary">{formulario.id ? 'Guardar cambios' : 'Crear módulo'}</button>
            <button type="button" className="btn" onClick={() => setFormulario(null)}>Cancelar</button>
          </div>
        </form>
      )}
      <div className="tabla">
        <table>
          <thead><tr><th>Nombre</th><th>Categoría</th><th></th></tr></thead>
          <tbody>
            {lista.map((modulo) => (
              <tr key={modulo.id}>
                <td>{modulo.nombre}</td><td>{modulo.categoria}</td>
                <td className="acc">
                  <button className="btn small" onClick={() => setFormulario(modulo)}>Editar</button>
                  <button className="btn small danger" onClick={() => eliminar(modulo)}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
export function Registros() {
  const [registros, setRegistros] = useState([]);
  const [enVivo, setEnVivo] = useState(false);
  const [mensajeError, setMensajeError] = useState('');
  useEffect(() => { API('/registros').then(setRegistros).catch((error) => setMensajeError(error.message)); }, []);
  useEffect(() => {
    let socket, temporizador, cerrado = false;
    const conectar = () => {
      socket = new WebSocket(WebSocketURL());
      socket.onopen = () => setEnVivo(true);
      socket.onmessage = (evento) => {
        const mensaje = JSON.parse(evento.data);
        if (mensaje.type === 'registro')
          setRegistros((anteriores) => (anteriores.some((registro) => registro.id === mensaje.data.id) ? anteriores : [{ ...mensaje.data, nuevo: true }, ...anteriores].slice(0, 200)));
      };
      socket.onclose = (cierre) => {
        setEnVivo(false);
        if (!cerrado && cierre.code !== 4401) temporizador = setTimeout(conectar, 3000);
      };
    };
    conectar();
    return () => { cerrado = true; clearTimeout(temporizador); socket?.close(); };
  }, []);
  return (
    <section>
      <div className="head">
        <h1>Registros</h1>
        <span className="estado"><i className={enVivo ? 'on' : ''} />{enVivo ? 'En vivo' : 'Reconectando…'}</span>
      </div>
      {mensajeError && <p className="error" role="alert">{mensajeError}</p>}
      {!registros.length && !mensajeError && <p className="vacio">Todavía no hay actividad. Cuando alguien inicie sesión o guarde una configuración, aparece acá al instante.</p>}
      {registros.length > 0 && (
        <div className="tabla">
          <table>
            <thead><tr><th>Fecha</th><th>Usuario</th><th>Acción</th><th>Detalle</th></tr></thead>
            <tbody>
              {registros.map((registro) => (
                <tr key={registro.id} className={registro.nuevo ? 'nuevo' : ''}>
                  <td>{FormatearFechaHora(registro.fecha)}</td><td>{registro.usuario}</td><td>{registro.accion}</td><td>{registro.descripcion}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}