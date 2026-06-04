import { useState, useEffect } from 'react';
import './index.css';

function App() {
  // Initialize state from localStorage or use empty array
  const [todos, setTodos] = useState(() => {
    const savedTodos = localStorage.getItem('todos');
    if (savedTodos) {
      try {
        return JSON.parse(savedTodos);
      } catch (e) {
        console.error('Error parsing todos from localStorage', e);
        return [];
      }
    }
    return [];
  });

  const [inputValue, setInputValue] = useState('');
  const [error, setError] = useState('');
  
  // Edit mode state
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState('');

  // Persist to localStorage whenever todos change
  useEffect(() => {
    localStorage.setItem('todos', JSON.stringify(todos));
  }, [todos]);

  // Handlers
  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Error Handling: Prevent empty submission
    const trimmedInput = inputValue.trim();
    if (!trimmedInput) {
      setError('Task cannot be empty! Please enter a task.');
      return;
    }
    
    // Clear error if valid
    setError('');
    
    // Add new todo
    const newTodo = {
      id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(),
      text: trimmedInput,
      completed: false
    };
    
    setTodos([newTodo, ...todos]);
    setInputValue('');
  };

  const handleDelete = (id) => {
    setTodos(todos.filter(todo => todo.id !== id));
  };

  const toggleCompleted = (id) => {
    setTodos(todos.map(todo => 
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  };

  const startEditing = (todo) => {
    setEditingId(todo.id);
    setEditValue(todo.text);
  };

  const saveEdit = (id) => {
    const trimmedEdit = editValue.trim();
    if (!trimmedEdit) {
      // If empty, just cancel edit
      setEditingId(null);
      return;
    }

    setTodos(todos.map(todo => 
      todo.id === id ? { ...todo, text: trimmedEdit } : todo
    ));
    setEditingId(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const handleEditKeyDown = (e, id) => {
    if (e.key === 'Enter') {
      saveEdit(id);
    } else if (e.key === 'Escape') {
      cancelEdit();
    }
  };

  // SVGs for Icons
  const EditIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 20h9"></path>
      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
    </svg>
  );

  const DeleteIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6"></polyline>
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
      <line x1="10" y1="11" x2="10" y2="17"></line>
      <line x1="14" y1="11" x2="14" y2="17"></line>
    </svg>
  );

  const CheckIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12"></polyline>
    </svg>
  );

  const XIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18"></line>
      <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
  );

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Task Master</h1>
        <p>Manage your daily goals efficiently</p>
      </header>

      <form onSubmit={handleSubmit} className="todo-form">
        <input
          type="text"
          className="todo-input"
          placeholder="What needs to be done?"
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            if (error) setError('');
          }}
        />
        <button type="submit" className="add-btn">
          Add
        </button>
      </form>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {/* Todo List Component - Utilizes React Synthetic Events (Delegation under the hood) */}
      <ul className="todo-list">
        {todos.length === 0 ? (
          <div className="empty-state">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
            <p>No tasks yet. Add one above!</p>
          </div>
        ) : (
          todos.map((todo) => (
            <li key={todo.id} className="todo-item">
              {editingId === todo.id ? (
                <div className="edit-form">
                  <input
                    type="text"
                    className="edit-input"
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onKeyDown={(e) => handleEditKeyDown(e, todo.id)}
                    autoFocus
                  />
                  <button onClick={() => saveEdit(todo.id)} className="icon-btn" title="Save" style={{ color: 'var(--success)' }}>
                    <CheckIcon />
                  </button>
                  <button onClick={cancelEdit} className="icon-btn" title="Cancel" style={{ color: 'var(--danger)' }}>
                    <XIcon />
                  </button>
                </div>
              ) : (
                <>
                  <div className="todo-content">
                    <label className="checkbox-container">
                      <input
                        type="checkbox"
                        checked={todo.completed}
                        onChange={() => toggleCompleted(todo.id)}
                      />
                      <span className="checkmark"></span>
                    </label>
                    <span className={`todo-text ${todo.completed ? 'completed' : ''}`}>
                      {todo.text}
                    </span>
                  </div>
                  
                  <div className="todo-actions">
                    <button 
                      className="icon-btn edit" 
                      onClick={() => startEditing(todo)}
                      title="Edit task"
                    >
                      <EditIcon />
                    </button>
                    <button 
                      className="icon-btn delete" 
                      onClick={() => handleDelete(todo.id)}
                      title="Delete task"
                    >
                      <DeleteIcon />
                    </button>
                  </div>
                </>
              )}
            </li>
          ))
        )}
      </ul>
    </div>
  );
}

export default App;
