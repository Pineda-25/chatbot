import 'dotenv/config';
import OpenAI from 'openai';

const { OPENAI_BASE_URL, OPENAI_API_KEY, OPENAI_MODEL } = process.env;
if (!OPENAI_BASE_URL || !OPENAI_API_KEY || !OPENAI_MODEL) {
  console.error('Configura OPENAI_BASE_URL, OPENAI_API_KEY y OPENAI_MODEL en .env');
  process.exit(1);
}

const cliente = new OpenAI({ baseURL: OPENAI_BASE_URL, apiKey: OPENAI_API_KEY });

try {
  const respuesta = await cliente.responses.create({
    model: OPENAI_MODEL,
    input: 'Saluda brevemente como asistente de una tienda de productos electrónicos.'
  });
  console.log('Respuesta del modelo:', respuesta.output_text);
} catch (error) {
  console.error('No se pudo conectar con Foundry:', error.message);
  process.exitCode = 1;
}
