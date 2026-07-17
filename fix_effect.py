with open('src/App.tsx', 'r', encoding='utf-8') as f:
    code = f.read()

# remove from wrong place
wrong_effect = """
  useEffect(() => {
    if (settingsTextSize === 'small') {
      document.documentElement.style.fontSize = '14px';
    } else if (settingsTextSize === 'large') {
      document.documentElement.style.fontSize = '18px';
    } else {
      document.documentElement.style.fontSize = '16px';
    }
  }, [settingsTextSize]);
"""
code = code.replace(wrong_effect, "")

# inject it inside App, for example right before useEffect(() => { // بازخوانی دیتابیس در زمان لود صفحه
target = """  useEffect(() => {
    // بازخوانی دیتابیس در زمان لود صفحه"""
    
code = code.replace(target, wrong_effect.strip() + "\n\n" + target)

with open('src/App.tsx', 'w', encoding='utf-8') as f:
    f.write(code)
