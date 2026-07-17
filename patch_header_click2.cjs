const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const targetDiv = '<div className="flex items-center gap-3">';
const newDiv = '<div className="flex items-center gap-3 cursor-pointer select-none" onClick={handleProfileClick}>';
content = content.replace(targetDiv, newDiv);

const oldAvatarDiv = '<div onClick={handleProfileClick} className="w-10 h-10 md:w-12 md:h-12 bg-indigo-100 rounded-2xl flex items-center justify-center text-indigo-600 font-black text-xl shadow-inner border border-indigo-200 overflow-hidden cursor-pointer select-none">';
const newAvatarDiv = '<div className="w-10 h-10 md:w-12 md:h-12 bg-indigo-100 rounded-2xl flex items-center justify-center text-indigo-600 font-black text-xl shadow-inner border border-indigo-200 overflow-hidden">';
content = content.replace(oldAvatarDiv, newAvatarDiv);

fs.writeFileSync('src/App.tsx', content);
