import re

with open('src/db.ts', 'r') as f:
    content = f.read()

# Initialize tafsilis
content = content.replace("subsidiaries: [],\n    transactions: []", "subsidiaries: [],\n    transactions: [],\n    tafsilis: []")
# Also handle getDB case if missing
get_db_replace = """export const getDB = (): GL_Business_DB | null => {
  try {
    const data = localStorage.getItem(DB_KEY);
    if (data) {
      const parsedDB = JSON.parse(data) as GL_Business_DB;
      if (parsedDB && parsedDB.businessType) {
        if (!parsedDB.tafsilis) parsedDB.tafsilis = [];
        return parsedDB;
      }
    }
  } catch (e) {
    console.error('Error reading DB:', e);
  }
  
  return null;
};"""

content = re.sub(r"export const getDB = \(\): GL_Business_DB \| null => \{.*?\s*return null;\s*\};", get_db_replace, content, flags=re.DOTALL)


add_tafsili = """
export const addTafsili = (db: GL_Business_DB, subsidiaryId: string, name: string): string => {
  if (!db.tafsilis) db.tafsilis = [];
  const id = `TAF-${Date.now()}`;
  db.tafsilis.push({ id, subsidiaryId, name });
  saveDB(db);
  return id;
};
"""
content = content + add_tafsili

with open('src/db.ts', 'w') as f:
    f.write(content)
