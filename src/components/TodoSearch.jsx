import { useEffect, useRef } from 'react'

function TodoSearch({
  value,
  onChange,
  onClear,
  onAddMode,
  isSearching,
  history,
  onSelectHistory,
  onClearHistory,
}) {
  const inputRef = useRef(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const handleSubmit = (event) => {
    event.preventDefault()
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      onClear()
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <div className="form__row">
        <input
          ref={inputRef}
          className="form__input"
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="какую задачу ищем?"
          aria-label="Поиск по задачам"
        />

        <button
          className="form__mode form__mode--muted"
          type="button"
          onClick={onAddMode}
          aria-label="Вернуться к добавлению задачи"
        >
          +
        </button>

        <button
          className="form__mode form__mode--active"
          type="button"
          onClick={() => inputRef.current?.focus()}
          aria-pressed="true"
          aria-label="Поиск по задачам"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="M16.5 16.5 21 21" />
          </svg>
        </button>
      </div>

      <div className="todo-form-meta">
        <span className="search-status" aria-live="polite">
          {isSearching ? 'Поиск...' : ''}
        </span>
      </div>

      {history.length > 0 && (
        <div className="search-history">
          {history.map((item) => (
            <button
              key={item}
              className="search-history__tag"
              type="button"
              onClick={() => onSelectHistory(item)}
            >
              {item}
            </button>
          ))}

          <button className="search-history__clear" type="button" onClick={onClearHistory}>
            Очистить историю
          </button>
        </div>
      )}
    </form>
  )
}

export default TodoSearch
