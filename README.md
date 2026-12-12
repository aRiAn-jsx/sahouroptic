This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## مدیریت ساهور

برای اجرا از Node.js 24 و یک سرور با دیسک ماندگار استفاده کنید. در محیط اجرا متغیر `SAHOUR_ADMIN_PASSWORD` را به یک رمز تصادفی بلند (حداقل ۱۶ نویسه) تنظیم کنید. رمز در مخزن قرار نمی‌گیرد و بدون آن ورود به `/admin` بسته است. نشست هشت ساعت اعتبار دارد. در محیط تولید از HTTPS استفاده کنید.

مسیر `SAHOUR_DATA` باید پوشه‌ای خصوصی، قابل نوشتن و خارج از public باشد. مقدار پیش‌فرض `.sahour` است. برای استقرار، مسیر مطلق یک دیسک ماندگار را تعیین کنید. پایگاه SQLite شامل سفارش‌ها، اطلاعات تماس مشتریان، نوبت‌ها، محتوای سایت و فایل‌های آلبوم است. با ابزار پشتیبان‌گیری SQLite از آن نسخه پشتیبان بگیرید. این طراحی برای یک سرور است. اجرای چند نمونه با دیسک‌های مجزا داده‌ها را جدا می‌کند.

- برای ساخت محصول یا مقاله از «ساخت مشابه» استفاده کنید و شناسه یکتای انگلیسی وارد کنید. محصول جدید تصویر و دسته‌بندی نمونه را به ارث می‌برد.
- عکس‌های آلبوم تا ۶ مگابایت پذیرفته می‌شوند. رضایت کتبی برای انتشار قبل و بعد لازم است. حذف از آلبوم، داده را از نسخه‌های تاریخی پاک نمی‌کند.
- بازگردانی تاریخچه همه بخش‌های محتوایی را به نسخه انتخابی برمی‌گرداند. وضعیت سفارش‌ها و نوبت‌ها مستقل از آن است.
- فقط درخواست‌های جدید به سرور می‌رسند. پیگیری نوبت مشتری به دستگاه ثبت‌کننده وابسته است. پرداخت و پیامک نمایشی‌اند و ثبت سفارش برای پیگیری تلفنی است. نسخه پزشکی بارگذاری نمی‌شود.
- پیش از عرضه عمومی، محدودیت نرخ و حجم درخواست در پراکسی، سیاست نگهداری اطلاعات مشتری و سرویس واقعی پرداخت و پیامک را تنظیم کنید.

## فونت هستی

[هستی از فونت ایران](https://fontiran.com/fonts/hasti) خانوادهٔ اصلی سایت و پنل است. فایل تجاری در گیت قرار نمی‌گیرد. یک سبک از نسخهٔ دارای مجوز وب را پیش از شروع سرور در مسیر `public/fonts/hasti/Hasti.woff2` یا `public/fonts/hasti/Hasti.woff` قرار دهید. در خروجی standalone این پوشه باید در public کنار server.js موجود باشد. بعد از افزودن فایل، سرور را مجدداً اجرا کنید. در نبود فایل، مرورگر ابتدا هستی نصب‌شده روی دستگاه و سپس فونت‌های قبلی را امتحان می‌کند.
