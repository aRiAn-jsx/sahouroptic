# راه‌اندازی ساهور روی Windows Server و IIS

دامنهٔ این راهنما `sahuoroptic.com` است. پیش از صدور گواهی املای دامنه را با Zone کلودفلر تطبیق دهید. مسیر درخواست از Cloudflare به IIS روی HTTPS و از آنجا به Node.js روی `127.0.0.1:3100` است. برای یک سرور ویندوز ۲۰۲۲ یا جدیدتر با دسترسی Administrator و دیسک محلی نوشته شده است. اگر روی سرور سایت دیگری دارید از تنظیمات IIS نسخهٔ پشتیبان بگیرید. تنظیم ARR در سطح سرور است.

## ۱. آماده‌سازی از طریق VNC

در PowerShell با Run as Administrator اجرا کنید.

```powershell
Install-WindowsFeature Web-Server -IncludeManagementTools
```

اگر Restart Needed برابر Yes بود سرور را ری‌استارت کنید. از داخل سرور نسخهٔ x64 این موارد را به ترتیب نصب کنید.

1. [Node.js 24 LTS](https://nodejs.org/dist/latest-v24.x/) با فایل x64.msi برای همهٔ کاربران و [Git for Windows](https://git-scm.com/download/win) با تنظیمات پیش‌فرض
2. [URL Rewrite 2.1](https://www.iis.net/downloads/microsoft/url-rewrite)
3. [Application Request Routing 3](https://www.iis.net/downloads/microsoft/application-request-routing)

PowerShell و IIS Manager را ببندید و دوباره با دسترسی مدیر باز کنید. اگر IIS Manager گزینه‌های جدید را نشان نمی‌دهد وضعیت نصب افزونه‌ها را بررسی کنید.

```powershell
node.exe --version
git.exe --version
New-Item -ItemType Directory -Force -Path C:\Sahour
git.exe clone --single-branch --branch sahour/studio-admin https://github.com/aRiAn-jsx/sahouroptic.git C:\Sahour\src
Set-Location C:\Sahour\src
```

برای فونت کلمه، در صورت داشتن مجوز وب دامنه، از بستهٔ Kalameh 4 نسخهٔ استاندارد وب را استخراج کنید. ۹ فایل `KalamehWeb-*.woff2` و `FontLicense.txt` با کد مجوز را مستقیماً در `C:\Sahour\src\public\fonts\kalameh` بگذارید. فایل‌ها داخل پوشهٔ تودرتو نباشند. بدون این مرحله فونت جایگزین فعال است.

## ۲. نصب برنامه

```powershell
Set-Location C:\Sahour\src
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\deploy\install.ps1
```

در اولین اجرا یک رمز تصادفی حداقل ۱۶ کاراکتری وارد و در مدیر رمز ذخیره کنید. این فرمان سیاست اجرای اسکریپت را فقط برای همان پردازش تنظیم می‌کند. نصب به اینترنت و دسترسی به registry.npmjs.org نیاز دارد. تا دیدن `Sahour ready on 127.0.0.1:3100` صبر کنید.

نصب‌کننده بسته‌ها را با نسخه‌های قفل‌شده نصب می‌کند، خروجی standalone و فایل‌های public و static را در `C:\Sahour\runtime` قرار می‌دهد و Scheduled Task به نام `SahourNext` را با حساب Local Service می‌سازد. برنامه با روشن شدن ویندوز شروع می‌شود و به باز ماندن VNC وابسته نیست. فقط یک نمونه اجرا کنید.

```powershell
Get-ScheduledTask -TaskName SahourNext
curl.exe -I http://127.0.0.1:3100/
```

باید Running و HTTP 200 ببینید. صفحه را روی خود سرور باز کنید. برای ورود مدیریت از دامنهٔ نهایی با HTTPS استفاده کنید.

## ۳. گواهی برای IIS

در Cloudflare دامنه را انتخاب کنید. در SSL/TLS → Origin Server → Create Certificate گزینهٔ تولید کلید توسط Cloudflare و RSA را انتخاب کنید. نام `sahuoroptic.com` را پوشش دهید. اگر www می‌خواهید `www.sahuoroptic.com` را نیز اضافه کنید. خروجی PEM بگیرید. گواهی و کلید خصوصی را با خطوط BEGIN و END در دو فایل `origin.pem` و `origin.key` در `C:\Sahour\cert` با متن ASCII یا UTF-8 بدون BOM ذخیره کنید. مراقب پسوند مخفی txt باشید. کلید فقط یک‌بار نمایش داده می‌شود. هیچ‌کدام را به گیت یا پوشهٔ IIS منتقل نکنید.

قبل از ذخیرهٔ این دو فایل، پوشهٔ مخصوص گواهی را با دسترسی محدود بسازید.

```powershell
New-Item -ItemType Directory -Force -Path C:\Sahour\cert
icacls.exe C:\Sahour\cert /inheritance:r /grant:r '*S-1-5-18:(OI)(CI)F' '*S-1-5-32-544:(OI)(CI)F'
```

با OpenSSL همراه Git for Windows در PowerShell اجرا کنید و یک رمز موقت قوی برای PFX وارد کنید.

```powershell
Set-Location C:\Sahour\cert
& "C:\Program Files\Git\usr\bin\openssl.exe" pkcs12 -export -out origin.pfx -inkey origin.key -in origin.pem
Import-PfxCertificate -FilePath C:\Sahour\cert\origin.pfx -CertStoreLocation Cert:\LocalMachine\My -Password (Read-Host 'PFX password' -AsSecureString)
```

پس از نصب و تهیهٔ نسخهٔ پشتیبان رمزگذاری‌شدهٔ آفلاین، کلید و PFX را از سرور خارج کنید. گواهی Origin فقط برای ارتباط Cloudflare با IIS است. در حالت DNS only مرورگر به این گواهی اعتماد نمی‌کند.

## ۴. تنظیم IIS

1. در `inetmgr` روی نام سرور کلیک کنید. Application Request Routing Cache → Server Proxy Settings → Enable proxy → Apply را فعال کنید. در صورت وجود گزینهٔ SSL offloading آن را برای ارتباط HTTP داخلی فعال بگذارید.
2. در Sites → Add Website نام `Sahour` و Physical Path برابر `C:\Sahour\iis` وارد کنید. این پوشه فقط web.config دارد. مسیر سورس، runtime، private و data نباید ریشهٔ وب باشند.
3. نوع اتصال https، IP برابر All Unassigned، پورت 443 و Host name برابر `sahuoroptic.com` باشد. Require Server Name Indication را فعال و گواهی واردشده را انتخاب کنید. اگر گواهی دیده نمی‌شود IIS Manager را دوباره باز کنید.
4. روی سایت → Bindings → Add یک اتصال http پورت 80 با همین نام دامنه اضافه کنید. از اتصال بدون Host name استفاده نکنید. اگر www می‌خواهید هر دو اتصال را برای www نیز بسازید.
5. Application Pools → Sahour → Basic Settings → .NET CLR version را روی No Managed Code بگذارید. در صورت خطای دسترسی، دسترسی Read & Execute حساب IIS_IUSRS را فقط روی پوشهٔ iis بررسی کنید.
6. در فایروال ویندوز و پنل دیتاسنتر ترافیک TCP ورودی 443 و برای ریدایرکت 80 را از [بازه‌های IP کلودفلر](https://www.cloudflare.com/ips/) مجاز کنید. پورت 3100 را باز نکنید. دسترسی VNC را هنگام تغییر فایروال حفظ و به IP خودتان یا VPN محدود کنید.

تست محلی قبل از تغییر DNS با نام دامنه و SNI انجام می‌شود. گزینهٔ k فقط در این تست محلی برای گواهی Origin است.

```powershell
curl.exe -kI --resolve sahuoroptic.com:443:127.0.0.1 https://sahuoroptic.com/
```

## ۵. اتصال Cloudflare

- وضعیت Zone باید Active باشد. در DNS → Records رکورد A با نام `@` را به IPv4 عمومی سرور تنظیم و Proxy را نارنجی کنید. اگر رکورد وجود دارد همان را ویرایش کنید. رکوردهای A یا AAAA مربوط به سرور قبلی را با دقت بررسی کنید. به رکوردهای ایمیل دست نزنید.
- برای www در صورت تنظیم گواهی و Binding مربوطه یک CNAME با نام www و مقدار `sahuoroptic.com` به صورت Proxied بسازید.
- در SSL/TLS → Overview حالت Full (strict) را برای این میزبان فعال کنید. اگر Zone چند زیردامنه دارد اثر تغییر را روی بقیه بررسی کنید. از Flexible استفاده نکنید. پس از تست HTTPS، در Edge Certificates گزینهٔ Always Use HTTPS را فعال کنید.
- Cache Everything روی صفحات پویا فعال نباشد. برای مسیرهای `/api/*` و `/admin*` قانون Bypass cache بگذارید. محدودیت نرخ برای ورود و ثبت درخواست تنظیم کنید. اگر سایت قبلی کش می‌شود آدرس‌های مربوط را پاکسازی کنید.
- از دستگاه دیگری `https://sahuoroptic.com/`، فروشگاه، تصاویر و `https://sahuoroptic.com/admin` را تست کنید. از پنل یک تغییر آزمایشی ایجاد کنید، تسک را مجدداً راه‌اندازی کنید و ماندگاری آن را بررسی و سپس تغییر را برگردانید.

## ۶. داده‌ها، پشتیبان و به‌روزرسانی

فایل `deploy/store.sqlite.gz.b64` نسخهٔ فشردهٔ SQLite فعلی با هش SHA-256 کنترل‌شده است. این نسخه جدول‌ها را دارد و هیچ رکورد عملیاتی ندارد. داده‌های اولیهٔ عمومی در `src/lib/catalog.ts` و فایل‌های وابسته و تصاویر در public هستند. دیتابیس زنده شامل ویرایش‌ها، سفارش‌ها، نوبت‌ها و عکس‌های آپلودی است. آن را وارد گیت نکنید. سبد خرید و علاقه‌مندی‌های مرورگرها با کپی سرور منتقل نمی‌شوند.

برای پشتیبان‌گیری در حال اجرا از PowerShell مدیر استفاده کنید. برای محیط واقعی این فرمان را روزانه در Task Scheduler اجرا و کپی رمزگذاری‌شده را خارج از سرور نگه دارید.

```powershell
Set-Location C:\Sahour\src
$stamp = Get-Date -Format yyyyMMdd-HHmmss
node.exe deploy/data.mjs backup C:\Sahour\data "C:\Sahour\backups\manual-$stamp.sqlite"
```

برای به‌روزرسانی بعد از پشتیبان‌گیری اجرا کنید. اگر pull خطا داد ادامه ندهید.

```powershell
Set-Location C:\Sahour\src
git.exe pull --ff-only origin sahour/studio-admin
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\deploy\install.ps1
```

نصب مجدد فایل موجود `C:\Sahour\data\store.sqlite` را جایگزین نمی‌کند. پیش از جابه‌جایی نسخه‌ها یک پشتیبان می‌سازد و نسخهٔ قبلی برنامه در runtime-تاریخ می‌ماند. برای بازیابی دیتابیس، تسک را متوقف و بسته بودن پورت 3100 را بررسی کنید، از پوشهٔ data فعلی یک کپی امن بگیرید، فایل‌های SQLite قدیمی و فایل‌های جانبی همان دیتابیس را به محل امن منتقل کنید، نسخهٔ سالم را با نام store.sqlite در data کپی و سپس تسک را شروع کنید. هنگام بازیابی سفارش‌های بعد از زمان پشتیبان در نسخهٔ قدیمی وجود ندارند. برای تغییر رمز، با دسترسی مدیر فایل `C:\Sahour\private\admin.txt` را ویرایش و تسک را مجدداً اجرا کنید.

## رفع اشکال

- **500.19** در IIS معمولاً به نصب URL Rewrite، قفل تنظیمات یا مجوز خواندن web.config مربوط است.
- **502.3** ابتدا پورت 3100 و Enable proxy را بررسی کنید. برای مشاهدهٔ خطای Node، تسک را Stop کنید، در `C:\Sahour\runtime` دستور `node.exe start.mjs` را اجرا کنید. بعد از عیب‌یابی با Ctrl+C ببندید و تسک را Start کنید.
- **521 یا 522** آی‌پی عمومی، Binding، NAT و فایروال را بررسی کنید. **525 یا 526** گواهی، نام دامنه، SNI و تاریخ اعتبار را بررسی کنید.
- در صورت خطای ساخت symlink، PowerShell را با دسترسی مدیر اجرا کنید. برای خطای بارگیری SWC از نصب Node x64 و Visual C++ Redistributable 2015–2022 x64 مطمئن شوید.
- پرداخت و پیامک این پروژه نمایشی‌اند. پیش از پذیرش سفارش واقعی شماره‌ها، قیمت‌ها، نشانی، لینک‌های شبکه‌های اجتماعی و روند دستی پیگیری را بررسی کنید.
