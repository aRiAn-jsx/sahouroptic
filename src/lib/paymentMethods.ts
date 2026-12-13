export type PaymentMethodId = "sahour-direct" | "snapppay" | "torobpay";

export interface PaymentMethodOption {
  id: PaymentMethodId;
  title: string;
  shortTitle: string;
  providerEn: string;
  description: string;
  available: boolean;
  comingSoon: boolean;
  installments?: number;
  feeNote?: string;
}

export const PAYMENT_METHODS: readonly PaymentMethodOption[] = [
  {
    id: "sahour-direct",
    title: "پرداخت با هماهنگی ساهور",
    shortTitle: "هماهنگی ساهور",
    providerEn: "Sahour Direct",
    description: "ثبت سفارش و هماهنگی تلفنی برای عدسی، ارسال و تسویه",
    available: true,
    comingSoon: false,
  },
  {
    id: "snapppay",
    title: "پرداخت اقساطی اسنپ‌پی",
    shortTitle: "اسنپ‌پی",
    providerEn: "SnappPay",
    description: "بدون نیاز به چک و ضامن، در ۴ قسط ماهانه",
    available: false,
    comingSoon: true,
    installments: 4,
    feeNote: "بدون کارمزد",
  },
  {
    id: "torobpay",
    title: "پرداخت اقساطی ترب‌پی",
    shortTitle: "ترب‌پی",
    providerEn: "TorobPay",
    description: "اعتبار فوری خرید اقساطی در ۴ قسط مساوی",
    available: false,
    comingSoon: true,
    installments: 4,
    feeNote: "بدون سود",
  },
] as const;

export const INSTALLMENT_PROVIDERS = PAYMENT_METHODS.filter((method) => method.comingSoon);

export function calculateInstallmentAmount(total: number, installments = 4): number {
  if (!Number.isFinite(total) || total <= 0) return 0;
  if (!Number.isFinite(installments) || installments < 1) return Math.ceil(total);
  return Math.ceil(total / Math.floor(installments));
}

export function getDefaultPaymentMethod(): PaymentMethodId {
  const active = PAYMENT_METHODS.find((method) => method.available);
  return active ? active.id : "sahour-direct";
}

export function isPaymentMethodSelectable(id: PaymentMethodId): boolean {
  const method = PAYMENT_METHODS.find((item) => item.id === id);
  return Boolean(method && method.available && !method.comingSoon);
}
