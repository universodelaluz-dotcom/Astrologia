// Cliente Redis (Upstash) compartido. Vercel inyecta KV_REST_API_URL/KV_REST_API_TOKEN
// al conectar la integración "Upstash for Redis" desde el dashboard del proyecto.
// Se pueden REUSAR las mismas variables del proyecto de los 72 Ángeles: las claves
// de esta app van con prefijo "bazi:" para no chocar con las de aquella.
import { Redis } from '@upstash/redis';

export const kv = new Redis({
  url: process.env.KV_REST_API_URL,
  token: process.env.KV_REST_API_TOKEN,
});
