import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

states_old = """  const [txAmount, setTxAmount] = useState<string>("");"""
states_new = """  const jalaliToday = new Date().toLocaleDateString('fa-IR-u-nu-latn').split('/');
  const [txYear, setTxYear] = useState(jalaliToday[0]);
  const [txMonth, setTxMonth] = useState(jalaliToday[1]);
  const [txDay, setTxDay] = useState(jalaliToday[2]);
  const [txAmount, setTxAmount] = useState<string>("");"""

content = content.replace(states_old, states_new)

with open('src/App.tsx', 'w') as f:
    f.write(content)
