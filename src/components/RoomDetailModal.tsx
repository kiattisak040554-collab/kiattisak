import { useEffect } from 'react';
import { Check, X } from 'lucide-react';
import { formatThb, type HotelRoom } from '../data/hotelData';
import { SafeImage } from './SafeImage';

interface RoomDetailModalProps {
  room: HotelRoom | null;
  onClose: () => void;
  onBook: (room: HotelRoom) => void;
}

export function RoomDetailModal({ room, onClose, onBook }: RoomDetailModalProps) {
  useEffect(() => {
    if (!room) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [room, onClose]);

  if (!room) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="room-detail-title"
      onClick={onClose}
    >
      <div
        className="bg-[#F9F8F6] border border-[#E5E1D8] w-full max-w-4xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative aspect-[16/9] sm:aspect-[21/9] w-full overflow-hidden bg-[#18181B]">
          <SafeImage
            src={room.imageUrl}
            alt={room.nameTh}
            className="w-full h-full object-cover"
            loading="eager"
          />
          <button
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="absolute top-4 right-4 w-10 h-10 bg-black/60 hover:bg-black/80 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5 stroke-[1.5]" />
          </button>
        </div>

        <div className="p-6 sm:p-10">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6 pb-8 border-b border-[#E5E1D8]">
            <div>
              <p className="text-xs tracking-[0.14em] text-[#8A6D3B] mb-2">
                {room.nameEn}
              </p>
              <h2
                id="room-detail-title"
                className="font-serif text-2xl sm:text-3xl text-[#18181B] mb-3"
              >
                {room.nameTh}
              </h2>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-[#52525B]">
                <span className="tabular-nums">{room.sizeSqm} ตร.ม.</span>
                <span aria-hidden="true">·</span>
                <span>{room.floorRange}</span>
                <span aria-hidden="true">·</span>
                <span>{room.bedTh}</span>
                <span aria-hidden="true">·</span>
                <span>{room.viewTh}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  รองรับสูงสุด {room.maxAdults} ผู้ใหญ่
                </span>
              </div>
            </div>

            <div className="md:text-right shrink-0">
              <p className="text-xs text-[#52525B] mb-1">ราคาเริ่มต้นต่อคืน</p>
              <p className="font-serif text-3xl text-[#18181B] tabular-nums">
                {formatThb(room.basePriceThb)}
              </p>
              <p className="text-xs text-[#71717A] mt-0.5">
                ไม่รวมภาษีและค่าบริการ 17.7%
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-12 gap-8 py-8 border-b border-[#E5E1D8]">
            <div className="md:col-span-6">
              <h3 className="text-sm font-semibold text-[#18181B] mb-3">
                รายละเอียดห้องพัก
              </h3>
              <p className="text-sm sm:text-[15px] text-[#52525B] leading-relaxed">
                {room.fullDesc}
              </p>
            </div>
            <div className="md:col-span-6">
              <h3 className="text-sm font-semibold text-[#18181B] mb-3">
                สิ่งอำนวยความสะดวกภายในห้อง
              </h3>
              <ul className="grid grid-cols-1 gap-2.5">
                {room.amenities.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-[#3F3F46]"
                  >
                    <Check className="w-4 h-4 text-[#8A6D3B] mt-0.5 shrink-0 stroke-[1.75]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="text-xs sm:text-sm text-[#52525B]">
              {room.highlights.join(' · ')}
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={onClose}
                className="px-5 py-3 text-sm font-medium text-[#18181B] border border-[#D4CFC4] hover:bg-[#F2EFEA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                ปิด
              </button>
              <button
                onClick={() => onBook(room)}
                className="px-7 py-3 text-sm font-medium text-white bg-[#18181B] hover:bg-[#8A6D3B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                จองห้องพักนี้
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
