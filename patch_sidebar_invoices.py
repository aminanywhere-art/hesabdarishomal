import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

old_sidebar_transactions = """            </div>
          )}
        </aside>"""

new_sidebar_transactions = """            </div>
          )}
          {activeView === "invoices" && (
            <div className="bg-indigo-50/50 rounded-2xl p-4 border border-indigo-100 flex flex-col items-center justify-center text-center gap-3">
              <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-500">
                <Receipt className="w-8 h-8" />
              </div>
              <p className="text-sm text-indigo-800 font-bold leading-relaxed">
                در این بخش می‌توانید کالاها و خدمات خود را تعریف کرده و برای مشتریان فاکتور فروش صادر کنید.
              </p>
            </div>
          )}
        </aside>"""

content = content.replace(old_sidebar_transactions, new_sidebar_transactions)

with open('src/App.tsx', 'w') as f:
    f.write(content)
