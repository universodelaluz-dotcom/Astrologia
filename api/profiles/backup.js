import { kv } from '../_kv.js';
import { authorize, profilesKey, sanitizeProfiles, MAX_PAYLOAD_BYTES } from '../_sync.js';

// POST /api/profiles/backup  { email, token, profiles }
// Sube la copia de las personas guardadas. Requiere un token de sincronización
// emitido tras verificar el correo; sin él no se escribe nada.
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'method_not_allowed' });
  }

  const { email, token, profiles } = req.body || {};

  try {
    const owner = await authorize(email, token);
    if (!owner) return res.status(401).json({ error: 'unauthorized' });

    const clean = sanitizeProfiles(profiles);
    if (!clean) return res.status(400).json({ error: 'invalid_profiles' });

    const payload = { profiles: clean, updatedAt: new Date().toISOString(), count: clean.length };
    if (JSON.stringify(payload).length > MAX_PAYLOAD_BYTES) {
      return res.status(413).json({ error: 'too_large' });
    }

    await kv.set(profilesKey(owner), payload);
    return res.status(200).json({ saved: true, count: clean.length, updatedAt: payload.updatedAt });
  } catch (error) {
    console.error('[profiles/backup]', error);
    return res.status(500).json({ error: error.message || 'backup_failed' });
  }
}
