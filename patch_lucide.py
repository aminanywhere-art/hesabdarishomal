import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

content = content.replace(
    '  AlertTriangle,\n} from "lucide-react";',
    '  AlertTriangle,\n  Receipt,\n} from "lucide-react";'
)

with open('src/App.tsx', 'w') as f:
    f.write(content)
