import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../Autenticador.jsx';
export default function Auth({ registro }) {
  const { user, login } = useAuth();
  const [f, setF] = useState({ nombre: '', correo: '', contraseña: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/" replace />;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  async function submit(e) {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      await (registro
        ? login('/autenticacion/registrarse', f)
        : login('/autenticacion/iniciarsesion', { usuario: f.nombre, contraseña: f.contraseña }));
    } catch (ex) {
      setErr(ex.message);
      setBusy(false);
    }
  }
  return (
    <div className="auth">
      <h1 className="marca grande">Charged Client</h1>
      <form className="caja" onSubmit={submit}>
        <h2>{registro ? 'Crear cuenta' : 'Iniciar sesión'}</h2>
        <label>
          {registro ? 'Nombre de usuario' : 'Usuario o correo'}
          <input value={f.nombre} onChange={set('nombre')} autoComplete="username" required />
        </label>
        {registro && (
          <label>
            Correo
            <input type="email" value={f.correo} onChange={set('correo')} autoComplete="email" required />
          </label>
        )}
        <label>
          Contraseña
          <input type="password" value={f.contraseña} onChange={set('contraseña')} minLength={registro ? 8 : undefined}
            autoComplete={registro ? 'new-password' : 'current-password'} required />
        </label>
        {err && <p className="error" role="alert">{err}</p>}
        <button className="btn primary" disabled={busy}>{registro ? 'Crear cuenta' : 'Entrar'}</button>
        <p className="alt">
          {registro ? <>¿Ya tenés cuenta? <Link to="/login">Iniciá sesión</Link></>
                    : <>¿Primera vez? <Link to="/registro">Creá tu cuenta</Link></>}
        </p>
      </form>
    </div>
  );
}