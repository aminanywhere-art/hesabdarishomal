import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

content = content.replace(
    '  const [activeView, setActiveView] = useState<\n    "dashboard" | "accounts" | "transactions" | "inventory"\n  >("dashboard");',
    '  const [activeView, setActiveView] = useState<\n    "dashboard" | "accounts" | "transactions" | "inventory" | "invoices"\n  >("dashboard");'
)

with open('src/App.tsx', 'w') as f:
    f.write(content)
