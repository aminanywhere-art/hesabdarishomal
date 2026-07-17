const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const oldLogic = `  const handleProfileClick = () => {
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

const newLogic = `  const handleProfileClick = () => {
    clickCountRef.current += 1;
    
    if (clickTimerRef.current) {
      clearTimeout(clickTimerRef.current);
    }
    
    clickTimerRef.current = setTimeout(() => {
      clickCountRef.current = 0;
    }, 2000);

    if (clickCountRef.current >= 5) {
      clickCountRef.current = 0;
      if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
      const pwd = window.prompt('رمز عبور توسعه‌دهنده (حالت مدیریت):');
      if (pwd === 'admin123') {
        setIsAdminMode(true);
        alert('حالت مدیریت با موفقیت فعال شد!');
      }
    }
  };`;

content = content.replace(oldLogic, newLogic);
fs.writeFileSync('src/App.tsx', content);
