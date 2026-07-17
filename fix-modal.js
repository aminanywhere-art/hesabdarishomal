const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf-8');

// Fix Modal container
code = code.replace(
  /<div className="bg-white w-full max-w-md rounded-3xl shadow-xl overflow-hidden animate-in zoom-in-95">/,
  '<div className="bg-white w-full max-w-md rounded-3xl shadow-xl overflow-hidden animate-in zoom-in-95 max-h-[85vh] flex flex-col">'
);

// Wrap form in div and move buttons out of scroll
// Wait, currently it's:
// <form onSubmit={handleProfileSubmit} className="p-6 flex flex-col gap-5">
// ... inputs ...
// <div className="flex gap-2 pt-2">
//   <button ...
// </form>

// Let's replace the form part manually via regex or string split.
const formStart = '<form onSubmit={handleProfileSubmit} className="p-6 flex flex-col gap-5">';
const newFormStart = `<form onSubmit={handleProfileSubmit} className="flex flex-col flex-1 overflow-hidden">
<div className="overflow-y-auto flex-1 p-4 pb-10 flex flex-col gap-5">`;

code = code.replace(formStart, newFormStart);

const buttonGroup = `<div className="flex gap-2 pt-2">`;
const newButtonGroup = `</div>
<div className="p-4 border-t border-slate-100 flex gap-2 bg-slate-50">`;

code = code.replace(buttonGroup, newButtonGroup);

fs.writeFileSync('src/App.tsx', code);
console.log('Modal fixed');
