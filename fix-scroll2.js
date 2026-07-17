import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf8');

// Transactions
const txContainerOld = '<div className="flex-1 bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden flex flex-col min-h-0 animate-in fade-in slide-in-from-bottom-4">';
const txContainerNew = '<div className="bg-white rounded-3xl shadow-sm border border-slate-100 animate-in fade-in slide-in-from-bottom-4">';
content = content.replace(txContainerOld, txContainerNew);

const txListOld = '<div className="flex-1 overflow-y-auto p-4 md:p-6 no-scrollbar">';
const txListNew = '<div className="p-4 md:p-6">';
content = content.replace(txListOld, txListNew);

// Inventory
const invContainerOld = '<div className="flex-1 bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden flex flex-col min-h-0 animate-in fade-in slide-in-from-bottom-4">';
const invContainerNew = '<div className="bg-white rounded-3xl shadow-sm border border-slate-100 animate-in fade-in slide-in-from-bottom-4">';
content = content.replace(invContainerOld, invContainerNew);

const invListOld = '<div className="flex-1 overflow-y-auto p-4 md:p-5 no-scrollbar flex flex-col gap-6">';
const invListNew = '<div className="p-4 md:p-5 flex flex-col gap-6">';
content = content.replace(invListOld, invListNew);

// Check if any other `overflow-y-auto` exists on the right side
content = content.replace(/overflow-y-auto/g, (match, offset) => {
    // We want to keep it on line 162 and 546 and 457 (modals)
    return match; // Actually, just manual replace is safer
});

fs.writeFileSync('src/App.tsx', content);
