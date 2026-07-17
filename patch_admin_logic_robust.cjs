const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

const oldLogic = `  const clickCountRef = useRef(0);
  const clickTimerRef = useRef<any>(null);

  const handleProfileClick = () => {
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

const newLogic = `  const clickTimestampsRef = useRef<number[]>([]);

  const handleProfileClick = (e: any) => {
    e.preventDefault();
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

content = content.replace(oldLogic, newLogic);
fs.writeFileSync('src/App.tsx', content);
