import { useEffect, useState } from "react";

const API_BASE_URL = "http://localhost:3000/api/v1";

function App() {
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    amount: "",
    category: "",
    description: "",
    date: "",
  });
  const [error, setError] = useState("");

  const fetchExpenses = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/expenses`);
      const data = await res.json();
      setExpenses(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchSummary = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/expenses/summary`);
      const data = await res.json();
      setSummary(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchExpenses();
    fetchSummary();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.amount || !form.category || !form.date) {
      setError("amount, category y date son obligatorios");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/expenses`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          amount: Number(form.amount),
        }),
      });

      if (!res.ok) {
        const errorBody = await res.json();
        throw new Error(errorBody.message || "Error al crear gasto");
      }

      // Gasto creado
      await fetchExpenses();
      await fetchSummary();
      setForm({
        amount: "",
        category: "",
        description: "",
        date: "",
      });
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: "900px", margin: "0 auto", padding: "1.5rem" }}>
      <h1>GastoFix 💸</h1>
      <p>Registro simple de gastos personales.</p>

      <section
        style={{
          marginTop: "1.5rem",
          padding: "1rem",
          border: "1px solid #ddd",
          borderRadius: "8px",
        }}
      >
        <h2>Nuevo gasto</h2>
        <form onSubmit={handleSubmit} style={{ display: "grid", gap: "0.75rem" }}>
          <div>
            <label>Monto (Q): </label>
            <input
              type="number"
              step="0.01"
              name="amount"
              value={form.amount}
              onChange={handleChange}
            />
          </div>
          <div>
            <label>Categoría: </label>
            <input
              type="text"
              name="category"
              placeholder="Comida, Transporte, Servicios..."
              value={form.category}
              onChange={handleChange}
            />
          </div>
          <div>
            <label>Descripción: </label>
            <input
              type="text"
              name="description"
              placeholder="Opcional"
              value={form.description}
              onChange={handleChange}
            />
          </div>
          <div>
            <label>Fecha: </label>
            <input
              type="date"
              name="date"
              value={form.date}
              onChange={handleChange}
            />
          </div>

          {error && <p style={{ color: "red" }}>{error}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "Guardando..." : "Guardar gasto"}
          </button>
        </form>
      </section>

      <section
        style={{
          marginTop: "1.5rem",
          padding: "1rem",
          border: "1px solid #ddd",
          borderRadius: "8px",
        }}
      >
        <h2>Resumen</h2>
        {summary ? (
          <>
            <p>
              <strong>Total gastado:</strong> Q {summary.totalAmount.toFixed(2)}
            </p>
            <p>
              <strong>Moneda:</strong> {summary.currency}
            </p>
            <h3>Por categoría</h3>
            <ul>
              {summary.totalByCategory.map((item) => (
                <li key={item.category}>
                  {item.category}: Q {item.total.toFixed(2)}
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p>No hay datos todavía.</p>
        )}
      </section>

      <section
        style={{
          marginTop: "1.5rem",
          padding: "1rem",
          border: "1px solid #ddd",
          borderRadius: "8px",
        }}
      >
        <h2>Historial de gastos</h2>
        {expenses.length === 0 ? (
          <p>No hay gastos registrados.</p>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th style={{ borderBottom: "1px solid #ccc" }}>Fecha</th>
                <th style={{ borderBottom: "1px solid #ccc" }}>Categoría</th>
                <th style={{ borderBottom: "1px solid #ccc" }}>Descripción</th>
                <th style={{ borderBottom: "1px solid #ccc" }}>Monto (Q)</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((e) => (
                <tr key={e.id}>
                  <td>{e.date}</td>
                  <td>{e.category}</td>
                  <td>{e.description}</td>
                  <td>Q {e.amount.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}

export default App;
