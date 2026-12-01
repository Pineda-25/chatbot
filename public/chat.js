const formulario = document.querySelector('#formulario');
const campo = document.querySelector('#mensaje');
const mensajes = document.querySelector('#mensajes');
const estado = document.querySelector('#estado');
const boton = formulario.querySelector('button');
const sesion = crypto.randomUUID();

function agregarMensaje(texto, tipo) {
  const mensaje = document.createElement('div');
  mensaje.className = `mensaje ${tipo}`;
  mensaje.textContent = texto;
  mensajes.appendChild(mensaje);
  mensajes.scrollTop = mensajes.scrollHeight;
}

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const mensaje = campo.value.trim();
  if (!mensaje) return;
  agregarMensaje(mensaje, 'cliente');
  campo.value = '';
  boton.disabled = true;
  estado.textContent = 'Escribiendo...';

  try {
    const respuesta = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mensaje, sesion })
    });
    const resultado = await respuesta.json();
    if (!respuesta.ok) throw new Error(resultado.error);
    agregarMensaje(resultado.respuesta, 'asistente');
  } catch (error) {
    agregarMensaje(error.message || 'No se pudo conectar con el servidor.', 'asistente');
  } finally {
    estado.textContent = '';
    boton.disabled = false;
    campo.focus();
  }
});
