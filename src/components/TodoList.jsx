import TodoItem from './TodoItem.jsx'

const EMPTY_MESSAGES = {
  all: 'Задач пока нет',
  active: 'Нет активных задач',
  completed: 'Нет выполненных задач',
}

function TodoList({
  todos,
  searchError,
  isSearchActive,
  totalCount,
  filter,
  query,
  onToggle,
  onDelete,
  onEdit,
}) {
  if (searchError) {
    return (
      <p className="todo-list__empty todo-list__empty--error" role="alert">
        {searchError}
      </p>
    )
  }

  if (todos.length === 0) {
    if (isSearchActive) {
      return <p className="todo-list__empty">По вашему запросу задачи не найдены</p>
    }

    const message =
      totalCount === 0 ? EMPTY_MESSAGES.all : (EMPTY_MESSAGES[filter] ?? EMPTY_MESSAGES.all)

    return <p className="todo-list__empty">{message}</p>
  }

  return (
    <ul className="todo-list">
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          query={query}
          onToggle={onToggle}
          onDelete={onDelete}
          onEdit={onEdit}
        />
      ))}
    </ul>
  )
}

export default TodoList
