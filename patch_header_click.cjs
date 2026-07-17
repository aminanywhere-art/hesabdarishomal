const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const targetDiv = '<div className="w-10 h-10 md:w-12 md:h-12 bg-indigo-100 rounded-2xl flex items-center justify-center text-indigo-600 font-black text-xl shadow-inner border border-indigo-200 overflow-hidden">';
const newDiv = '<div onClick={handleProfileClick} className="w-10 h-10 md:w-12 md:h-12 bg-indigo-100 rounded-2xl flex items-center justify-center text-indigo-600 font-black text-xl shadow-inner border border-indigo-200 overflow-hidden cursor-pointer select-none">';

content = content.replace(targetDiv, newDiv);

const oldH1 = '<h1 onClick={handleLogoClick} className="font-bold text-base md:text-lg tracking-tight cursor-pointer select-none">';
const newH1 = '<h1 className="font-bold text-base md:text-lg tracking-tight">';
content = content.replace(oldH1, newH1);

const oldExitBtn = '🔒 خروج از مدیریت';
const newExitBtn = '🔒 خروج از ادمین';
content = content.replace(oldExitBtn, newExitBtn);

fs.writeFileSync('src/App.tsx', content);
