# شکار ترافیک

وب‌اپ نمایش ترافیک سنگین و نیمه‌سنگین در شعاع دلخواه اطراف کاربر، با Direction API نشان و نقشه OpenStreetMap.

## ساختار
- `index.html` : خود برنامه (فایل ایستا)
- `worker.js`  : پراکسی Cloudflare Worker که کلید نشان را سمت سرور نگه می‌دارد

## استقرار
1. این مخزن را به Cloudflare Pages وصل کنید (بدون build، پوشه خروجی: `/`).
2. `worker.js` را به‌عنوان Worker بسازید و متغیرهای `NESHAN_KEY` (Secret) و `ALLOWED_ORIGIN` را تنظیم کنید.
3. آدرس Worker را در `index.html` جلوی `PROXY_URL` بنویسید.

> کلید API را هرگز داخل `index.html` یا مخزن نگذارید.
