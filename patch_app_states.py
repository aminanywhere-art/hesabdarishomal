import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

old_states = """  const [invCustomer, setInvCustomer] = useState('');
  const [selectedItems, setSelectedItems] = useState<{productId: string, qty: number, price: number}[]>([]);"""

new_states = """  const [invCustomer, setInvCustomer] = useState('');
  const [selectedItems, setSelectedItems] = useState<{productId: string, qty: number, price: number}[]>([]);
  const [purNumber, setPurNumber] = useState('');
  const [purSupplier, setPurSupplier] = useState('');
  const [purSelectedItems, setPurSelectedItems] = useState<{productId: string, qty: number, price: number}[]>([]);"""

content = content.replace(old_states, new_states)

with open('src/App.tsx', 'w') as f:
    f.write(content)
