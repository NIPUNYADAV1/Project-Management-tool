import React, { useState } from 'react';
import { Droppable } from '@hello-pangea/dnd';
import TaskCard from './TaskCard';

export default function KanbanColumn({ column, tasks, onOpen, onAddTask }) {
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState('');

  const submit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddTask(column, title);
    setTitle('');
    setAdding(false);
  };

  return (
    <div className="kanban-column">
      <div className="kanban-column-header">
        <h4>{column}</h4>
        <span className="pill">{tasks.length}</span>
      </div>
      <Droppable droppableId={column}>
        {(provided, snapshot) => (
          <div
            className={`kanban-column-body ${snapshot.isDraggingOver ? 'drag-over' : ''}`}
            ref={provided.innerRef}
            {...provided.droppableProps}
          >
            {tasks.map((task, index) => (
              <TaskCard key={task._id} task={task} index={index} onOpen={onOpen} />
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>

      {adding ? (
        <form className="add-task-form" onSubmit={submit}>
          <input
            autoFocus
            placeholder="Task title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={() => !title && setAdding(false)}
          />
          <button className="btn-primary" type="submit">
            Add
          </button>
        </form>
      ) : (
        <button className="btn-link add-task-btn" onClick={() => setAdding(true)}>
          + Add task
        </button>
      )}
    </div>
  );
}
