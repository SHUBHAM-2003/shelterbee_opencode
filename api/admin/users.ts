import type { NowRequest, NowResponse } from '@vercel/node';
import admin from './firebase-admin';
import { adminDB } from './firebase-admin';

// Simple admin middleware: verify Firebase ID token from Authorization header.
async function verifyAdmin(req: NowRequest, res: NowResponse): Promise<{ uid: string } | null> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized' });
    return null;
  }
  const idToken = authHeader.substring(7);
  try {
    const decoded = await admin.auth().verifyIdToken(idToken);
    // Basic admin check: look up user doc to see role, or rely on a custom claim if set
    const uid = decoded.uid;
    const userSnap = await adminDB.collection('users').doc(uid).get();
    const userData = userSnap.data();
    const isAdmin = (userData?.role === 'admin');
    if (!isAdmin) {
      res.status(403).json({ error: 'Forbidden: admin only' });
      return null;
    }
    return { uid };
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
    return null;
  }
}

export default async function handler(req: NowRequest, res: NowResponse) {
  const adminOk = await verifyAdmin(req, res);
  if (!adminOk) return;

  if (req.method === 'GET') {
    // List users
    try {
      const snapshot = await adminDB.collection('users').get();
      const users = snapshot.docs.map((d: any) => ({ uid: d.id, ...(d.data() || {}) }));
      res.json({ success: true, users });
    } catch (e) {
      res.status(500).json({ error: 'Failed to fetch users' });
    }
  } else if (req.method === 'POST') {
    // Update user (role/status)
    const { uid, role, status } = req.body || {};
    if (!uid) return res.status(400).json({ error: 'uid is required' });
    try {
      const update: any = {};
      if (role) update.role = role;
      if (status) update.status = status;
      await adminDB.collection('users').doc(uid).set({ ...update }, { merge: true });
      res.json({ success: true, uid, updated: update });
    } catch (e) {
      res.status(500).json({ error: 'Failed to update user' });
    }
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}
