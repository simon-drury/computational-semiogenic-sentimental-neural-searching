import { useState } from 'react';
import ProductSearchForm from './components/ProductSearchForm.jsx';
import ResultCard from './components/ResultCard.jsx';

const defaultForm = {
  productType: 'laptop',
  budget: 1200,
  minRam: 32,
  minScreen: 14,
  minStorage: 512,
  market: 'global',
  language: 'en'
};

function App() {
  const [form, setForm] = useState(defaultForm);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);

    const payload = {
      ...form,
      productType: form.productType || 'laptop',
      minRam: Number(form.minRam),
      minScreen: Number(form.minScreen),
      minStorage: Number(form.minStorage),
      budget: Number(form.budget)
    };

    const response = await fetch('/api/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await response.json();
    setResults(data.results || []);
    setLoading(false);
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Generic shell / laptop config</p>
          <h1>Computational Semiogenic Sentimental Neural Searching</h1>
        </div>
      </header>

      <main className="layout">
        <ProductSearchForm form={form} loading={loading} onChange={handleChange} onSubmit={handleSubmit} />

        <section className="panel results-panel">
          <h2>Ranked results</h2>
          {results.length === 0 ? (
            <p className="placeholder">No results yet. Run the search to generate the ranking pipeline.</p>
          ) : (
            <div className="results-list">
              {results.map((item) => (
                <ResultCard key={item.id} item={item} market={form.market} />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
