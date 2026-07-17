const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const oldLogic = `  const [isAdminMode, setIsAdminMode] = useState(false);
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
  };`;

const newLogic = `  const [isAdminMode, setIsAdminMode] = useState(false);
  const clickCountRef = useRef(0);
  const clickTimerRef = useRef<any>(null);

  const handleProfileClick = () => {
    clickCountRef.current += 1;
    
    if (clickTimerRef.current) {
      clearTimeout(clickTimerRef.current);
    }
    
    clickTimerRef.current = setTimeout(() => {
      clickCountRef.current = 0;
    }, 1000);

    if (clickCountRef.current === 5) {
      clickCountRef.current = 0;
      if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
      const pwd = window.prompt('رمز عبور توسعه‌دهنده:');
      if (pwd === 'admin123') {
        setIsAdminMode(true);
        alert('حالت مدیریت باز شد');
      }
    }
  };`;

content = content.replace(oldLogic, newLogic);
fs.writeFileSync('src/App.tsx', content);
