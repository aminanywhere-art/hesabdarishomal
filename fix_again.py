import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

# Let's find the bad part
import re

# I will replace the missing div opening
target = """              <div className="w-full lg:w-2/3 bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                <h2 className="font-bold text-slate-800 text-sm md:text-base flex items-center gap-2">"""

replacement = """              <div className="w-full lg:w-2/3 bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                <div className="flex justify-between items-center px-2 mb-4">
                <h2 className="font-bold text-slate-800 text-sm md:text-base flex items-center gap-2">"""

content = content.replace(target, replacement)

with open('src/App.tsx', 'w') as f:
    f.write(content)
