import { useMemo, useState } from 'react';
import { ArrowRight, Menu, X } from 'lucide-react';
import {
  addDaysIso,
  diffNights,
  EXPERIENCES,
  formatThb,
  getTodayIso,
  GUEST_REVIEWS,
  HERO_IMAGE,
  HOTEL_ROOMS,
  HOTEL_SERVICES,
  type ExperienceItem,
  type HotelRoom,
  type RoomCategory,
  type RoomId,
} from './data/hotelData';
import { SafeImage } from './components/SafeImage';
import { RoomDetailModal } from './components/RoomDetailModal';
import { BookingModal } from './components/BookingModal';
import { ExperienceModal } from './components/ExperienceModal';
import { MyReservationsModal } from './components/MyReservationsModal';

const CATEGORY_TABS: { id: RoomCategory; label: string }[] = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'room', label: 'ห้องพัก' },
  { id: 'suite', label: 'สวีท' },
  { id: 'villa', label: 'พูลวิลล่า' },
];

export default function App() {
  const today = useMemo(() => getTodayIso(), []);
  const [checkIn, setCheckIn] = useState(() => addDaysIso(today, 3));
  const [checkOut, setCheckOut] = useState(() => addDaysIso(today, 5));
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [roomsCount, setRoomsCount] = useState(1);

  const [categoryFilter, setCategoryFilter] = useState<RoomCategory>('all');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [detailRoom, setDetailRoom] = useState<HotelRoom | null>(null);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingRoomId, setBookingRoomId] = useState<RoomId>('deluxe-river');
  const [activeExperience, setActiveExperience] = useState<ExperienceItem | null>(null);
  const [myReservationsOpen, setMyReservationsOpen] = useState(false);
  const [refreshSignal, setRefreshSignal] = useState(0);

  const nights = diffNights(checkIn, checkOut);

  const filteredRooms = useMemo(() => {
    if (categoryFilter === 'all') return HOTEL_ROOMS;
    return HOTEL_ROOMS.filter((room) => room.category === categoryFilter);
  }, [categoryFilter]);

  const handleCheckInChange = (nextCheckIn: string) => {
    setCheckIn(nextCheckIn);
    if (nextCheckIn >= checkOut) {
      setCheckOut(addDaysIso(nextCheckIn, 1));
    }
  };

  const openBooking = (roomId: RoomId = 'deluxe-river') => {
    setBookingRoomId(roomId);
    setDetailRoom(null);
    setBookingOpen(true);
    setMobileMenuOpen(false);
  };

  const handleAvailabilitySearch = (e: React.FormEvent) => {
    e.preventDefault();
    const target = document.getElementById('rooms');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleBookingSuccess = () => {
    setRefreshSignal((s) => s + 1);
  };

  return (
    <div className="min-h-screen bg-[#F9F8F6] text-[#18181B]">
      {/* Top Bar Contract: 3 zones, single row, whitespace-nowrap */}
      <header className="sticky top-0 z-40 h-[72px] bg-[#F9F8F6]/95 backdrop-blur-sm border-b border-[#E5E1D8]">
        <div className="max-w-[1200px] mx-auto h-full px-5 sm:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#top"
            className="font-display text-2xl sm:text-[26px] font-semibold tracking-[0.04em] text-[#18181B] whitespace-nowrap shrink-0"
          >
            Kiattisak
          </a>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav
            aria-label="เมนูหลัก"
            className="hidden md:flex items-center gap-7 text-sm text-[#52525B]"
          >
            <a
              href="#rooms"
              className="hover:text-[#18181B] underline-offset-8 hover:underline transition-colors whitespace-nowrap shrink-0"
            >
              ห้องพัก
            </a>
            <a
              href="#experiences"
              className="hover:text-[#18181B] underline-offset-8 hover:underline transition-colors whitespace-nowrap shrink-0"
            >
              อาหารและสปา
            </a>
            <a
              href="#services"
              className="hover:text-[#18181B] underline-offset-8 hover:underline transition-colors whitespace-nowrap shrink-0"
            >
              บริการ
            </a>
            <button
              type="button"
              onClick={() => setMyReservationsOpen(true)}
              className="hover:text-[#18181B] underline-offset-8 hover:underline transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              การจองของฉัน
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => openBooking('deluxe-river')}
              className="px-5 py-2.5 text-sm font-medium text-white bg-[#18181B] hover:bg-[#8A6D3B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              จองห้องพัก
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="เปิดเมนู"
              className="md:hidden w-10 h-10 flex items-center justify-center text-[#18181B] cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5 stroke-[1.5]" />
              ) : (
                <Menu className="w-5 h-5 stroke-[1.5]" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#F9F8F6] border-b border-[#E5E1D8] px-5 py-4 space-y-1">
            <a
              href="#rooms"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-3 text-sm text-[#18181B] border-b border-[#E5E1D8]"
            >
              ห้องพัก
            </a>
            <a
              href="#experiences"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-3 text-sm text-[#18181B] border-b border-[#E5E1D8]"
            >
              อาหารและสปา
            </a>
            <a
              href="#services"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-3 text-sm text-[#18181B] border-b border-[#E5E1D8]"
            >
              บริการ
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setMyReservationsOpen(true);
              }}
              className="w-full text-left py-3 text-sm text-[#18181B] cursor-pointer"
            >
              การจองของฉัน
            </button>
          </div>
        )}
      </header>

      <main id="top">
        {/* Hero Section */}
        <section className="relative w-full min-h-[540px] lg:min-h-[640px] flex items-end bg-[#18181B] overflow-hidden">
          <SafeImage
            src={HERO_IMAGE}
            alt="โรงแรม Kiattisak ริมแม่น้ำเจ้าพระยายามค่ำคืน"
            className="absolute inset-0 w-full h-full object-cover"
            loading="eager"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/25"
          />

          <div className="relative z-10 w-full max-w-[1200px] mx-auto px-5 sm:px-8 pt-24 pb-16 lg:pb-20">
            <p className="text-xs sm:text-sm tracking-[0.12em] text-[#E8DFCE] mb-4">
              โรงแรมหรูระดับ 5 ดาว · ริมแม่น้ำเจ้าพระยา กรุงเทพมหานคร
            </p>
            <h1 className="font-serif text-white text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[1.18] max-w-2xl mb-5 font-medium">
              ความสงบเหนือสายน้ำ ในแบบฉบับโรงแรม Kiattisak
            </h1>
            <p className="text-[15px] sm:text-base text-[#E4E4E7] max-w-xl leading-relaxed mb-8">
              สัมผัสประสบการณ์การพักผ่อนอันประณีตพร้อมทัศนียภาพแม่น้ำเจ้าพระยาแบบพาโนรามา
              บริการบัตเลอร์ส่วนตัว และศาสตร์แห่งการดูแลสุขภาพตลอดการเข้าพัก
            </p>
            <a
              href="#rooms"
              className="inline-flex items-center gap-2.5 px-7 py-3.5 text-sm font-medium bg-white text-[#18181B] hover:bg-[#E8DFCE] transition-colors whitespace-nowrap shrink-0"
            >
              <span>สำรวจห้องพัก</span>
              <ArrowRight className="w-4 h-4 stroke-[1.75]" />
            </a>
          </div>
        </section>

        {/* Full-width Availability & Booking Strip below Hero */}
        <section
          aria-label="ค้นหาห้องว่าง"
          className="bg-white border-b border-[#E5E1D8]"
        >
          <form
            onSubmit={handleAvailabilitySearch}
            className="max-w-[1200px] mx-auto px-5 sm:px-8 py-5 grid grid-cols-2 lg:grid-cols-12 gap-4 lg:gap-0 lg:divide-x lg:divide-[#E5E1D8] items-end"
          >
            <div className="lg:col-span-3 lg:pr-6">
              <label
                htmlFor="bar-checkin"
                className="block text-xs text-[#52525B] mb-1.5"
              >
                วันเช็คอิน
              </label>
              <input
                id="bar-checkin"
                type="date"
                min={today}
                value={checkIn}
                onChange={(e) => handleCheckInChange(e.target.value)}
                className="w-full h-10 bg-transparent text-sm text-[#18181B] tabular-nums focus:outline-none"
              />
            </div>

            <div className="lg:col-span-3 lg:px-6">
              <label
                htmlFor="bar-checkout"
                className="block text-xs text-[#52525B] mb-1.5"
              >
                วันเช็คเอาท์
              </label>
              <input
                id="bar-checkout"
                type="date"
                min={addDaysIso(checkIn, 1)}
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                className="w-full h-10 bg-transparent text-sm text-[#18181B] tabular-nums focus:outline-none"
              />
            </div>

            <div className="lg:col-span-2 lg:px-6">
              <label
                htmlFor="bar-guests"
                className="block text-xs text-[#52525B] mb-1.5"
              >
                ผู้เข้าพัก
              </label>
              <select
                id="bar-guests"
                value={`${adults}-${children}`}
                onChange={(e) => {
                  const [a, c] = e.target.value.split('-').map(Number);
                  setAdults(a);
                  setChildren(c);
                }}
                className="w-full h-10 bg-transparent text-sm text-[#18181B] tabular-nums focus:outline-none"
              >
                <option value="1-0">ผู้ใหญ่ 1 ท่าน</option>
                <option value="2-0">ผู้ใหญ่ 2 ท่าน</option>
                <option value="2-1">ผู้ใหญ่ 2 · เด็ก 1</option>
                <option value="3-0">ผู้ใหญ่ 3 ท่าน</option>
                <option value="4-0">ผู้ใหญ่ 4 ท่าน</option>
              </select>
            </div>

            <div className="lg:col-span-2 lg:px-6">
              <label
                htmlFor="bar-rooms"
                className="block text-xs text-[#52525B] mb-1.5"
              >
                จำนวนห้อง
              </label>
              <select
                id="bar-rooms"
                value={roomsCount}
                onChange={(e) => setRoomsCount(Number(e.target.value))}
                className="w-full h-10 bg-transparent text-sm text-[#18181B] tabular-nums focus:outline-none"
              >
                {[1, 2, 3, 4].map((num) => (
                  <option key={num} value={num}>
                    {num} ห้อง · {nights} คืน
                  </option>
                ))}
              </select>
            </div>

            <div className="col-span-2 lg:col-span-2 lg:pl-6">
              <button
                type="submit"
                className="w-full h-11 px-5 text-sm font-medium text-white bg-[#18181B] hover:bg-[#8A6D3B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                ดูราคาห้องว่าง
              </button>
            </div>
          </form>
        </section>

        {/* Section 1: Rooms & Suites */}
        <section
          id="rooms"
          className="max-w-[1200px] mx-auto px-5 sm:px-8 py-20 lg:py-24"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <p className="text-xs tracking-[0.14em] text-[#8A6D3B] mb-2">
                ห้องพักและห้องสวีท
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#18181B] font-medium">
                พื้นที่พักผ่อนเหนือสายน้ำ
              </h2>
            </div>

            {/* Interactive category filter controls */}
            <div
              role="tablist"
              aria-label="กรองประเภทห้องพัก"
              className="flex items-center gap-1 p-1 bg-[#F2EFEA] border border-[#E5E1D8] overflow-x-auto"
            >
              {CATEGORY_TABS.map((tab) => {
                const active = categoryFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCategoryFilter(tab.id)}
                    className={`px-4 py-2 text-xs sm:text-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-white text-[#18181B] font-medium border border-[#E5E1D8]'
                        : 'text-[#52525B] hover:text-[#18181B] border border-transparent'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8 lg:gap-10">
            {filteredRooms.map((room) => {
              const stayEstimate = room.basePriceThb * nights * roomsCount;
              return (
                <article
                  key={room.id}
                  className="bg-white border border-[#E5E1D8] flex flex-col group transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <button
                    type="button"
                    onClick={() => setDetailRoom(room)}
                    className="block w-full aspect-[4/3] overflow-hidden bg-[#18181B] text-left cursor-pointer"
                  >
                    <SafeImage
                      src={room.imageUrl}
                      alt={room.nameTh}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </button>

                  <div className="p-6 sm:p-7 flex-1 flex flex-col">
                    <div className="flex items-center gap-2 text-xs text-[#52525B] mb-2">
                      <span>{room.nameEn}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{room.sizeSqm} ตร.ม.</span>
                      <span aria-hidden="true">·</span>
                      <span>{room.floorRange}</span>
                    </div>

                    <h3 className="font-serif text-xl sm:text-2xl text-[#18181B] mb-2">
                      {room.nameTh}
                    </h3>

                    <p className="text-sm text-[#52525B] leading-relaxed mb-6 flex-1">
                      {room.shortDesc}
                    </p>

                    <div className="pt-5 border-t border-[#E5E1D8] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                      <div>
                        <p className="text-xs text-[#71717A]">
                          เริ่มต้นต่อคืน
                        </p>
                        <p className="font-serif text-2xl text-[#18181B] tabular-nums">
                          {formatThb(room.basePriceThb)}
                        </p>
                        <p className="text-xs text-[#52525B] tabular-nums mt-0.5">
                          ประมาณการ {nights} คืน ({roomsCount} ห้อง):{' '}
                          {formatThb(stayEstimate)}
                        </p>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <button
                          type="button"
                          onClick={() => setDetailRoom(room)}
                          className="px-4 py-2.5 text-sm text-[#18181B] border border-[#D4CFC4] hover:border-[#18181B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          รายละเอียด
                        </button>
                        <button
                          type="button"
                          onClick={() => openBooking(room.id)}
                          className="px-5 py-2.5 text-sm font-medium text-white bg-[#18181B] hover:bg-[#8A6D3B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          จองเลย
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Section 2: Fine Dining & Wellness Spa */}
        <section
          id="experiences"
          className="bg-[#F2EFEA] border-t border-b border-[#E5E1D8]"
        >
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-20 lg:py-24 space-y-20">
            <div>
              <p className="text-xs tracking-[0.14em] text-[#8A6D3B] mb-2">
                ประสบการณ์ภายในโรงแรม
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#18181B] font-medium">
                รสชาติแห่งกาลเวลาและศาสตร์แห่งการผ่อนคลาย
              </h2>
            </div>

            {EXPERIENCES.map((exp, idx) => {
              const reversed = idx % 2 === 1;
              return (
                <div
                  key={exp.id}
                  className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-stretch"
                >
                  <div
                    className={`lg:col-span-7 overflow-hidden bg-[#18181B] ${
                      reversed ? 'lg:order-2' : ''
                    }`}
                  >
                    <SafeImage
                      src={exp.imageUrl}
                      alt={exp.titleTh}
                      className="w-full h-full min-h-[300px] lg:min-h-[420px] object-cover"
                    />
                  </div>

                  <div
                    className={`lg:col-span-5 flex flex-col justify-center ${
                      reversed ? 'lg:order-1' : ''
                    }`}
                  >
                    <div className="flex items-center gap-2 text-xs text-[#52525B] mb-3">
                      <span>{exp.subtitleEn}</span>
                      <span aria-hidden="true">·</span>
                      <span>{exp.hours}</span>
                    </div>
                    <h3 className="font-serif text-2xl sm:text-3xl text-[#18181B] mb-4">
                      {exp.titleTh}
                    </h3>
                    <p className="text-[15px] text-[#52525B] leading-relaxed mb-6">
                      {exp.description}
                    </p>
                    <ul className="space-y-2.5 text-sm text-[#3F3F46] mb-8 border-t border-[#D8D3C8] pt-5">
                      {exp.highlights.map((line) => (
                        <li key={line} className="leading-relaxed">
                          — {line}
                        </li>
                      ))}
                    </ul>
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-xs text-[#71717A]">{exp.location}</span>
                      <button
                        type="button"
                        onClick={() => setActiveExperience(exp)}
                        className="px-6 py-3 text-sm font-medium bg-[#18181B] text-white hover:bg-[#8A6D3B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {exp.type === 'dining' ? 'สำรองโต๊ะอาหาร' : 'นัดหมายสปา'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Section 3: Services & Guest Proof */}
        <section
          id="services"
          className="max-w-[1200px] mx-auto px-5 sm:px-8 py-20 lg:py-24"
        >
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-16">
            <div className="lg:col-span-5">
              <p className="text-xs tracking-[0.14em] text-[#8A6D3B] mb-2">
                มาตรฐานการบริการ
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#18181B] font-medium mb-4">
                ใส่ใจทุกรายละเอียด ตั้งแต่ก้าวแรกที่เข้าพัก
              </h2>
              <p className="text-[15px] text-[#52525B] leading-relaxed mb-8">
                โรงแรม Kiattisak ออกแบบทุกขั้นตอนการดูแลให้เรียบง่าย เป็นส่วนตัว
                และตอบสนองตามจังหวะการพักผ่อนของผู้เข้าพักแต่ละท่าน
              </p>
              <button
                type="button"
                onClick={() => openBooking('sky-pool-villa')}
                className="inline-flex items-center gap-2 text-sm font-medium text-[#18181B] border-b border-[#18181B] pb-1 hover:text-[#8A6D3B] hover:border-[#8A6D3B] transition-colors cursor-pointer"
              >
                <span>สำรวจแพ็กเกจวิลล่าส่วนตัว</span>
                <ArrowRight className="w-4 h-4 stroke-[1.75]" />
              </button>
            </div>

            <div className="lg:col-span-7 divide-y divide-[#E5E1D8] border-t border-b border-[#E5E1D8]">
              {HOTEL_SERVICES.map((service) => (
                <div
                  key={service.index}
                  className="py-6 grid sm:grid-cols-12 gap-3 sm:gap-6 items-baseline"
                >
                  <span className="sm:col-span-1 font-display text-lg text-[#8A6D3B] tabular-nums">
                    {service.index}
                  </span>
                  <div className="sm:col-span-11">
                    <h3 className="text-base sm:text-lg font-semibold text-[#18181B] mb-1.5">
                      {service.titleTh}
                    </h3>
                    <p className="text-sm text-[#52525B] leading-relaxed">
                      {service.descTh}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Adjacent Guest Testimonials */}
          <div className="mt-20 pt-16 border-t border-[#E5E1D8] grid md:grid-cols-2 gap-10 lg:gap-14">
            {GUEST_REVIEWS.map((review) => (
              <blockquote key={review.id} className="flex flex-col justify-between">
                <p className="font-serif text-lg sm:text-xl text-[#18181B] leading-relaxed mb-6">
                  &ldquo;{review.quote}&rdquo;
                </p>
                <footer className="text-xs sm:text-sm text-[#52525B]">
                  <span className="font-medium text-[#18181B]">
                    {review.guestName}
                  </span>
                  <span aria-hidden="true"> · </span>
                  <span>{review.role}</span>
                  <p className="text-xs text-[#71717A] mt-1">{review.stayLabel}</p>
                </footer>
              </blockquote>
            ))}
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="bg-[#18181B] text-[#E4E4E7]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-14 grid md:grid-cols-12 gap-10">
          <div className="md:col-span-5">
            <p className="font-display text-2xl tracking-[0.04em] text-white mb-3">
              Kiattisak
            </p>
            <p className="text-sm text-[#A1A1AA] leading-relaxed max-w-sm">
              128 ถนนเจริญนคร แขวงคลองสาน เขตคลองสาน กรุงเทพมหานคร 10600
            </p>
            <p className="text-sm text-[#A1A1AA] mt-2 tabular-nums">
              โทร. 02-888-5500 · reservations@kiattisakhotel.com
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5 text-sm text-[#A1A1AA]">
            <p className="text-white font-medium mb-3">เมนู</p>
            <a href="#rooms" className="block hover:text-white transition-colors">
              ห้องพักและห้องสวีท
            </a>
            <a
              href="#experiences"
              className="block hover:text-white transition-colors"
            >
              ห้องอาหารและสปา
            </a>
            <a href="#services" className="block hover:text-white transition-colors">
              บริการของโรงแรม
            </a>
            <button
              type="button"
              onClick={() => setMyReservationsOpen(true)}
              className="block hover:text-white transition-colors cursor-pointer"
            >
              การจองของฉัน
            </button>
          </div>

          <div className="md:col-span-4 space-y-2.5 text-sm text-[#A1A1AA]">
            <p className="text-white font-medium mb-3">เวลาเช็คอินและเช็คเอาท์</p>
            <p className="tabular-nums">เช็คอิน: ตั้งแต่เวลา 15:00 น.</p>
            <p className="tabular-nums">เช็คเอาท์: ก่อนเวลา 12:00 น.</p>
            <p>บริการแผนกต้อนรับและบัตเลอร์ตลอด 24 ชั่วโมง</p>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#A1A1AA]">
            <p>© 2026 โรงแรม Kiattisak สงวนลิขสิทธิ์</p>
            <p>กรุงเทพมหานคร ประเทศไทย</p>
          </div>
        </div>
      </footer>

      {/* Interactive Modals & Drawers */}
      <RoomDetailModal
        room={detailRoom}
        onClose={() => setDetailRoom(null)}
        onBook={(room) => openBooking(room.id)}
      />

      <BookingModal
        open={bookingOpen}
        initialRoomId={bookingRoomId}
        initialCheckIn={checkIn}
        initialCheckOut={checkOut}
        initialAdults={adults}
        initialChildren={children}
        initialRoomsCount={roomsCount}
        onClose={() => setBookingOpen(false)}
        onSuccess={handleBookingSuccess}
      />

      <ExperienceModal
        experience={activeExperience}
        onClose={() => setActiveExperience(null)}
        onSuccess={handleBookingSuccess}
      />

      <MyReservationsModal
        open={myReservationsOpen}
        onClose={() => setMyReservationsOpen(false)}
        refreshSignal={refreshSignal}
      />
    </div>
  );
}
