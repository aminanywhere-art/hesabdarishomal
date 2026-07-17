import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf8');

// 1. Remove "ثبت دریافت جدید" and "ثبت پرداخت جدید" buttons completely
// Instead of replacing the exact string, I can regex replace them.
content = content.replace(/<button[^>]*>\s*<PlusCircle[^>]*\/>\s*ثبت دریافت جدید\s*<\/button>/g, '');
content = content.replace(/<button[^>]*>\s*<PlusCircle[^>]*\/>\s*ثبت پرداخت جدید\s*<\/button>/g, '');

// 2. Remove "مشاهده همه" button
content = content.replace(/<button[^>]*>\s*مشاهده همه\s*<\/button>/g, '');

// 3. Make dashboard cards responsive - Wait they already are: grid-cols-1 md:grid-cols-2 lg:grid-cols-4

fs.writeFileSync('src/App.tsx', content);
