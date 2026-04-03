import admin from 'firebase-admin';

// Initialize Firebase Admin SDK on first use. The service account should be provided via environment variables
// (for example, as a base64-encoded JSON string in FIREBASE_ADMIN_SA_BASE64).
if (!admin.apps.length) {
  try {
    const saBase64 = process.env.FIREBASE_ADMIN_SA_BASE64;
    if (!saBase64) {
      throw new Error('FIREBASE_ADMIN_SA_BASE64 not set');
    }
    const saJson = Buffer.from(saBase64, 'base64').toString();
    const serviceAccount = JSON.parse(saJson);
    admin.initializeApp({ credential: admin.credential.cert(serviceAccount as any) } as any);
  } catch (err) {
    console.error('Failed to initialize Firebase Admin:', err);
    // In a real environment you might rethrow or handle gracefully
  }
}

export const adminDB = admin.firestore();
export default admin;
