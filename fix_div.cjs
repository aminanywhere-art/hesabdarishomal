const fs = require('fs');

let content = fs.readFileSync('src/App.tsx', 'utf8');

const badDivs = `            )}
          </div>
        </div>
      </div>
    );
  }

  if (isOnboarding) {`;

const goodDivs = `            )}
        </div>
      </div>
    );
  }

  if (isOnboarding) {`;

content = content.replace(badDivs, goodDivs);
fs.writeFileSync('src/App.tsx', content);
