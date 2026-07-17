import re

with open('/app/applet/dist/assets/index-Lq4REUNv.js', 'r') as f:
    content = f.read()

strings = re.findall(r'"([^"]*?[\u0600-\u06FF]+[^"]*?)"', content)
for s in strings:
    if len(s) > 3:
        print(s)
