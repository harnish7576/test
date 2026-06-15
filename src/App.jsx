import { useState, useEffect } from 'react'

const API = 'http://127.0.0.1:5000/api/tasks'

function App() {
  const [tasks, setTasks] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editTitle, setEditTitle] = useState('')
  const [editDescription, setEditDescription] = useState('')
  const [error, setError] = useState('')

  useEffect(() => { fetchTasks() }, [])

  async function fetchTasks() {
    try {
      const res = await fetch(API)
      const data = await res.json()
      setTasks(data)
    } catch {
      setError('Could not reach the server. Is Flask running?')
    }
  }

  async function createTask(e) {
    e.preventDefault()
    if (!title.trim()) return
    const res = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, description }),
    })
    if (res.ok) {
      setTitle('')
      setDescription('')
      fetchTasks()
    }
  }

  async function toggleComplete(task) {
    await fetch(`${API}/${task.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: !task.completed }),
    })
    fetchTasks()
  }

  async function deleteTask(id) {
    await fetch(`${API}/${id}`, { method: 'DELETE' })
    fetchTasks()
  }

  function startEdit(task) {
    setEditingId(task.id)
    setEditTitle(task.title)
    setEditDescription(task.description)
  }

  async function saveEdit(id) {
    await fetch(`${API}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: editTitle, description: editDescription }),
    })
    setEditingId(null)
    fetchTasks()
  }

  const done = tasks.filter(t => t.completed).length

  return (
    <div style={{ maxWidth: 560, margin: '3rem auto', padding: '0 1rem', fontFamily: 'system-ui, sans-serif' }}>
      <h1 style={{ fontSize: 22, fontWeight: 500, marginBottom: 4 }}>Tasks</h1>
      <p style={{ fontSize: 13, color: '#888', marginBottom: '2rem' }}>
        {done}/{tasks.length} completed
      </p>

      {error && (
        <div style={{ background: '#fff0f0', border: '0.5px solid #f5c1c1', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: '#a32d2d', marginBottom: '1.5rem' }}>
          {error}
        </div>
      )}

      <form onSubmit={createTask} style={{ marginBottom: '2rem' }}>
        <input
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Task title"
          style={{ width: '100%', marginBottom: 8, boxSizing: 'border-box' }}
        />
        <input
          value={description}
          onChange={e => setDescription(e.target.value)}
          placeholder="Description (optional)"
          style={{ width: '100%', marginBottom: 8, boxSizing: 'border-box' }}
        />
        <button type="submit" style={{ width: '100%' }}>Add task</button>
      </form>

      {tasks.length === 0 && (
        <p style={{ color: '#aaa', fontSize: 14, textAlign: 'center', paddingTop: '2rem' }}>
          No tasks yet. Add one above.
        </p>
      )}

      <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {tasks.map(task => (
          <li key={task.id} style={{
            background: '#fff',
            border: '0.5px solid #e0ddd5',
            borderRadius: 12,
            padding: '12px 14px',
          }}>
            {editingId === task.id ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <input value={editTitle} onChange={e => setEditTitle(e.target.value)} />
                <input value={editDescription} onChange={e => setEditDescription(e.target.value)} />
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={() => saveEdit(task.id)}>Save</button>
                  <button onClick={() => setEditingId(null)}>Cancel</button>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => toggleComplete(task)}
                  style={{ marginTop: 3, cursor: 'pointer', accentColor: '#1d9e75' }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{
                    margin: 0,
                    fontWeight: 500,
                    fontSize: 15,
                    textDecoration: task.completed ? 'line-through' : 'none',
                    color: task.completed ? '#aaa' : 'inherit',
                  }}>
                    {task.title}
                  </p>
                  {task.description && (
                    <p style={{ margin: '2px 0 0', fontSize: 13, color: '#888' }}>
                      {task.description}
                    </p>
                  )}
                </div>
                <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                  <button onClick={() => startEdit(task)} style={{ fontSize: 12, padding: '4px 10px' }}>Edit</button>
                  <button onClick={() => deleteTask(task.id)} style={{ fontSize: 12, padding: '4px 10px', color: '#a32d2d', borderColor: '#f5c1c1' }}>Delete</button>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default App