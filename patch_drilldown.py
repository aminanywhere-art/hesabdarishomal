import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

# 1. Add drillPath state
state_old = "const [trialLevel, setTrialLevel] = useState<'group' | 'ledger' | 'moein' | 'tafsili'>('ledger');"
state_new = "const [trialLevel, setTrialLevel] = useState<'group' | 'ledger' | 'moein' | 'tafsili'>('ledger');\n  const [drillPath, setDrillPath] = useState<{level: string, id: any, name: string}[]>([]);"
content = content.replace(state_old, state_new)

# 2. Side panel click handler
panel_old = """onClick={() => setTrialLevel(lvl.id as any)}"""
panel_new = """onClick={() => { setTrialLevel(lvl.id as any); setDrillPath([]); }}"""
content = content.replace(panel_old, panel_new)

# 3. Breadcrumb UI and 4. Filtering logic and 5. Table rows onClick
table_logic_old = """              <div className="flex-1 flex flex-col bg-white overflow-hidden">
                <div className="overflow-auto flex-1 p-4">
                  <table className="w-full text-right border-collapse text-sm">
                    <thead className="sticky top-0 bg-slate-100 shadow-sm z-10">
                      <tr>
                        <th className="border border-slate-200 p-2.5 text-slate-700 font-bold w-20 text-center">کد</th>
                        <th className="border border-slate-200 p-2.5 text-slate-700 font-bold">عنوان حساب</th>
                        <th className="border border-slate-200 p-2.5 text-slate-700 font-bold text-left bg-red-50/50">گردش بدهکار</th>
                        <th className="border border-slate-200 p-2.5 text-slate-700 font-bold text-left bg-green-50/50">گردش بستانکار</th>
                        <th className="border border-slate-200 p-2.5 text-slate-700 font-bold text-left bg-red-100/50">مانده بدهکار</th>
                        <th className="border border-slate-200 p-2.5 text-slate-700 font-bold text-left bg-green-100/50">مانده بستانکار</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(() => {
                        let rows: any[] = [];
                        const txs = db?.transactions || [];

                        if (trialLevel === 'group') {
                          [1, 2, 3, 4, 5].forEach(groupId => {
                            const groupNames = { 1: 'دارایی‌ها', 2: 'بدهی‌ها', 3: 'سرمایه', 4: 'درآمدها', 5: 'هزینه‌ها' };
                            const groupLedgers = (db?.ledgers || []).filter(l => Number(l.groupId) === groupId);
                            
                            let deb = 0; let cred = 0;
                            groupLedgers.forEach(ledger => {
                              const subs = (db?.subsidiaries || []).filter(s => s.ledgerId === ledger.id);
                              subs.forEach(sub => {
                                const tafs = (db?.tafsilis || []).filter(t => String(t.subsidiaryId) === String(sub.id));
                                txs.forEach(tx => {
                                  if (String(tx.debitAccountId) === String(sub.id) || tafs.some(t => String(t.id) === String(tx.debitAccountId))) deb += Number(tx.amount);
                                  if (String(tx.creditAccountId) === String(sub.id) || tafs.some(t => String(t.id) === String(tx.creditAccountId))) cred += Number(tx.amount);
                                });
                              });
                            });
                            
                            if (deb > 0 || cred > 0) {
                              let balDeb = deb > cred ? deb - cred : 0;
                              let balCred = cred > deb ? cred - deb : 0;
                              rows.push({ id: groupId, code: groupId, name: groupNames[groupId as keyof typeof groupNames], deb, cred, balDeb, balCred });
                            }
                          });
                        }
                        else if (trialLevel === 'ledger') {
                          (db?.ledgers || []).forEach(ledger => {
                            let deb = 0; let cred = 0;
                            // پیدا کردن تمام معینها و تفصیلیهای زیرمجموعه این کل
                            const subs = (db?.subsidiaries || []).filter(s => s.ledgerId === ledger.id);
                            subs.forEach(sub => {
                              const tafs = (db?.tafsilis || []).filter(t => String(t.subsidiaryId) === String(sub.id));
                              txs.forEach(tx => {
                                if (String(tx.debitAccountId) === String(sub.id) || tafs.some(t => String(t.id) === String(tx.debitAccountId))) deb += Number(tx.amount);
                                if (String(tx.creditAccountId) === String(sub.id) || tafs.some(t => String(t.id) === String(tx.creditAccountId))) cred += Number(tx.amount);
                              });
                            });
                            
                            if (deb > 0 || cred > 0) {
                              let balDeb = deb > cred ? deb - cred : 0;
                              let balCred = cred > deb ? cred - deb : 0;
                              rows.push({ id: ledger.id, code: ledger.code || '-', name: ledger.name, deb, cred, balDeb, balCred });
                            }
                          });
                        } 
                        else if (trialLevel === 'moein') {
                          (db?.subsidiaries || []).forEach(sub => {
                            let deb = 0; let cred = 0;
                            const tafs = (db?.tafsilis || []).filter(t => String(t.subsidiaryId) === String(sub.id));
                            txs.forEach(tx => {
                              if (String(tx.debitAccountId) === String(sub.id) || tafs.some(t => String(t.id) === String(tx.debitAccountId))) deb += Number(tx.amount);
                              if (String(tx.creditAccountId) === String(sub.id) || tafs.some(t => String(t.id) === String(tx.creditAccountId))) cred += Number(tx.amount);
                            });
                            if (deb > 0 || cred > 0) {
                              let balDeb = deb > cred ? deb - cred : 0;
                              let balCred = cred > deb ? cred - deb : 0;
                              rows.push({ id: sub.id, code: '-', name: sub.name, deb, cred, balDeb, balCred });
                            }
                          });
                        }
                        else if (trialLevel === 'tafsili') {
                          (db?.tafsilis || []).forEach(taf => {
                            let deb = 0; let cred = 0;
                            txs.forEach(tx => {
                              if (String(tx.debitAccountId) === String(taf.id)) deb += Number(tx.amount);
                              if (String(tx.creditAccountId) === String(taf.id)) cred += Number(tx.amount);
                            });
                            if (deb > 0 || cred > 0) {
                              let balDeb = deb > cred ? deb - cred : 0;
                              let balCred = cred > deb ? cred - deb : 0;
                              rows.push({ id: taf.id, code: '-', name: taf.name, deb, cred, balDeb, balCred });
                            }
                          });
                        }

                        // رندر کردن سطرها
                        return rows.length > 0 ? rows.map((row, i) => (
                          <tr key={i} className="border-b border-slate-100 hover:bg-blue-50 transition-colors">"""

# wait, we need to make sure we replace the correct things. Let's just find the start and end of the `<tbody>` block and replace it, and add the breadcrumb before `<table ...>`
# wait, the original `rows.push` didn't have `id`. Let's check what it has.
