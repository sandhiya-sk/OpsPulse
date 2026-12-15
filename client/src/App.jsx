import { useEffect, useMemo, useState } from "react";
import { Activity, AlertTriangle, Box, CheckCircle2, Cloud, LayoutDashboard, Rocket, Server, Plus, Search, RefreshCw, X } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import api from "./api";

const initialForm = { name: "", description: "", environment: "Development", repositoryUrl: "" };
function Modal({ title, onClose, children }) {
  return <div className="modal-backdrop" onMouseDown={onClose}><section className="modal" onMouseDown={e => e.stopPropagation()}><div className="modal-head"><h2>{title}</h2><button className="icon-btn" onClick={onClose}><X size={18}/></button></div>{children}</section></div>;
}
function App() {
  const [tab, setTab] = useState("Overview");
  const [apps, setApps] = useState([]);
  const [deployments, setDeployments] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState("");
  const [appForm, setAppForm] = useState(initialForm);
  const [deploymentForm, setDeploymentForm] = useState({ application: "", version: "", environment: "Development", status: "Pending", notes: "" });
  const [incidentForm, setIncidentForm] = useState({ application: "", title: "", description: "", severity: "Medium" });

  async function loadData() {
    setLoading(true); setError("");
    try {
      const [a, d, i] = await Promise.all([api.get("/applications"), api.get("/deployments"), api.get("/incidents")]);
      setApps(a.data); setDeployments(d.data); setIncidents(i.data);
    } catch (e) { setError(e.response?.data?.message || "Could not connect to the API. Start the backend and check MongoDB."); }
    finally { setLoading(false); }
  }
  useEffect(() => { loadData(); }, []);

  const stats = useMemo(() => ({
    apps: apps.length,
    successful: deployments.filter(d => d.status === "Successful").length,
    failed: deployments.filter(d => d.status === "Failed").length,
    open: incidents.filter(i => i.status !== "Resolved").length
  }), [apps, deployments, incidents]);

  const chartData = useMemo(() => {
    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(); date.setDate(date.getDate() - (6 - index));
      const key = date.toLocaleDateString("en", { month: "short", day: "numeric" });
      return { day: key, deployments: deployments.filter(d => new Date(d.createdAt).toDateString() === date.toDateString()).length };
    });
    return days;
  }, [deployments]);

  async function submitApplication(e) {
    e.preventDefault();
    try { await api.post("/applications", appForm); setModal(""); setAppForm(initialForm); await loadData(); }
    catch (e) { setError(e.response?.data?.message || "Unable to save application"); }
  }
  async function submitDeployment(e) {
    e.preventDefault();
    try { await api.post("/deployments", deploymentForm); setModal(""); setDeploymentForm({ application: "", version: "", environment: "Development", status: "Pending", notes: "" }); await loadData(); }
    catch (e) { setError(e.response?.data?.message || "Unable to save deployment"); }
  }
  async function submitIncident(e) {
    e.preventDefault();
    try { await api.post("/incidents", incidentForm); setModal(""); setIncidentForm({ application: "", title: "", description: "", severity: "Medium" }); await loadData(); }
    catch (e) { setError(e.response?.data?.message || "Unable to save incident"); }
  }
  async function updateIncident(id, status) {
    try { await api.patch(`/incidents/${id}`, { status }); await loadData(); }
    catch (e) { setError(e.response?.data?.message || "Unable to update incident"); }
  }
  async function updateDeployment(id, status) {
    try { await api.patch(`/deployments/${id}`, { status }); await loadData(); }
    catch (e) { setError(e.response?.data?.message || "Unable to update deployment"); }
  }

  const nav = [
    { name: "Overview", icon: LayoutDashboard }, { name: "Applications", icon: Box },
    { name: "Deployments", icon: Rocket }, { name: "Incidents", icon: AlertTriangle }
  ];
  const filteredApps = apps.filter(a => `${a.name} ${a.environment}`.toLowerCase().includes(search.toLowerCase()));
  const filteredDeployments = deployments.filter(d => `${d.application?.name || ""} ${d.version} ${d.status}`.toLowerCase().includes(search.toLowerCase()));
  const filteredIncidents = incidents.filter(i => `${i.title} ${i.application?.name || ""} ${i.severity} ${i.status}`.toLowerCase().includes(search.toLowerCase()));

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Cloud size={22}/></div><div><strong>OpsPulse</strong><span>Cloud operations</span></div></div>
      <div className="nav-label">WORKSPACE</div>
      <nav>{nav.map(({ name, icon: Icon }) => <button key={name} className={`nav-item ${tab === name ? "active" : ""}`} onClick={() => setTab(name)}><Icon size={18}/>{name}</button>)}</nav>
      <div className="sidebar-bottom"><div className="status-dot"/><div><strong>OpsPulse API</strong><span>Connected when backend is running</span></div></div>
    </aside>
    <main className="main">
      <header className="topbar"><div><span className="eyebrow">WORKSPACE / {tab.toUpperCase()}</span><h1>{tab === "Overview" ? "Cloud operations overview" : tab}</h1></div><div className="top-actions"><div className="search-box"><Search size={17}/><input placeholder="Search records..." value={search} onChange={e => setSearch(e.target.value)}/></div><button className="secondary-btn" onClick={loadData}><RefreshCw size={16}/> Refresh</button></div></header>
      {error && <div className="alert"><AlertTriangle size={17}/><span>{error}</span><button onClick={() => setError("")}>Dismiss</button></div>}
      {loading ? <div className="loading">Loading workspace…</div> : <>
        {tab === "Overview" && <section className="content">
          <div className="welcome"><div><span className="welcome-tag">LIVE WORKSPACE</span><h2>Everything running smoothly?</h2><p>Track applications, releases and incidents from one place.</p></div><div className="welcome-icon"><Activity size={42}/></div></div>
          <div className="stat-grid">
            <Stat icon={Box} label="Applications" value={stats.apps} note="Registered applications"/>
            <Stat icon={CheckCircle2} label="Successful deployments" value={stats.successful} note="Completed releases"/>
            <Stat icon={AlertTriangle} label="Failed deployments" value={stats.failed} note="Needs attention"/>
            <Stat icon={Server} label="Open incidents" value={stats.open} note="Unresolved incidents"/>
          </div>
          <div className="dashboard-grid"><section className="panel chart-panel"><div className="panel-heading"><div><h3>Deployment activity</h3><p>Deployments created over the last 7 days</p></div><span className="mini-badge">7 DAYS</span></div><div className="chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={chartData}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e9eef7"/><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: "#8793a8", fontSize: 12 }}/><YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: "#8793a8", fontSize: 12 }}/><Tooltip/><Bar dataKey="deployments" fill="#3978ed" radius={[6,6,0,0]}/></BarChart></ResponsiveContainer></div></section>
          <section className="panel"><div className="panel-heading"><div><h3>Recent incidents</h3><p>Latest reported issues</p></div><button className="text-btn" onClick={() => setTab("Incidents")}>View all</button></div>{incidents.slice(0,4).map(i => <div className="compact-row" key={i._id}><span className={`severity-dot ${i.severity.toLowerCase()}`}/><div className="row-main"><strong>{i.title}</strong><span>{i.application?.name || "Application"}</span></div><Status value={i.status}/></div>)}{!incidents.length && <Empty text="No incidents reported yet."/>}</section></div>
          <section className="panel"><div className="panel-heading"><div><h3>Recent deployments</h3><p>Latest application releases</p></div><button className="text-btn" onClick={() => setTab("Deployments")}>View all</button></div><DeploymentTable items={deployments.slice(0,5)} onUpdate={updateDeployment}/></section>
        </section>}
        {tab === "Applications" && <section className="content"><div className="section-actions"><p>Manage the applications registered in your workspace.</p><button className="primary-btn" onClick={() => setModal("application")}><Plus size={17}/> Add application</button></div><div className="panel"><div className="table-wrap"><table><thead><tr><th>APPLICATION</th><th>ENVIRONMENT</th><th>REPOSITORY</th><th>CREATED</th></tr></thead><tbody>{filteredApps.map(a => <tr key={a._id}><td><strong>{a.name}</strong><small>{a.description || "No description"}</small></td><td><span className="environment">{a.environment}</span></td><td>{a.repositoryUrl ? <a href={a.repositoryUrl} target="_blank" rel="noreferrer">Open repository ↗</a> : "—"}</td><td>{new Date(a.createdAt).toLocaleDateString()}</td></tr>)}</tbody></table>{!filteredApps.length && <Empty text="No applications found. Add your first application."/>}</div></div></section>}
        {tab === "Deployments" && <section className="content"><div className="section-actions"><p>Review release history and update deployment status.</p><button className="primary-btn" disabled={!apps.length} onClick={() => setModal("deployment")}><Plus size={17}/> New deployment</button></div><div className="panel"><DeploymentTable items={filteredDeployments} onUpdate={updateDeployment}/></div></section>}
        {tab === "Incidents" && <section className="content"><div className="section-actions"><p>Report, prioritize and resolve application incidents.</p><button className="primary-btn" disabled={!apps.length} onClick={() => setModal("incident")}><Plus size={17}/> Report incident</button></div><div className="panel"><div className="table-wrap"><table><thead><tr><th>INCIDENT</th><th>APPLICATION</th><th>SEVERITY</th><th>STATUS</th><th>UPDATE</th></tr></thead><tbody>{filteredIncidents.map(i => <tr key={i._id}><td><strong>{i.title}</strong><small>{i.description}</small></td><td>{i.application?.name}</td><td><span className={`severity-label ${i.severity.toLowerCase()}`}>{i.severity}</span></td><td><Status value={i.status}/></td><td><select value={i.status} onChange={e => updateIncident(i._id, e.target.value)}><option>Open</option><option>Investigating</option><option>Resolved</option></select></td></tr>)}</tbody></table>{!filteredIncidents.length && <Empty text="No incidents found."/>}</div></div></section>}
      </>}
    </main>
    {modal === "application" && <Modal title="Add application" onClose={() => setModal("")}><form onSubmit={submitApplication} className="form"><Field label="Application name"><input required maxLength="80" value={appForm.name} onChange={e => setAppForm({...appForm,name:e.target.value})} placeholder="e.g. Customer Portal"/></Field><Field label="Description"><textarea maxLength="300" value={appForm.description} onChange={e => setAppForm({...appForm,description:e.target.value})} placeholder="What does this application do?"/></Field><Field label="Environment"><select value={appForm.environment} onChange={e => setAppForm({...appForm,environment:e.target.value})}><option>Development</option><option>Staging</option><option>Production</option></select></Field><Field label="Repository URL (optional)"><input type="url" value={appForm.repositoryUrl} onChange={e => setAppForm({...appForm,repositoryUrl:e.target.value})} placeholder="https://github.com/..."/></Field><button className="primary-btn full">Save application</button></form></Modal>}
    {modal === "deployment" && <Modal title="Create deployment" onClose={() => setModal("")}><form onSubmit={submitDeployment} className="form"><Field label="Application"><select required value={deploymentForm.application} onChange={e => setDeploymentForm({...deploymentForm,application:e.target.value})}><option value="">Select application</option>{apps.map(a => <option key={a._id} value={a._id}>{a.name}</option>)}</select></Field><Field label="Version"><input required value={deploymentForm.version} onChange={e => setDeploymentForm({...deploymentForm,version:e.target.value})} placeholder="e.g. v1.0.0"/></Field><Field label="Environment"><select value={deploymentForm.environment} onChange={e => setDeploymentForm({...deploymentForm,environment:e.target.value})}><option>Development</option><option>Staging</option><option>Production</option></select></Field><Field label="Initial status"><select value={deploymentForm.status} onChange={e => setDeploymentForm({...deploymentForm,status:e.target.value})}><option>Pending</option><option>Successful</option><option>Failed</option></select></Field><Field label="Notes"><textarea value={deploymentForm.notes} onChange={e => setDeploymentForm({...deploymentForm,notes:e.target.value})}/></Field><button className="primary-btn full">Save deployment</button></form></Modal>}
    {modal === "incident" && <Modal title="Report incident" onClose={() => setModal("")}><form onSubmit={submitIncident} className="form"><Field label="Application"><select required value={incidentForm.application} onChange={e => setIncidentForm({...incidentForm,application:e.target.value})}><option value="">Select application</option>{apps.map(a => <option key={a._id} value={a._id}>{a.name}</option>)}</select></Field><Field label="Incident title"><input required maxLength="120" value={incidentForm.title} onChange={e => setIncidentForm({...incidentForm,title:e.target.value})} placeholder="e.g. Login service unavailable"/></Field><Field label="Description"><textarea value={incidentForm.description} onChange={e => setIncidentForm({...incidentForm,description:e.target.value})}/></Field><Field label="Severity"><select value={incidentForm.severity} onChange={e => setIncidentForm({...incidentForm,severity:e.target.value})}><option>Low</option><option>Medium</option><option>High</option><option>Critical</option></select></Field><button className="primary-btn full">Create incident</button></form></Modal>}
  </div>;
}
function Stat({icon: Icon,label,value,note}) { return <div className="stat-card"><div className="stat-top"><span>{label}</span><div className="stat-icon"><Icon size={19}/></div></div><strong className="stat-value">{value}</strong><small>{note}</small></div>; }
function Field({label,children}) { return <label className="field"><span>{label}</span>{children}</label>; }
function Status({value}) { return <span className={`status status-${value.toLowerCase()}`}>{value}</span>; }
function Empty({text}) { return <div className="empty">{text}</div>; }
function DeploymentTable({items,onUpdate}) { return <div className="table-wrap"><table><thead><tr><th>APPLICATION</th><th>VERSION</th><th>ENVIRONMENT</th><th>DATE</th><th>STATUS</th><th>UPDATE</th></tr></thead><tbody>{items.map(d => <tr key={d._id}><td><strong>{d.application?.name || "—"}</strong></td><td>{d.version}</td><td>{d.environment}</td><td>{new Date(d.createdAt).toLocaleDateString()}</td><td><Status value={d.status}/></td><td><select value={d.status} onChange={e => onUpdate(d._id,e.target.value)}><option>Pending</option><option>Successful</option><option>Failed</option></select></td></tr>)}</tbody></table>{!items.length && <Empty text="No deployments found."/>}</div>; }
export default App;
