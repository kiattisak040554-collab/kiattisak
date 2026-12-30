import { useEffect, useMemo, useState } from 'react';
import { Check, Minus, Plus, X } from 'lucide-react';
import {
  addDaysIso,
  BOOKING_ADDONS,
  calculateBookingPrice,
  diffNights,
  formatThaiDate,
  formatThb,
  generateConfirmationCode,
  getTodayIso,
  HOTEL_ROOMS,
  RATE_PLANS,
  type AddOnId,
  type HotelRoom,
  type RatePlanId,
  type RoomId,
} from '../data/hotelData';
import { useAuth } from '../context/AuthContext';
import { createRoomReservation } from '../lib/bookingService';
import { VALIDATION_LIMITS } from '../types/bookings';

interface BookingModalProps {
  open: boolean;
  initialRoomId: RoomId;
  initialCheckIn: string;
  initialCheckOut: string;
  initialAdults: number;
  initialChildren: number;
  initialRoomsCount: number;
  onClose: () => void;
  onSuccess: () => void;
}

export function BookingModal({
  open,
  initialRoomId,
  initialCheckIn,
  initialCheckOut,
  initialAdults,
  initialChildren,
  initialRoomsCount,
  onClose,
  onSuccess,
}: BookingModalProps) {
  const { user, profile, signInWithGoogle, signingIn } = useAuth();

  const [roomId, setRoomId] = useState<RoomId>(initialRoomId);
  const [checkIn, setCheckIn] = useState(initialCheckIn);
  const [checkOut, setCheckOut] = useState(initialCheckOut);
  const [adults, setAdults] = useState(initialAdults);
  const [children, setChildren] = useState(initialChildren);
  const [roomsCount, setRoomsCount] = useState(initialRoomsCount);
  const [ratePlan, setRatePlan] = useState<RatePlanId>('breakfast');
  const [selectedAddOns, setSelectedAddOns] = useState<AddOnId[]>([]);

  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [specialRequest, setSpecialRequest] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedCode, setConfirmedCode] = useState<string | null>(null);
  const [confirmedSummary, setConfirmedSummary] = useState<{
    roomName: string;
    checkIn: string;
    checkOut: string;
    nights: number;
    totalAmount: number;
  } | null>(null);

  useEffect(() => {
    if (!open) return;
    setRoomId(initialRoomId);
    setCheckIn(initialCheckIn);
    setCheckOut(initialCheckOut);
    setAdults(initialAdults);
    setChildren(initialChildren);
    setRoomsCount(initialRoomsCount);
    setRatePlan('breakfast');
    setSelectedAddOns([]);
    setErrorMsg('');
    setConfirmedCode(null);
    setConfirmedSummary(null);
  }, [
    open,
    initialRoomId,
    initialCheckIn,
    initialCheckOut,
    initialAdults,
    initialChildren,
    initialRoomsCount,
  ]);

  useEffect(() => {
    if (!open) return;
    if (profile) {
      setGuestName((prev) => prev || profile.displayName || '');
      setGuestEmail((prev) => prev || profile.email || '');
      setGuestPhone((prev) => prev || profile.phone || '');
    } else if (user) {
      setGuestName((prev) => prev || user.displayName || '');
      setGuestEmail((prev) => prev || user.email || '');
    }
  }, [open, user, profile]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  const room: HotelRoom = useMemo(
    () => HOTEL_ROOMS.find((r) => r.id === roomId) ?? HOTEL_ROOMS[0],
    [roomId]
  );

  const today = getTodayIso();
  const nights = diffNights(checkIn, checkOut);
  const pricing = useMemo(
    () => calculateBookingPrice(room, nights, roomsCount, ratePlan, selectedAddOns),
    [room, nights, roomsCount, ratePlan, selectedAddOns]
  );

  const toggleAddOn = (id: AddOnId) => {
    setSelectedAddOns((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCheckInChange = (nextCheckIn: string) => {
    setCheckIn(nextCheckIn);
    if (nextCheckIn >= checkOut) {
      setCheckOut(addDaysIso(nextCheckIn, 1));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (checkOut <= checkIn) {
      setErrorMsg('กรุณาเลือกวันเช็คเอาท์ให้หลังวันเช็คอิน');
      return;
    }

    const cleanName = guestName.trim();
    const cleanEmail = guestEmail.trim();
    const cleanPhone = guestPhone.trim();

    if (cleanName.length < VALIDATION_LIMITS.guestName.min) {
      setErrorMsg('กรุณากรอกชื่อ-นามสกุลผู้เข้าพักให้ครบถ้วน');
      return;
    }
    if (!VALIDATION_LIMITS.email.pattern.test(cleanEmail)) {
      setErrorMsg('กรุณากรอกรูปแบบอีเมลให้ถูกต้อง');
      return;
    }
    if (cleanPhone.length < VALIDATION_LIMITS.phone.min) {
      setErrorMsg('กรุณากรอกเบอร์โทรศัพท์ที่ติดต่อได้');
      return;
    }

    if (!user) {
      try {
        await signInWithGoogle();
      } catch {
        setErrorMsg('ไม่สามารถเข้าสู่ระบบได้ กรุณาลองใหม่อีกครั้ง');
      }
      return;
    }

    setSubmitting(true);
    try {
      const code = generateConfirmationCode('KT');
      await createRoomReservation({
        confirmationCode: code,
        roomId: room.id,
        roomName: room.nameTh,
        checkIn,
        checkOut,
        nights,
        adults,
        children,
        roomsCount,
        ratePlan,
        addOns: selectedAddOns,
        nightlyRate: pricing.nightlyRate,
        subtotal: pricing.subtotal,
        taxesAndService: pricing.taxesAndService,
        totalAmount: pricing.totalAmount,
        guestName: cleanName,
        guestEmail: cleanEmail,
        guestPhone: cleanPhone,
        specialRequest: specialRequest.trim(),
      });
      setConfirmedCode(code);
      setConfirmedSummary({
        roomName: room.nameTh,
        checkIn,
        checkOut,
        nights,
        totalAmount: pricing.totalAmount,
      });
      onSuccess();
    } catch (err) {
      setErrorMsg(
        err instanceof Error && !err.message.startsWith('{')
          ? err.message
          : 'เกิดข้อผิดพลาดในการบันทึกการจอง กรุณาลองใหม่อีกครั้ง'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-[#F9F8F6] border border-[#E5E1D8] w-full max-w-5xl max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="sticky top-0 z-10 bg-[#F9F8F6] border-b border-[#E5E1D8] px-6 sm:px-8 py-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs tracking-[0.14em] text-[#8A6D3B] mb-0.5">
              โรงแรม Kiattisak
            </p>
            <h2
              id="booking-modal-title"
              className="font-serif text-xl sm:text-2xl text-[#18181B]"
            >
              {confirmedCode ? 'ยืนยันการจองสำเร็จ' : 'จองห้องพัก'}
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="ปิดหน้าต่างการจอง"
            className="w-10 h-10 flex items-center justify-center text-[#52525B] hover:text-[#18181B] hover:bg-[#F2EFEA] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5 stroke-[1.5]" />
          </button>
        </div>

        {confirmedCode && confirmedSummary ? (
          <div className="p-8 sm:p-14 text-center max-w-xl mx-auto">
            <div className="w-12 h-12 mx-auto mb-6 border border-[#8A6D3B] text-[#8A6D3B] flex items-center justify-center">
              <Check className="w-6 h-6 stroke-[1.5]" />
            </div>
            <p className="text-xs tracking-[0.16em] text-[#52525B] mb-2">
              รหัสยืนยันการจอง
            </p>
            <p className="font-mono text-2xl sm:text-3xl tracking-wider text-[#18181B] mb-6 tabular-nums">
              {confirmedCode}
            </p>
            <h3 className="font-serif text-xl text-[#18181B] mb-2">
              {confirmedSummary.roomName}
            </h3>
            <p className="text-sm text-[#52525B] mb-6 tabular-nums">
              {formatThaiDate(confirmedSummary.checkIn)} –{' '}
              {formatThaiDate(confirmedSummary.checkOut)} ·{' '}
              {confirmedSummary.nights} คืน
            </p>
            <div className="border-t border-b border-[#E5E1D8] py-4 mb-8 flex items-center justify-between text-sm">
              <span className="text-[#52525B]">ยอดสุทธิที่ต้องชำระเมื่อเช็คอิน</span>
              <span className="font-semibold text-lg text-[#18181B] tabular-nums">
                {formatThb(confirmedSummary.totalAmount)}
              </span>
            </div>
            <p className="text-xs text-[#71717A] leading-relaxed mb-8">
              รายการจองของคุณถูกบันทึกไว้ในบัญชีเรียบร้อยแล้ว คุณสามารถดูรายละเอียด
              แก้ไขคำขอพิเศษ หรือยกเลิกการจองได้ทุกเมื่อจากเมนู &ldquo;การจองของฉัน&rdquo;
            </p>
            <button
              onClick={onClose}
              className="px-8 py-3 text-sm font-medium bg-[#18181B] text-white hover:bg-[#8A6D3B] transition-colors cursor-pointer"
            >
              กลับสู่หน้าหลัก
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="grid lg:grid-cols-12">
            {/* Left Column: Booking Details */}
            <div className="lg:col-span-7 p-6 sm:p-8 space-y-8 border-b lg:border-b-0 lg:border-r border-[#E5E1D8]">
              {/* 1. Room & Stay Dates */}
              <section>
                <h3 className="text-sm font-semibold text-[#18181B] mb-4">
                  01. เลือกห้องพักและวันที่เข้าพัก
                </h3>
                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="bk-room"
                      className="block text-xs text-[#52525B] mb-1.5"
                    >
                      ประเภทห้องพัก
                    </label>
                    <select
                      id="bk-room"
                      value={roomId}
                      onChange={(e) => setRoomId(e.target.value as RoomId)}
                      className="w-full h-11 px-3 bg-white border border-[#D4CFC4] text-sm text-[#18181B] focus:outline-none focus:border-[#8A6D3B]"
                    >
                      {HOTEL_ROOMS.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.nameTh} ({item.sizeSqm} ตร.ม.) — เริ่มต้น{' '}
                          {formatThb(item.basePriceThb)}/คืน
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="bk-checkin"
                        className="block text-xs text-[#52525B] mb-1.5"
                      >
                        วันเช็คอิน
                      </label>
                      <input
                        id="bk-checkin"
                        type="date"
                        min={today}
                        value={checkIn}
                        onChange={(e) => handleCheckInChange(e.target.value)}
                        className="w-full h-11 px-3 bg-white border border-[#D4CFC4] text-sm text-[#18181B] tabular-nums focus:outline-none focus:border-[#8A6D3B]"
                        required
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="bk-checkout"
                        className="block text-xs text-[#52525B] mb-1.5"
                      >
                        วันเช็คเอาท์
                      </label>
                      <input
                        id="bk-checkout"
                        type="date"
                        min={addDaysIso(checkIn, 1)}
                        value={checkOut}
                        onChange={(e) => setCheckOut(e.target.value)}
                        className="w-full h-11 px-3 bg-white border border-[#D4CFC4] text-sm text-[#18181B] tabular-nums focus:outline-none focus:border-[#8A6D3B]"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4 pt-1">
                    <div>
                      <span className="block text-xs text-[#52525B] mb-1.5">
                        ผู้ใหญ่
                      </span>
                      <div className="flex items-center justify-between h-11 px-2 bg-white border border-[#D4CFC4]">
                        <button
                          type="button"
                          onClick={() => setAdults((v) => Math.max(1, v - 1))}
                          aria-label="ลดจำนวนผู้ใหญ่"
                          className="w-8 h-8 flex items-center justify-center text-[#52525B] hover:text-[#18181B] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-sm tabular-nums">{adults}</span>
                        <button
                          type="button"
                          onClick={() => setAdults((v) => Math.min(6, v + 1))}
                          aria-label="เพิ่มจำนวนผู้ใหญ่"
                          className="w-8 h-8 flex items-center justify-center text-[#52525B] hover:text-[#18181B] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div>
                      <span className="block text-xs text-[#52525B] mb-1.5">
                        เด็ก
                      </span>
                      <div className="flex items-center justify-between h-11 px-2 bg-white border border-[#D4CFC4]">
                        <button
                          type="button"
                          onClick={() => setChildren((v) => Math.max(0, v - 1))}
                          aria-label="ลดจำนวนเด็ก"
                          className="w-8 h-8 flex items-center justify-center text-[#52525B] hover:text-[#18181B] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-sm tabular-nums">{children}</span>
                        <button
                          type="button"
                          onClick={() => setChildren((v) => Math.min(4, v + 1))}
                          aria-label="เพิ่มจำนวนเด็ก"
                          className="w-8 h-8 flex items-center justify-center text-[#52525B] hover:text-[#18181B] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div>
                      <span className="block text-xs text-[#52525B] mb-1.5">
                        จำนวนห้อง
                      </span>
                      <div className="flex items-center justify-between h-11 px-2 bg-white border border-[#D4CFC4]">
                        <button
                          type="button"
                          onClick={() => setRoomsCount((v) => Math.max(1, v - 1))}
                          aria-label="ลดจำนวนห้อง"
                          className="w-8 h-8 flex items-center justify-center text-[#52525B] hover:text-[#18181B] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-sm tabular-nums">{roomsCount}</span>
                        <button
                          type="button"
                          onClick={() => setRoomsCount((v) => Math.min(5, v + 1))}
                          aria-label="เพิ่มจำนวนห้อง"
                          className="w-8 h-8 flex items-center justify-center text-[#52525B] hover:text-[#18181B] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* 2. Rate Plan */}
              <section className="pt-6 border-t border-[#E5E1D8]">
                <h3 className="text-sm font-semibold text-[#18181B] mb-4">
                  02. เลือกแผนราคา
                </h3>
                <div className="space-y-2.5">
                  {RATE_PLANS.map((plan) => {
                    const active = ratePlan === plan.id;
                    return (
                      <button
                        type="button"
                        key={plan.id}
                        onClick={() => setRatePlan(plan.id)}
                        className={`w-full text-left p-4 border transition-colors cursor-pointer ${
                          active
                            ? 'bg-white border-[#8A6D3B]'
                            : 'bg-white border-[#E5E1D8] hover:border-[#CBC5B9]'
                        }`}
                      >
                        <div className="flex items-baseline justify-between gap-4 mb-1">
                          <span className="text-sm font-semibold text-[#18181B]">
                            {plan.labelTh}
                          </span>
                          <span className="text-sm text-[#18181B] tabular-nums whitespace-nowrap shrink-0">
                            {plan.nightlyDelta === 0
                              ? formatThb(room.basePriceThb)
                              : `+${formatThb(plan.nightlyDelta)}/คืน`}
                          </span>
                        </div>
                        <p className="text-xs text-[#52525B]">{plan.descTh}</p>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* 3. Optional Enhancements */}
              <section className="pt-6 border-t border-[#E5E1D8]">
                <h3 className="text-sm font-semibold text-[#18181B] mb-4">
                  03. บริการเสริมพิเศษ (เลือกได้)
                </h3>
                <div className="divide-y divide-[#E5E1D8] border border-[#E5E1D8] bg-white">
                  {BOOKING_ADDONS.map((addon) => {
                    const checked = selectedAddOns.includes(addon.id);
                    return (
                      <label
                        key={addon.id}
                        className="flex items-start gap-3 p-4 cursor-pointer hover:bg-[#F9F8F6] transition-colors"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleAddOn(addon.id)}
                          className="mt-1 accent-[#8A6D3B] w-4 h-4 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-baseline justify-between gap-3">
                            <span className="text-sm font-medium text-[#18181B]">
                              {addon.labelTh}
                            </span>
                            <span className="text-sm text-[#18181B] tabular-nums whitespace-nowrap shrink-0">
                              {formatThb(addon.priceThb)}
                            </span>
                          </div>
                          <p className="text-xs text-[#52525B] mt-0.5">
                            {addon.descTh} · {addon.perText}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </section>

              {/* 4. Guest Information */}
              <section className="pt-6 border-t border-[#E5E1D8]">
                <h3 className="text-sm font-semibold text-[#18181B] mb-4">
                  04. ข้อมูลผู้เข้าพัก
                </h3>
                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="bk-name"
                      className="block text-xs text-[#52525B] mb-1.5"
                    >
                      ชื่อ-นามสกุลผู้เข้าพัก
                    </label>
                    <input
                      id="bk-name"
                      type="text"
                      maxLength={VALIDATION_LIMITS.guestName.max}
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="เช่น สมชาย ใจดี"
                      className="w-full h-11 px-3 bg-white border border-[#D4CFC4] text-sm text-[#18181B] focus:outline-none focus:border-[#8A6D3B]"
                      required
                    />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="bk-email"
                        className="block text-xs text-[#52525B] mb-1.5"
                      >
                        อีเมลสำหรับรับยืนยัน
                      </label>
                      <input
                        id="bk-email"
                        type="email"
                        maxLength={VALIDATION_LIMITS.email.max}
                        value={guestEmail}
                        onChange={(e) => setGuestEmail(e.target.value)}
                        placeholder="name@example.com"
                        className="w-full h-11 px-3 bg-white border border-[#D4CFC4] text-sm text-[#18181B] focus:outline-none focus:border-[#8A6D3B]"
                        required
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="bk-phone"
                        className="block text-xs text-[#52525B] mb-1.5"
                      >
                        เบอร์โทรศัพท์
                      </label>
                      <input
                        id="bk-phone"
                        type="tel"
                        maxLength={VALIDATION_LIMITS.phone.max}
                        value={guestPhone}
                        onChange={(e) => setGuestPhone(e.target.value)}
                        placeholder="081-234-5678"
                        className="w-full h-11 px-3 bg-white border border-[#D4CFC4] text-sm text-[#18181B] tabular-nums focus:outline-none focus:border-[#8A6D3B]"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="bk-request"
                      className="block text-xs text-[#52525B] mb-1.5"
                    >
                      คำขอพิเศษ (เช่น ชั้นสูง เตียงเสริม เวลาถึงโดยประมาณ)
                    </label>
                    <textarea
                      id="bk-request"
                      rows={3}
                      maxLength={VALIDATION_LIMITS.specialRequest.max}
                      value={specialRequest}
                      onChange={(e) => setSpecialRequest(e.target.value)}
                      placeholder="ระบุความต้องการเพิ่มเติมเพื่อให้ทีมบัตเลอร์จัดเตรียมไว้ล่วงหน้า"
                      className="w-full p-3 bg-white border border-[#D4CFC4] text-sm text-[#18181B] focus:outline-none focus:border-[#8A6D3B] resize-none"
                    />
                  </div>
                </div>
              </section>
            </div>

            {/* Right Column: Folio Summary */}
            <aside className="lg:col-span-5 p-6 sm:p-8 bg-[#F2EFEA]/70 flex flex-col justify-between">
              <div className="space-y-6 lg:sticky lg:top-24">
                <div>
                  <p className="text-xs tracking-[0.14em] text-[#8A6D3B] mb-1">
                    สรุปรายการจอง
                  </p>
                  <h3 className="font-serif text-xl text-[#18181B]">
                    {room.nameTh}
                  </h3>
                  <p className="text-xs text-[#52525B] mt-1 tabular-nums">
                    {formatThaiDate(checkIn)} – {formatThaiDate(checkOut)} ·{' '}
                    {nights} คืน · {roomsCount} ห้อง
                  </p>
                  <p className="text-xs text-[#52525B] mt-0.5 tabular-nums">
                    ผู้ใหญ่ {adults} ท่าน
                    {children > 0 ? ` · เด็ก ${children} ท่าน` : ''}
                  </p>
                </div>

                <div className="border-t border-b border-[#D8D3C8] py-5 space-y-3 text-sm">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-[#52525B] tabular-nums">
                      ค่าห้องพัก ({formatThb(pricing.nightlyRate)} × {nights} คืน ×{' '}
                      {roomsCount} ห้อง)
                    </span>
                    <span className="text-[#18181B] tabular-nums whitespace-nowrap shrink-0">
                      {formatThb(pricing.roomSubtotal)}
                    </span>
                  </div>

                  {selectedAddOns.map((id) => {
                    const addon = BOOKING_ADDONS.find((a) => a.id === id);
                    if (!addon) return null;
                    const cost =
                      id === 'late-checkout'
                        ? addon.priceThb * roomsCount
                        : addon.priceThb;
                    return (
                      <div
                        key={id}
                        className="flex items-baseline justify-between gap-4"
                      >
                        <span className="text-[#52525B]">{addon.labelTh}</span>
                        <span className="text-[#18181B] tabular-nums whitespace-nowrap shrink-0">
                          {formatThb(cost)}
                        </span>
                      </div>
                    );
                  })}

                  <div className="flex items-baseline justify-between gap-4 pt-2 border-t border-[#E5E1D8]">
                    <span className="text-[#52525B]">
                      ค่าบริการ 10% และภาษีมูลค่าเพิ่ม 7%
                    </span>
                    <span className="text-[#18181B] tabular-nums whitespace-nowrap shrink-0">
                      {formatThb(pricing.taxesAndService)}
                    </span>
                  </div>
                </div>

                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-sm font-semibold text-[#18181B]">
                    ยอดชำระสุทธิ
                  </span>
                  <span className="font-serif text-3xl text-[#18181B] tabular-nums">
                    {formatThb(pricing.totalAmount)}
                  </span>
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="p-3 border border-[#991B1B]/30 bg-[#FEF2F2] text-xs text-[#991B1B]"
                  >
                    {errorMsg}
                  </div>
                )}

                {!user && (
                  <p className="text-xs text-[#52525B] leading-relaxed">
                    ระบบจะให้คุณเข้าสู่ระบบด้วยบัญชี Google เพื่อบันทึกและคุ้มครองข้อมูลการจองของคุณอย่างปลอดภัย
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting || signingIn}
                  className="w-full py-3.5 text-sm font-medium bg-[#18181B] text-white hover:bg-[#8A6D3B] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting
                    ? 'กำลังบันทึกการจอง...'
                    : signingIn
                      ? 'กำลังเข้าสู่ระบบ...'
                      : user
                        ? 'ยืนยันการจองห้องพัก'
                        : 'เข้าสู่ระบบด้วย Google เพื่อยืนยัน'}
                </button>

                <p className="text-xs text-[#71717A] leading-relaxed">
                  ชำระเงิน ณ โรงแรมในวันเช็คอิน · ยกเลิกฟรีล่วงหน้า 48 ชั่วโมงก่อนวันเข้าพัก
                </p>
              </div>
            </aside>
          </form>
        )}
      </div>
    </div>
  );
}
