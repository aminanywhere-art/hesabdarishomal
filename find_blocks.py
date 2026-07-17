import re

with open('src/App.tsx', 'r') as f:
    lines = f.readlines()

start_1 = -1
end_1 = -1
for i, line in enumerate(lines):
    if '{activeView === "accounts" && (' in line and start_1 == -1:
        start_1 = i
        break
for i in range(start_1, len(lines)):
    if '{activeView === "transactions" && (' in lines[i]:
        end_1 = i - 1
        break
print(f"First block: {start_1} to {end_1}")

start_2 = -1
end_2 = -1
for i in range(end_1 + 1, len(lines)):
    if '{activeView === "accounts" && (' in lines[i]:
        start_2 = i
        break
for i in range(start_2, len(lines)):
    if '{activeView === "inventory" && (' in lines[i]:
        end_2 = i - 1
        break
print(f"Second block: {start_2} to {end_2}")
