/**
 * JTZ — Jams Tech Zone Production Configuration (EN + BN)
 */
window.JTZ_CONFIG = {
  brandName: 'Jams Tech Zone',
  brandShort: 'JAMS TECH ZONE',
  phoneDisplay: '+880 1700-000000', // Replace with client phone
  phoneTel: '+8801700000000',
  whatsappNumber: '8801700000000',

  orderEndpoint: '/api/order',
  incompleteOrderEndpoint: '/api/incomplete-order',
  capiEndpoint: '/api/capi',
  metaPixelId: '1584431733518966',

  // Delivery Rules (BDT)
  shippingInsideDhaka: 70,
  shippingOutsideDhaka: 130,

  products: [
    {
      id: 'l500-pro',
      shortName: 'L500 Pro Watch',
      name: 'L500 Pro Smart Watch (Langsfit)',
      nameBn: 'L500 Pro স্মার্ট ওয়াচ (Langsfit)',
      heroTitleEn: 'Time<br>in your<br>style.',
      heroSubEn: 'Full touch screen, BT calling, heart rate & dual strap — L500 Pro.',
      heroTitleBn: 'সময় থাকুক<br>নিজস্ব স্টাইলে।',
      heroSubBn: 'ফুল-টাচ ডিসপ্লে, ব্লুটুথ কলিং ও ডুয়াল স্ট্র্যাপ—L500 Pro।',
      price: 1590,
      oldPrice: 1990,
      badgeEn: 'Bestseller',
      badgeBn: 'বেস্টসেলার',
      image: 'assets/img/l500-pro.webp',
      specs: ['Full Touch Screen', 'BT Call & Heart Rate', 'Sports Mode', 'Dual Strap Included']
    },
    {
      id: 'hoco-es80',
      shortName: 'HOCO ES80',
      name: 'HOCO ES80 ANC+ENC Neckband',
      nameBn: 'HOCO ES80 ANC+ENC নেকব্যান্ড',
      heroTitleEn: 'Less<br>noise.<br>More you.',
      heroSubEn: '60H music backup, Bluetooth 6.0 & magnetic earbuds — HOCO ES80.',
      heroTitleBn: 'শব্দ কম।<br>আপনি বেশি।',
      heroSubBn: '৬০ ঘণ্টা ব্যাকআপ ও ব্লুটুথ ৬.০—HOCO ES80 নেকব্যান্ড।',
      price: 1599,
      oldPrice: 2150,
      badgeEn: '26% Off',
      badgeBn: '২৬% ছাড়',
      image: 'assets/img/hoco-es80.webp',
      specs: ['ANC+ENC Noise Cancellation', '60H Music & 35H Talk', 'Bluetooth 6.0', 'Magnetic Earbuds']
    },
    {
      id: 'cyxg-q10',
      shortName: 'CYXG Q10',
      name: 'CYXG Q10 2-in-1 Wireless Earbuds',
      nameBn: 'CYXG Q10 ২-ইন-১ ওয়্যারলেস ইয়ারবাডস',
      heroTitleEn: 'Dual<br>style.<br>Pure sound.',
      heroSubEn: 'In-ear & clip dual style, digital LED display & Bluetooth 6.1 — CYXG Q10.',
      heroTitleBn: 'দুই স্টাইল।<br>এক সাউন্ড।',
      heroSubBn: 'ডিজিটাল এলইডি ডিসপ্লে ও ব্লুটুথ ৬.১—CYXG Q10 ২-ইন-১।',
      price: 1050,
      oldPrice: 1190,
      badgeEn: 'Hot Deal',
      badgeBn: 'হট ডিল',
      image: 'assets/img/cyxg-q10.webp',
      specs: ['2-in-1 In-Ear & Clip', 'Digital LED Display', 'ANC+ENC Hi-Fi Stereo', 'Bluetooth 6.1']
    },
    {
      id: 'recrsi-hg24',
      shortName: 'RECRSI RE-HG24',
      name: 'RECRSI RE-HG24 ANC+ENC Gaming TWS',
      nameBn: 'RECRSI RE-HG24 ANC+ENC গেমিং TWS',
      heroTitleEn: 'Zero<br>lag.<br>Pure play.',
      heroSubEn: 'Low-latency gaming mode, deep bass & RGB lighting — RECRSI RE-HG24.',
      heroTitleBn: 'গেমিংয়ে<br>শূন্য ল্যাগ।',
      heroSubBn: 'লো-ল্যাটেন্সি গেমিং মোড ও RGB গ্লো—RECRSI RE-HG24 TWS।',
      price: 1599,
      oldPrice: 1750,
      badgeEn: 'Gaming',
      badgeBn: 'গেমিং',
      image: 'assets/img/recrsi-hg24.webp',
      specs: ['ANC+ENC Cancellation', 'Low Latency Gaming', 'RGB Ambient Lighting', 'Touch Control']
    }
  ],

  videos: [
    {
      id: 'vid-1',
      titleEn: 'L500 Pro Smart Watch — Touch & Dual Strap',
      titleBn: 'L500 Pro স্মার্ট ওয়াচ — টাচ ও ডুয়াল স্ট্র্যাপ',
      duration: '0:25 Reel',
      noteEn: 'Client Video Slot 1 — L500 Pro live touch & Bluetooth call demo',
      noteBn: 'ভিডিও স্লট ১ — L500 Pro স্মার্ট ওয়াচের লাইভ টাচ ও কলিং ডেমো',
      poster: 'assets/img/l500-pro.webp',
      videoUrl: 'https://media.doyitajewelry.com/jtz/1.mp4'
    },
    {
      id: 'vid-2',
      titleEn: 'HOCO ES80 — 60H Backup & ANC Check',
      titleBn: 'HOCO ES80 — সাউন্ড ও ম্যাগনেটিক চেক',
      duration: '0:30 Reel',
      noteEn: 'Client Video Slot 2 — HOCO ES80 unboxing & ANC test',
      noteBn: 'ভিডিও স্লট ২ — HOCO ES80 আনবক্সিং ও নয়েজ ক্যান্সেলেশন টেস্ট',
      poster: 'assets/img/hoco-es80.webp',
      videoUrl: 'https://media.doyitajewelry.com/jtz/2.mp4'
    },
    {
      id: 'vid-3',
      titleEn: 'CYXG Q10 — Digital LED Display & 2-in-1',
      titleBn: 'CYXG Q10 — ডিজিটাল ডিসপ্লে ও ২-ইন-১ ফিট',
      duration: '0:28 Reel',
      noteEn: 'Client Video Slot 3 — CYXG Q10 case LED & clip/in-ear wearing',
      noteBn: 'ভিডিও স্লট ৩ — CYXG Q10 কেস ওপেনিং ও ক্লিপ/ইন-ইয়ার স্টাইল',
      poster: 'assets/img/cyxg-q10.webp',
      videoUrl: 'https://media.doyitajewelry.com/jtz/3.mp4'
    },
    {
      id: 'vid-4',
      titleEn: 'RECRSI RE-HG24 — RGB Glow & Gaming Mode',
      titleBn: 'RECRSI RE-HG24 — RGB লাইটিং ও গেমিং ল্যাটেন্সি',
      duration: '0:32 Reel',
      noteEn: 'Client Video Slot 4 — RECRSI RE-HG24 gaming sync & RGB glow',
      noteBn: 'ভিডিও স্লট ৪ — RECRSI RE-HG24 গেমিং মোড ও RGB গ্লো ডেমো',
      poster: 'assets/img/recrsi-hg24.webp',
      videoUrl: 'https://media.doyitajewelry.com/jtz/4.mp4'
    }
  ]
};
