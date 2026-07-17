import re

with open('src/types.ts', 'r', encoding='utf-8') as f:
    content = f.read()

settings_interface = """
export interface AppSettings {
  textSize: 'small' | 'standard' | 'large';
  appLock: boolean;
  pinCode: string;
}

export interface GL_Business_DB {
"""

content = content.replace('export interface GL_Business_DB {', settings_interface)
content = content.replace('inventory?: InventoryItem[];', 'inventory?: InventoryItem[];\n  settings?: AppSettings;')

with open('src/types.ts', 'w', encoding='utf-8') as f:
    f.write(content)
print("done")
