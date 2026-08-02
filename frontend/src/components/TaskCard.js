import React from 'react';
import { Draggable } from '@hello-pangea/dnd';

const priorityColor = {
  Low: '#4CAF50',
  Medium: '#FF9800',
  High: '#F44336',
  Urgent: '#9C27B0'
};

export default function TaskCard({ task, index, onOpen }) {
  return (
    <Draggable draggableId={task._id} index={index}>
      {(provided, snapshot) => (
        <div
          className={`task-card ${snapshot.isDragging ? 'dragging' : ''}`}
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={() => onOpen(task._id)}
        >
          <div className="task-card-top">
            <span
              className="priority-dot"
              style={{ background: priorityColor[task.priority] }}
              title={task.priority}
            />
            <span className="task-title">{task.title}</span>
          </div>
          {task.dueDate && (
            <div className="muted small">
              Due {new Date(task.dueDate).toLocaleDateString()}
            </div>
          )}
          <div className="task-card-bottom">
            <div className="assignee-avatars">
              {task.assignees?.slice(0, 3).map((a) => (
                <span
                  key={a._id}
                  className="avatar avatar-xs"
                  style={{ background: a.avatarColor }}
                  title={a.name}
                >
                  {a.name?.[0]?.toUpperCase()}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </Draggable>
  );
}
