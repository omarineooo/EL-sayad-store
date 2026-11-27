// Store settings. Change everything about the store from here.
export const store = {
  nameAr: 'الصياد ستور',
  nameEn: 'El Sayad Store',
  // Owner WhatsApp number in international format, digits only (no + or spaces).
  whatsapp: '+20 11 20315131',
  phone: '+20 11 20315131',
  instagram: 'https://www.instagram.com/elsayad.store?fbclid=IwY2xjawV1EJZleHRuA2FlbQIxMABwZG9mBWJyaWQRMURrdTJSUG1RQ21MMFVoOUZzcnRjBmFwcF9pZBAyMjIwMzkxNzg4MjAwODkyAAEfsXLH5VFGfV8i6w9XPapNmQuudg6wxMEsKLev-0sl0SSxh7iQwP0NRljbz4U_aem_B9id4lxuPKutDh4J66zpTQ',
  facebook: 'https://www.facebook.com/elsayad.shoz',
  currency: { ar: 'ج.م', en: 'EGP' },
  addressAr: 'محافظة البحيرة – مركز إدكو – شارع سعد زغلول.',
  addressEn: 'Beheira Governorate – Idku District – Saad Zaghloul Street.',
  // About page: photos live in public/images. Change paths, name and quote here.
  about: {
    photoRatio: '3 / 4', // same shape for both photos: '3 / 4' tall, '1 / 1' square, '4 / 3' wide
    ownerFocus: '50% 25%', // part of the photo kept when cropped: 'x y'
    shopFocus: '50% 50%',
    shopPhoto: '/images/shop.jpg',
    ownerPhoto: '/images/owner.jpg',
    ownerNameAr: 'مصطفي محمود',
    ownerNameEn: 'Mostafa Mahmoud',
    ownerRoleAr: 'صاحب الصياد ستور',
    ownerRoleEn: 'Owner, El Sayad Store',
    quoteAr: 'الجزمة الحلوة بتفرق، وإحنا هنا عشان نلبّس العيلة كلها.',
    quoteEn: 'The right pair changes everything. We are here to put the whole family in one.',
  },
}

// Sections of the store. `slug` is used in the URL: /category/sports
export const categories = [
  { slug: 'sports', ar: 'رياضي', en: 'Sports' },
  { slug: 'classic', ar: 'كلاسيك', en: 'Classic' },
  { slug: 'sneakers', ar: 'سنيكرز', en: 'Sneakers' },
  { slug: 'casual', ar: 'عادي', en: 'Casual' },
  { slug: 'kids', ar: 'أطفالي', en: 'Kids' },
  { slug: 'womens', ar: 'حريمي', en: 'Womens' },
  { slug: 'slippers', ar: 'سليبرز', en: 'Slippers' },
  { slug: 'belts', ar: 'أحزمة', en: 'Belts' },
  { slug: 'caps', ar: 'كابات', en: 'Caps' },
  { slug: 'socks', ar: 'شرابات', en: 'Socks' },
  { slug: 'sunglasses', ar: 'نظارات', en: 'Sunglasses' },
  { slug: 'watches', ar: 'ساعات', en: 'Watches' },
  { slug: 'other', ar: 'أخرى', en: 'Other' },
]
