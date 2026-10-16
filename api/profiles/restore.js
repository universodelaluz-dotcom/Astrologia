import { kv } from '../_kv.js';
import { authorize, profilesKey } from '../_sync.js';

// POST /api/profiles/restore  { email, token }
// Devuelve la copia guardada de las personas. Requiere el mismo token de
// sincronización que el respaldo.
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'method_not_allowed' });
  }

  const { email, token } = req.body || {};

  try {
    const owner = await authorize(email, token);
    if (!owner) return res.status(401).json({ error: 'unauthorized' });

    const stored = await kv.get(profilesKey(owner));
    return res.status(200).json({
      profiles: stored?.profiles || [],
      updatedAt: stored?.updatedAt || null,
      count: stored?.count || 0,
    });
  } catch (error) {
    console.error('[profiles/restore]', error);
    return res.status(500).json({ error: error.message || 'restore_failed' });
  }
}
