import { useCallback, useEffect, useState } from 'react';
import { LogOut, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  cancelExperienceBooking,
  cancelRoomReservation,
  listMyExperienceBookings,
  listMyRoomReservations,
  updateReservationRequest,
  updateUserProfile,
} from '../lib/bookingService';
import {
  BOOKING_ADDONS,
  formatThaiDate,
  formatThb,
  RATE_PLANS,
} from '../data/hotelData';
import type {
  ExperienceBookingDoc,
  RoomReservationDoc,
} from '../types/bookings';

interface MyReservationsModalProps {
  open: boolean;
  onClose: () => void;
  refreshSignal: number;
}

type DrawerTab = 'rooms' | 'experiences' | 'profile';

export function MyReservationsModal({
  open,
  onClose,
  refreshSignal,
}: MyReservationsModalProps) {
  const { user, profile, signInWithGoogle, signOutUser, signingIn, refreshProfile } =
    useAuth();

  const [tab, setTab] = useState<DrawerTab>('rooms');
  const [rooms, setRooms] = useState<RoomReservationDoc[]>([]);
  const [experiences, setExperiences] = useState<ExperienceBookingDoc[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [confirmCancelExpId, setConfirmCancelExpId] = useState<string | null>(null);
  const [editingRequestId, setEditingRequestId] = useState<string | null>(null);
  const [requestDraft, setRequestDraft] = useState('');

  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileSaved, setProfileSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const [roomRows, expRows] = await Promise.all([
        listMyRoomReservations(user.uid),
        listMyExperienceBookings(user.uid),
      ]);
      setRooms(roomRows);
      setExperiences(expRows);
    } catch {
      setErrorMsg('ไม่สามารถโหลดข้อมูลการจองได้ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!open || !user) return;
    void loadData();
  }, [open, user, refreshSignal, loadData]);

  useEffect(() => {
    if (!open) return;
    setProfileName(profile?.displayName || user?.displayName || '');
    setProfilePhone(profile?.phone || '');
    setProfileSaved(false);
    setConfirmCancelId(null);
    setConfirmCancelExpId(null);
    setEditingRequestId(null);
  }, [open, profile, user]);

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

  if (!open) return null;

  const handleCancelRoom = async (id: string) => {
    setSaving(true);
    setErrorMsg('');
    try {
      await cancelRoomReservation(id);
      setRooms((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: 'cancelled' } : r))
      );
      setConfirmCancelId(null);
    } catch {
      setErrorMsg('ไม่สามารถยกเลิกการจองได้ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveRequest = async (id: string) => {
    setSaving(true);
    setErrorMsg('');
    try {
      await updateReservationRequest(id, requestDraft);
      setRooms((prev) =>
        prev.map((r) =>
          r.id === id ? { ...r, specialRequest: requestDraft.trim() } : r
        )
      );
      setEditingRequestId(null);
    } catch {
      setErrorMsg('ไม่สามารถบันทึกคำขอพิเศษได้');
    } finally {
      setSaving(false);
    }
  };

  const handleCancelExp = async (id: string) => {
    setSaving(true);
    setErrorMsg('');
    try {
      await cancelExperienceBooking(id);
      setExperiences((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status: 'cancelled' } : b))
      );
      setConfirmCancelExpId(null);
    } catch {
      setErrorMsg('ไม่สามารถยกเลิกการนัดหมายได้');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setProfileSaved(false);
    setErrorMsg('');
    try {
      await updateUserProfile(user.uid, profileName, profilePhone);
      await refreshProfile();
      setProfileSaved(true);
    } catch (err) {
      setErrorMsg(
        err instanceof Error && !err.message.startsWith('{')
          ? err.message
          : 'ไม่สามารถบันทึกข้อมูลส่วนตัวได้'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55"
      role="dialog"
      aria-modal="true"
      aria-labelledby="my-res-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-[#F9F8F6] h-full overflow-y-auto border-l border-[#E5E1D8] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-[#F9F8F6] border-b border-[#E5E1D8] px-6 py-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs tracking-[0.14em] text-[#8A6D3B] mb-0.5">
              Kiattisak
            </p>
            <h2 id="my-res-title" className="font-serif text-xl text-[#18181B]">
              การจองของฉัน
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

        {!user ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <h3 className="font-serif text-2xl text-[#18181B] mb-3">
              เข้าสู่ระบบเพื่อดูการจองของคุณ
            </h3>
            <p className="text-sm text-[#52525B] max-w-sm leading-relaxed mb-8">
              ตรวจสอบรหัสยืนยันห้องพัก แก้ไขคำขอพิเศษ หรือจัดการการจองห้องอาหารและสปาได้อย่างปลอดภัยผ่านบัญชี Google
            </p>
            <button
              onClick={() => void signInWithGoogle()}
              disabled={signingIn}
              className="px-7 py-3 text-sm font-medium bg-[#18181B] text-white hover:bg-[#8A6D3B] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {signingIn ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบด้วย Google'}
            </button>
          </div>
        ) : (
          <div className="flex-1 flex flex-col">
            {/* Signed-in account summary */}
            <div className="px-6 py-4 bg-[#F2EFEA] border-b border-[#E5E1D8] flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm font-medium text-[#18181B] truncate">
                  {profile?.displayName || user.displayName || 'แขกผู้มีเกียรติ'}
                </p>
                <p className="text-xs text-[#52525B] truncate">{user.email}</p>
              </div>
              <button
                onClick={() => void signOutUser()}
                className="flex items-center gap-1.5 text-xs text-[#52525B] hover:text-[#18181B] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>ออกจากระบบ</span>
              </button>
            </div>

            {/* Interactive tabs */}
            <div className="px-6 pt-4 border-b border-[#E5E1D8] flex items-center gap-6">
              {(
                [
                  { id: 'rooms', label: `ห้องพัก (${rooms.length})` },
                  { id: 'experiences', label: `อาหารและสปา (${experiences.length})` },
                  { id: 'profile', label: 'ข้อมูลส่วนตัว' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id)}
                  className={`pb-3 text-sm whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                    tab === item.id
                      ? 'border-[#8A6D3B] text-[#18181B] font-medium'
                      : 'border-transparent text-[#71717A] hover:text-[#18181B]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="p-6 flex-1 space-y-5">
              {errorMsg && (
                <div
                  role="alert"
                  className="p-3 border border-[#991B1B]/30 bg-[#FEF2F2] text-xs text-[#991B1B]"
                >
                  {errorMsg}
                </div>
              )}

              {tab === 'rooms' && (
                <>
                  {loading ? (
                    <p className="text-sm text-[#71717A] py-8 text-center">
                      กำลังโหลดรายการจอง...
                    </p>
                  ) : rooms.length === 0 ? (
                    <div className="py-12 text-center border border-[#E5E1D8] bg-white px-6">
                      <p className="text-sm text-[#52525B]">
                        ยังไม่มีประวัติการจองห้องพักในบัญชีนี้
                      </p>
                    </div>
                  ) : (
                    rooms.map((res) => {
                      const planLabel =
                        RATE_PLANS.find((p) => p.id === res.ratePlan)?.labelTh ||
                        res.ratePlan;
                      const isCancelled = res.status === 'cancelled';

                      return (
                        <article
                          key={res.id}
                          className="bg-white border border-[#E5E1D8] p-5 space-y-3"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <p className="font-mono text-xs text-[#52525B] tabular-nums">
                                {res.confirmationCode}
                              </p>
                              <h3 className="font-serif text-lg text-[#18181B] mt-0.5">
                                {res.roomName}
                              </h3>
                            </div>
                            <span
                              className={`text-xs font-medium whitespace-nowrap shrink-0 ${
                                isCancelled ? 'text-[#991B1B]' : 'text-[#166534]'
                              }`}
                            >
                              {isCancelled ? 'ยกเลิกแล้ว' : 'ยืนยันแล้ว'}
                            </span>
                          </div>

                          <div className="text-xs text-[#52525B] space-y-1 tabular-nums">
                            <p>
                              {formatThaiDate(res.checkIn)} –{' '}
                              {formatThaiDate(res.checkOut)} · {res.nights} คืน ·{' '}
                              {res.roomsCount} ห้อง
                            </p>
                            <p>
                              ผู้ใหญ่ {res.adults} ท่าน
                              {res.children > 0 ? ` · เด็ก ${res.children} ท่าน` : ''}{' '}
                              · {planLabel}
                            </p>
                            {res.addOns.length > 0 && (
                              <p>
                                บริการเสริม:{' '}
                                {res.addOns
                                  .map(
                                    (id) =>
                                      BOOKING_ADDONS.find((a) => a.id === id)
                                        ?.labelTh || id
                                  )
                                  .join(', ')}
                              </p>
                            )}
                          </div>

                          <div className="pt-3 border-t border-[#E5E1D8] flex items-baseline justify-between">
                            <span className="text-xs text-[#52525B]">ยอดสุทธิ</span>
                            <span className="font-serif text-xl text-[#18181B] tabular-nums">
                              {formatThb(res.totalAmount)}
                            </span>
                          </div>

                          {!isCancelled && editingRequestId === res.id ? (
                            <div className="pt-2 space-y-2">
                              <textarea
                                rows={2}
                                value={requestDraft}
                                onChange={(e) => setRequestDraft(e.target.value)}
                                maxLength={500}
                                placeholder="ระบุคำขอพิเศษ"
                                className="w-full p-2.5 text-xs bg-[#F9F8F6] border border-[#D4CFC4] focus:outline-none focus:border-[#8A6D3B]"
                              />
                              <div className="flex items-center gap-2 justify-end">
                                <button
                                  type="button"
                                  onClick={() => setEditingRequestId(null)}
                                  className="px-3 py-1.5 text-xs text-[#52525B] hover:text-[#18181B] cursor-pointer"
                                >
                                  ยกเลิก
                                </button>
                                <button
                                  type="button"
                                  disabled={saving}
                                  onClick={() => void handleSaveRequest(res.id)}
                                  className="px-3 py-1.5 text-xs font-medium bg-[#18181B] text-white hover:bg-[#8A6D3B] cursor-pointer"
                                >
                                  บันทึก
                                </button>
                              </div>
                            </div>
                          ) : (
                            res.specialRequest && (
                              <p className="text-xs text-[#52525B] pt-1">
                                คำขอพิเศษ: {res.specialRequest}
                              </p>
                            )
                          )}

                          {!isCancelled && (
                            <div className="pt-2 flex items-center justify-between gap-3">
                              {confirmCancelId === res.id ? (
                                <div className="w-full flex items-center justify-between gap-3 bg-[#FEF2F2] border border-[#991B1B]/20 p-3">
                                  <span className="text-xs text-[#991B1B]">
                                    ยืนยันการยกเลิกการจองนี้หรือไม่?
                                  </span>
                                  <div className="flex items-center gap-2 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => setConfirmCancelId(null)}
                                      className="px-2.5 py-1 text-xs text-[#52525B] cursor-pointer"
                                    >
                                      ไม่
                                    </button>
                                    <button
                                      type="button"
                                      disabled={saving}
                                      onClick={() => void handleCancelRoom(res.id)}
                                      className="px-3 py-1 text-xs font-medium bg-[#991B1B] text-white cursor-pointer"
                                    >
                                      ยืนยันยกเลิก
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingRequestId(res.id);
                                      setRequestDraft(res.specialRequest || '');
                                    }}
                                    className="text-xs text-[#8A6D3B] hover:underline cursor-pointer"
                                  >
                                    แก้ไขคำขอพิเศษ
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmCancelId(res.id)}
                                    className="text-xs text-[#71717A] hover:text-[#991B1B] cursor-pointer"
                                  >
                                    ยกเลิกการจอง
                                  </button>
                                </>
                              )}
                            </div>
                          )}
                        </article>
                      );
                    })
                  )}
                </>
              )}

              {tab === 'experiences' && (
                <>
                  {loading ? (
                    <p className="text-sm text-[#71717A] py-8 text-center">
                      กำลังโหลดรายการนัดหมาย...
                    </p>
                  ) : experiences.length === 0 ? (
                    <div className="py-12 text-center border border-[#E5E1D8] bg-white px-6">
                      <p className="text-sm text-[#52525B]">
                        ยังไม่มีรายการจองห้องอาหารหรือสปา
                      </p>
                    </div>
                  ) : (
                    experiences.map((item) => {
                      const isCancelled = item.status === 'cancelled';
                      return (
                        <article
                          key={item.id}
                          className="bg-white border border-[#E5E1D8] p-5 space-y-2.5"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <p className="font-mono text-xs text-[#52525B] tabular-nums">
                                {item.confirmationCode}
                              </p>
                              <h3 className="font-serif text-lg text-[#18181B]">
                                {item.venueName}
                              </h3>
                            </div>
                            <span
                              className={`text-xs font-medium whitespace-nowrap shrink-0 ${
                                isCancelled ? 'text-[#991B1B]' : 'text-[#166534]'
                              }`}
                            >
                              {isCancelled ? 'ยกเลิกแล้ว' : 'ยืนยันแล้ว'}
                            </span>
                          </div>
                          <p className="text-xs text-[#52525B] tabular-nums">
                            {formatThaiDate(item.date)} · เวลา {item.timeSlot} น. ·{' '}
                            {item.guests} ท่าน
                          </p>
                          {item.notes && (
                            <p className="text-xs text-[#52525B]">
                              หมายเหตุ: {item.notes}
                            </p>
                          )}
                          {!isCancelled && (
                            <div className="pt-2 flex justify-end">
                              {confirmCancelExpId === item.id ? (
                                <div className="w-full flex items-center justify-between gap-3 bg-[#FEF2F2] border border-[#991B1B]/20 p-3">
                                  <span className="text-xs text-[#991B1B]">
                                    ยืนยันการยกเลิกนัดหมายนี้?
                                  </span>
                                  <div className="flex items-center gap-2 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => setConfirmCancelExpId(null)}
                                      className="px-2.5 py-1 text-xs text-[#52525B] cursor-pointer"
                                    >
                                      ไม่
                                    </button>
                                    <button
                                      type="button"
                                      disabled={saving}
                                      onClick={() => void handleCancelExp(item.id)}
                                      className="px-3 py-1 text-xs font-medium bg-[#991B1B] text-white cursor-pointer"
                                    >
                                      ยืนยันยกเลิก
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmCancelExpId(item.id)}
                                  className="text-xs text-[#71717A] hover:text-[#991B1B] cursor-pointer"
                                >
                                  ยกเลิกนัดหมาย
                                </button>
                              )}
                            </div>
                          )}
                        </article>
                      );
                    })
                  )}
                </>
              )}

              {tab === 'profile' && (
                <form
                  onSubmit={handleSaveProfile}
                  className="bg-white border border-[#E5E1D8] p-6 space-y-4"
                >
                  <div>
                    <label
                      htmlFor="prof-name"
                      className="block text-xs text-[#52525B] mb-1.5"
                    >
                      ชื่อ-นามสกุล
                    </label>
                    <input
                      id="prof-name"
                      type="text"
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="w-full h-11 px-3 border border-[#D4CFC4] text-sm focus:outline-none focus:border-[#8A6D3B]"
                      required
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="prof-email"
                      className="block text-xs text-[#52525B] mb-1.5"
                    >
                      อีเมล (ผูกกับบัญชี Google)
                    </label>
                    <input
                      id="prof-email"
                      type="email"
                      value={user.email || ''}
                      disabled
                      className="w-full h-11 px-3 bg-[#F2EFEA] border border-[#E5E1D8] text-sm text-[#71717A]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="prof-phone"
                      className="block text-xs text-[#52525B] mb-1.5"
                    >
                      เบอร์โทรศัพท์เริ่มต้น
                    </label>
                    <input
                      id="prof-phone"
                      type="tel"
                      value={profilePhone}
                      onChange={(e) => setProfilePhone(e.target.value)}
                      placeholder="081-234-5678"
                      className="w-full h-11 px-3 border border-[#D4CFC4] text-sm tabular-nums focus:outline-none focus:border-[#8A6D3B]"
                    />
                  </div>
                  {profileSaved && (
                    <p className="text-xs text-[#166534]">
                      บันทึกข้อมูลส่วนตัวเรียบร้อยแล้ว
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={saving}
                    className="w-full py-3 text-sm font-medium bg-[#18181B] text-white hover:bg-[#8A6D3B] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {saving ? 'กำลังบันทึก...' : 'บันทึกข้อมูล'}
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
