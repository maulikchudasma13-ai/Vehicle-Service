
import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity, CarFront, CheckCircle2, Clock3, Plus, Search, Wrench,
  LayoutDashboard, RefreshCw, Trash2, Pencil, X, CalendarDays,
  Gauge, ArrowUpRight, Sparkles, CircleAlert
} from "lucide-react";

const STORAGE_KEY = "autocare_services";

const emptyForm = {
  customerName: "",
  vehicleNumber: "",
  vehicleModel: "",
  serviceDate: "",
  serviceType: ""
};

const statuses = ["Pending", "In Progress", "Completed"];

// Read records from LocalStorage
function getLocalRecords() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

// Save records to LocalStorage
function saveLocalRecords(records) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

function App() {
  const [records, setRecords] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Notification
  const notify = (type, message) => {
    setNotice({ type, message });
    window.clearTimeout(window.__noticeTimer);
    window.__noticeTimer = window.setTimeout(
      () => setNotice(null),
      3200
    );
  };

  // Load records
  function loadRecords() {
    setLoading(true);

    try {
      const data = getLocalRecords();
      setRecords(data);
    } catch {
      notify("error", "Unable to load records.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRecords();
  }, []);

  // Dashboard Statistics
  const stats = useMemo(() => ({
    total: records.length,
    pending: records.filter(r => r.status === "Pending").length,
    progress: records.filter(r => r.status === "In Progress").length,
    completed: records.filter(r => r.status === "Completed").length
  }), [records]);

  // Search and Filter
  const visible = useMemo(() => records.filter(r => {
    const text = `${r.customerName} ${r.vehicleNumber} ${r.vehicleModel} ${r.serviceType}`.toLowerCase();

    return (
      text.includes(query.toLowerCase()) &&
      (filter === "All" || r.status === filter)
    );
  }), [records, query, filter]);

  // Open Add Form
  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setShowForm(true);
  }

  // Open Edit Form
  function openEdit(record) {
    setEditing(record._id);

    setForm({
      customerName: record.customerName,
      vehicleNumber: record.vehicleNumber,
      vehicleModel: record.vehicleModel,
      serviceDate: record.serviceDate?.slice(0, 10),
      serviceType: record.serviceType
    });

    setShowForm(true);
  }

  // Add and Update Service
  async function submit(e) {
    e.preventDefault();

    if (
      Object.values(form).some(v => !String(v).trim())
    ) {
      return notify("error", "Please complete all required fields.");
    }

    setSaving(true);

    try {
      let updatedRecords;

      if (editing) {
        updatedRecords = records.map(record =>
          record._id === editing
            ? { ...record, ...form }
            : record
        );
      } else {
        const newRecord = {
          ...form,
          _id: crypto.randomUUID(),
          status: "Pending",
          createdAt: new Date().toISOString()
        };

        updatedRecords = [newRecord, ...records];
      }

      saveLocalRecords(updatedRecords);
      setRecords(updatedRecords);

      notify(
        "success",
        editing
          ? "Service updated successfully."
          : "Service record saved successfully."
      );

      setShowForm(false);
      setEditing(null);
      setForm(emptyForm);

    } catch (err) {
      notify("error", err.message || "Unable to save record.");
    } finally {
      setSaving(false);
    }
  }

  // Update Service Status
  function changeStatus(id, status) {
    const updatedRecords = records.map(record =>
      record._id === id
        ? { ...record, status }
        : record
    );

    saveLocalRecords(updatedRecords);
    setRecords(updatedRecords);

    notify("success", "Service status updated.");
  }

  // Delete Service
  function removeRecord(id) {
    if (!window.confirm("Delete this service record permanently?")) {
      return;
    }

    const updatedRecords = records.filter(
      record => record._id !== id
    );

    saveLocalRecords(updatedRecords);
    setRecords(updatedRecords);

    notify("success", "Service deleted successfully.");
  }

  return (
    <div className="app-shell">

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <CarFront size={23} />
          </div>

          <div>
            <b>AutoCare</b>
            <span>SERVICE STUDIO</span>
          </div>
        </div>

        <div className="nav-label">WORKSPACE</div>

        <div className="nav-item active">
          <LayoutDashboard size={18} />
          Dashboard
        </div>

        <div className="nav-item">
          <Wrench size={18} />
          Service records
          <span className="nav-count">{stats.total}</span>
        </div>

        <div className="sidebar-bottom">
          <div className="side-card">
            <Sparkles size={17} />
            <b>Service made simple</b>
            <p>
              Keep every vehicle and customer record organized
              in one place.
            </p>
          </div>

          <div className="profile">
            <div className="avatar">AC</div>
            <div>
              <b>Service Centre</b>
              <span>Administrator</span>
            </div>
            <span className="online-dot" />
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main">

        {/* Topbar */}
        <header className="topbar">
          <div className="crumb">
            Workspace <span>/</span> <b>Overview</b>
          </div>

          <div className="top-actions">
            <span className="live">
              <i /> LOCAL DEMO MODE
            </span>

            <button
              className="icon-btn"
              onClick={loadRecords}
              title="Refresh"
            >
              <RefreshCw size={17} />
            </button>

            <div className="date-chip">
              <CalendarDays size={16} />
              {new Date().toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric"
              })}
            </div>
          </div>
        </header>

        {/* Welcome Section */}
        <section className="welcome">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="eyebrow">
              <span /> SERVICE OPERATIONS
            </div>

            <h1>
              Good work starts
              <br />
              <em>with great service.</em>
            </h1>

            <p>
              Track jobs, manage vehicle records, and keep
              your service centre moving.
            </p>
          </motion.div>

          <motion.div
            className="hero-art"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.15 }}
          >
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="hero-glow" />

            <div className="hero-car">
              <CarFront size={105} strokeWidth={1.15} />
            </div>

            <div className="floating-tag tag-top">
              <Activity size={15} />
              Local tracking
            </div>

            <div className="floating-tag tag-bottom">
              <CheckCircle2 size={15} />
              Demo mode ready
            </div>
          </motion.div>
        </section>

        {/* Dashboard Statistics */}
        <section className="stats-grid">
          {[
            {
              label: "Total services",
              value: stats.total,
              icon: Gauge,
              kind: "blue",
              sub: "All recorded jobs"
            },
            {
              label: "Pending",
              value: stats.pending,
              icon: Clock3,
              kind: "amber",
              sub: "Awaiting service"
            },
            {
              label: "In progress",
              value: stats.progress,
              icon: Wrench,
              kind: "violet",
              sub: "Currently in workshop"
            },
            {
              label: "Completed",
              value: stats.completed,
              icon: CheckCircle2,
              kind: "green",
              sub: "Successfully finished"
            }
          ].map((s, i) => (
            <motion.div
              className="stat-card"
              key={s.label}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <div className={`stat-icon ${s.kind}`}>
                <s.icon size={19} />
              </div>

              <div className="stat-label">{s.label}</div>
              <div className="stat-value">{s.value}</div>
              <div className="stat-sub">{s.sub}</div>

              <ArrowUpRight
                className="stat-arrow"
                size={16}
              />
            </motion.div>
          ))}
        </section>

        {/* Service Records */}
        <section className="records-panel">

          <div className="panel-heading">
            <div>
              <div className="eyebrow dark">
                <span /> WORKSHOP DATABASE
              </div>

              <h2>
                Service records
                <small>{records.length} total</small>
              </h2>

              <p>
                Manage every customer visit from arrival to completion.
              </p>
            </div>

            <button
              className="primary-btn"
              onClick={openCreate}
            >
              <Plus size={18} />
              Add new service
            </button>
          </div>

          {/* Search and Filters */}
          <div className="toolbar">
            <div className="search-box">
              <Search size={17} />

              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search customer, vehicle or service..."
              />
            </div>

            <div className="filters">
              {["All", ...statuses].map(s => (
                <button
                  key={s}
                  onClick={() => setFilter(s)}
                  className={filter === s ? "selected" : ""}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Records Table */}
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>CUSTOMER / VEHICLE</th>
                  <th>VEHICLE MODEL</th>
                  <th>SERVICE DATE</th>
                  <th>SERVICE TYPE</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6" className="empty">
                      <RefreshCw className="spin" size={22} />
                      Loading service records...
                    </td>
                  </tr>
                ) : visible.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="empty">
                      <CircleAlert size={22} />
                      <b>No service records found</b>
                      <span>
                        Add a service or adjust your search.
                      </span>
                    </td>
                  </tr>
                ) : (
                  visible.map((r, i) => (
                    <motion.tr
                      key={r._id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: Math.min(i * 0.035, 0.25) }}
                    >
                      <td>
                        <div className="customer-cell">
                          <div className="vehicle-mini">
                            <CarFront size={17} />
                          </div>

                          <div>
                            <b>{r.customerName}</b>
                            <span>{r.vehicleNumber}</span>
                          </div>
                        </div>
                      </td>

                      <td className="model-cell">
                        {r.vehicleModel}
                      </td>

                      <td>
                        {new Date(r.serviceDate).toLocaleDateString(
                          "en-IN",
                          {
                            day: "2-digit",
                            month: "short",
                            year: "numeric"
                          }
                        )}
                      </td>

                      <td>{r.serviceType}</td>

                      <td>
                        <select
                          className={`status-select ${r.status.toLowerCase().replace(" ", "-")}`}
                          value={r.status}
                          onChange={e =>
                            changeStatus(r._id, e.target.value)
                          }
                        >
                          {statuses.map(s => (
                            <option key={s}>{s}</option>
                          ))}
                        </select>
                      </td>

                      <td>
                        <div className="row-actions">
                          <button
                            onClick={() => openEdit(r)}
                            title="Edit"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            className="delete"
                            onClick={() => removeRecord(r._id)}
                            title="Delete"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="table-footer">
            <span>
              Showing <b>{visible.length}</b> of{" "}
              <b>{records.length}</b> records
            </span>

            <span className="secure">
              <span /> LocalStorage Demo
            </span>
          </div>
        </section>

        <footer>
          © {new Date().getFullYear()} AutoCare Service Studio
          <span>Built with MERN stack</span>
        </footer>
      </main>

      {/* Add / Edit Modal */}
      <AnimatePresence>
        {showForm && (
          <div
            className="modal-backdrop"
            onMouseDown={e => {
              if (e.target === e.currentTarget) {
                setShowForm(false);
              }
            }}
          >
            <motion.div
              className="modal"
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 15, scale: 0.98 }}
            >
              <div className="modal-head">
                <div>
                  <div className="eyebrow dark">
                    <span /> SERVICE ENTRY
                  </div>

                  <h2>
                    {editing
                      ? "Edit service record"
                      : "Add new service"}
                  </h2>

                  <p>
                    Enter the vehicle and customer details below.
                  </p>
                </div>

                <button
                  className="icon-btn"
                  onClick={() => setShowForm(false)}
                >
                  <X size={19} />
                </button>
              </div>

              <form onSubmit={submit}>
                <label>
                  Customer name
                  <input
                    required
                    value={form.customerName}
                    onChange={e =>
                      setForm({
                        ...form,
                        customerName: e.target.value
                      })
                    }
                    placeholder="e.g. Rahul Patel"
                  />
                </label>

                <label>
                  Vehicle number
                  <input
                    required
                    value={form.vehicleNumber}
                    onChange={e =>
                      setForm({
                        ...form,
                        vehicleNumber: e.target.value.toUpperCase()
                      })
                    }
                    placeholder="e.g. GJ01AB1234"
                  />
                </label>

                <label>
                  Vehicle model
                  <input
                    required
                    value={form.vehicleModel}
                    onChange={e =>
                      setForm({
                        ...form,
                        vehicleModel: e.target.value
                      })
                    }
                    placeholder="e.g. Hyundai Creta"
                  />
                </label>

                <label>
                  Service date
                  <input
                    required
                    type="date"
                    value={form.serviceDate}
                    onChange={e =>
                      setForm({
                        ...form,
                        serviceDate: e.target.value
                      })
                    }
                  />
                </label>

                <label className="full">
                  Service type
                  <input
                    required
                    value={form.serviceType}
                    onChange={e =>
                      setForm({
                        ...form,
                        serviceType: e.target.value
                      })
                    }
                    placeholder="e.g. General service, Oil change, Repair"
                  />
                </label>

                <div className="modal-actions">
                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={() => setShowForm(false)}
                  >
                    Cancel
                  </button>

                  <button
                    className="primary-btn"
                    disabled={saving}
                  >
                    {saving
                      ? "Saving..."
                      : editing
                        ? "Save changes"
                        : "Create service record"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Notifications */}
      <AnimatePresence>
        {notice && (
          <motion.div
            className={`toast ${notice.type}`}
            initial={{ opacity: 0, x: 35 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 35 }}
          >
            {notice.type === "success"
              ? <CheckCircle2 size={18} />
              : <CircleAlert size={18} />}
            {notice.message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
