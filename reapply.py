import re

with open('src/App.tsx', 'r') as f:
    code = f.read()

# 1. Scroll
code = code.replace(
    '<div className="overflow-x-auto">',
    '<div className="w-full overflow-x-auto overflow-y-auto max-h-[400px] scrollbar-thin">'
)

# 2. Handlers
old_handle_delete_tx = r'''  const handleDeleteTx = \(id: string\) => \{.*?deleteTransaction\(db, id\);.*?setDb\(getDB\(\)\);.*?  \};'''
new_delete_tx = """  const deleteTransactionFn = (id: string) => {
    if (window.confirm("آیا از حذف این تراکنش مطمئن هستید؟")) {
      const newDb = { ...db, transactions: (db.transactions || []).filter(t => t.id !== id) };
      localStorage.setItem("GL_Business_DB", JSON.stringify(newDb));
      setDb(newDb);
    }
  };"""
code = re.sub(old_handle_delete_tx, new_delete_tx, code, flags=re.DOTALL)

old_handle_edit_tx = r'''  const handleEditTx = \(id: string\) => \{.*?const tx = db\.transactions\.find\(\(t\) => t\.id === id\);.*?if \(tx\) \{.*?setTxTab\(tx\.type\);.*?setTxAmount\(tx\.amount\.toString\(\)\);.*?setTxDebitId\(tx\.debitAccountId\);.*?setTxCreditId\(tx\.creditAccountId\);.*?setTxDescription\(tx\.description \|\| ""\);.*?setEditingTxId\(tx\.id\);.*?window\.scrollTo\(\{ top: 0, behavior: "smooth" \}\);.*?\}[\s\S]*?  \};'''
new_edit_tx = """  const editTransactionFn = (id: string) => {
    const tx = (db.transactions || []).find((t) => t.id === id);
    if (tx) {
      setTxTab(tx.type);
      setTxAmount(tx.amount.toString());
      setTxDebitId(tx.debitAccountId);
      setTxCreditId(tx.creditAccountId);
      setTxDescription(tx.description || "");
      setEditingTxId(tx.id);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };"""
code = re.sub(old_handle_edit_tx, new_edit_tx, code, flags=re.DOTALL)

code = code.replace("onClick={() => handleDeleteTx(t.id)}", "onClick={() => deleteTransactionFn(t.id)}")
code = code.replace("onClick={() => handleEditTx(t.id)}", "onClick={() => editTransactionFn(t.id)}")


# 3. Tree view buttons
old_tree_buttons = """                                        <div className="flex items-center gap-1">
                                          <button
                                            onClick={() =>
                                              handleEditSubAccount(sub)
                                            }
                                            className="p-1.5 text-blue-500 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
                                            title="ویرایش"
                                          >
                                            <Edit className="w-4 h-4" />
                                          </button>
                                          <button
                                            onClick={() =>
                                              handleDeleteSubAccount(sub.id)
                                            }
                                            className="p-1.5 text-red-500 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
                                            title="حذف"
                                          >
                                            <Trash2 className="w-4 h-4" />
                                          </button>
                                        </div>"""

new_tree_buttons = """                                        <div 
                                          onClick={(e) => { e.stopPropagation(); handleDeleteSubAccount(sub.id); }} 
                                          className="cursor-pointer p-2 hover:bg-red-50 rounded-full"
                                        >
                                           <Trash2 size={16} className="text-red-400" />
                                        </div>"""

code = code.replace(old_tree_buttons, new_tree_buttons)

with open('src/App.tsx', 'w') as f:
    f.write(code)
