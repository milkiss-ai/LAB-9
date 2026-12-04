import { useState } from 'react'
import { validateTodoTitle } from '../utils/todoValidation.js'

function highlight(text, query) {
  const needle = query.trim().toLowerCase()

  if (!needle) return text

  const index = text.toLowerCase().indexOf(needle)
  if (index === -1) return text

  return (
    <>
      {text.slice(0, index)}
      <mark>{text.slice(index, index + needle.length)}</mark>
      {text.slice(index + needle.length)}
    </>
  )
}

function TodoItem({ todo, query = '', onToggle, onDelete, onEdit }) {
  const [editing, setEditing] = useState(false)
  const [text, setText] = useState(todo.text)
  const [editError, setEditError] = useState('')

  const startEditing = () => {
    setText(todo.text)
    setEditError('')
    setEditing(true)
  }

  const finishEditing = () => {
    if (!editing) return

    const error = validateTodoTitle(text)
    if (error) {
      setEditError(error)
      return
    }

    onEdit(todo.id, text.trim())
    setEditing(false)
    setEditError('')
  }

  const handleChange = (event) => {
    setText(event.target.value)

    if (editError) {
      setEditError(validateTodoTitle(event.target.value))
    }
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Enter') finishEditing()

    if (event.key === 'Escape') {
      setEditing(false)
      setEditError('')
    }
  }

  const errorId = `todo-edit-error-${todo.id}`

  return (
    <li className={`task${todo.completed ? ' task--completed' : ''}`}>
      {editing ? (
        <div className="task__edit-box">
          <input
            className={`task__edit${editError ? ' is-invalid' : ''}`}
            type="text"
            value={text}
            autoFocus
            onChange={handleChange}
            onBlur={finishEditing}
            onKeyDown={handleKeyDown}
            aria-label="Изменить задачу"
            aria-invalid={Boolean(editError)}
            aria-describedby={editError ? errorId : undefined}
          />

          {editError && (
            <p id={errorId} className="task__error" role="alert">
              {editError}
            </p>
          )}
        </div>
      ) : (
        <span className="task__text" onDoubleClick={startEditing}>
          {highlight(todo.text, query)}
        </span>
      )}

      <button
        className="task__delete"
        type="button"
        onClick={() => onDelete(todo.id)}
        aria-label={`Удалить «${todo.text}»`}
      >
        ×
      </button>

      <label className="task__check">
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={() => onToggle(todo.id)}
          aria-label={`Отметить «${todo.text}»`}
        />
        <span className="task__box" aria-hidden="true" />
        <svg className="task__done" viewBox="0 0 32 32" aria-hidden="true">
          <path d="M4 17l6 6L20 9" />
          <path d="M13 18l5 5L28 9" />
        </svg>
      </label>
    </li>
  )
}

export default TodoItem
