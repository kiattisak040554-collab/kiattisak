import type { Timestamp } from 'firebase/firestore';
import type { AddOnId, RatePlanId, RoomId } from '../data/hotelData';

// Synchronized verbatim with firebase-blueprint.json & firestore.rules
export const VALIDATION_LIMITS = {
  displayName: { min: 1, max: 120 },
  email: { min: 5, max: 160, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  phone: { min: 8, max: 30 },
  guestName: { min: 2, max: 120 },
  roomName: { min: 2, max: 100 },
  venueName: { min: 2, max: 120 },
  specialRequest: { min: 0, max: 500 },
  notes: { min: 0, max: 400 },
  datePattern: /^\d{4}-\d{2}-\d{2}$/,
  timeSlotPattern: /^\d{2}:\d{2}$/,
  idPattern: /^[a-zA-Z0-9_-]+$/,
  roomConfirmPattern: /^KT-[A-Z0-9]{6}$/,
  expConfirmPattern: /^KE-[A-Z0-9]{6}$/,
  maxAddOns: 4,
} as const;

export interface UserProfileDoc {
  userId: string;
  displayName: string;
  email: string;
  phone: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface RoomReservationDoc {
  id: string;
  userId: string;
  confirmationCode: string;
  roomId: RoomId;
  roomName: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  adults: number;
  children: number;
  roomsCount: number;
  ratePlan: RatePlanId;
  addOns: AddOnId[];
  nightlyRate: number;
  subtotal: number;
  taxesAndService: number;
  totalAmount: number;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  specialRequest: string;
  status: 'confirmed' | 'cancelled';
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface ExperienceBookingDoc {
  id: string;
  userId: string;
  confirmationCode: string;
  experienceType: 'dining' | 'spa';
  venueName: string;
  date: string;
  timeSlot: string;
  guests: number;
  guestName: string;
  guestPhone: string;
  notes: string;
  status: 'confirmed' | 'cancelled';
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface CreateReservationInput {
  confirmationCode: string;
  roomId: RoomId;
  roomName: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  adults: number;
  children: number;
  roomsCount: number;
  ratePlan: RatePlanId;
  addOns: AddOnId[];
  nightlyRate: number;
  subtotal: number;
  taxesAndService: number;
  totalAmount: number;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  specialRequest: string;
}

export interface CreateExperienceInput {
  confirmationCode: string;
  experienceType: 'dining' | 'spa';
  venueName: string;
  date: string;
  timeSlot: string;
  guests: number;
  guestName: string;
  guestPhone: string;
  notes: string;
}
