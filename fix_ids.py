import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

# Replace the specific one for accounts
old_accounts = """          {activeView === "accounts" && (
            <div
              id="tx-form"
              className="bg-white p-4 md:p-5 rounded-3xl border border-slate-100 shadow-sm"
            >"""
new_accounts = """          {activeView === "accounts" && (
            <div
              id="account-form"
              className="bg-white p-4 md:p-5 rounded-3xl border border-slate-100 shadow-sm"
            >"""
code = code.replace(old_accounts, new_accounts)

with open('src/App.tsx', 'w') as f:
    f.write(code)
