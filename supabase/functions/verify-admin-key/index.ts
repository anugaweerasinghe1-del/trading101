import { matchesAdminSecret } from "../_shared/adminCredentials.ts";
import { readBoundedText } from "../_shared/requestBody.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { allow, clientIp } from "../_shared/rateLimit.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-admin-key',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json',
  'Cache-Control': 'no-store',
};
const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: corsHeaders });

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });
  if (req.method !== 'POST') return reply({ valid: false, error: 'Method not allowed' }, 405);
  try {
    const raw = await readBoundedText(req, 2048);
    if (raw === null) return reply({ valid: false, error: 'Request too large' }, 413);
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object' || Array.isArray(data) || typeof data.key !== 'string')
      return reply({ valid: false, error: 'Invalid request' }, 400);
    const master = Deno.env.get('ADMIN_MASTER_KEY');
    if (!master) return reply({ valid: false, error: 'Verification unavailable' }, 503);
    const verified = matchesAdminSecret(master, data.key);
    try {
      const tier = verified ? 'verified' : 'attempt';
      const global = 'verify-admin-key-global-' + tier;
      const ip = 'verify-admin-key-ip-' + tier;
      if (!await allow(global, global, 60, 120)
        || !await allow(ip + ':' + clientIp(req), ip, 60, 20))
        return reply({ valid: false, error: 'Too many attempts' }, 429);
    } catch {
      return reply({ valid: false, error: 'Verification temporarily unavailable' }, 503);
    }
    return reply({ valid: verified }, verified ? 200 : 401);
  } catch {
    return reply({ valid: false, error: 'Invalid request' }, 400);
  }
});
