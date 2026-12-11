import { useEffect, useState } from 'react';
import { API } from './API.js';
export function EstadoBD() {
  const [conectada, setConectada] = useState(null);
  useEffect(() => {
    let montado = true;
    const verificar = () => API('/estado')
      .then(() => montado && setConectada(true))
      .catch(() => montado && setConectada(false));
    verificar();
    const intervalo = setInterval(verificar, 10000);
    return () => { montado = false; clearInterval(intervalo); };
  }, []);
  if (conectada === null) return null;
  return <span className="estado" role="status"><i className={conectada ? 'on' : ''} />{conectada ? 'Base de datos conectada' : 'Base de datos sin conexión'}</span>;
}