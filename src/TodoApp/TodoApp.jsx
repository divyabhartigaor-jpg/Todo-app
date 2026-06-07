import React, { useState, useEffect, useRef } from 'react'
import './TodoApp.css'
import { RiDeleteBin5Fill } from "react-icons/ri";
import { MdEditCalendar } from "react-icons/md";
import { MdOutlineDataSaverOn } from "react-icons/md";
import { MdCancel } from "react-icons/md";
import { MdCloudDone } from "react-icons/md";
import { MdPendingActions } from "react-icons/md";

const TodoApp = () => {
    const [tasks, setTasks] = useState([])
    const [input, setInput] = useState('')
    const [editingId, setEditingId] = useState(null)
    const [editText, setEditText] = useState('')
    const [saveStatus, setSaveStatus] = useState('')
    const [showConfetti, setShowConfetti] = useState(false)
    const prevCompletionRef = useRef(0)

    useEffect(() => {
        try {
            const savedTasks = localStorage.getItem('todoTasks')
            const savedInput = localStorage.getItem('todoInput')
            if (savedTasks) setTasks(JSON.parse(savedTasks))
            if (savedInput) setInput(savedInput)
        } catch (error) {
            console.warn('Unable to load saved todo data', error)
        }
    }, [])

    const handleAddTask = (e) => {
        e.preventDefault()
        if (!input.trim()) return

        const newTask = {
            id: Date.now(),
            text: input,
            completed: false
        }
        setTasks([...tasks, newTask])
        setInput('')
    }
    
    const toggleComplete = (id) => {
        setTasks(tasks.map(task => 
            task.id === id ? {...task, completed: !task.completed} : task))
    }

    const handleDelete = (id) => {
        setTasks(tasks.filter(task => task.id !== id))
    }

    const handleEdit = (id, text) => {
        setEditingId(id)
        setEditText(text)
    }

    const handleSetCompleted = (id, completed) => {
        setTasks(tasks.map(task => task.id === id ? {...task, completed} : task))
    }

    const handleSave = (id) => {
        if (!editText.trim()) return
        setTasks(tasks.map(task => task.id === id ? {...task, text: editText} : task))
        setEditingId(null)
        setEditText('')
    }

    const handleCancel = () => {
        setEditingId(null)
        setEditText('')
    }

    const handleSaveAll = () => {
        try {
            localStorage.setItem('todoTasks', JSON.stringify(tasks))
            localStorage.setItem('todoInput', input)
            setSaveStatus('Saved!')
            window.setTimeout(() => setSaveStatus(''), 2000)
        } catch (error) {
            console.error('Unable to save todo data', error)
            setSaveStatus('Save failed')
            window.setTimeout(() => setSaveStatus(''), 2000)
        }
    }

    const completedCount = tasks.filter(task => task.completed).length
    const completionPercentage = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0
    const pendingPercentage = tasks.length ? 100 - completionPercentage : 0
    const pieStyle = {
        background: tasks.length
            ? `conic-gradient(#0f346e 0% ${completionPercentage}%, #fadb14 ${completionPercentage}% 100%)`
            : '#d9d9df'
    }

    useEffect(() => {
        const previous = prevCompletionRef.current
        if (tasks.length > 0 && previous < 100 && completionPercentage === 100) {
            setShowConfetti(true)
            const timer = window.setTimeout(() => setShowConfetti(false), 3000)
            prevCompletionRef.current = completionPercentage
            return () => window.clearTimeout(timer)
        }
        prevCompletionRef.current = completionPercentage
    }, [completionPercentage, tasks.length])

  return (
    <div>
      <div className="todo-container">
        <h1>To-do List📝</h1>

        <form action="#" onSubmit={handleAddTask}>
            <input type="text" placeholder='Enter a task' value={input} onChange={e => setInput(e.target.value)}/>
            <button type='submit'>Add Task</button>
            <button type='button' className='save-btn' onClick={handleSaveAll}>Save</button>
            <div className='completion-chart'>
                <div className='chart-header'>Completion</div>
                <div className='chart-bar'>
                    <div className='chart-fill' style={{ width: `${completionPercentage}%` }} />
                </div>
                <div className='chart-label'>{completionPercentage}% completed</div>
                <div className='pie-chart-wrapper'>
                    <div className='pie-chart' style={pieStyle}>
                        <div className='pie-center'>
                            <strong>{completionPercentage}%</strong>
                            <span>Done</span>
                        </div>
                    </div>
                    <div className='pie-legend'>
                        <span className='legend completed'>Completed {completionPercentage}%</span>
                        <span className='legend pending'>Pending {pendingPercentage}%</span>
                    </div>
                </div>
            </div>
            {saveStatus && <span className='save-status'>{saveStatus}</span>}
        </form>

        {showConfetti && (
            <div className='confetti-overlay'>
                <div className='confetti-message'>🎉 Congratulations! All tasks complete!</div>
                {Array.from({ length: 22 }).map((_, index) => (
                    <span
                        key={index}
                        className='confetti-piece'
                        style={{
                            left: `${Math.random() * 100}%`,
                            backgroundColor: ['#ff4d4f', '#ff7a45', '#fadb14', '#73d13d', '#40a9ff', '#9254de'][index % 6],
                            animationDelay: `${Math.random() * 0.5}s`
                        }}
                    />
                ))}
            </div>
        )}
        <ul className="todo-list">
            {
                tasks.map(task => (
                    <li key={task.id} className={task.completed ? 'completed' : ''}>
                        {editingId === task.id ? (
                            <>
                                <input
                                    type="text"
                                    value={editText}
                                    onChange={e => setEditText(e.target.value)}
                                    onKeyDown={e => {
                                        if(e.key === 'Enter') handleSave(task.id)
                                        if(e.key === 'Escape') handleCancel()
                                    }}
                                    autoFocus
                                />
                                <button className='save-btn' onClick={() => handleSave(task.id)}>
                                    <MdOutlineDataSaverOn />
                                </button>
                                <button className='cancel-btn' onClick={handleCancel}>
                                    <MdCancel />
                                </button>
                            </>
                        ) : (
                            <>
                                <span onClick={() => toggleComplete(task.id)}>{task.text}</span>
                                <button className='delete-btn' onClick={() => handleDelete(task.id)}>
                                    <RiDeleteBin5Fill />
                                </button>
                                <button className='edit-btn' onClick={() => handleEdit(task.id, task.text)}>
                                    <MdEditCalendar />
                                </button>
                                <button className='done-btn' onClick={() => handleSetCompleted(task.id, true)}>
                                    <MdCloudDone />
                                </button>
                                <button className='not-done-btn' onClick={() => handleSetCompleted(task.id, false)}>
                                    <MdPendingActions />
                                </button>
                            </>
                        )}
                        
                    </li>
                
                ))
            }
            
        </ul>

            
        </div>
    </div>
  )
}

export default TodoApp
