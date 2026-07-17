import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

old_nav = """              <button
                onClick={() => setActiveView("inventory")}
                className={`flex-1 min-w-[80px] py-2.5 px-2 text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 ${activeView === "inventory" ? "bg-white text-blue-700 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
              >
                <Package className="w-4 h-4 hidden sm:block" />
                انبار من
              </button>
            )}
          </div>"""

new_nav = """              <button
                onClick={() => setActiveView("inventory")}
                className={`flex-1 min-w-[80px] py-2.5 px-2 text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 ${activeView === "inventory" ? "bg-white text-blue-700 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
              >
                <Package className="w-4 h-4 hidden sm:block" />
                انبار من
              </button>
            )}
            <button
              onClick={() => setActiveView("invoices")}
              className={`flex-1 min-w-[80px] py-2.5 px-2 text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2 ${activeView === "invoices" ? "bg-white text-blue-700 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
            >
              🧾 فاکتور و کالا
            </button>
          </div>"""

content = content.replace(old_nav, new_nav)

with open('src/App.tsx', 'w') as f:
    f.write(content)
