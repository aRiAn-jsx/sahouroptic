export const toman = (n: number) => `${n.toLocaleString("fa-IR")} تومان`;
export const faNum = (n: number | string) =>
  String(n).replace(/[0-9]/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);

export const SITE = {
  name: "عینک ساهور",
  nameEn: "Sahour Optic",
  slogan: "بینایی شفاف، زندگی شفاف",
  optometrist: "دکتر فخیمی",
  address: "مشهد، بلوار احمدآباد، خیابان محتشمی، پلاک ۳",
  mobile: "۰۹۱۷۳۸۷۸۸۳۰",
  mobileHref: "tel:+989173878830",
  phone: "۰۵۱-۳۸۴۵۸۱۰۱",
  phoneHref: "tel:05138458101",
  whatsapp: "https://wa.me/989173878830",
  instagram: "https://instagram.com/sahouroptic",
  bale: "https://ble.ir/mashahiroptic",
  neshan: "https://neshan.org/maps/places/28fe1676730a7a59398416218066ee3a",
  balad: "https://balad.ir/location?latitude=36.2916&longitude=59.5754&zoom=16.5",
  osmUrl: "https://www.openstreetmap.org/?mlat=36.2916&mlon=59.5754#map=17/36.2916/59.5754",
  osmEmbedUrl:
    "https://www.openstreetmap.org/export/embed.html?bbox=59.5684%2C36.2878%2C59.5824%2C36.2954&layer=mapnik&marker=36.2916%2C59.5754",
  coordinates: { lat: 36.2916, lng: 59.5754 },
  hours: "شنبه تا پنجشنبه، ۹ صبح تا ۱۰ شب",
  closed: "جمعه‌ها و تعطیلات رسمی",
};
