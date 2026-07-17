const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const oldLogic = `  const clickTimestampsRef = useRef<number[]>([]);

  const handleProfileClick = (e: any) => {
    e.stopPropagation();
    const now = Date.now();
    const recentClicks = clickTimestampsRef.current.filter(t => now - t < 3000);
    recentClicks.push(now);
    clickTimestampsRef.current = recentClicks;

    if (recentClicks.length >= 5) {
      clickTimestampsRef.current = [];
      const pwd = window.prompt('رمز عبور توسعه‌دهنده (حالت مدیریت):');
      if (pwd === 'admin123') {
        setIsAdminMode(true);
        alert('حالت مدیریت با موفقیت فعال شد!');
      }
    }
  };`;

const newLogic = `  const clickCountRef = useRef(0);
  const lastClickTimeRef = useRef(0);

  const handleProfileClick = (e: any) => {
    e.stopPropagation();
    const now = Date.now();
    
    if (now - lastClickTimeRef.current < 1000) {
      clickCountRef.current += 1;
    } else {
      clickCountRef.current = 1;
    }
    
    lastClickTimeRef.current = now;

    if (clickCountRef.current >= 5) {
      clickCountRef.current = 0;
      const pwd = window.prompt('رمز عبور توسعه‌دهنده (حالت مدیریت):');
      if (pwd === 'admin123') {
        setIsAdminMode(true);
        alert('حالت مدیریت با موفقیت فعال شد!');
      }
    }
  };`;

content = content.replace(oldLogic, newLogic);
fs.writeFileSync('src/App.tsx', content);
