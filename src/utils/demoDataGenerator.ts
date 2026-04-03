import { collection, addDoc, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { Property } from '../services/propertyService';
import { Booking } from '../services/bookingService';
import { UserProfile } from '../contexts/AuthContext';

const generateRandomString = (length: number) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

// Use the API key from firebase.ts
const API_KEY = "AIzaSyCsYf9lhYsooehj_erJmKWGsIWtRJwinFA";

const createAuthUser = async (email: string, password: string): Promise<string | null> => {
  try {
    const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, returnSecureToken: true })
    });
    const data = await res.json();
    if (data.error) {
      if (data.error.message === 'EMAIL_EXISTS') {
        // If email exists, we need to sign in to get the UID
        const loginRes = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${API_KEY}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password, returnSecureToken: true })
        });
        const loginData = await loginRes.json();
        return loginData.localId;
      }
      console.error("Auth API Error:", data.error.message);
      return null;
    }
    return data.localId;
  } catch (error) {
    console.error("Failed to create auth user:", error);
    return null;
  }
};

export const generateSpecificTestUsers = async () => {
  try {
    console.log("Starting specific test data generation...");

    // 1. Create Admin User
    const adminUid = await createAuthUser('admin@shelterbee.com', 'AdminPassword123!');
    if (adminUid) {
      try {
        await setDoc(doc(db, 'users', adminUid), {
          uid: adminUid,
          email: 'admin@shelterbee.com',
          displayName: 'Super Admin',
          role: 'admin',
          createdAt: new Date().toISOString(),
          termsAccepted: true,
          status: 'Active'
        }, { merge: true });
        console.log("Admin user created/updated.");
      } catch (e) {
        console.error("Failed to create admin user doc:", e);
        throw e;
      }
    }

    // 2. Create Owner User
    const ownerUid = await createAuthUser('owner@shelterbee.com', 'OwnerPassword123!');
    if (ownerUid) {
      try {
        await setDoc(doc(db, 'users', ownerUid), {
          uid: ownerUid,
          email: 'owner@shelterbee.com',
          displayName: 'Test Property Owner',
          role: 'owner',
          createdAt: new Date().toISOString(),
          termsAccepted: true,
          status: 'Active'
        }, { merge: true });
        console.log("Owner user created/updated.");
      } catch (e) {
        console.error("Failed to create owner user doc:", e);
        throw e;
      }
      
      // Owner Wallet
      try {
        await setDoc(doc(db, 'wallets', ownerUid), {
          pendingBalance: 15000,
          availableBalance: 45000,
          totalWithdrawn: 10000,
          bankAccount: {
            accountNumber: '1234567890',
            ifsc: 'HDFC0001234',
            bankName: 'HDFC Bank',
            verified: true
          },
          updatedAt: serverTimestamp()
        }, { merge: true });
        console.log("Owner wallet created/updated.");
      } catch (e) {
        console.error("Failed to create owner wallet doc:", e);
        throw e;
      }
    }

    // 3. Create Visitor User
    const visitorUid = await createAuthUser('visitor@shelterbee.com', 'VisitorPassword123!');
    if (visitorUid) {
      try {
        await setDoc(doc(db, 'users', visitorUid), {
          uid: visitorUid,
          email: 'visitor@shelterbee.com',
          displayName: 'Test Visitor',
          role: 'visitor',
          createdAt: new Date().toISOString(),
          termsAccepted: true,
          status: 'Active'
        }, { merge: true });
        console.log("Visitor user created/updated.");
      } catch (e) {
        console.error("Failed to create visitor user doc:", e);
        throw e;
      }

      // Visitor Wallet
      try {
        await setDoc(doc(db, 'wallets', visitorUid), {
          pendingBalance: 0,
          availableBalance: 5000,
          totalWithdrawn: 0,
          bankAccount: null,
          updatedAt: serverTimestamp()
        }, { merge: true });
        console.log("Visitor wallet created/updated.");
      } catch (e) {
        console.error("Failed to create visitor wallet doc:", e);
        throw e;
      }
    }

    // 4. Create Properties for Owner
    const propertyIds: string[] = [];
    if (ownerUid) {
      try {
        for (let i = 1; i <= 6; i++) {
          const propRef = await addDoc(collection(db, 'properties'), {
            ownerId: ownerUid,
            title: `Luxury Villa ${i} in Goa`,
            description: 'A beautiful luxury villa with private pool and sea view.',
            type: 'Full Property',
            pricePerDay: 5000 + (i * 1000),
            area: 'Goa, India',
            address: `Villa ${i}, Beach Road, Goa`,
            bedrooms: 3,
            bathrooms: 3,
            maxGuests: 6,
            amenities: ['Pool', 'WiFi', 'AC', 'Kitchen'],
            photos: [`https://images.unsplash.com/photo-${1500000000000 + i}?auto=format&fit=crop&q=80&w=800`],
            status: 'Approved',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
            rating: parseFloat((Math.random() * 2 + 3).toFixed(1)),
            reviewCount: Math.floor(Math.random() * 50)
          });
          propertyIds.push(propRef.id);
        }
        console.log("Properties created.");
      } catch (e) {
        console.error("Failed to create properties:", e);
        throw e;
      }
    }

    // 5. Create Bookings (Visitor booking Owner's properties)
    if (visitorUid && ownerUid && propertyIds.length > 0) {
      try {
        for (let i = 0; i < 4; i++) {
          const estimatedCost = 10000 + (i * 2000);
          const bookingRef = await addDoc(collection(db, 'bookings'), {
            propertyId: propertyIds[i],
            visitorId: visitorUid,
            ownerId: ownerUid,
            visitorName: 'Test Visitor',
            visitorContact: '+919876543210',
            isWhatsapp: true,
            checkIn: new Date(Date.now() - (10 - i) * 24 * 60 * 60 * 1000),
            checkOut: new Date(Date.now() - (8 - i) * 24 * 60 * 60 * 1000),
            nights: 2,
            guests: 2,
            status: 'completed',
            estimatedCost: estimatedCost,
            platformFee: estimatedCost * 0.1,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });

          // Add wallet transactions for these bookings
          await addDoc(collection(db, 'walletTransactions'), {
            userId: ownerUid,
            bookingId: bookingRef.id,
            type: 'credit',
            reason: 'booking_earning',
            amount: estimatedCost,
            status: 'completed',
            createdAt: serverTimestamp(),
            settledAt: serverTimestamp()
          });
        }
        console.log("Bookings and transactions created.");
      } catch (e) {
        console.error("Failed to create bookings or transactions:", e);
        throw e;
      }
    }

    return true;
  } catch (error) {
    console.error("Error generating specific test data:", error);
    throw error;
  }
};

export const generateDemoData = async (adminUid: string) => {
  try {
    console.log("Starting demo data generation...");

    // 1. Create Demo Users (Owners and Visitors)
    // We will still create them, but we will use adminUid for properties and bookings
    // to ensure we don't hit permission errors if the rules require ownerId == auth.uid
    const owners: string[] = [adminUid];
    const visitors: string[] = [adminUid];

    for (let i = 1; i <= 3; i++) {
      const ownerId = `demo_owner_${generateRandomString(6)}`;
      await setDoc(doc(db, 'users', ownerId), {
        uid: ownerId,
        email: `owner${i}@demo.com`,
        displayName: `Demo Owner ${i}`,
        role: 'owner',
        createdAt: new Date().toISOString(),
        termsAccepted: true,
        phoneNumber: `+1555000100${i}`,
        status: 'Active'
      }).catch(e => console.warn("Could not create demo user (might be restricted by rules):", e));
      // We won't add them to the owners array to avoid permission errors on properties
    }

    for (let i = 1; i <= 3; i++) {
      const visitorId = `demo_visitor_${generateRandomString(6)}`;
      await setDoc(doc(db, 'users', visitorId), {
        uid: visitorId,
        email: `visitor${i}@demo.com`,
        displayName: `Demo Visitor ${i}`,
        role: 'visitor',
        createdAt: new Date().toISOString(),
        termsAccepted: true,
        phoneNumber: `+1555000200${i}`,
        status: 'Active'
      }).catch(e => console.warn("Could not create demo user (might be restricted by rules):", e));
      // We won't add them to the visitors array to avoid permission errors on bookings
    }

    console.log("Created demo users.");

    // 2. Create Demo Properties
    const propertyTypes = ['Room', 'PG', 'Full Flat', 'Full Property'];
    const areas = ['Downtown', 'Suburbia', 'Uptown', 'Westside', 'Eastside'];
    const propertyIds: string[] = [];

    for (let i = 1; i <= 10; i++) {
      const ownerId = adminUid; // Force adminUid to bypass rules
      const type = propertyTypes[Math.floor(Math.random() * propertyTypes.length)];
      const area = areas[Math.floor(Math.random() * areas.length)];
      
      const propertyData = {
        ownerId,
        title: `Beautiful ${type} in ${area}`,
        type,
        area,
        address: `${Math.floor(Math.random() * 9999)} Demo Street, ${area}`,
        pricePerDay: Math.floor(Math.random() * 5000) + 1000,
        deposit: Math.floor(Math.random() * 10000) + 2000,
        photos: [
          `https://images.unsplash.com/photo-${1500000000000 + i}?auto=format&fit=crop&q=80&w=800`
        ],
        amenities: ['WiFi', 'AC', 'Parking', 'Kitchen'].slice(0, Math.floor(Math.random() * 4) + 1),
        description: `A wonderful ${type} located in the heart of ${area}. Perfect for your stay.`,
        status: Math.random() > 0.2 ? 'Approved' : 'Pending',
        createdAt: serverTimestamp(),
        rating: parseFloat((Math.random() * 2 + 3).toFixed(1)),
        reviewCount: Math.floor(Math.random() * 50)
      };

      const docRef = await addDoc(collection(db, 'properties'), propertyData);
      propertyIds.push(docRef.id);
    }

    console.log("Created demo properties.");

    // 3. Create Demo Bookings
    for (let i = 1; i <= 15; i++) {
      const propertyId = propertyIds[Math.floor(Math.random() * propertyIds.length)];
      const visitorId = adminUid; // Force adminUid to bypass rules
      const ownerId = adminUid; // Force adminUid to bypass rules
      
      const checkIn = new Date();
      checkIn.setDate(checkIn.getDate() + Math.floor(Math.random() * 30));
      const checkOut = new Date(checkIn);
      checkOut.setDate(checkOut.getDate() + Math.floor(Math.random() * 7) + 1);
      
      const nights = Math.floor((checkOut.getTime() - checkIn.getTime()) / (1000 * 3600 * 24));
      const estimatedCost = nights * (Math.floor(Math.random() * 5000) + 1000);
      const platformFee = estimatedCost * 0.1;

      const statuses = ['pending', 'confirmed', 'cancelled', 'completed'];
      const status = statuses[Math.floor(Math.random() * statuses.length)];

      const bookingData = {
        propertyId,
        visitorId,
        ownerId,
        visitorName: `Demo Visitor`,
        visitorContact: `+15550000000`,
        isWhatsapp: true,
        checkIn,
        checkOut,
        nights,
        estimatedCost,
        platformFee,
        status,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      await addDoc(collection(db, 'bookings'), bookingData);
    }

    console.log("Created demo bookings.");
    return true;
  } catch (error) {
    console.error("Error generating demo data:", error);
    throw error;
  }
};
