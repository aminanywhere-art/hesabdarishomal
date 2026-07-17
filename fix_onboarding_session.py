import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

# Make sure to set isLoggedIn on onboarding completion
fix_shop = """                  setDb(newDb);
                  setIsOnboarding(false);
                  sessionStorage.setItem("isLoggedIn", "true");
                  setIsLoggedIn(true);"""
code = code.replace("                  setDb(newDb);\n                  setIsOnboarding(false);", fix_shop)

with open('src/App.tsx', 'w') as f:
    f.write(code)

