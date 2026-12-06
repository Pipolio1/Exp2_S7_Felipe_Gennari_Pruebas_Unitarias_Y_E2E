import '@testing-library/jest-dom';
import { TextEncoder, TextDecoder } from 'node:util';

// jsdom no expone los codificadores de texto ni los streams web que
// undici y MSW necesitan al cargar, así que se asignan antes de
// importarlos.
const {
  ReadableStream,
  WritableStream,
  TransformStream,
} = require('node:stream/web');
const { Blob } = require('node:buffer');
const { MessageChannel, MessagePort, BroadcastChannel } = require('node:worker_threads');

Object.assign(globalThis, {
  TextEncoder,
  TextDecoder,
  ReadableStream,
  WritableStream,
  TransformStream,
  Blob,
  MessageChannel,
  MessagePort,
  BroadcastChannel,
});

const { fetch: undiciFetch, Headers, Request, Response } = require('undici');

// En el navegador las URLs relativas ('/api/destinos') se resuelven
// contra la ubicación actual; en Node no existe base, así que el
// wrapper las resuelve contra un host local ficticio. MSW intercepta
// esta función global, por lo que los handlers siguen aplicando.
const testFetch = (input, init) => {
  const resolved =
    typeof input === 'string' ? new URL(input, 'http://localhost').href : input;
  return undiciFetch(resolved, init);
};

// jsdom tampoco expone las APIs web de fetch que los servicios usan.
Object.assign(globalThis, { fetch: testFetch, Headers, Request, Response });

const { setupServer } = require('msw/node');
const { handlers } = require('./src/mocks/handlers');

// Servidor mock de MSW para Node: reutiliza los mismos handlers que
// usa el navegador (REST /api/destinos y GraphQL GetDestinoDetalle),
// cubriendo todas las integraciones con el backend.
export const server = setupServer(...handlers);

// El scheduler de React (que carga React Testing Library) crea un
// MessageChannel al importarse si el global existe, y los puertos de
// worker_threads mantienen vivo el event loop: Jest terminaba cerrando
// el worker a la fuerza ("failed to exit gracefully"). Se elimina el
// global después de cargar undici y MSW — que solo lo necesitan al
// importarse — y el scheduler pasa a usar su fallback con setTimeout,
// que no deja handles abiertos.
delete globalThis.MessageChannel;

beforeAll(() => server.listen());
// Cada test parte con los handlers originales: los overrides con
// server.use() dentro de un test no contaminan a los demás.
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
