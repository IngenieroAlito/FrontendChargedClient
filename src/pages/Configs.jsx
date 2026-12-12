import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { API } from '../API.js';
import { useAuth } from '../Autenticador.jsx';
const FormatearFecha = (fecha) => new Date(fecha).toLocaleDateString('es-AR');
export function ListaConfiguraciones() {
  const { user: usuario } = useAuth();
  const esAdministrador = usuario.rol === 'Administrador';
  const [lista, setLista] = useState(null);
  const [mensajeError, setMensajeError] = useState('');
  const cargar = () => API(esAdministrador ? '/configs/todas' : '/configs').then(setLista).catch((error) => setMensajeError(error.message));
  useEffect(() => { cargar(); }, []);
  async function eliminar(configuracion) {
    if (!confirm(`¿Eliminar la configuración "${configuracion.nombre}"?`)) return;
    try { await API(`/configs/${configuracion.id}`, { method: 'DELETE' }); cargar(); } catch (error) { setMensajeError(error.message); }
  }
  return (
    <section>
      <div className="head">
        <h1>{esAdministrador ? 'Configuraciones de los jugadores' : 'Mis configuraciones'}</h1>
        {!esAdministrador && <Link className="btn primary" to="/configs/nueva">Nueva configuración</Link>}
      </div>
      {mensajeError && <p className="error" role="alert">{mensajeError}</p>}
      {lista && !lista.length && (
        <p className="vacio">
          {esAdministrador
            ? 'Todavía no hay configuraciones de jugadores.'
            : 'Todavía no tenés configuraciones. Creá una para guardar qué módulos usás y con qué teclas.'}
        </p>
      )}
      {lista?.length > 0 && (
        <div className="tabla">
          <table>
            <thead>
              <tr>
                {esAdministrador && <th>Jugador</th>}
                <th>Nombre</th><th>Módulos activos</th><th>Creada</th><th></th>
              </tr>
            </thead>
            <tbody>
              {lista.map((configuracion) => (
                <tr key={configuracion.id}>
                  {esAdministrador && <td>{configuracion.usuario}</td>}
                  <td>{configuracion.nombre}</td><td>{configuracion.activos}</td><td>{FormatearFecha(configuracion.creada)}</td>
                  <td className="acc">
                    {esAdministrador ? (
                      <Link className="btn small" to={`/configs/ver/${configuracion.id}`}>Ver</Link>
                    ) : (
                      <>
                        <Link className="btn small" to={`/configs/${configuracion.id}`}>Editar</Link>
                        <button className="btn small danger" onClick={() => eliminar(configuracion)}>Eliminar</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
export function DetalleConfiguracion() {
  const { id } = useParams();
  const [configuracion, setConfiguracion] = useState(null);
  const [mensajeError, setMensajeError] = useState('');
  useEffect(() => {
    API(`/configs/todas/${id}`).then(setConfiguracion).catch((error) => setMensajeError(error.message));
  }, [id]);
  return (
    <section>
      <div className="head">
        <h1>{configuracion ? configuracion.nombre : 'Configuración'}</h1>
        <Link className="btn" to="/">Volver</Link>
      </div>
      {configuracion && <p>Jugador: <strong>{configuracion.usuario}</strong></p>}
      {mensajeError && <p className="error" role="alert">{mensajeError}</p>}
      {configuracion && !configuracion.detalles.length && <p className="vacio">Esta configuración no tiene módulos guardados.</p>}
      {configuracion?.detalles.length > 0 && (
        <div className="tabla">
          <table>
            <thead><tr><th>Módulo</th><th>Estado</th><th>Tecla</th><th>Parámetros</th></tr></thead>
            <tbody>
              {configuracion.detalles.map((detalle) => (
                <tr key={detalle.modulo}>
                  <td>{detalle.modulo}</td>
                  <td>{detalle.estado ? 'Activado' : 'Desactivado'}</td>
                  <td>{detalle.tecla || '—'}</td>
                  <td>{Object.keys(detalle.parametros || {}).length ? JSON.stringify(detalle.parametros) : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
export function EditorConfiguracion() {
  const { id } = useParams();
  const nuevo = id === 'nueva';
  const navegar = useNavigate();
  const [modulos, setModulos] = useState([]);
  const [nombre, setNombre] = useState('');
  const [filas, setFilas] = useState({});
  const [mensajeError, setMensajeError] = useState('');
  const [guardando, setGuardando] = useState(false);
  useEffect(() => {
    (async () => {
      try {
        setModulos(await API('/modulos'));
        if (!nuevo) {
          const configuracion = await API(`/configs/${id}`);
          setNombre(configuracion.nombre);
          setFilas(Object.fromEntries(configuracion.detalles.map((detalle) => [detalle.idModulo, {
            estado: detalle.estado, tecla: detalle.tecla || '',
            parametros: Object.keys(detalle.parametros || {}).length ? JSON.stringify(detalle.parametros) : '',
          }])));
        }
      } catch (error) { setMensajeError(error.message); }
    })();
  }, [id, nuevo]);
  const actualizarFila = (idModulo, cambios) =>
    setFilas((anteriores) => ({ ...anteriores, [idModulo]: { estado: false, tecla: '', parametros: '', ...anteriores[idModulo], ...cambios } }));
  async function guardar(evento) {
    evento.preventDefault();
    setMensajeError('');
    setGuardando(true);
    try {
      const detalles = modulos
        .filter((modulo) => { const fila = filas[modulo.id]; return fila && (fila.estado || fila.tecla || fila.parametros.trim()); })
        .map((modulo) => {
          const fila = filas[modulo.id];
          let parametros = {};
          if (fila.parametros.trim()) {
            try { parametros = JSON.parse(fila.parametros); }
            catch { throw new Error(`Los parámetros de "${modulo.nombre}" no son un JSON válido. Ejemplo: {"alcance": 3}`); }
          }
          return { idModulo: modulo.id, estado: fila.estado, tecla: fila.tecla, parametros };
        });
      await API(nuevo ? '/configs' : `/configs/${id}`, { method: nuevo ? 'POST' : 'PUT', body: { nombre, detalles } });
      navegar('/');
    } catch (error) {
      setMensajeError(error.message);
      setGuardando(false);
    }
  }
  const categorias = [...new Set(modulos.map((modulo) => modulo.categoria))];
  return (
    <section>
      <div className="head"><h1>{nuevo ? 'Nueva configuración' : 'Editar configuración'}</h1></div>
      <form onSubmit={guardar}>
        <label className="nombre">
          Nombre
          <input value={nombre} onChange={(evento) => setNombre(evento.target.value)} maxLength={50} required />
        </label>
        {categorias.map((categoria) => (
          <fieldset key={categoria}>
            <legend>{categoria}</legend>
            {modulos.filter((modulo) => modulo.categoria === categoria).map((modulo) => {
              const fila = filas[modulo.id] || { estado: false, tecla: '', parametros: '' };
              return (
                <div className="mod" key={modulo.id}>
                  <label className="check">
                    <input type="checkbox" checked={fila.estado} onChange={(evento) => actualizarFila(modulo.id, { estado: evento.target.checked })} />
                    {modulo.nombre}
                  </label>
                  <input aria-label={`Tecla de ${modulo.nombre}`} placeholder="Tecla" maxLength={15} value={fila.tecla}
                    onChange={(evento) => actualizarFila(modulo.id, { tecla: evento.target.value })} />
                  <input aria-label={`Parámetros de ${modulo.nombre}`} placeholder='Parámetros JSON, ej. {"valor": 2}'
                    value={fila.parametros} onChange={(evento) => actualizarFila(modulo.id, { parametros: evento.target.value })} />
                </div>
              );
            })}
          </fieldset>
        ))}
        {!modulos.length && !mensajeError && <p className="vacio">No hay módulos cargados todavía.</p>}
        {mensajeError && <p className="error" role="alert">{mensajeError}</p>}
        <div className="acc">
          <button className="btn primary" disabled={guardando}>Guardar configuración</button>
          <Link className="btn" to="/">Cancelar</Link>
        </div>
      </form>
    </section>
  );
}