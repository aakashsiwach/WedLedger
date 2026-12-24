const stats = [
  { label: "Total budget", value: "₹18,00,000", detail: "Planned wedding budget", tone: "violet" },
  { label: "Committed", value: "₹12,45,000", detail: "Vendor bookings confirmed", tone: "blue" },
  { label: "Paid so far", value: "₹5,82,500", detail: "Across 18 transactions", tone: "green" },
  { label: "Still due", value: "₹6,62,500", detail: "Upcoming vendor payments", tone: "amber" },
];

const activity = [
  { initials: "RS", name: "Rahul Sharma", action: "added a payment to", target: "The Grand Palace", note: "Venue · UPI · 2 hours ago", amount: "₹1,00,000", color: "peach" },
  { initials: "AS", name: "Aakash Siwach", action: "uploaded a contract for", target: "Shutter Stories", note: "Photography · Yesterday", amount: "PDF", color: "lavender" },
  { initials: "NS", name: "Neha Sharma", action: "created a booking for", target: "Floral Fantasy", note: "Decor · Yesterday", amount: "₹85,000", color: "mint" },
];

const vendors = [
  { name: "The Grand Palace", type: "Venue & catering", paid: "₹3,00,000", due: "₹4,50,000", progress: 40, color: "violet" },
  { name: "Shutter Stories", type: "Photography", paid: "₹75,000", due: "₹1,25,000", progress: 38, color: "blue" },
  { name: "Floral Fantasy", type: "Decor & flowers", paid: "₹50,000", due: "₹35,000", progress: 59, color: "green" },
];

export default function HomePage() {
  return (
    <main className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#"><span className="brand-mark">w</span><span>wedledger<span className="brand-dot">.</span></span></a>
        <div className="workspace-switch"><span className="workspace-avatar">S</span><span><small>WORKSPACE</small><strong>Sharma Wedding</strong></span><span className="chevron">⌄</span></div>
        <nav className="nav">
          <p className="nav-label">WORKSPACE</p>
          <a className="nav-item active" href="#"><span>▦</span> Overview</a>
          <a className="nav-item" href="#"><span>♧</span> Vendors <b>12</b></a>
          <a className="nav-item" href="#"><span>▤</span> Bookings</a>
          <a className="nav-item" href="#"><span>↗</span> Payments</a>
          <a className="nav-item" href="#"><span>◫</span> Expenses</a>
          <a className="nav-item" href="#"><span>▧</span> Documents</a>
          <p className="nav-label second">MANAGE</p>
          <a className="nav-item" href="#"><span>♙</span> Family members</a>
          <a className="nav-item" href="#"><span>⚙</span> Settings</a>
        </nav>
        <div className="sidebar-bottom"><div className="help-card"><span className="help-icon">✦</span><strong>Need a hand?</strong><p>Keep every wedding detail in one happy place.</p><a href="https://github.com/aakashsiwach/WedLedger">Explore project docs ↗</a></div><div className="profile"><div className="profile-avatar">AS</div><span><strong>Aakash Siwach</strong><small>Workspace owner</small></span><span className="more">•••</span></div></div>
      </aside>
      <section className="main-area">
        <header className="topbar"><div className="breadcrumbs"><a href="/dashboard">Live dashboard</a> <span>/</span> <strong>Dashboard preview</strong></div><div className="top-actions"><button className="icon-button" aria-label="Notifications">♧<i /></button><a className="invite-button" href="/dashboard">Live dashboard</a></div></header>
        <div className="content">
          <div className="welcome-row"><div><p className="eyebrow">YOUR WEDDING AT A GLANCE</p><h1>Good afternoon, Aakash <span>✦</span></h1><p className="subheading">A little planning today, a lot more magic tomorrow.</p></div><a className="primary-button" href="/dashboard">Open live dashboard <span>↗</span></a></div>
          <div className="event-banner"><div className="banner-symbol">✧</div><div><strong>Sharma Wedding</strong><p>November 21–23, 2027 <span>•</span> New Delhi, India</p></div><div className="banner-countdown"><small>THE BIG DAY IN</small><strong>332 <span>days</span></strong></div><div className="banner-sparkle">✦</div></div>
          <div className="stats-grid">{stats.map((stat) => <article className="stat-card" key={stat.label}><div className="stat-top"><span>{stat.label}</span><span className={"stat-icon "+stat.tone}>{stat.tone === "violet" ? "₹" : stat.tone === "blue" ? "▤" : stat.tone === "green" ? "↗" : "◷"}</span></div><strong className="stat-value">{stat.value}</strong><small>{stat.detail}</small></article>)}</div>
          <div className="dashboard-grid">
            <section className="panel budget-panel"><div className="panel-heading"><div><h2>Budget overview</h2><p>Let’s keep the celebrations on track</p></div><button className="text-button">View report ↗</button></div><div className="budget-total"><strong>₹18,00,000</strong><span>total planned budget</span></div><div className="budget-track"><span className="track-paid" /><span className="track-committed" /></div><div className="legend"><span><i className="dot paid" /> Paid <b>32.4%</b></span><span><i className="dot committed" /> Yet to pay <b>36.8%</b></span><span><i className="dot remaining" /> Unallocated <b>30.8%</b></span></div><div className="budget-foot"><span>Budget used & committed</span><strong>69.2%</strong></div></section>
            <section className="panel activity-panel"><div className="panel-heading"><div><h2>Recent activity</h2><p>Your family’s latest updates</p></div><button className="text-button">See all →</button></div><div className="activity-list">{activity.map((item) => <div className="activity-item" key={item.name+item.target}><div className={"activity-avatar "+item.color}>{item.initials}</div><div className="activity-copy"><p><strong>{item.name}</strong> {item.action} <b>{item.target}</b></p><small>{item.note}</small></div><strong className="activity-amount">{item.amount}</strong></div>)}</div></section>
          </div>
          <section className="panel vendor-panel"><div className="panel-heading"><div><h2>Vendor payments</h2><p>Keep tabs on the people making your day special</p></div><button className="text-button">All vendors →</button></div><div className="vendor-table"><div className="vendor-row table-head"><span>VENDOR</span><span>PAYMENT PROGRESS</span><span>PAID</span><span>REMAINING</span><span /></div>{vendors.map((vendor) => <div className="vendor-row" key={vendor.name}><div className="vendor-name"><span className={"vendor-icon "+vendor.color}>✧</span><span><strong>{vendor.name}</strong><small>{vendor.type}</small></span></div><div className="progress-cell"><div className="progress-track"><span className={vendor.color} style={{width: vendor.progress+"%"}} /></div><small>{vendor.progress}% paid</small></div><strong>{vendor.paid}</strong><strong>{vendor.due}</strong><button className="row-menu" aria-label={"More options for "+vendor.name}>•••</button></div>)}</div></section>
          <footer>Made with <span>♥</span> for your big day <small>WedLedger · MVP dashboard preview</small></footer>
        </div>
      </section>
    </main>
  );
}
