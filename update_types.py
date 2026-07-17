import re

with open('src/types.ts', 'r') as f:
    content = f.read()

tafsili_interface = """
export interface Tafsili {
  id: string;
  subsidiaryId: string;
  name: string;
}
"""

content = content.replace("export interface GL_Business_DB {", tafsili_interface + "\nexport interface GL_Business_DB {")
content = content.replace("  settings?: AppSettings;", "  settings?: AppSettings;\n  tafsilis?: Tafsili[];")

with open('src/types.ts', 'w') as f:
    f.write(content)
