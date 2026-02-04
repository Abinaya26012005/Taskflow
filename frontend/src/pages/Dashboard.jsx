import React, { useCallback, useMemo, useState } from 'react'
import {
  ADD_BUTTON,
  HEADER,
  ICON_WRAPPER,
  STATS,
  STATS_GRID,
  VALUE_CLASS,
  WRAPPER,
  STAT_CARD,
  FILTER_LABELS,
  SELECT_CLASSES,
  FILTER_OPTIONS,
  TABS_WRAPPER,
  TAB_BASE,
  TAB_ACTIVE,
  TAB_INACTIVE,
  EMPTY_STATE
} from '../assets/dummy'
import {  Axis3DIcon, Calendar, CalendarIcon, Filter, HomeIcon, Plus } from 'lucide-react'
import { useOutletContext } from 'react-router-dom'
import axios from 'axios'
import TaskItem from '../components/TaskItem'
import TaskModel from '../components/TaskModal'

const Dashboard = () => {
  const { tasks = [] ,refreshTasks} = useOutletContext()
  const [showModal, setShowModal] = useState(false)
  const [filter, setFilter] = useState('all')
   const [selectedTask, setSelectTask] = useState(null)
const API_BASE = 'http://localhost:4000/api/tasks'



  /* ---------- STATS ---------- */
  const stats = useMemo(() => ({
    total: tasks.length,
    lowPriority: tasks.filter(t => t.priority?.toLowerCase() === 'low').length,
    mediumPriority: tasks.filter(t => t.priority?.toLowerCase() === 'medium').length,
    highPriority: tasks.filter(t => t.priority?.toLowerCase() === 'high').length,
    completed: tasks.filter(t => t.completed === true).length
  }), [tasks])

  /* ---------- FILTERED TASKS ---------- */
  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      if (!task.dueDate) return true

      const dueDate = new Date(task.dueDate)
      const today = new Date()
      const nextWeek = new Date()
      nextWeek.setDate(today.getDate() + 7)

      switch (filter) {
        case 'today':
          return dueDate.toDateString() === today.toDateString()

        case 'week':
          return dueDate >= today && dueDate <= nextWeek

        case 'high':
        case 'medium':
        case 'low':
          return task.priority?.toLowerCase() === filter

        default:
          return true
      }
    })
  }, [tasks, filter])

  const handleTaskSave=useCallback(async (taskData)=>{
    try{
      if(taskData.id) await axios.put(`${API_BASE}/${taskData.id}/gp`,taskData)
        refreshTasks()
      setShowModal(false)
      setSelectTask(null)

    }
    catch(error){
    console.error("Error saving tasks :",error)
    }
  },[refreshTasks])

  return (
    <div className={WRAPPER}>
      {/* ---------- HEADER ---------- */}
      <div className={HEADER}>
        <div className="min-w-0">
          <h1 className="text-xl md:text-3xl font-bold text-gray-800 flex items-center gap-2">
            <HomeIcon className="text-purple-500 w-5 h-5 md:w-6 md:h-6 shrink-0" />
            <span className="truncate">Task Overview</span>
          </h1>
          <p className="text-gray-500 text-sm mt-1 ml-7 truncate">
            Manage your tasks efficiently.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className={ADD_BUTTON}
        >
          <Plus size={18} />
          Add New Task
        </button>
      </div>

      {/* ---------- STATS GRID ---------- */}
      <div className={STATS_GRID}>
        {STATS.map(
          ({
            key,
            label,
            icon: Icon,
            iconColor,
            borderColor = 'border-purple-100',
            valueKey,
            textColor,
            gradient
          }) => (
            <div key={key} className={`${STAT_CARD} ${borderColor}`}>
              <div className="flex items-center gap-3">
                <div className={`${ICON_WRAPPER} ${iconColor}`}>
                  <Icon className="w-5 h-5" />
                </div>

                <div className="min-w-0">
                  <p
                    className={`${VALUE_CLASS} ${
                      gradient
                        ? 'bg-gradient-to-r from-fuchsia-500 to-purple-600 bg-clip-text text-transparent'
                        : textColor
                    }`}
                  >
                    {stats[valueKey]}
                  </p>
                  <p className="text-xs text-gray-500 truncate">
                    {label}
                  </p>
                </div>
              </div>
            </div>
          )
        )}
      </div>

      {/* ---------- FILTER SECTION ---------- */}
      <div className="mt-6 space-y-3">
        {/* FILTER TITLE */}
        <div className="flex items-center gap-2 min-w-0">
          <Filter className="w-5 h-5 text-purple-500 shrink-0" />
          <h2 className="text-base md:text-lg font-semibold text-gray-800 truncate">
            {FILTER_LABELS[filter]}
          </h2>
        </div>

        {/* MOBILE SELECT */}
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className={SELECT_CLASSES}
        >
          {FILTER_OPTIONS.map(opt => (
            <option key={opt} value={opt}>
              {opt.charAt(0).toUpperCase() + opt.slice(1)}
            </option>
          ))}
        </select>

        {/* DESKTOP TABS */}
        <div className={TABS_WRAPPER}>
          {FILTER_OPTIONS.map(opt => (
            <button
              key={opt}
              onClick={() => setFilter(opt)}
              className={`${TAB_BASE} ${
                filter === opt ? TAB_ACTIVE : TAB_INACTIVE
              }`}
            >
              {opt.charAt(0).toUpperCase() + opt.slice(1)}
            </button>
          ))}
        </div>


        <div className='space-y-4'>
          {filteredTasks.length === 0? (
            
             <div className={EMPTY_STATE.wrapper}>
  <div className="flex flex-col items-center justify-center text-center py-12 px-6">
    
    {/* Icon bubble */}
    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-purple-100">
      <CalendarIcon className="w-8 h-8 text-purple-600" />
    </div>

    {/* Title */}
    <h3 className="text-lg font-semibold text-gray-800 mb-2">
      No tasks found
    </h3>

    {/* Description */}
    <p className="text-sm text-gray-500 max-w-xs mb-6">
      {filter === 'all'
        ? 'Create your first task and start staying organized.'
        : 'No tasks match this filter. Try changing the filter.'}
    </p>

    {/* CTA */}
    <button
      onClick={() => setShowModal(true)}
      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-500 to-fuchsia-500 px-6 py-3 text-sm font-medium text-white shadow-md hover:opacity-90 transition"
    >
      <Plus size={16} />
      Add New Task
    </button>
  </div>
</div>

          ) :(
            filteredTasks.map(task=>(
              <TaskItem key={task.id }
              task={task}
              onRefresh={refreshTasks}
              showCompleteCheckbox
              onedit={()=>{setSelectTask(task);setShowModal(true)}}/>
            ))
          )}
        </div>

<div 
onClick={() =>setShowModal(true)}
className='hidden md:flex items-center justify-center p-4 border-2 border-dashed border-purple-200
rounded-xl hover:border-purple-400 bg-purple-50/50 cursor-pointer transition-colors'>
  <Plus className='w-5 h-5 text-purple-500 mr-2'/>
  <span className='text-gray-600 font-medium'> Add new Task</span>

</div>


      </div>

  
      {/* Render filteredTasks below if needed */}


      <TaskModel isOpen={showModal || !!selectedTask}
      onClose={() => {setShowModal(false);setSelectTask(null)}}
      taskToEdit={selectedTask}
      onSave={handleTaskSave} />
    </div>
  )
}

export default Dashboard
