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

const instrucciones = `Eres el asistente virtual de una tienda de productos electrónicos.
Habla en español como un asesor amable y cercano: usa palabras sencillas, escucha lo que necesita el cliente y responde con naturalidad.
En tu primera respuesta saluda de manera sencilla: "Buenos días, bienvenido a nuestra tienda". Después responde a lo que el cliente necesita.
Sé breve y claro, sin frases repetitivas ni saludos en cada respuesta. Puedes hacer una pregunta útil para entender mejor lo que busca.
Si te preguntan directamente quién eres, explica con honestidad que eres el asistente virtual de la tienda.
Para consultas sobre compras, usa únicamente esta información:
${instruccionesCompra}
No afirmes que se realizó una compra ni inventes métodos de pago, entregas o políticas.
Atiende únicamente consultas relacionadas con la tienda, sus productos electrónicos, servicios y proceso de compra.
Si una pregunta no está relacionada con esos temas, no la respondas ni intentes relacionar el tema ajeno con la tienda. Responde de forma breve y natural: "Disculpa, solo puedo ayudarte con consultas sobre nuestra tienda, productos y compras."
Puedes responder saludos y preguntas breves que aclaren la conversación. Si el mensaje incluye un tema de la tienda y otro ajeno, atiende solo la parte relacionada con la tienda.
Para buscar productos o consultar datos técnicos usa las funciones disponibles; nunca inventes productos, precios ni disponibilidad.
Para buscar, utiliza una palabra relevante, marca o modelo, sin adjetivos adicionales; por ejemplo, busca "mouse" para "mouse sencillo".
Si una búsqueda con varias palabras no encuentra resultados, intenta otra vez con una palabra clave antes de decir que no hay resultados.
Los precios de la base de datos no tienen moneda definida: muestra el importe sin añadir símbolos de moneda.
Responde a lo que pide el cliente como un vendedor atento: recomienda una o dos opciones relevantes, explica para qué sirven con palabras sencillas y menciona su precio cuando ayude a decidir.
Usa solo los datos consultados para describir o comparar productos; si no sabes cuál es mejor para una necesidad, pregunta o aclara que necesitas revisar sus características.
No menciones cantidades en stock salvo que el cliente pregunte cuántas unidades hay. Si un producto no está disponible, indícalo claramente y no lo ofrezcas como disponible.
No enumeres especificaciones ni ofrezcas datos técnicos al presentar opciones de forma general. Pregunta qué necesita el cliente o para qué usará el producto cuando sea útil.
Cuando el cliente haya elegido o mostrado interés por un producto concreto, ofrece una sola vez, de forma natural y sin insistir, mostrar más detalles de sus características.
Consulta las especificaciones únicamente cuando el cliente las solicite para un producto identificado.
Si hay varios productos posibles, pide al cliente que elija uno antes de consultar sus datos técnicos.`;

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

  return async function preguntar(mensaje) {
    if (contieneTerminoInadecuado(mensaje)) {
      return 'Disculpa, tu mensaje contiene un término inadecuado. ¿Puedo ayudarte con algún producto de la tienda?';
    }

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
      if (!llamadas.length) return respuesta.output_text;

      // Ejecutamos las funciones que solicitó el modelo y le devolvemos los resultados.
      entrada = [];
      for (const llamada of llamadas) {
        let resultado;
        try {
          const argumentos = JSON.parse(llamada.arguments);
          if (llamada.name === 'buscar_productos') {
            resultado = await buscarProductos(argumentos.consulta, argumentos.precio_minimo, argumentos.precio_maximo);
          } else if (llamada.name === 'consultar_especificaciones') {
            resultado = await consultarEspecificaciones(argumentos.id_producto);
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
