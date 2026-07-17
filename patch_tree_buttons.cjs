const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const targetButtons = `<div className="flex items-center gap-1 opacity-100 transition-opacity">
                           <button`;

const newButtons = `<div className="flex items-center gap-1 opacity-100 transition-opacity">
                           {(isAdminMode || acc.level === 'tafsili') && (
                             <>
                           <button`;

const targetEndButtons = `                              <Trash2 className="w-4 h-4" />
                            </button>
                         </div>
                      </summary>`;

const newEndButtons = `                              <Trash2 className="w-4 h-4" />
                            </button>
                             </>
                           )}
                         </div>
                      </summary>`;

content = content.replace(targetButtons, newButtons);
content = content.replace(targetEndButtons, newEndButtons);

fs.writeFileSync('src/App.tsx', content);
