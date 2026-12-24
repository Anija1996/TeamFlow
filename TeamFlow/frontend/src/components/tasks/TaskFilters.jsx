import SearchBar from "../common/SearchBar";

function TaskFilters({
  search,
  status,
  priority,
  onSearchChange,
  onStatusChange,
  onPriorityChange
}) {
  return (
    <div className="row g-3 mb-4 align-items-end">
      <div className="col-12 col-md-4">
        <SearchBar
          id="taskSearch"
          label="Search Tasks"
          placeholder="Search by task title..."
          value={search}
          onChange={onSearchChange}
        />
      </div>

      <div className="col-12 col-md-4">
        <label className="form-label fw-semibold">
          Status
        </label>

        <select
          className="form-select border-2"
          value={status}
          onChange={(event) => onStatusChange(event.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="To Do">To Do</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>
      </div>

      <div className="col-12 col-md-4">
        <label className="form-label fw-semibold">
          Priority
        </label>

        <select
          className="form-select border-2"
          value={priority}
          onChange={(event) => onPriorityChange(event.target.value)}
        >
          <option value="">All Priorities</option>
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>
      </div>
            {(search || status || priority) && (
        <div className="col-12 d-flex justify-content-end">
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={() => {
              onSearchChange("");
              onStatusChange("");
              onPriorityChange("");
            }}
          >
            Clear All
          </button>
        </div>
      )}
    </div>
  );
}

export default TaskFilters;
