with open('src/App.tsx', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i, line in enumerate(lines):
    if '<form onSubmit={handleProfileSubmit}' in line:
        lines[i] = line.replace('<form onSubmit={handleProfileSubmit}', "{activeProfileTab === 'profile' ? (<form onSubmit={handleProfileSubmit}")
        break

with open('src/App.tsx', 'w', encoding='utf-8') as f:
    f.writelines(lines)
