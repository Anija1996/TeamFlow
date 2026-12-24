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

      <input
        id={id}
        type="text"
        className="form-control border-2"
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}

export default SearchBar;