import React, { useEffect, useState } from "react";
import axios from "axios";

export default function App() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState({ name: "", age: "", city: "" });
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // change this if your backend runs on a different host/port
  const baseURL = "http://localhost:8080/students";

  const loadStudents = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get(baseURL);
      console.log("GET /students response:", res);
      setStudents(res.data || []);
    } catch (err) {
      console.error("loadStudents error:", err);
      if (err.response) {
        setError(`Server ${err.response.status}: ${JSON.stringify(err.response.data)}`);
      } else if (err.request) {
        setError(`No response from server. Possible CORS/network issue (${err.message})`);
      } else {
        setError(`Request error: ${err.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submitForm = async () => {
    setError(null);
    try {
      const payload = { ...form, age: form.age === "" ? null : Number(form.age) };
      if (editId) {
        await axios.put(`${baseURL}/${editId}`, payload);
      } else {
        await axios.post(baseURL, payload);
      }
      setForm({ name: "", age: "", city: "" });
      setEditId(null);
      await loadStudents();
    } catch (err) {
      console.error("submitForm error:", err);
      if (err.response) setError(`Server ${err.response.status}: ${JSON.stringify(err.response.data)}`);
      else setError(err.message);
    }
  };

  const editStudent = (stu) => {
    setEditId(stu.id);
    setForm({ name: stu.name || "", age: stu.age ?? "", city: stu.city || "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteStudent = async (id) => {
    setError(null);
    try {
      await axios.delete(`${baseURL}/${id}`);
      await loadStudents();
    } catch (err) {
      console.error("deleteStudent error:", err);
      if (err.response) setError(`Server ${err.response.status}: ${JSON.stringify(err.response.data)}`);
      else setError(err.message);
    }
  };

  const cancelEdit = () => {
    setEditId(null);
    setForm({ name: "", age: "", city: "" });
    setError(null);
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.title}>Student Management System</h1>
        <p style={styles.subtitle}>Create, read, update and delete students — simple & clean UI.</p>
      </header>

      {error && (
        <div role="alert" style={styles.errorBox}>
          <strong>Error:</strong> <span style={{ marginLeft: 8 }}>{error}</span>
        </div>
      )}

      <section style={styles.formBox}>
        <div style={styles.formRow}>
          <label style={styles.label}>Name</label>
          <input
            style={styles.input}
            type="text"
            placeholder="Full name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>

        <div style={styles.formRow}>
          <label style={styles.label}>Age</label>
          <input
            style={styles.input}
            type="number"
            placeholder="Age"
            value={form.age ?? ""}
            onChange={(e) => setForm({ ...form, age: e.target.value })}
          />
        </div>

        <div style={styles.formRow}>
          <label style={styles.label}>City</label>
          <input
            style={styles.input}
            type="text"
            placeholder="City"
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
          />
        </div>

        <div style={styles.formActions}>
          <button style={styles.primaryBtn} onClick={submitForm}>
            {editId ? "Update Student" : "Add Student"}
          </button>
          {editId && (
            <button style={styles.ghostBtn} onClick={cancelEdit}>
              Cancel
            </button>
          )}
        </div>
      </section>

      <main style={{ marginTop: 24 }}>
        <div style={styles.listHeader}>
          <h2 style={{ margin: 0 }}>Students</h2>
          <div style={{ color: "#666", fontSize: 14 }}>{loading ? "Loading..." : `${students.length} total`}</div>
        </div>

        {loading && <div style={{ padding: 12 }}>Loading students…</div>}

        {!loading && students.length === 0 && (
          <div style={styles.empty}>No students found — add one using the form above.</div>
        )}

        <div style={styles.cardGrid}>
          {students.map((s) => (
            <article key={s.id} style={styles.card}>
              <div style={styles.cardTop}>
                <h3 style={styles.cardName}>{s.name}</h3>
                <div style={styles.cardMeta}>
                  <span style={styles.metaItem}>Age: {s.age ?? "-"}</span>
                  <span style={styles.metaItem}>City: {s.city || "-"}</span>
                </div>
              </div>

              <div style={styles.cardActions}>
                <button style={styles.editBtn} onClick={() => editStudent(s)}>
                  Edit
                </button>
                <button style={styles.deleteBtn} onClick={() => deleteStudent(s.id)}>
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      </main>

      <footer style={styles.footer}>
        <small>Backend: {baseURL} · Frontend running separately</small>
      </footer>
    </div>
  );
}

/* ---------- Styles ---------- */
const styles = {
  container: {
    fontFamily: "Inter, Roboto, system-ui, -apple-system, 'Segoe UI', Arial",
    maxWidth: 980,
    margin: "28px auto",
    padding: "0 20px 60px",
    color: "#222",
  },
  header: {
    textAlign: "center",
    marginBottom: 18,
  },
  title: {
    margin: 0,
    fontSize: 28,
    letterSpacing: "-0.2px",
  },
  subtitle: {
    marginTop: 6,
    color: "#666",
    fontSize: 14,
  },
  errorBox: {
    background: "#ffe6e6",
    border: "1px solid #ffb3b3",
    color: "#810000",
    padding: "10px 12px",
    borderRadius: 8,
    marginBottom: 16,
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
  formBox: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: 12,
    padding: 16,
    background: "#fbfbfd",
    border: "1px solid #eee",
    borderRadius: 10,
    boxShadow: "0 4px 18px rgba(16,24,40,0.04)",
  },
  formRow: {
    display: "flex",
    flexDirection: "column",
    gap: 6,
  },
  label: {
    fontSize: 12,
    color: "#555",
  },
  input: {
    padding: "10px 12px",
    borderRadius: 8,
    border: "1px solid #ddd",
    fontSize: 14,
    outline: "none",
  },
  formActions: {
    gridColumn: "1 / -1",
    display: "flex",
    gap: 10,
    justifyContent: "flex-start",
    marginTop: 6,
  },
  primaryBtn: {
    background: "linear-gradient(180deg,#2563eb,#1247c7)",
    color: "white",
    padding: "10px 14px",
    borderRadius: 8,
    border: "none",
    cursor: "pointer",
    fontWeight: 600,
    boxShadow: "0 6px 18px rgba(37,99,235,0.18)",
  },
  ghostBtn: {
    background: "transparent",
    border: "1px solid #ccc",
    padding: "10px 12px",
    borderRadius: 8,
    cursor: "pointer",
  },
  listHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: 12,
  },
  empty: {
    padding: 14,
    color: "#666",
    border: "1px dashed #eee",
    borderRadius: 8,
  },
  cardGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
    gap: 14,
  },
  card: {
    padding: 14,
    borderRadius: 10,
    background: "white",
    border: "1px solid #f0f0f3",
    boxShadow: "0 8px 24px rgba(16,24,40,0.04)",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    minHeight: 110,
  },
  cardTop: {
    marginBottom: 12,
  },
  cardName: {
    margin: 0,
    fontSize: 18,
    color: "#111827",
  },
  cardMeta: {
    marginTop: 8,
    display: "flex",
    gap: 12,
    color: "#6b7280",
    fontSize: 13,
  },
  metaItem: {
    opacity: 0.95,
  },
  cardActions: {
    display: "flex",
    gap: 8,
    justifyContent: "flex-end",
  },
  editBtn: {
    background: "#fbbf24",
    border: "none",
    padding: "8px 12px",
    borderRadius: 8,
    cursor: "pointer",
  },
  deleteBtn: {
    background: "#ef4444",
    color: "white",
    border: "none",
    padding: "8px 12px",
    borderRadius: 8,
    cursor: "pointer",
  },
  footer: {
    marginTop: 28,
    textAlign: "center",
    color: "#8b8b8b",
    fontSize: 13,
  },
};
