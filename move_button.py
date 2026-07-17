import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

btn_code = """            <button 
              onClick={() => setShowAccountReview(true)} 
              className="flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white px-3 py-2 sm:px-4 rounded-xl backdrop-blur-md transition-all border border-white/10 shadow-sm text-sm font-bold"
            >
              <span className="text-lg">📊</span>
              <span className="hidden sm:inline">مرور حساب‌ها</span>
            </button>
"""

# Remove from old place
content = content.replace(btn_code, "")

# Add to new place
old_right = """            <div>
              <h1 className="font-bold text-base md:text-lg tracking-tight">
                {db.profile?.storeName || "حسابدار ساده من"}
              </h1>
              <p className="text-blue-200 text-xs mt-0.5">
                {db.profile?.fullName || "کسب‌وکار من"}
              </p>
            </div>
          </div>"""

new_right = """            <div>
              <h1 className="font-bold text-base md:text-lg tracking-tight">
                {db.profile?.storeName || "حسابدار ساده من"}
              </h1>
              <p className="text-blue-200 text-xs mt-0.5">
                {db.profile?.fullName || "کسب‌وکار من"}
              </p>
            </div>
            <button 
              onClick={() => setShowAccountReview(true)} 
              className="flex items-center gap-2 mr-2 bg-white/20 hover:bg-white/30 text-white px-3 py-2 sm:px-4 rounded-xl backdrop-blur-md transition-all border border-white/10 shadow-sm text-sm font-bold"
            >
              <span className="text-lg">📊</span>
              <span className="hidden sm:inline">مرور حساب‌ها</span>
            </button>
          </div>"""

content = content.replace(old_right, new_right)

with open('src/App.tsx', 'w') as f:
    f.write(content)
