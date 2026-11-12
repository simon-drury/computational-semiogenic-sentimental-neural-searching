import { useState } from 'react';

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
        <section className="panel search-panel">
          <h2>Search criteria</h2>
          <form onSubmit={handleSubmit} className="search-form">
            <label>
              Product type
              <select name="productType" value={form.productType} onChange={handleChange}>
                <option value="laptop">Laptop</option>
                <option value="headphones">Headphones</option>
                <option value="monitor">Monitor</option>
              </select>
            </label>
            <label>
              Budget (€)
              <input name="budget" type="number" value={form.budget} onChange={handleChange} />
            </label>
            <label>
              Min RAM (GB)
              <input name="minRam" type="number" value={form.minRam} onChange={handleChange} />
            </label>
            <label>
              Min screen (in)
              <input name="minScreen" type="number" value={form.minScreen} onChange={handleChange} />
            </label>
            <label>
              Min SSD (GB)
              <input name="minStorage" type="number" value={form.minStorage} onChange={handleChange} />
            </label>
            <label>
              Market
              <select name="market" value={form.market} onChange={handleChange}>
                <option value="global">Global</option>
                <option value="france">France</option>
                <option value="uk">UK</option>
                <option value="germany">Germany</option>
              </select>
            </label>
            <label>
              Language
              <select name="language" value={form.language} onChange={handleChange}>
                <option value="en">English</option>
                <option value="fr">French</option>
                <option value="de">German</option>
                <option value="es">Spanish</option>
                <option value="it">Italian</option>
                <option value="pt">Portuguese</option>
              </select>
            </label>
            <button type="submit" disabled={loading}>
              {loading ? 'Searching…' : 'Run search'}
            </button>
          </form>
        </section>

        <section className="panel results-panel">
          <h2>Ranked results</h2>
          {results.length === 0 ? (
            <p className="placeholder">No results yet. Run the search to generate the ranking pipeline.</p>
          ) : (
            <div className="results-list">
              {results.map((item) => (
                <article key={item.id} className="result-card">
                  <div className="result-header">
                    <h3>{item.name}</h3>
                    <span className="score">{item.rankScore.toFixed(1)}</span>
                  </div>
                  <p className="meta">€{item.price} · {item.specs.ram}GB RAM · {item.specs.screen}in · {item.specs.storage}GB SSD</p>
                  <p className="reasoning">{item.explanation}</p>
                  <div className="tags">
                    <span>{item.market || form.market}</span>
                    <span>{item.sentiment}</span>
                    <span>{item.sflProfile}</span>
                  </div>
                  <div className="mini-grid">
                    <span>reviews: {item.reviewCount}</span>
                    <span>appraisal: {Number(item.appraisalScore || 0).toFixed(2)}</span>
                    <span>rank: #{item.rank}</span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
