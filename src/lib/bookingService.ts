import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import {
  VALIDATION_LIMITS,
  type CreateExperienceInput,
  type CreateReservationInput,
  type ExperienceBookingDoc,
  type RoomReservationDoc,
  type UserProfileDoc,
} from '../types/bookings';

function sanitizeString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

function makeSafeDocId(prefix: string): string {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${prefix}-${Date.now()}-${hex}`;
}

export async function ensureUserProfile(user: User): Promise<UserProfileDoc | null> {
  if (!user.email) return null;
  const path = `users/${user.uid}`;
  try {
    const ref = doc(db, 'users', user.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as UserProfileDoc;
    }
    const payload = {
      userId: user.uid,
      displayName: sanitizeString(
        user.displayName || user.email.split('@')[0] || 'Guest',
        VALIDATION_LIMITS.displayName.max
      ),
      email: sanitizeString(user.email, VALIDATION_LIMITS.email.max),
      phone: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, payload);
    const createdSnap = await getDoc(ref);
    return createdSnap.exists() ? (createdSnap.data() as UserProfileDoc) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserProfile(
  uid: string,
  displayName: string,
  phone: string
): Promise<void> {
  const cleanName = sanitizeString(displayName, VALIDATION_LIMITS.displayName.max);
  const cleanPhone = sanitizeString(phone, VALIDATION_LIMITS.phone.max);
  if (cleanName.length < VALIDATION_LIMITS.displayName.min) {
    throw new Error('กรุณากรอกชื่อ-นามสกุล');
  }
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: cleanName,
      phone: cleanPhone,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createRoomReservation(
  input: CreateReservationInput
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('กรุณาเข้าสู่ระบบก่อนยืนยันการจอง');

  const docId = makeSafeDocId('res');
  const path = `reservations/${docId}`;

  const guestName = sanitizeString(input.guestName, VALIDATION_LIMITS.guestName.max);
  const guestEmail = sanitizeString(input.guestEmail, VALIDATION_LIMITS.email.max);
  const guestPhone = sanitizeString(input.guestPhone, VALIDATION_LIMITS.phone.max);
  const specialRequest = sanitizeString(
    input.specialRequest,
    VALIDATION_LIMITS.specialRequest.max
  );

  if (guestName.length < VALIDATION_LIMITS.guestName.min) {
    throw new Error('กรุณากรอกชื่อผู้เข้าพักอย่างน้อย 2 ตัวอักษร');
  }
  if (!VALIDATION_LIMITS.email.pattern.test(guestEmail)) {
    throw new Error('รูปแบบอีเมลไม่ถูกต้อง');
  }
  if (guestPhone.length < VALIDATION_LIMITS.phone.min) {
    throw new Error('กรุณากรอกเบอร์โทรศัพท์ที่ติดต่อได้');
  }
  if (input.checkOut <= input.checkIn) {
    throw new Error('วันเช็คเอาท์ต้องอยู่หลังวันเช็คอิน');
  }

  try {
    await setDoc(doc(db, 'reservations', docId), {
      userId: uid,
      confirmationCode: input.confirmationCode,
      roomId: input.roomId,
      roomName: sanitizeString(input.roomName, VALIDATION_LIMITS.roomName.max),
      checkIn: input.checkIn,
      checkOut: input.checkOut,
      nights: Math.max(1, Math.min(30, Math.round(input.nights))),
      adults: Math.max(1, Math.min(6, Math.round(input.adults))),
      children: Math.max(0, Math.min(4, Math.round(input.children))),
      roomsCount: Math.max(1, Math.min(5, Math.round(input.roomsCount))),
      ratePlan: input.ratePlan,
      addOns: input.addOns.slice(0, VALIDATION_LIMITS.maxAddOns),
      nightlyRate: Number(input.nightlyRate),
      subtotal: Number(input.subtotal),
      taxesAndService: Number(input.taxesAndService),
      totalAmount: Number(input.totalAmount),
      guestName,
      guestEmail,
      guestPhone,
      specialRequest,
      status: 'confirmed',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function listMyRoomReservations(uid: string): Promise<RoomReservationDoc[]> {
  const path = 'reservations';
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    const rows: RoomReservationDoc[] = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<RoomReservationDoc, 'id'>),
    }));
    return rows.sort((a, b) => {
      const tA = a.createdAt?.toMillis?.() ?? 0;
      const tB = b.createdAt?.toMillis?.() ?? 0;
      return tB - tA;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function cancelRoomReservation(reservationId: string): Promise<void> {
  const path = `reservations/${reservationId}`;
  try {
    await updateDoc(doc(db, 'reservations', reservationId), {
      status: 'cancelled',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateReservationRequest(
  reservationId: string,
  specialRequest: string
): Promise<void> {
  const path = `reservations/${reservationId}`;
  try {
    await updateDoc(doc(db, 'reservations', reservationId), {
      specialRequest: sanitizeString(specialRequest, VALIDATION_LIMITS.specialRequest.max),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createExperienceBooking(
  input: CreateExperienceInput
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('กรุณาเข้าสู่ระบบก่อนยืนยันการจอง');

  const docId = makeSafeDocId('exp');
  const path = `experienceBookings/${docId}`;

  const guestName = sanitizeString(input.guestName, VALIDATION_LIMITS.guestName.max);
  const guestPhone = sanitizeString(input.guestPhone, VALIDATION_LIMITS.phone.max);
  const notes = sanitizeString(input.notes, VALIDATION_LIMITS.notes.max);

  if (guestName.length < VALIDATION_LIMITS.guestName.min) {
    throw new Error('กรุณากรอกชื่อผู้จองอย่างน้อย 2 ตัวอักษร');
  }
  if (guestPhone.length < VALIDATION_LIMITS.phone.min) {
    throw new Error('กรุณากรอกเบอร์โทรศัพท์ที่ติดต่อได้');
  }

  try {
    await setDoc(doc(db, 'experienceBookings', docId), {
      userId: uid,
      confirmationCode: input.confirmationCode,
      experienceType: input.experienceType,
      venueName: sanitizeString(input.venueName, VALIDATION_LIMITS.venueName.max),
      date: input.date,
      timeSlot: input.timeSlot,
      guests: Math.max(1, Math.min(12, Math.round(input.guests))),
      guestName,
      guestPhone,
      notes,
      status: 'confirmed',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function listMyExperienceBookings(uid: string): Promise<ExperienceBookingDoc[]> {
  const path = 'experienceBookings';
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    const rows: ExperienceBookingDoc[] = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<ExperienceBookingDoc, 'id'>),
    }));
    return rows.sort((a, b) => {
      const tA = a.createdAt?.toMillis?.() ?? 0;
      const tB = b.createdAt?.toMillis?.() ?? 0;
      return tB - tA;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function cancelExperienceBooking(bookingId: string): Promise<void> {
  const path = `experienceBookings/${bookingId}`;
  try {
    await updateDoc(doc(db, 'experienceBookings', bookingId), {
      status: 'cancelled',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
