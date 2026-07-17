import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

old_states = '  const [editingSubId, setEditingSubId] = useState<string | null>(null);'
new_states = '''  const [editingSubId, setEditingSubId] = useState<string | null>(null);
  const [editingLedgerId, setEditingLedgerId] = useState<string | null>(null);
  const [editingTafsiliId, setEditingTafsiliId] = useState<string | null>(null);
  const [ledgerToDelete, setLedgerToDelete] = useState<string | null>(null);
  const [tafsiliToDelete, setTafsiliToDelete] = useState<string | null>(null);'''

content = content.replace(old_states, new_states)

with open('src/App.tsx', 'w') as f:
    f.write(content)
