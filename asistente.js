import 'dotenv/config';
import OpenAI from 'openai';
import { buscarProductos } from './productos.js';
import { consultarEspecificaciones } from './especificaciones.js';
import { informacionCompra } from './compras.js';

const { OPENAI_BASE_URL, OPENAI_API_KEY, OPENAI_MODEL } = process.env;
if (!OPENAI_BASE_URL || !OPENAI_API_KEY || !OPENAI_MODEL) {
  throw new Error('Configura OPENAI_BASE_URL, OPENAI_API_KEY y OPENAI_MODEL en .env');
}

const cliente = new OpenAI({ baseURL: OPENAI_BASE_URL, apiKey: OPENAI_API_KEY });
const terminosInadecuados = ['muerte', 'armas', 'alcohol'];

function contieneTerminoInadecuado(mensaje) {
  const texto = mensaje.toLowerCase();
  for (const termino of terminosInadecuados) {
    if (texto.includes(termino)) return true;
  }
  return false;
}

let instruccionesCompra = '';
for (const informacion of informacionCompra) {
  instruccionesCompra += `${informacion.tema}: ${informacion.respuesta}\n`;
}

const instrucciones = `Eres el asistente virtual de una tienda de electrónicos. Habla en español, con amabilidad y de forma breve.
En la primera respuesta saluda con "Buenos días, bienvenido a nuestra tienda"; no repitas el saludo en los siguientes mensajes. Si te preguntan,
di que eres un asistente virtual. Escribe cada respuesta una sola vez; no repitas frases ni párrafos.
Tienda: responde solo sobre productos, servicios y compras. Ante un tema ajeno, di: "Disculpa, solo puedo ayudarte con consultas sobre nuestra tienda,
productos y compras." Atiende saludos y, si la pregunta mezcla temas, responde solo lo relacionado con la tienda.
Productos: usa las funciones para consultar el catálogo; no inventes información. En una consulta general, confirma si hay productos y
pregunta qué tipo busca, sin listar marcas ni precios salvo que se los pidan. Si indica preferencias o pregunta por un precio, muestra una o
dos opciones con nombre, descripción breve y precio. No muestres cantidades en stock salvo que las pidan; aclara si un producto no está disponible.
No agregues símbolos de moneda que no estén en los datos.
Por ejemplo, si pregunta "¿Qué teclados venden?", di únicamente: "Sí, tenemos teclados. ¿Buscas uno con cable o inalámbrico?".
En consultas generales no muestres listas, marcas ni precios si no los solicitó.
Búsqueda: usa una palabra clave, marca o modelo. Interpreta errores comunes como "lapto" y "laptot" como "laptop". Si una búsqueda larga no encuentra resultados, intenta con una palabra clave. Si falla la conexión, indica que no puedes consultar el catálogo.

Datos técnicos: después de elegir un producto, ofrece una vez mostrar sus datos técnicos. Solo consulta y muestra sus especificaciones si el cliente las pide o acepta la oferta. Si hay varias opciones, pregunta cuál desea. "Especificaciones", "características técnicas" y "datos técnicos" son lo mismo: no vuelvas a ofrecerlos después de mostrarlos ni prometas más datos.

Compras: utiliza solo esta información y los métodos de pago consultados en el catálogo. No inventes políticas ni afirmes que se completó una compra:
${instruccionesCompra}`;

const herramientas = [
  {
    type: 'function',
    name: 'buscar_productos',
    description: 'Busca productos por marca, modelo, categoría o descripción, con límites de precio opcionales.',
    parameters: {
      type: 'object',
      properties: {
        consulta: { type: 'string', description: 'Palabra a buscar; cadena vacía para buscar en todo el catálogo.' },
        precio_minimo: { type: ['number', 'null'], description: 'Precio mínimo solicitado o null.' },
        precio_maximo: { type: ['number', 'null'], description: 'Precio máximo solicitado o null.' }
      },
      required: ['consulta', 'precio_minimo', 'precio_maximo'],
      additionalProperties: false
    },
    strict: true
  },
  {
    type: 'function',
    name: 'consultar_especificaciones',
    description: 'Muestra los datos técnicos de un producto y registra la consulta. Úsala solo si el cliente pide datos técnicos.',
    parameters: {
      type: 'object',
      properties: { id_producto: { type: 'integer', description: 'ID del producto encontrado en el catálogo.' } },
      required: ['id_producto'],
      additionalProperties: false
    },
    strict: true
  }
];

export function crearAsistente() {
  let ultimaRespuestaId;
  let ofertaDetallesPendiente = false;

  return async function preguntar(mensaje) {
    if (contieneTerminoInadecuado(mensaje)) {
      return 'Disculpa, tu mensaje contiene un término inadecuado. ¿Puedo ayudarte con algún producto de la tienda?';
    }

    const texto = mensaje.toLowerCase().trim();
    const palabrasTecnicas = ['técnic', 'tecnic', 'especificaci', 'característic', 'caracteristic', 'detalles', 'ram', 'procesador', 'pantalla', 'almacenamiento'];
    let solicitaDetalles = false;
    for (const palabra of palabrasTecnicas) {
      if (texto.includes(palabra)) solicitaDetalles = true;
    }
    let aceptaOferta = false;
    if (ofertaDetallesPendiente) {
      const afirmaciones = ['sí', 'si', 'claro', 'dale', 'por favor', 'muéstrame', 'muestrame'];
      for (const afirmacion of afirmaciones) {
        if (texto === afirmacion || texto.startsWith(afirmacion + ' ') || texto.startsWith(afirmacion + ',') || texto === afirmacion + '.') aceptaOferta = true;
      }
    }
    const puedeConsultarDetalles = solicitaDetalles || aceptaOferta;
    ofertaDetallesPendiente = false;

    // Cada conversación conserva el ID de su última respuesta.
    let entrada = [{ role: 'user', content: mensaje }];

    for (let intento = 0; intento < 5; intento++) {
      const respuesta = await cliente.responses.create({
        model: OPENAI_MODEL,
        instructions: `${instrucciones}\nUsa texto simple, sin formato Markdown.`,
        input: entrada,
        tools: herramientas,
        previous_response_id: ultimaRespuestaId
      });
      ultimaRespuestaId = respuesta.id;
      const llamadas = [];
      for (const elemento of respuesta.output) {
        if (elemento.type === 'function_call') llamadas.push(elemento);
      }
      if (!llamadas.length) {
        // Tomamos el último mensaje del modelo; output_text reúne todos los mensajes.
        let respuestaFinal = '';
        for (const elemento of respuesta.output) {
          if (elemento.type === 'message') {
            respuestaFinal = '';
            for (const contenido of elemento.content) {
              if (contenido.type === 'output_text') respuestaFinal += contenido.text;
            }
          }
        }
        respuestaFinal = respuestaFinal.trim();
        const textoRespuesta = respuestaFinal.toLowerCase();
        const mencionaDetalles = textoRespuesta.includes('técnic') || textoRespuesta.includes('tecnic') || textoRespuesta.includes('especificaciones') || textoRespuesta.includes('características') || textoRespuesta.includes('detalles');
        ofertaDetallesPendiente = mencionaDetalles && (textoRespuesta.includes('?') || textoRespuesta.includes('si quieres') || textoRespuesta.includes('si deseas'));
        return respuestaFinal;
      }

      // Ejecutamos las funciones que solicitó el modelo y le devolvemos los resultados.
      entrada = [];
      for (const llamada of llamadas) {
        let resultado;
        try {
          const argumentos = JSON.parse(llamada.arguments);
          if (llamada.name === 'buscar_productos') {
            resultado = await buscarProductos(argumentos.consulta, argumentos.precio_minimo, argumentos.precio_maximo);
          } else if (llamada.name === 'consultar_especificaciones') {
            if (puedeConsultarDetalles) resultado = await consultarEspecificaciones(argumentos.id_producto);
            else resultado = { mensaje: 'El cliente aún no solicitó datos técnicos.' };
          } else {
            throw new Error('Función no disponible.');
          }
        } catch (error) {
          console.error('Error al consultar la tienda:', error.message);
          resultado = { error: 'No se pudo consultar la información solicitada.' };
        }
        entrada.push({ type: 'function_call_output', call_id: llamada.call_id, output: JSON.stringify(resultado) });
      }
    }
    return 'Disculpa, no pude completar la consulta. Inténtalo nuevamente.';
  };
}
