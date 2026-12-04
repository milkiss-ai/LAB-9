import { useRef, useState } from 'react'
import { MAX_TODO_LENGTH, validateTodoTitle } from '../utils/todoValidation.js'
import { useTodos } from '../context/TodoContext.jsx'

function TodoForm({ onSearch }) {
  const { addTodo } = useTodos()
  const [text, setText] = useState('')
  const [touched, setTouched] = useState(false)
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const inputRef = useRef(null)

  const error = validateTodoTitle(text)
  const isTooLong = text.length > MAX_TODO_LENGTH
  const isNearLimit = text.length >= MAX_TODO_LENGTH - 15 && !isTooLong
  const showError = Boolean(error) && (isTooLong || touched || hasSubmitted)
  const describedBy = showError ? 'todo-form-error todo-form-counter' : 'todo-form-counter'

  const handleSubmit = (event) => {
    event.preventDefault()

    if (error) {
      setHasSubmitted(true)
      inputRef.current?.focus()
      return
    }

    addTodo(text.trim())
    setText('')
    setTouched(false)
    setHasSubmitted(false)
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <div className="form__row">
        <input
          ref={inputRef}
          className={`form__input${showError ? ' is-invalid' : ''}`}
          type="text"
          value={text}
          onChange={(event) => setText(event.target.value)}
          onBlur={() => setTouched(true)}
          placeholder="жду задачи..."
          aria-label="Текст новой задачи"
          aria-invalid={showError}
          aria-describedby={describedBy}
        />

        <button className="form__submit" type="submit" disabled={isTooLong} aria-label="Добавить задачу">
          +
        </button>

        {onSearch && (
          <button
            className="form__mode"
            type="button"
            onClick={onSearch}
            aria-label="Перейти к поиску по задачам"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="M16.5 16.5 21 21" />
            </svg>
          </button>
        )}
      </div>

      <div className="todo-form-meta">
        {showError ? (
          <p id="todo-form-error" className="form-error" role="alert">
            {error}
          </p>
        ) : (
          <span aria-hidden="true" />
        )}

        <span
          id="todo-form-counter"
          className={`char-counter${isTooLong ? ' is-over' : isNearLimit ? ' is-near' : ''}`}
        >
          {text.length} / {MAX_TODO_LENGTH}
        </span>
      </div>
    </form>
  )
}

export default TodoForm
