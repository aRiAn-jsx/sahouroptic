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
  bale: "https://ble.ir/mashahiroptic",
  neshan: "https://neshan.org/maps/places/28fe1676730a7a59398416218066ee3a",
  hours: "شنبه تا پنجشنبه، ۹ صبح تا ۱۰ شب",
  closed: "جمعه‌ها و تعطیلات رسمی",
};
