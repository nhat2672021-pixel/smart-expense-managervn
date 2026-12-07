"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowDownLeft, ArrowUpRight, Bell, CalendarDays, Check, ChevronDown,
  CircleHelp, LayoutDashboard, LogIn, Menu, Plus, Search, Settings2,
  Wallet, X, Trash2, Languages, TrendingUp, Sparkles,
} from "lucide-react";

type Kind = "expense" | "income";
type Entry = { id: string; kind: Kind; title: string; category: string; amount: number; date: string; note?: string };
type Store = { entries: Entry[]; budget: number; categories: string[] };
type Lang = "vi" | "en";

const STORAGE_KEY = "smart-expense-manager-v1";
const initialCategories = ["Ăn uống", "Di chuyển", "Mua sắm", "Hóa đơn", "Giải trí", "Lương", "Khác"];
const icons: Record<string, string> = { "Ăn uống": "🍜", "Di chuyển": "🚕", "Mua sắm": "🛍️", "Hóa đơn": "🧾", "Giải trí": "🎬", "Lương": "💼", "Khác": "✨" };
const copy = {
  vi: {
    brand: "Tài chính của bạn, rõ ràng hơn", overview: "Tổng quan", transactions: "Giao dịch", budgets: "Ngân sách", categories: "Danh mục", settings: "Cài đặt",
    greeting: "Chào buổi sáng 👋", subtitle: "Cùng xem tình hình tài chính của bạn nhé.", month: "Tháng này", balance: "Số dư", income: "Tổng thu nhập", expense: "Tổng chi tiêu", budget: "Ngân sách tháng", spent: "Đã chi", left: "Còn lại", of: "trên", alert: "Bạn đã dùng", alertTail: "ngân sách tháng. Hãy chú ý các khoản chi nhé!", breakdown: "Chi tiêu theo danh mục", latest: "Giao dịch gần đây", all: "Tất cả", add: "Thêm giao dịch", noTransactions: "Chưa có giao dịch nào", noTransactionsHint: "Bắt đầu ghi lại khoản thu hoặc chi đầu tiên của bạn.", seeAll: "Xem tất cả", quick: "Thao tác nhanh", newExpense: "Thêm khoản chi", newIncome: "Thêm khoản thu", tip: "Mẹo hôm nay", tipText: "Ghi lại chi tiêu ngay khi phát sinh giúp bạn hiểu rõ thói quen tài chính hơn.", welcome: "Chào mừng trở lại", local: "Bản demo · dữ liệu lưu trên thiết bị này", signIn: "Đăng nhập", search: "Tìm giao dịch...", addTitle: "Thêm giao dịch mới", type: "Loại giao dịch", amount: "Số tiền", description: "Mô tả", category: "Danh mục", date: "Ngày", note: "Ghi chú (không bắt buộc)", save: "Lưu giao dịch", cancel: "Hủy", expenseType: "Chi tiêu", incomeType: "Thu nhập", budgetTitle: "Ngân sách tháng", budgetDesc: "Đặt giới hạn chi tiêu cho tháng này.", saveBudget: "Lưu ngân sách", addCategory: "Thêm danh mục", categoryName: "Tên danh mục", delete: "Xóa", language: "Ngôn ngữ", demoNotice: "Đang dùng chế độ lưu cục bộ. Đăng nhập và đồng bộ đám mây sẽ hoạt động sau khi kết nối Supabase.", nothing: "Chưa có dữ liệu cho tháng này", thisMonth: "Tháng này", required: "Vui lòng nhập mô tả và số tiền hợp lệ.", currency: "VND", monthName: "Tháng",
  },
  en: {
    brand: "Your money, made clearer", overview: "Overview", transactions: "Transactions", budgets: "Budgets", categories: "Categories", settings: "Settings",
    greeting: "Good morning 👋", subtitle: "Here’s a look at your finances.", month: "This month", balance: "Balance", income: "Total income", expense: "Total expenses", budget: "Monthly budget", spent: "Spent", left: "Left", of: "of", alert: "You’ve used", alertTail: "of your monthly budget. Keep an eye on spending!", breakdown: "Spending by category", latest: "Recent transactions", all: "All transactions", add: "Add transaction", noTransactions: "No transactions yet", noTransactionsHint: "Start by recording your first income or expense.", seeAll: "See all", quick: "Quick actions", newExpense: "Add expense", newIncome: "Add income", tip: "Tip of the day", tipText: "Recording expenses as they happen helps you understand your spending habits.", welcome: "Welcome back", local: "Demo · data saved on this device", signIn: "Sign in", search: "Search transactions...", addTitle: "Add a transaction", type: "Transaction type", amount: "Amount", description: "Description", category: "Category", date: "Date", note: "Note (optional)", save: "Save transaction", cancel: "Cancel", expenseType: "Expense", incomeType: "Income", budgetTitle: "Monthly budget", budgetDesc: "Set a spending limit for this month.", saveBudget: "Save budget", addCategory: "Add category", categoryName: "Category name", delete: "Delete", language: "Language", demoNotice: "Local demo mode. Sign-in and cloud sync will work after Supabase is connected.", nothing: "No data for this month", thisMonth: "This month", required: "Enter a description and a valid amount.", currency: "VND", monthName: "Month",
  },
};

const today = () => new Date().toISOString().slice(0, 10);
const monthKey = (date: string) => date.slice(0, 7);
const money = (amount: number, lang: Lang) => new Intl.NumberFormat(lang === "vi" ? "vi-VN" : "en-US", { maximumFractionDigits: 0 }).format(amount) + " ₫";

export default function Home() {
  const [lang, setLang] = useState<Lang>("vi");
  const [store, setStore] = useState<Store>({ entries: [], budget: 12000000, categories: initialCategories });
  const [ready, setReady] = useState(false);
  const [modal, setModal] = useState(false);
  const [section, setSection] = useState("overview");
  const [query, setQuery] = useState("");
  const [formError, setFormError] = useState("");
  const [form, setForm] = useState({ kind: "expense" as Kind, title: "", category: initialCategories[0], amount: "", date: today(), note: "" });
  const [budgetInput, setBudgetInput] = useState("12000000");
  const [categoryInput, setCategoryInput] = useState("");
  const t = copy[lang];

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Store;
        if (Array.isArray(parsed.entries) && Array.isArray(parsed.categories)) setStore(parsed);
      }
      const savedLang = localStorage.getItem(`${STORAGE_KEY}-lang`);
      if (savedLang === "en" || savedLang === "vi") setLang(savedLang);
    } catch { /* Start with an empty demo when stored data is invalid. */ }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  }, [store, ready]);
  useEffect(() => { if (ready) localStorage.setItem(`${STORAGE_KEY}-lang`, lang); }, [lang, ready]);
  useEffect(() => { setBudgetInput(String(store.budget)); }, [store.budget]);

  const month = today().slice(0, 7);
  const current = useMemo(() => store.entries.filter((entry) => monthKey(entry.date) === month), [store.entries, month]);
  const incomeTotal = current.filter((entry) => entry.kind === "income").reduce((sum, entry) => sum + entry.amount, 0);
  const expenseTotal = current.filter((entry) => entry.kind === "expense").reduce((sum, entry) => sum + entry.amount, 0);
  const balance = incomeTotal - expenseTotal;
  const remaining = Math.max(store.budget - expenseTotal, 0);
  const percent = store.budget > 0 ? Math.min((expenseTotal / store.budget) * 100, 100) : 0;
  const filtered = [...(section === "overview" ? store.entries : store.entries)].filter((entry) => `${entry.title} ${entry.category}`.toLowerCase().includes(query.toLowerCase())).sort((a, b) => b.date.localeCompare(a.date));
  const categoryTotals = store.categories.map((category) => ({ category, amount: current.filter((e) => e.kind === "expense" && e.category === category).reduce((sum, e) => sum + e.amount, 0) })).filter((item) => item.amount > 0).sort((a, b) => b.amount - a.amount);
  const maxCategory = Math.max(...categoryTotals.map((item) => item.amount), 1);

  function openForm(kind: Kind = "expense") {
    setForm({ kind, title: "", category: store.categories[0] ?? "Khác", amount: "", date: today(), note: "" });
    setFormError(""); setModal(true);
  }
  function saveEntry(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amount = Number(form.amount);
    if (!form.title.trim() || !Number.isFinite(amount) || amount <= 0) { setFormError(t.required); return; }
    setStore((old) => ({ ...old, entries: [{ ...form, id: crypto.randomUUID(), title: form.title.trim(), amount }, ...old.entries] }));
    setModal(false);
  }
  function removeEntry(id: string) { setStore((old) => ({ ...old, entries: old.entries.filter((entry) => entry.id !== id) })); }
  function addCategory(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); const value = categoryInput.trim();
    if (value && !store.categories.some((item) => item.toLowerCase() === value.toLowerCase())) setStore((old) => ({ ...old, categories: [...old.categories, value] }));
    setCategoryInput("");
  }
  function saveBudget(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); const value = Number(budgetInput); if (Number.isFinite(value) && value >= 0) setStore((old) => ({ ...old, budget: value }));
  }
  function changeLang() { setLang((old) => old === "vi" ? "en" : "vi"); }

  const nav = [
    { id: "overview", label: t.overview, icon: LayoutDashboard },
    { id: "transactions", label: t.transactions, icon: ArrowDownLeft },
    { id: "budgets", label: t.budgets, icon: Wallet },
    { id: "categories", label: t.categories, icon: Settings2 },
  ];
  const monthLabel = new Intl.DateTimeFormat(lang === "vi" ? "vi-VN" : "en-US", { month: "long", year: "numeric" }).format(new Date());

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#overview"><span className="brand-mark"><Wallet size={21}/></span><span><strong>monee</strong><small>{t.brand}</small></span></a>
        <div className="workspace-label">{lang === "vi" ? "MENU CHÍNH" : "MAIN MENU"}</div>
        <nav className="nav-list" aria-label="Main navigation">
          {nav.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => setSection(id)} className={`nav-item ${section === id ? "active" : ""}`}><Icon size={18}/><span>{label}</span>{id === "transactions" && <span className="nav-count">{store.entries.length}</span>}</button>)}
        </nav>
        <div className="sidebar-spacer" />
        <div className="sidebar-card"><span className="sidebar-sparkle"><Sparkles size={16}/></span><strong>{t.tip}</strong><p>{t.tipText}</p></div>
        <button className="nav-item muted-nav" onClick={changeLang}><Languages size={18}/><span>{t.language}: {lang === "vi" ? "Tiếng Việt" : "English"}</span></button>
        <button className="profile-row" title={t.demoNotice}><span className="avatar">M</span><span className="profile-info"><strong>{t.welcome}</strong><small>{t.local}</small></span><ChevronDown size={16}/></button>
      </aside>

      <section className="main-area">
        <header className="topbar"><div className="mobile-brand"><span className="brand-mark"><Wallet size={19}/></span><strong>monee</strong></div><div className="breadcrumb">{t.overview}<span>/</span><strong>{nav.find((n) => n.id === section)?.label ?? t.overview}</strong></div><div className="top-actions"><label className="search-box"><Search size={16}/><input aria-label={t.search} placeholder={t.search} value={query} onChange={(e) => setQuery(e.target.value)}/><kbd>⌘ K</kbd></label><button className="icon-button" aria-label="Notifications"><Bell size={18}/><i/></button><button className="language-button" onClick={changeLang}>{lang === "vi" ? "VI" : "EN"}<ChevronDown size={14}/></button></div></header>
        <div className="content-wrap">
          <div className="page-heading"><div><div className="eyebrow"><CalendarDays size={14}/>{monthLabel}</div><h1>{section === "overview" ? t.greeting : nav.find((n) => n.id === section)?.label}</h1><p>{section === "overview" ? t.subtitle : section === "transactions" ? t.all : section === "budgets" ? t.budgetDesc : t.category}</p></div><button className="primary-button" onClick={() => openForm()}><Plus size={18}/>{t.add}</button></div>
          {section === "overview" && <>
            <div className="stat-grid">
              <StatCard label={t.balance} amount={money(balance, lang)} icon={<Wallet size={19}/>} color="purple" trend={lang === "vi" ? "Thu nhập trừ chi tiêu" : "Income minus expenses"}/>
              <StatCard label={t.income} amount={money(incomeTotal, lang)} icon={<ArrowDownLeft size={19}/>} color="green" trend={lang === "vi" ? "Trong tháng này" : "This month"}/>
              <StatCard label={t.expense} amount={money(expenseTotal, lang)} icon={<ArrowUpRight size={19}/>} color="orange" trend={lang === "vi" ? "Trong tháng này" : "This month"}/>
            </div>
            <div className="dashboard-grid">
              <section className="panel budget-panel"><div className="panel-heading"><div><div className="panel-kicker">{t.month}</div><h2>{t.budget}</h2></div><button className="subtle-icon" aria-label={t.budgets} onClick={() => setSection("budgets")}><Settings2 size={17}/></button></div><div className="budget-amount"><strong>{money(expenseTotal, lang)}</strong><span>{t.of} {money(store.budget, lang)}</span></div><div className="progress-track"><div className={`progress-fill ${percent >= 90 ? "danger" : ""}`} style={{ width: `${percent}%` }}/></div><div className="budget-foot"><span>{t.spent} <strong>{Math.round(percent)}%</strong></span><span>{t.left} <strong>{money(remaining, lang)}</strong></span></div>{percent >= 80 && <div className={`budget-alert ${percent >= 100 ? "alert-danger" : ""}`}><Bell size={16}/><span>{t.alert} <strong>{Math.round(percent)}%</strong> {t.alertTail}</span></div>}</section>
              <section className="panel breakdown-panel"><div className="panel-heading"><div><div className="panel-kicker">{t.month}</div><h2>{t.breakdown}</h2></div><button className="more-button" onClick={() => setSection("categories")}>•••</button></div>{categoryTotals.length === 0 ? <EmptyState text={t.nothing}/> : <div className="category-bars">{categoryTotals.slice(0, 5).map(({ category, amount }) => <div className="bar-row" key={category}><div className="bar-label"><span>{icons[category] ?? "📌"} {category}</span><strong>{money(amount, lang)}</strong></div><div className="bar-track"><div className="bar-fill" style={{ width: `${Math.max((amount / maxCategory) * 100, 5)}%` }}/></div></div>)}</div>}</section>
            </div>
            <section className="panel transactions-panel"><div className="panel-heading"><div><div className="panel-kicker">{t.month}</div><h2>{t.latest}</h2></div><button className="text-button" onClick={() => setSection("transactions")}>{t.seeAll}<ArrowUpRight size={15}/></button></div><TransactionList entries={filtered.slice(0, 5)} onDelete={removeEntry} lang={lang} t={t}/></section>
            <div className="quick-actions"><button onClick={() => openForm("expense")}><span className="quick-icon expense-quick"><ArrowUpRight size={18}/></span><span><strong>{t.newExpense}</strong><small>{lang === "vi" ? "Ghi lại khoản chi" : "Record spending"}</small></span><Plus size={17}/></button><button onClick={() => openForm("income")}><span className="quick-icon income-quick"><ArrowDownLeft size={18}/></span><span><strong>{t.newIncome}</strong><small>{lang === "vi" ? "Ghi lại khoản thu" : "Record earnings"}</small></span><Plus size={17}/></button></div>
          </>}
          {section === "transactions" && <section className="panel transactions-panel full-panel"><div className="panel-heading"><div><div className="panel-kicker">{t.month}</div><h2>{t.all}</h2></div><span className="result-count">{filtered.length}</span></div><TransactionList entries={filtered} onDelete={removeEntry} lang={lang} t={t}/></section>}
          {section === "budgets" && <section className="panel settings-panel"><div className="settings-icon"><Wallet size={21}/></div><h2>{t.budgetTitle}</h2><p>{t.budgetDesc}</p><form onSubmit={saveBudget} className="settings-form"><label>{t.amount}<div className="input-with-suffix"><input type="number" min="0" step="1000" value={budgetInput} onChange={(e) => setBudgetInput(e.target.value)} required/><span>₫</span></div></label><button className="primary-button" type="submit"><Check size={17}/>{t.saveBudget}</button></form><div className="settings-summary"><span>{t.spent}</span><strong>{money(expenseTotal, lang)}</strong><span>{t.left}</span><strong>{money(remaining, lang)}</strong></div>{percent >= 80 && <div className={`budget-alert ${percent >= 100 ? "alert-danger" : ""}`}><Bell size={16}/><span>{t.alert} {Math.round(percent)}%. {t.alertTail}</span></div>}</section>}
          {section === "categories" && <section className="panel settings-panel"><div className="settings-icon"><Settings2 size={21}/></div><h2>{t.categories}</h2><p>{lang === "vi" ? "Quản lý các danh mục thu chi của bạn." : "Manage your income and expense categories."}</p><form onSubmit={addCategory} className="category-form"><input value={categoryInput} onChange={(e) => setCategoryInput(e.target.value)} placeholder={t.categoryName} required/><button className="primary-button" type="submit"><Plus size={17}/>{t.addCategory}</button></form><div className="category-manage-list">{store.categories.map((category) => <div className="manage-row" key={category}><span className="category-emoji">{icons[category] ?? "📌"}</span><strong>{category}</strong><span className="manage-count">{store.entries.filter((entry) => entry.category === category).length}</span><button className="delete-button" onClick={() => setStore((old) => ({ ...old, categories: old.categories.filter((c) => c !== category) }))} aria-label={`${t.delete} ${category}`}><Trash2 size={16}/></button></div>)}</div></section>}
          <footer className="app-footer"><span>© 2026 monee</span><span><CircleHelp size={14}/>{t.demoNotice}</span></footer>
        </div>
      </section>
      {modal && <div className="modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setModal(false); }}><section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div className="modal-heading"><div><div className="panel-kicker">{t.month}</div><h2 id="modal-title">{t.addTitle}</h2></div><button className="subtle-icon" onClick={() => setModal(false)} aria-label={t.cancel}><X size={19}/></button></div><form onSubmit={saveEntry} className="entry-form"><fieldset className="type-toggle"><legend>{t.type}</legend><button type="button" className={form.kind === "expense" ? "selected expense-selected" : ""} onClick={() => setForm((v) => ({ ...v, kind: "expense" }))}><ArrowUpRight size={16}/>{t.expenseType}</button><button type="button" className={form.kind === "income" ? "selected income-selected" : ""} onClick={() => setForm((v) => ({ ...v, kind: "income" }))}><ArrowDownLeft size={16}/>{t.incomeType}</button></fieldset><label>{t.description}<input autoFocus value={form.title} onChange={(e) => setForm((v) => ({ ...v, title: e.target.value }))} placeholder={lang === "vi" ? "Ví dụ: Cà phê sáng" : "e.g. Morning coffee"}/></label><div className="form-two"><label>{t.amount}<div className="input-with-suffix"><input type="number" min="1" step="1000" value={form.amount} onChange={(e) => setForm((v) => ({ ...v, amount: e.target.value }))} placeholder="0"/><span>₫</span></div></label><label>{t.date}<input type="date" value={form.date} onChange={(e) => setForm((v) => ({ ...v, date: e.target.value }))}/></label></div><label>{t.category}<select value={form.category} onChange={(e) => setForm((v) => ({ ...v, category: e.target.value }))}>{store.categories.map((category) => <option key={category} value={category}>{icons[category] ?? "📌"} {category}</option>)}</select></label><label>{t.note}<input value={form.note} onChange={(e) => setForm((v) => ({ ...v, note: e.target.value }))} placeholder={lang === "vi" ? "Thêm chi tiết..." : "Add details..."}/></label>{formError && <p className="form-error">{formError}</p>}<div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setModal(false)}>{t.cancel}</button><button className="primary-button" type="submit"><Check size={17}/>{t.save}</button></div></form></section></div>}
    </main>
  );
}

function StatCard({ label, amount, icon, color, trend }: { label: string; amount: string; icon: React.ReactNode; color: string; trend: string }) {
  return <article className="stat-card"><div className={`stat-icon ${color}`}>{icon}</div><div className="stat-label">{label}</div><strong className="stat-amount">{amount}</strong><div className="stat-trend"><span className={`trend-dot ${color}`}/>{trend}</div><div className={`stat-decoration ${color}`}><TrendingUp size={33}/></div></article>;
}
function EmptyState({ text }: { text: string }) { return <div className="empty-state"><span>📊</span><p>{text}</p></div>; }
function TransactionList({ entries, onDelete, lang, t }: { entries: Entry[]; onDelete: (id: string) => void; lang: Lang; t: typeof copy.vi }) {
  if (!entries.length) return <div className="empty-state transaction-empty"><span>🧾</span><strong>{t.noTransactions}</strong><p>{t.noTransactionsHint}</p></div>;
  return <div className="transaction-list">{entries.map((entry) => <article className="transaction-row" key={entry.id}><span className={`transaction-icon ${entry.kind}`}>{icons[entry.category] ?? (entry.kind === "income" ? "💰" : "📌")}</span><div className="transaction-info"><strong>{entry.title}</strong><span>{entry.category}{entry.note ? ` · ${entry.note}` : ""}</span></div><time>{new Intl.DateTimeFormat(lang === "vi" ? "vi-VN" : "en-US", { day: "numeric", month: "short" }).format(new Date(`${entry.date}T12:00:00`))}</time><strong className={`transaction-amount ${entry.kind}`}>{entry.kind === "income" ? "+" : "−"}{money(entry.amount, lang)}</strong><button className="delete-button row-delete" onClick={() => onDelete(entry.id)} aria-label={`${t.delete} ${entry.title}`}><Trash2 size={15}/></button></article>)}</div>;
}
