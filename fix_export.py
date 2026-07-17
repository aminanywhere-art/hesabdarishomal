import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

content = content.replace('''      )}
    </div>
  );
}

export default App;
export default App;''', '''      )}
    </div>
  );
}

export default App;''')

with open('src/App.tsx', 'w') as f:
    f.write(content)

