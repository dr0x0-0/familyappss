import type { IncomingMessage, ServerResponse } from 'node:http';
import { getAdNetworkApiStatus } from '../../src/server/adsterraService';
import { authenticateOwner, sendJson } from '../_shared';

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  const owner = await authenticateOwner(req, res);
  if (!owner) return;

  sendJson(res, 200, getAdNetworkApiStatus());
}
