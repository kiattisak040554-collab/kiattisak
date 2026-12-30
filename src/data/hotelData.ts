export type RoomId = 'deluxe-river' | 'premier-balcony' | 'grand-suite' | 'sky-pool-villa';
export type RatePlanId = 'room-only' | 'breakfast' | 'half-board';
export type AddOnId = 'airport-transfer' | 'spa-ritual' | 'river-dinner' | 'late-checkout';
export type RoomCategory = 'all' | 'room' | 'suite' | 'villa';

export interface HotelRoom {
  id: RoomId;
  category: Exclude<RoomCategory, 'all'>;
  nameTh: string;
  nameEn: string;
  shortDesc: string;
  fullDesc: string;
  sizeSqm: number;
  viewTh: string;
  bedTh: string;
  maxAdults: number;
  maxChildren: number;
  floorRange: string;
  basePriceThb: number;
  imageUrl: string;
  amenities: string[];
  highlights: string[];
}

export interface RatePlan {
  id: RatePlanId;
  labelTh: string;
  descTh: string;
  nightlyDelta: number;
}

export interface BookingAddOn {
  id: AddOnId;
  labelTh: string;
  descTh: string;
  priceThb: number;
  perText: string;
}

export interface ExperienceItem {
  id: string;
  type: 'dining' | 'spa';
  titleTh: string;
  subtitleEn: string;
  venueName: string;
  hours: string;
  location: string;
  description: string;
  highlights: string[];
  imageUrl: string;
  timeSlots: string[];
}

export interface HotelServiceItem {
  index: string;
  titleTh: string;
  descTh: string;
}

export interface GuestReview {
  id: string;
  quote: string;
  guestName: string;
  role: string;
  stayLabel: string;
}

export const HERO_IMAGE = '/src/assets/images/hero_kiattisak_hotel_1798615725208.jpg';

export const HOTEL_ROOMS: HotelRoom[] = [
  {
    id: 'deluxe-river',
    category: 'room',
    nameTh: 'ห้องดีลักซ์ ริเวอร์ วิว',
    nameEn: 'Deluxe River View',
    shortDesc: 'ห้องพักขนาด 52 ตร.ม. พร้อมกระจกสูงจรดเพดานรับทัศนียภาพแม่น้ำเจ้าพระยายามอัสดง',
    fullDesc:
      'ออกแบบด้วยโทนไม้วอลนัทอบอุ่นและหินทราเวอร์ทีนสีนวล ห้องดีลักซ์ ริเวอร์ วิว มอบความสงบเป็นส่วนตัวเหนือสายน้ำ พร้อมอ่างอาบน้ำหินอ่อนแบบตั้งพื้นและชุดเครื่องนอนผ้าฝ้ายอียิปต์ทอละเอียด',
    sizeSqm: 52,
    viewTh: 'วิวแม่น้ำเจ้าพระยา',
    bedTh: 'เตียงคิงไซส์ 1 เตียง',
    maxAdults: 2,
    maxChildren: 1,
    floorRange: 'ชั้น 8–18',
    basePriceThb: 9800,
    imageUrl: '/src/assets/images/room_deluxe_river_1798615725298.jpg',
    amenities: [
      'อินเทอร์เน็ตความเร็วสูง Wi-Fi 6',
      'อ่างอาบน้ำหินอ่อนพร้อมวิวเมือง',
      'เครื่องชงกาแฟแคปซูลและชาออร์แกนิก',
      'มินิบาร์คัดสรรไม่มีค่าใช้จ่ายครั้งแรก',
      'ระบบควบคุมแสงและม่านอัตโนมัติ',
      'บริการทำความสะอาดห้องพักวันละ 2 รอบ',
    ],
    highlights: ['ยกเลิกฟรี 48 ชม.', 'เช็คอินด่วนส่วนตัว'],
  },
  {
    id: 'premier-balcony',
    category: 'room',
    nameTh: 'ห้องพรีเมียร์ บัลโคนี',
    nameEn: 'Premier River Balcony',
    shortDesc: 'ห้องพักพร้อมระเบียงส่วนตัวริมน้ำขนาดกว้าง 64 ตร.ม. และพื้นที่นั่งเล่นรับลมแม่น้ำ',
    fullDesc:
      'ขยายความสุนทรีย์สู่ภายนอกด้วยระเบียงไม้สักส่วนตัวที่มองเห็นโค้งน้ำเจ้าพระยาแบบพาโนรามา ภายในจัดสรรพื้นที่นั่งพักผ่อนอย่างลงตัวเหมาะสำหรับทั้งการพักผ่อนระยะสั้นและการทำงานอย่างมีสมาธิ',
    sizeSqm: 64,
    viewTh: 'วิวแม่น้ำพาโนรามาพร้อมระเบียง',
    bedTh: 'เตียงคิงไซส์ หรือเตียงคู่ 2 เตียง',
    maxAdults: 3,
    maxChildren: 1,
    floorRange: 'ชั้น 14–24',
    basePriceThb: 12900,
    imageUrl: '/src/assets/images/room_deluxe_river_1798615725298.jpg',
    amenities: [
      'ระเบียงส่วนตัวพร้อมชุดเก้าอี้พักผ่อน',
      'สิทธิ์เข้าใช้บริการ River Club Lounge',
      'เครื่องเสียงบลูทูธคุณภาพสูง',
      'ชุดผลิตภัณฑ์อาบน้ำสมุนไพรไทยระดับพรีเมียม',
      'บริการรีดผ้าฟรี 2 ชิ้นต่อการเข้าพัก',
      'น้ำดื่มแร่ธรรมชาติเติมไม่จำกัด',
    ],
    highlights: ['รวมเลาจน์ยามเย็น', 'ระเบียงริมแม่น้ำ'],
  },
  {
    id: 'grand-suite',
    category: 'suite',
    nameTh: 'แกรนด์ เอ็กเซกคิวทีฟ สวีท',
    nameEn: 'Grand Executive Suite',
    shortDesc: 'ห้องสวีทเพดานสูงขนาด 108 ตร.ม. แยกห้องนั่งเล่น ห้องรับประทานอาหาร และห้องนอนเป็นสัดส่วน',
    fullDesc:
      'พื้นที่พักอาศัยระดับเอกสิทธิ์สำหรับผู้ที่ให้คุณค่ากับสัดส่วนและความเงียบสงบ โดดเด่นด้วยโถงรับรองเพดานสูง โซฟาผ้าบูเคล่สั่งทำพิเศษ ห้องทำงานส่วนตัว และบัตเลอร์ดูแลตลอด 24 ชั่วโมง',
    sizeSqm: 108,
    viewTh: 'วิวเส้นขอบฟ้ากรุงเทพฯ และแม่น้ำ',
    bedTh: 'เตียงซูเปอร์คิงไซส์ 1 เตียง',
    maxAdults: 4,
    maxChildren: 2,
    floorRange: 'ชั้น 22–30',
    basePriceThb: 22500,
    imageUrl: '/src/assets/images/room_grand_suite_1798615724172.jpg',
    amenities: [
      'บริการบัตเลอร์ส่วนตัว 24 ชั่วโมง',
      'สิทธิ์เข้า Executive Club Lounge เต็มรูปแบบ',
      'ห้องรับแขกและโต๊ะรับประทานอาหาร 4 ที่นั่ง',
      'ห้องแต่งตัวแบบ Walk-in Closet กว้างขวาง',
      'อ่างแช่น้ำหินปูนพร้อมเกลือแร่อโรมา',
      'บริการเช็คอินและเช็คเอาท์ภายในห้องสวีท',
    ],
    highlights: ['บัตเลอร์ 24 ชม.', 'สิทธิ์เข้า Club Lounge'],
  },
  {
    id: 'sky-pool-villa',
    category: 'villa',
    nameTh: 'สกาย พูล วิลล่า',
    nameEn: 'Sky Pool Villa',
    shortDesc: 'วิลล่าลอยฟ้าขนาด 165 ตร.ม. พร้อมสระน้ำส่วนตัวหินแกรนิตสีเข้มและเฉลียงชมพระอาทิตย์ตก',
    fullDesc:
      'ที่สุดแห่งความเป็นส่วนตัวเหนือระดับของโรงแรม Kiattisak โดดเด่นด้วยสระว่ายน้ำอินฟินิตี้ส่วนตัวปรับอุณหภูมิได้ ประตูกระจกบานเลื่อนสีบรอนซ์เปิดเชื่อมห้องนอนสู่เฉลียงไม้สักกว้างขวาง และบริการรับ-ส่งสนามบินด้วยรถลีมูซีน',
    sizeSqm: 165,
    viewTh: 'วิวพาโนรามา 270 องศาเหนือสายน้ำ',
    bedTh: 'เตียงซูเปอร์คิงไซส์ 1 เตียง + ห้องนั่งเล่นแยก',
    maxAdults: 4,
    maxChildren: 2,
    floorRange: 'ชั้น 31–34',
    basePriceThb: 42000,
    imageUrl: '/src/assets/images/room_pool_villa_1798615724914.jpg',
    amenities: [
      'สระน้ำอินฟินิตี้ส่วนตัวพร้อมระบบปรับอุณหภูมิ',
      'บริการรถลีมูซีนรับ-ส่งสนามบิน 1 เที่ยว',
      'ชุดอาหารเช้าเสิร์ฟริมสระในวิลล่า',
      'บัตเลอร์ส่วนตัวดูแลตลอดการเข้าพัก',
      'ค็อกเทลยามเย็นส่วนตัว ณ เฉลียงวิลล่า',
      'สิทธิ์สปาทรีตเมนต์ผ่อนคลาย 60 นาที สำหรับ 2 ท่าน',
    ],
    highlights: ['สระส่วนตัว', 'รวมรถรับ-ส่งสนามบิน'],
  },
];

export const RATE_PLANS: RatePlan[] = [
  {
    id: 'room-only',
    labelTh: 'เฉพาะห้องพัก',
    descTh: 'ราคายืดหยุ่น ยกเลิกฟรีล่วงหน้า 48 ชั่วโมงก่อนเข้าพัก',
    nightlyDelta: 0,
  },
  {
    id: 'breakfast',
    labelTh: 'รวมอาหารเช้า',
    descTh: 'อาหารเช้าปรุงสดแบบอาลาคาร์ทและบุฟเฟ่ต์นานาชาติริมแม่น้ำสำหรับ 2 ท่าน',
    nightlyDelta: 1600,
  },
  {
    id: 'half-board',
    labelTh: 'รวมอาหารเช้าและอาหารค่ำ',
    descTh: 'อาหารเช้าพร้อมเซ็ตดินเนอร์ไทยร่วมสมัย 4 คอร์ส ณ ห้องอาหาร Ruen Tara',
    nightlyDelta: 4800,
  },
];

export const BOOKING_ADDONS: BookingAddOn[] = [
  {
    id: 'airport-transfer',
    labelTh: 'รถลีมูซีนรับ-ส่งสนามบิน (ไป-กลับ)',
    descTh: 'บริการรับส่งส่วนตัวด้วย Mercedes-Benz S-Class พร้อมพนักงานต้อนรับที่เกท',
    priceThb: 4200,
    perText: 'ต่อการเข้าพัก',
  },
  {
    id: 'spa-ritual',
    labelTh: 'แพ็กเกจสปา 90 นาที สำหรับ 2 ท่าน',
    descTh: 'นวดน้ำมันหอมระเหยไทยร่วมสมัยและห้องอบสมุนไพร ณ Kiattisak Sanctuary',
    priceThb: 5800,
    perText: 'ต่อคู่',
  },
  {
    id: 'river-dinner',
    labelTh: 'ดินเนอร์ส่วนตัวริมสระน้ำ',
    descTh: 'เซ็ตอาหารไทยไฟน์ไดนิ่ง 5 คอร์ส พร้อมมุมชมวิวแม่น้ำยามค่ำคืน',
    priceThb: 6500,
    perText: 'สำหรับ 2 ท่าน',
  },
  {
    id: 'late-checkout',
    labelTh: 'เช็คเอาท์ล่าช้า (ถึง 16:00 น.)',
    descTh: 'เพิ่มเวลาพักผ่อนอย่างเต็มอิ่มในวันเดินทางกลับ',
    priceThb: 2400,
    perText: 'ต่อห้อง',
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'ruen-tara',
    type: 'dining',
    titleTh: 'ห้องอาหารเรือนธารา',
    subtitleEn: 'Ruen Tara Fine Dining',
    venueName: 'ห้องอาหารเรือนธารา (Ruen Tara)',
    hours: '18:00 – 22:30 น.',
    location: 'ชั้น 2 ริมแม่น้ำเจ้าพระยา',
    description:
      'นำเสนอรสชาติอาหารไทยร่วมสมัยจากวัตถุดิบตามฤดูกาลทั่วประเทศ ปรุงอย่างประณีตในบรรยากาศกระจกสูงจรดเพดานพร้อมแสงเทียนและบาร์ไวน์คัดสรรพิเศษ',
    highlights: [
      'เทสติ้งเมนู 7 คอร์ส ปรุงจากวัตถุดิบออร์แกนิกในประเทศ',
      'คลังไวน์เก่าแก่และค็อกเทลสมุนไพรไทยซิกเนเจอร์',
      'โต๊ะรับประทานอาหารส่วนตัวริมหน้าต่างวิวแม่น้ำ',
    ],
    imageUrl: '/src/assets/images/dining_signature_1798615725002.jpg',
    timeSlots: ['18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00'],
  },
  {
    id: 'kiattisak-spa',
    type: 'spa',
    titleTh: 'เกียรติศักดิ์ สปา แซงชัวรี',
    subtitleEn: 'Kiattisak Wellness Sanctuary',
    venueName: 'เกียรติศักดิ์ สปา แซงชัวรี',
    hours: '09:00 – 21:00 น.',
    location: 'ชั้น 4 ศาลาหินปูนและสวนน้ำ',
    description:
      'พื้นที่ฟื้นฟูร่างกายและจิตใจที่ผสานศาสตร์การนวดไทยโบราณเข้ากับบ่อน้ำแร่ร้อนหินบะซอลต์และแสงธรรมชาติที่กรองผ่านระแนงไม้สักอบอุ่น',
    highlights: [
      'บ่อแช่น้ำร้อน-เย็นหินธรรมชาติแยกชายหญิง',
      'ห้องทรีตเมนต์คู่พร้อมอ่างอาบน้ำหินอ่อนส่วนตัว',
      'น้ำมันหอมระเหยสกัดจากสมุนไพรไทยและดอกไม้ยามเช้า',
    ],
    imageUrl: '/src/assets/images/spa_sanctuary_1798615725121.jpg',
    timeSlots: ['10:00', '11:30', '13:30', '15:00', '16:30', '18:00', '19:30'],
  },
];

export const HOTEL_SERVICES: HotelServiceItem[] = [
  {
    index: '01.',
    titleTh: 'บริการบัตเลอร์ส่วนตัว',
    descTh: 'ดูแลตั้งแต่การจัดเตรียมกระเป๋า จองร้านอาหารระดับมิชลิน ไปจนถึงการจัดแผนท่องเที่ยวส่วนตัวในกรุงเทพฯ ตลอด 24 ชั่วโมง',
  },
  {
    index: '02.',
    titleTh: 'สระว่ายน้ำอินฟินิตี้ริมสายน้ำ',
    descTh: 'สระว่ายน้ำหินบะซอลต์ยาว 42 เมตร ยื่นเหนือแม่น้ำเจ้าพระยา พร้อมศาลาไม้สักส่วนตัวและบริการเครื่องดื่มเย็นตลอดวัน',
  },
  {
    index: '03.',
    titleTh: 'ท่าเรือส่วนตัวและรถลีมูซีน',
    descTh: 'เดินทางเชื่อมต่อย่านประวัติศาสตร์และห้างสรรพสินค้าชั้นนำด้วยเรือไม้สักส่วนตัวของโรงแรม หรือรถรับ-ส่งสนามบินระดับเอ็กเซกคิวทีฟ',
  },
  {
    index: '04.',
    titleTh: 'ห้องประชุมและงานเลี้ยงส่วนตัว',
    descTh: 'ห้องจัดเลี้ยงวิวแม่น้ำรองรับตั้งแต่การประชุมผู้บริหาร 12 ท่าน ไปจนถึงงานวิวาห์สุดเอ็กซ์คลูซีฟ 240 ท่าน พร้อมทีมดูแลมืออาชีพ',
  },
];

export const GUEST_REVIEWS: GuestReview[] = [
  {
    id: 'rev-1',
    quote:
      'ทุกช่วงเวลาที่โรงแรม Kiattisak เงียบสงบและใส่ใจในรายละเอียดอย่างแท้จริง วิวแม่น้ำจากห้องแกรนด์สวีทยามเย็นและบริการบัตเลอร์ทำให้ทริปครบรอบแต่งงานของเราน่าจดจำที่สุด',
    guestName: 'คุณพิมพ์ชนก อัศวเมธี',
    role: 'กรรมการผู้จัดการ, บ้านศิลาดีไซน์',
    stayLabel: 'เข้าพัก แกรนด์ เอ็กเซกคิวทีฟ สวีท · 3 คืน',
  },
  {
    id: 'rev-2',
    quote:
      'สระน้ำส่วนตัวของสกาย พูล วิลล่า สวยงามเหมือนภาพวาด อาหารเช้าเสิร์ฟถึงเฉลียงตรงเวลาและอร่อยทุกจาน เป็นโรงแรม 5 ดาวที่ทำให้รู้สึกพักผ่อนได้เต็มที่จริง ๆ',
    guestName: 'คุณธนกร วัฒนากูล',
    role: 'สถาปนิกอาวุโส, กรุงเทพฯ',
    stayLabel: 'เข้าพัก สกาย พูล วิลล่า · 2 คืน',
  },
];

export function formatThb(amount: number): string {
  return `฿${Math.round(amount).toLocaleString('en-US')}`;
}

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysIso(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function diffNights(checkIn: string, checkOut: string): number {
  const [y1, m1, d1] = checkIn.split('-').map(Number);
  const [y2, m2, d2] = checkOut.split('-').map(Number);
  const t1 = Date.UTC(y1, m1 - 1, d1);
  const t2 = Date.UTC(y2, m2 - 1, d2);
  const nights = Math.round((t2 - t1) / (1000 * 60 * 60 * 24));
  return Math.max(1, Math.min(30, isNaN(nights) ? 1 : nights));
}

export function formatThaiDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function generateConfirmationCode(prefix: 'KT' | 'KE'): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  const randomValues = new Uint32Array(6);
  crypto.getRandomValues(randomValues);
  for (let i = 0; i < 6; i++) {
    suffix += chars[randomValues[i] % chars.length];
  }
  return `${prefix}-${suffix}`;
}

export function calculateBookingPrice(
  room: HotelRoom,
  nights: number,
  roomsCount: number,
  ratePlanId: RatePlanId,
  addOnIds: AddOnId[]
) {
  const plan = RATE_PLANS.find((p) => p.id === ratePlanId) ?? RATE_PLANS[0];
  const nightlyRate = room.basePriceThb + plan.nightlyDelta;
  const roomSubtotal = nightlyRate * nights * roomsCount;
  const addOnsTotal = addOnIds.reduce((sum, id) => {
    const addon = BOOKING_ADDONS.find((a) => a.id === id);
    if (!addon) return sum;
    return sum + (id === 'late-checkout' ? addon.priceThb * roomsCount : addon.priceThb);
  }, 0);
  const subtotal = roomSubtotal + addOnsTotal;
  // Standard Thailand 5-star hotel tax: 10% service charge + 7% VAT (compound 17.7%)
  const taxesAndService = Math.round(subtotal * 0.177);
  const totalAmount = subtotal + taxesAndService;

  return {
    nightlyRate,
    roomSubtotal,
    addOnsTotal,
    subtotal,
    taxesAndService,
    totalAmount,
  };
}
