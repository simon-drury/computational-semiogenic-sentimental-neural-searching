function ProductSearchForm({ form, loading, onChange, onSubmit }) {
  return (
    <section className="panel search-panel">
      <h2>Search criteria</h2>
      <form onSubmit={onSubmit} className="search-form">
        <label>
          Product type
          <select name="productType" value={form.productType} onChange={onChange}>
            <option value="laptop">Laptop</option>
          </select>
        </label>
        <label>
          Budget (€)
          <input name="budget" type="number" value={form.budget} onChange={onChange} />
        </label>
        <label>
          Min RAM (GB)
          <input name="minRam" type="number" value={form.minRam} onChange={onChange} />
        </label>
        <label>
          Min screen (in)
          <input name="minScreen" type="number" value={form.minScreen} onChange={onChange} />
        </label>
        <label>
          Min SSD (GB)
          <input name="minStorage" type="number" value={form.minStorage} onChange={onChange} />
        </label>
        <label>
          Market
          <select name="market" value={form.market} onChange={onChange}>
            <option value="global">Global</option>
            <option value="france">France</option>
            <option value="uk">UK</option>
            <option value="germany">Germany</option>
          </select>
        </label>
        <label>
          Language
          <select name="language" value={form.language} onChange={onChange}>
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
  );
}

export default ProductSearchForm;
