import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

# 1. Add imports
imports = """import DatePicker from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
"""
code = code.replace('import { numberToPersianWords } from "./utils";', imports + '\nimport { numberToPersianWords } from "./utils";')
if "react-multi-date-picker" not in code:
    code = code.replace('import React, { useState, useEffect } from "react";', 'import React, { useState, useEffect } from "react";\n' + imports)

# 2. Replace inputs
old_start = """<input
                      type="date"
                      value={txFilterStartDate}
                      onChange={(e) => setTxFilterStartDate(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                    />"""

new_start = """<DatePicker
                      calendar={persian}
                      locale={persian_fa}
                      value={txFilterStartDate ? new Date(txFilterStartDate) : null}
                      onChange={(date: any) => setTxFilterStartDate(date ? date.toDate().toISOString() : "")}
                      inputClass="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                      containerClassName="w-full"
                    />"""

old_end = """<input
                      type="date"
                      value={txFilterEndDate}
                      onChange={(e) => setTxFilterEndDate(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                    />"""

new_end = """<DatePicker
                      calendar={persian}
                      locale={persian_fa}
                      value={txFilterEndDate ? new Date(txFilterEndDate) : null}
                      onChange={(date: any) => setTxFilterEndDate(date ? date.toDate().toISOString() : "")}
                      inputClass="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                      containerClassName="w-full"
                    />"""

code = code.replace(old_start, new_start)
code = code.replace(old_end, new_end)

with open('src/App.tsx', 'w') as f:
    f.write(code)

