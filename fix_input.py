import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

old_input = """                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={
                        txAmount
                          ? Number(
                              txAmount.toString().replace(/,/g, ""),
                            ).toLocaleString()
                          : ""
                      }
                      onChange={(e) => {
                        const val = e.target.value.replace(/,/g, "");
                        if (!isNaN(Number(val))) setTxAmount(val);
                      }}
                      placeholder="0"
                      className="bg-white border border-slate-200 rounded-xl p-3 text-sm font-mono focus:ring-2 focus:ring-blue-500 outline-none text-slate-800"
                      dir="ltr"
                      required
                    />"""

new_input = """                    <input
                      type="text"
                      inputMode="numeric"
                      value={txAmount}
                      onChange={(e) => {
                        const val = e.target.value.replace(/,/g, "");
                        if (!isNaN(Number(val))) {
                          setTxAmount(val === "" ? "" : Number(val).toLocaleString("en-US"));
                        }
                      }}
                      className="w-full bg-white border border-slate-200 rounded-xl p-3 text-lg font-bold text-center tracking-wider focus:ring-2 focus:ring-blue-500 outline-none text-slate-800"
                      placeholder="0"
                      required
                    />"""

if old_input in code:
    code = code.replace(old_input, new_input)
else:
    print("WARNING: exact match not found. Using regex")
    # use regex
    pattern = re.compile(r'<input\s+type="text"\s+inputMode="numeric"\s+pattern="\[0-9\]\*"[\s\S]*?className="bg-white border border-slate-200 rounded-xl p-3 text-sm font-mono focus:ring-2 focus:ring-blue-500 outline-none text-slate-800"[\s\S]*?/>')
    code = pattern.sub(new_input, code)

with open('src/App.tsx', 'w') as f:
    f.write(code)
