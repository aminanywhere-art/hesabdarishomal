import re

with open('src/App.tsx', 'r', encoding='utf-8') as f:
    code = f.read()

# find the profile form end, remove the duplicated `</form>) : (<form...` block.
code = code.replace("              </div></form>) : (", "              </div></form>\n")

code = re.sub(r'  <form onSubmit=\{handleSettingsSubmit\}.*?  \}\);', '  });', code, flags=re.DOTALL)

with open('src/App.tsx', 'w', encoding='utf-8') as f:
    f.write(code)
