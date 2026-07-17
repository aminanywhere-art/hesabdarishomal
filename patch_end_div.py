import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

target = """                )}
              </div>
            </div>
          )}
          {activeView === "transactions" && ("""

replacement = """                )}
              </div>
            </div>
            </div>
          )}
          {activeView === "transactions" && ("""

if target in content:
    content = content.replace(target, replacement)
    with open('src/App.tsx', 'w') as f:
        f.write(content)
    print("Success")
else:
    print("Failed")
