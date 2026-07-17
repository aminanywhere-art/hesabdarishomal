const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const adminStateCode = `
  const [isAdminMode, setIsAdminMode] = useState(false);
  const clickCountRef = useRef(0);

  const handleLogoClick = () => {
    clickCountRef.current += 1;
    if (clickCountRef.current === 5) {
      clickCountRef.current = 0;
      const pwd = window.prompt('رمز عبور توسعه‌دهنده را وارد کنید:');
      if (pwd === 'admin123') {
        setIsAdminMode(true);
        alert('حالت مدیریت فعال شد');
      }
    }
  };
`;

content = content.replace(
  '  const [isSearchOpen, setIsSearchOpen] = useState(false);',
  adminStateCode + '\n  const [isSearchOpen, setIsSearchOpen] = useState(false);'
);

fs.writeFileSync('src/App.tsx', content);
