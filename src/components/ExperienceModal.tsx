import { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import {
  formatThaiDate,
  generateConfirmationCode,
  getTodayIso,
  type ExperienceItem,
} from '../data/hotelData';
import { useAuth } from '../context/AuthContext';
import { createExperienceBooking } from '../lib/bookingService';
import { VALIDATION_LIMITS } from '../types/bookings';

interface ExperienceModalProps {
  experience: ExperienceItem | null;
  onClose: () => void;
  onSuccess: () => void;
}

export function ExperienceModal({
  experience,
  onClose,
  onSuccess,
}: ExperienceModalProps) {
  const { user, profile, signInWithGoogle, signingIn } = useAuth();

  const [date, setDate] = useState(getTodayIso());
  const [timeSlot, setTimeSlot] = useState('');
  const [guests, setGuests] = useState(2);
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedCode, setConfirmedCode] = useState<string | null>(null);

  useEffect(() => {
    if (!experience) return;
    setDate(getTodayIso());
    setTimeSlot(experience.timeSlots[1] || experience.timeSlots[0]);
    setGuests(2);
    setNotes('');
    setErrorMsg('');
    setConfirmedCode(null);
  }, [experience]);

  useEffect(() => {
    if (!experience) return;
    if (profile) {
      setGuestName((prev) => prev || profile.displayName || '');
      setGuestPhone((prev) => prev || profile.phone || '');
    } else if (user) {
      setGuestName((prev) => prev || user.displayName || '');
    }
  }, [experience, user, profile]);

  useEffect(() => {
    if (!experience) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [experience, onClose]);

  if (!experience) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (guestName.trim().length < VALIDATION_LIMITS.guestName.min) {
      setErrorMsg('กรุณากรอกชื่อผู้จอง');
      return;
    }
    if (guestPhone.trim().length < VALIDATION_LIMITS.phone.min) {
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
      const code = generateConfirmationCode('KE');
      await createExperienceBooking({
        confirmationCode: code,
        experienceType: experience.type,
        venueName: experience.venueName,
        date,
        timeSlot,
        guests,
        guestName: guestName.trim(),
        guestPhone: guestPhone.trim(),
        notes: notes.trim(),
      });
      setConfirmedCode(code);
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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="exp-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-[#F9F8F6] border border-[#E5E1D8] w-full max-w-lg max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-[#E5E1D8] flex items-center justify-between gap-4">
          <div>
            <p className="text-xs tracking-[0.14em] text-[#8A6D3B] mb-0.5">
              {experience.type === 'dining' ? 'สำรองโต๊ะอาหาร' : 'นัดหมายสปา'}
            </p>
            <h2
              id="exp-modal-title"
              className="font-serif text-xl text-[#18181B]"
            >
              {experience.titleTh}
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="w-10 h-10 flex items-center justify-center text-[#52525B] hover:text-[#18181B] cursor-pointer"
          >
            <X className="w-5 h-5 stroke-[1.5]" />
          </button>
        </div>

        {confirmedCode ? (
          <div className="p-8 text-center">
            <div className="w-11 h-11 mx-auto mb-5 border border-[#8A6D3B] text-[#8A6D3B] flex items-center justify-center">
              <Check className="w-5 h-5 stroke-[1.5]" />
            </div>
            <p className="text-xs text-[#52525B] mb-1">รหัสยืนยันการนัดหมาย</p>
            <p className="font-mono text-2xl tracking-wider text-[#18181B] mb-5 tabular-nums">
              {confirmedCode}
            </p>
            <p className="text-sm text-[#52525B] mb-8 tabular-nums">
              {experience.venueName} · {formatThaiDate(date)} เวลา {timeSlot} น. ·{' '}
              {guests} ท่าน
            </p>
            <button
              onClick={onClose}
              className="px-7 py-3 text-sm font-medium bg-[#18181B] text-white hover:bg-[#8A6D3B] transition-colors cursor-pointer"
            >
              ตกลง
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="exp-date"
                  className="block text-xs text-[#52525B] mb-1.5"
                >
                  วันที่
                </label>
                <input
                  id="exp-date"
                  type="date"
                  min={getTodayIso()}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full h-11 px-3 bg-white border border-[#D4CFC4] text-sm tabular-nums focus:outline-none focus:border-[#8A6D3B]"
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="exp-guests"
                  className="block text-xs text-[#52525B] mb-1.5"
                >
                  จำนวนท่าน
                </label>
                <select
                  id="exp-guests"
                  value={guests}
                  onChange={(e) => setGuests(Number(e.target.value))}
                  className="w-full h-11 px-3 bg-white border border-[#D4CFC4] text-sm tabular-nums focus:outline-none focus:border-[#8A6D3B]"
                >
                  {[1, 2, 3, 4, 5, 6, 8, 10].map((num) => (
                    <option key={num} value={num}>
                      {num} ท่าน
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <span className="block text-xs text-[#52525B] mb-2">เวลาที่สะดวก</span>
              <div className="grid grid-cols-4 gap-2">
                {experience.timeSlots.map((slot) => (
                  <button
                    type="button"
                    key={slot}
                    onClick={() => setTimeSlot(slot)}
                    className={`h-10 text-xs sm:text-sm tabular-nums border transition-colors cursor-pointer ${
                      timeSlot === slot
                        ? 'bg-[#18181B] text-white border-[#18181B]'
                        : 'bg-white text-[#18181B] border-[#D4CFC4] hover:border-[#8A6D3B]'
                    }`}
                  >
                    {slot} น.
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="exp-name"
                className="block text-xs text-[#52525B] mb-1.5"
              >
                ชื่อผู้จอง
              </label>
              <input
                id="exp-name"
                type="text"
                maxLength={VALIDATION_LIMITS.guestName.max}
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="ชื่อ-นามสกุล"
                className="w-full h-11 px-3 bg-white border border-[#D4CFC4] text-sm focus:outline-none focus:border-[#8A6D3B]"
                required
              />
            </div>

            <div>
              <label
                htmlFor="exp-phone"
                className="block text-xs text-[#52525B] mb-1.5"
              >
                เบอร์โทรศัพท์
              </label>
              <input
                id="exp-phone"
                type="tel"
                maxLength={VALIDATION_LIMITS.phone.max}
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
                placeholder="081-234-5678"
                className="w-full h-11 px-3 bg-white border border-[#D4CFC4] text-sm tabular-nums focus:outline-none focus:border-[#8A6D3B]"
                required
              />
            </div>

            <div>
              <label
                htmlFor="exp-notes"
                className="block text-xs text-[#52525B] mb-1.5"
              >
                หมายเหตุเพิ่มเติม (เช่น อาการแพ้อาหาร โอกาสพิเศษ)
              </label>
              <textarea
                id="exp-notes"
                rows={2}
                maxLength={VALIDATION_LIMITS.notes.max}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full p-3 bg-white border border-[#D4CFC4] text-sm focus:outline-none focus:border-[#8A6D3B] resize-none"
              />
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="p-3 border border-[#991B1B]/30 bg-[#FEF2F2] text-xs text-[#991B1B]"
              >
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || signingIn}
              className="w-full py-3.5 text-sm font-medium bg-[#18181B] text-white hover:bg-[#8A6D3B] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting
                ? 'กำลังบันทึก...'
                : signingIn
                  ? 'กำลังเข้าสู่ระบบ...'
                  : user
                    ? 'ยืนยันการจอง'
                    : 'เข้าสู่ระบบด้วย Google เพื่อยืนยัน'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
