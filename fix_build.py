import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

bad_if_loading = """  if (isLoading)
    const filteredTxsForTable = (db.transactions || [])
    .filter((t) => {
      if (txFilterStartDate) {
        const start = new Date(txFilterStartDate).setHours(0, 0, 0, 0);
        if (t.date < start) return false;
      }
      if (txFilterEndDate) {
        const end = new Date(txFilterEndDate).setHours(23, 59, 59, 999);
        if (t.date > end) return false;
      }
      if (txFilterAccountId) {
        if (
          t.debitAccountId !== txFilterAccountId &&
          t.creditAccountId !== txFilterAccountId
        )
          return false;
      }
      return true;
    })
    .slice()
    .reverse();

  return (
      <div className="p-8 text-center text-slate-500">در حال راه‌اندازی...</div>
    );"""

good_if_loading = """  if (isLoading)
    return (
      <div className="p-8 text-center text-slate-500">در حال راه‌اندازی...</div>
    );"""

code = code.replace(bad_if_loading, good_if_loading)

filtered_logic = """  const filteredTxsForTable = (db.transactions || [])
    .filter((t) => {
      if (txFilterStartDate) {
        const start = new Date(txFilterStartDate).setHours(0, 0, 0, 0);
        if (t.date < start) return false;
      }
      if (txFilterEndDate) {
        const end = new Date(txFilterEndDate).setHours(23, 59, 59, 999);
        if (t.date > end) return false;
      }
      if (txFilterAccountId) {
        if (
          t.debitAccountId !== txFilterAccountId &&
          t.creditAccountId !== txFilterAccountId
        )
          return false;
      }
      return true;
    })
    .slice()
    .reverse();

  return ("""

# Replace only the second occurrence of `  return (` because the first is inside `if (isLoading)` now. No, the first `return (` is actually now `    return (` with 4 spaces! The main return is `  return (` (2 spaces). Let's just do a specific replace.
code = code.replace('  return (\n    <div className="flex flex-col h-screen bg-[#F0F2F5] font-sans" dir="rtl">', filtered_logic + '\n    <div className="flex flex-col h-screen bg-[#F0F2F5] font-sans" dir="rtl">')


with open('src/App.tsx', 'w') as f:
    f.write(code)

