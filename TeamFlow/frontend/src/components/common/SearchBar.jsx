function SearchBar({
  value,
  onChange,
  placeholder = "Search...",
  label = "Search",
  id = "search"
}) {
  return (
    <div>
      <label htmlFor={id} className="form-label fw-semibold">
        {label}
      </label>

      <div className="input-group">
        <input
          id={id}
          type="text"
          className="form-control border-2"
          placeholder={placeholder}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />

        {value && (
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={() => onChange("")}
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}

export default SearchBar;
