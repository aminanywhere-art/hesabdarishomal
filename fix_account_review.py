with open('src/App.tsx', 'r') as f:
    content = f.read()

target = """                        if (trialLevel === 'group') {
                          ['asset', 'liability', 'equity', 'income', 'expense'].forEach(groupId => {
                            const groupNames: any = { 'asset': 'دارایی‌ها', 'liability': 'بدهی‌ها', 'equity': 'سرمایه', 'income': 'درآمدها', 'expense': 'هزینه‌ها' };
                            const allAccountsInGroup = (db?.customAccounts || []).filter((a: any) => a.rootCategory === groupId);
                            
                            let deb = 0; let cred = 0;
                            txs.forEach(tx => {
                              if (tx.type === 'journal' && tx.rows) {
                                tx.rows.forEach(r => {
                                  if (allAccountsInGroup.some((a: any) => String(a.id) === String(r.accountId))) {
                                    deb += Number(r.debit || 0);
                                    cred += Number(r.credit || 0);
                                  }
                                });
                              } else {
                                if (allAccountsInGroup.some((a: any) => String(a.id) === String(tx.debitAccountId))) deb += Number(tx.amount);
                                if (allAccountsInGroup.some((a: any) => String(a.id) === String(tx.creditAccountId))) cred += Number(tx.amount);
                              }
                            });
                            
                            if (deb > 0 || cred > 0) {
                              let balDeb = deb > cred ? deb - cred : 0;
                              let balCred = cred > deb ? cred - deb : 0;
                              rows.push({ id: groupId, code: '-', name: groupNames[groupId], deb, cred, balDeb, balCred });
                            }
                          });
                        }
                        else if (trialLevel === 'ledger') {
                          let kols = (db?.customAccounts || []).filter((a: any) => a.level === 'kol');
                          const groupFilter = drillPath.find(p => p.level === 'group');
                          if (groupFilter) kols = kols.filter((a: any) => a.rootCategory === groupFilter.id);
                          
                          kols.forEach((kol: any) => {
                            let deb = 0; let cred = 0;
                            const allUnderKol = (db?.customAccounts || []).filter((a: any) => a.id === kol.id || a.parentId === kol.id || (a.level === 'tafsili' && (db?.customAccounts || []).find((p: any) => p.id === a.parentId)?.parentId === kol.id));
                            
                            txs.forEach(tx => {
                              if (tx.type === 'journal' && tx.rows) {
                                tx.rows.forEach(r => {
                                  if (allUnderKol.some((a: any) => String(a.id) === String(r.accountId))) {
                                    deb += Number(r.debit || 0);
                                    cred += Number(r.credit || 0);
                                  }
                                });
                              } else {
                                if (allUnderKol.some((a: any) => String(a.id) === String(tx.debitAccountId))) deb += Number(tx.amount);
                                if (allUnderKol.some((a: any) => String(a.id) === String(tx.creditAccountId))) cred += Number(tx.amount);
                              }
                            });
                            
                            if (deb > 0 || cred > 0) {
                              let balDeb = deb > cred ? deb - cred : 0;
                              let balCred = cred > deb ? cred - deb : 0;
                              rows.push({ id: kol.id, code: '-', name: kol.name, deb, cred, balDeb, balCred });
                            }
                          });
                        } 
                        else if (trialLevel === 'moein') {
                          let moeins = (db?.customAccounts || []).filter((a: any) => a.level === 'moein');
                          const ledgerFilter = drillPath.find(p => p.level === 'ledger');
                          if (ledgerFilter) moeins = moeins.filter((a: any) => a.parentId === ledgerFilter.id);
                          
                          moeins.forEach((moein: any) => {
                            let deb = 0; let cred = 0;
                            const allUnderMoein = (db?.customAccounts || []).filter((a: any) => a.id === moein.id || a.parentId === moein.id);
                            
                            txs.forEach(tx => {
                              if (tx.type === 'journal' && tx.rows) {
                                tx.rows.forEach(r => {
                                  if (allUnderMoein.some((a: any) => String(a.id) === String(r.accountId))) {
                                    deb += Number(r.debit || 0);
                                    cred += Number(r.credit || 0);
                                  }
                                });
                              } else {
                                if (allUnderMoein.some((a: any) => String(a.id) === String(tx.debitAccountId))) deb += Number(tx.amount);
                                if (allUnderMoein.some((a: any) => String(a.id) === String(tx.creditAccountId))) cred += Number(tx.amount);
                              }
                            });
                            if (deb > 0 || cred > 0) {
                              let balDeb = deb > cred ? deb - cred : 0;
                              let balCred = cred > deb ? cred - deb : 0;
                              rows.push({ id: moein.id, code: '-', name: moein.name, deb, cred, balDeb, balCred });
                            }
                          });
                        }
                        else if (trialLevel === 'tafsili') {
                          let tafsilis = (db?.customAccounts || []).filter((a: any) => a.level === 'tafsili');
                          const moeinFilter = drillPath.find(p => p.level === 'moein');
                          if (moeinFilter) tafsilis = tafsilis.filter((a: any) => a.parentId === moeinFilter.id);
                          
                          tafsilis.forEach((taf: any) => {
                            let deb = 0; let cred = 0;
                            txs.forEach(tx => {
                              if (tx.type === 'journal' && tx.rows) {
                                tx.rows.forEach(r => {
                                  if (String(r.accountId) === String(taf.id)) {
                                    deb += Number(r.debit || 0);
                                    cred += Number(r.credit || 0);
                                  }
                                });
                              } else {
                                if (String(tx.debitAccountId) === String(taf.id)) deb += Number(tx.amount);
                                if (String(tx.creditAccountId) === String(taf.id)) cred += Number(tx.amount);
                              }
                            });
                            if (deb > 0 || cred > 0) {
                              let balDeb = deb > cred ? deb - cred : 0;
                              let balCred = cred > deb ? cred - deb : 0;
                              rows.push({ id: taf.id, code: '-', name: taf.name, deb, cred, balDeb, balCred });
                            }
                          });
                        }"""
