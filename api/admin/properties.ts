import type { NowRequest, NowResponse } from '@vercel/node';
import admin from './firebase-admin';
import { adminDB } from './firebase-admin';

async function verifyAdmin(req: NowRequest, res: NowResponse): Promise<string | null> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized' });
    return null;
  }
  const idToken = authHeader.substring(7);
  try {
    const decoded = await admin.auth().verifyIdToken(idToken);
    const uid = decoded.uid;
    const userSnap = await adminDB.collection('users').doc(uid).get();
    const userData = userSnap.data();
    if (userData?.role !== 'admin') {
      res.status(403).json({ error: 'Forbidden: admin only' });
      return null;
    }
    return uid;
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
    return null;
  }
}

export default async function handler(req: NowRequest, res: NowResponse) {
  const adminUid = await verifyAdmin(req, res);
  if (!adminUid) return;

  if (req.method === 'GET') {
    try {
      const snapshot = await adminDB.collection('properties').get();
      const properties = snapshot.docs.map((d: any) => ({ id: d.id, ...(d.data() || {}) }));
      res.json({ success: true, properties });
    } catch (e) {
      res.status(500).json({ error: 'Failed to fetch properties' });
    }
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}
