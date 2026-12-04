import { useEffect, useMemo, useState } from 'react'
import './App.css'
import TodoFilters from './components/TodoFilters.jsx'
import TodoForm from './components/TodoForm.jsx'
import TodoList from './components/TodoList.jsx'
import TodoSearch from './components/TodoSearch.jsx'
import { useTodos } from './context/TodoContext.jsx'
import { useDebounce } from './hooks/useDebounce.js'
import { searchTodos } from './api/todosApi.js'

const HISTORY_LIMIT = 5

function App() {
  const { todos, toggleTodo, deleteTodo, updateTodo, clearCompleted } = useTodos()
  const [filter, setFilter] = useState('all')
  const [mode, setMode] = useState('add')
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState(null)
  const [isSearching, setIsSearching] = useState(false)
  const [searchError, setSearchError] = useState('')
  const [history, setHistory] = useState([])

  const trimmedQuery = searchQuery.trim()
  const debouncedQuery = useDebounce(trimmedQuery, 300)

  const resetSearch = () => {
    setSearchResults(null)
    setIsSearching(false)
    setSearchError('')
  }

  const handleSearchChange = (value) => {
    setSearchQuery(value)

    if (!value.trim()) resetSearch()
  }

  useEffect(() => {
    if (!debouncedQuery) return undefined

    const controller = new AbortController()
    setIsSearching(true)
    setSearchError('')

    searchTodos(debouncedQuery, { signal: controller.signal })
      .then((matched) => {
        setSearchResults(matched)
        setIsSearching(false)
        setHistory((prev) => {
          const lower = debouncedQuery.toLowerCase()
          const next = [debouncedQuery, ...prev.filter((item) => item.toLowerCase() !== lower)]
          return next.slice(0, HISTORY_LIMIT)
        })
      })
      .catch((err) => {
        if (err.name === 'AbortError') return
        setSearchError(err.message || 'Не удалось выполнить поиск задач')
        setIsSearching(false)
      })

    return () => controller.abort()
  }, [debouncedQuery])

  const isSearchActive = Boolean(trimmedQuery) && Boolean(debouncedQuery)

  const visibleBaseTodos = useMemo(() => {
    if (!isSearchActive || searchResults === null) return todos

    const todosById = new Map(todos.map((todo) => [todo.id, todo]))
    return searchResults.map((item) => todosById.get(item.id)).filter(Boolean)
  }, [isSearchActive, searchResults, todos])

  const filteredTodos = visibleBaseTodos.filter((todo) => {
    if (filter === 'active') return !todo.completed
    if (filter === 'completed') return todo.completed
    return true
  })

  const activeCount = todos.filter((todo) => !todo.completed).length
  const completedCount = todos.length - activeCount
  const hasTasks = todos.length > 0
  const showSearchCount = isSearchActive && !isSearching && !searchError

  const clearSearch = () => {
    setSearchQuery('')
    resetSearch()
  }

  const openSearch = () => {
    setSearchError('')
    setMode('search')
  }

  const openAdd = () => {
    setMode('add')
    clearSearch()
  }

  const handleDelete = (id) => {
    if (todos.length === 1) setMode('add')
    deleteTodo(id)
  }

  const handleClearCompleted = () => {
    if (todos.every((todo) => todo.completed)) setMode('add')
    clearCompleted()
  }

  return (
    <div className={`page${hasTasks ? ' page--filled' : ''}`}>
      <div className="decor" aria-hidden="true" />

      <main className="stage">
        <section className="hero">
          <h1 className="hero__title">Какие задачи сегодня?</h1>

          {mode === 'search' && hasTasks ? (
            <TodoSearch
              value={searchQuery}
              onChange={handleSearchChange}
              onClear={clearSearch}
              onAddMode={openAdd}
              isSearching={isSearching}
              history={history}
              onSelectHistory={setSearchQuery}
              onClearHistory={() => setHistory([])}
            />
          ) : (
            <TodoForm onSearch={hasTasks ? openSearch : undefined} />
          )}

          {mode === 'search' && showSearchCount && (
            <p className="search-count">
              Найдено: {visibleBaseTodos.length} из {todos.length}
            </p>
          )}

          {hasTasks && <TodoFilters filter={filter} onChange={setFilter} />}
        </section>

        {hasTasks && (
          <section className="tasks">
            <TodoList
              todos={filteredTodos}
              searchError={searchError}
              isSearchActive={isSearchActive}
              totalCount={todos.length}
              filter={filter}
              query={debouncedQuery}
              onToggle={toggleTodo}
              onDelete={handleDelete}
              onEdit={updateTodo}
            />

            <div className="tasks__summary">
              <span>Осталось: {activeCount}</span>

              {completedCount > 0 && (
                <button className="tasks__clear" type="button" onClick={handleClearCompleted}>
                  Очистить выполненные
                </button>
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  )
}

export default App
