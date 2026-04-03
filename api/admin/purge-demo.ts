import type { NowRequest, NowResponse } from '@vercel/node';
import { adminDB } from './firebase-admin';
import admin from './firebase-admin';

async function verifyAdmin(req: NowRequest, res: NowResponse): Promise<boolean> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized' });
    return false;
  }
  const idToken = authHeader.substring(7);
  try {
    const decoded = await admin.auth().verifyIdToken(idToken);
    const uid = decoded.uid;
    const userSnap = await adminDB.collection('users').doc(uid).get();
    const userData = userSnap.data();
    if (userData?.role !== 'admin') {
      res.status(403).json({ error: 'Forbidden: admin only' });
      return false;
    }
    return true;
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
    return false;
  }
}

export default async function handler(req: NowRequest, res: NowResponse) {
  if (!(await verifyAdmin(req, res))) return;
  // Simple demo data purge: delete collections named with 'demo' in their doc IDs or in docs
  // For safety, we only delete known demo collections if they exist
  const demoCollections = ['demoProperties', 'demoUsers', 'demoBookings', 'wallets'];
  try {
    for (const col of demoCollections) {
      const snap = await adminDB.collection(col).get();
      const batch = adminDB.batch();
      snap.forEach((doc: any) => batch.delete(doc.ref));
      await batch.commit();
    }
    res.json({ success: true, message: 'Demo data purge attempted (if present).' });
  } catch (e) {
    res.status(500).json({ error: 'Failed to purge demo data' });
  }
}
