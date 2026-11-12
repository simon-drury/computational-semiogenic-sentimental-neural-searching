function ResultCard({ item, market }) {
  return (
    <article className="result-card">
      <div className="result-header">
        <h3>{item.name}</h3>
        <span className="score">{item.rankScore.toFixed(1)}</span>
      </div>
      <p className="meta">€{item.price} · {item.specs.ram}GB RAM · {item.specs.screen}in · {item.specs.storage}GB SSD</p>
      <p className="reasoning">{item.explanation}</p>
      <div className="tags">
        <span>{market || item.market || 'global'}</span>
        <span>{item.sentiment}</span>
        <span>{item.sflProfile}</span>
      </div>
      <div className="mini-grid">
        <span>reviews: {item.reviewCount}</span>
        <span>appraisal: {Number(item.appraisalScore || 0).toFixed(2)}</span>
        <span>rank: #{item.rank}</span>
      </div>
    </article>
  );
}

export default ResultCard;
