import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { DragDropContext } from '@hello-pangea/dnd';
import api from '../api/axios';
import KanbanColumn from '../components/KanbanColumn';
import TaskModal from '../components/TaskModal';

export default function ProjectBoard() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [openTaskId, setOpenTaskId] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [showMemberPicker, setShowMemberPicker] = useState(false);

  const load = async () => {
    const [projRes, taskRes] = await Promise.all([
      api.get(`/projects/${id}`),
      api.get(`/tasks/project/${id}`)
    ]);
    setProject(projRes.data);
    setTasks(taskRes.data);
  };

  useEffect(() => {
    load();
    api.get('/auth/users').then((res) => setAllUsers(res.data));
    // eslint-disable-next-line
  }, [id]);

  if (!project) return <div className="center-msg">Loading board...</div>;

  const columns = project.columns;

  const tasksForColumn = (col) =>
    tasks.filter((t) => t.status === col).sort((a, b) => a.order - b.order);

  const onDragEnd = async (result) => {
    const { source, destination, draggableId } = result;
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index)
      return;

    const sourceCol = source.droppableId;
    const destCol = destination.droppableId;

    let newTasks = [...tasks];
    const moved = newTasks.find((t) => t._id === draggableId);
    moved.status = destCol;

    const sourceList = tasksForColumn(sourceCol).filter((t) => t._id !== draggableId);
    const destList = tasksForColumn(destCol).filter((t) => t._id !== draggableId);
    destList.splice(destination.index, 0, moved);

    const updates = [];
    sourceList.forEach((t, idx) => {
      t.order = idx;
      updates.push({ id: t._id, status: sourceCol, order: idx });
    });
    destList.forEach((t, idx) => {
      t.order = idx;
      updates.push({ id: t._id, status: destCol, order: idx });
    });

    newTasks = newTasks.map((t) => {
      const u = updates.find((x) => x.id === t._id);
      if (u) return { ...t, status: u.status, order: u.order };
      return t;
    });

    setTasks(newTasks);
    await api.put('/tasks/reorder/bulk', { updates });
  };

  const addTask = async (status, title) => {
    const res = await api.post('/tasks', { title, project: id, status });
    setTasks([...tasks, res.data]);
  };

  const addMember = async (userId) => {
    const res = await api.post(`/projects/${id}/members`, { userId });
    setProject({ ...project, members: res.data.members });
    setShowMemberPicker(false);
  };

  return (
    <div className="board-page">
      <div className="board-header">
        <div>
          <h1>{project.name}</h1>
          <p className="muted">{project.description}</p>
        </div>
        <div className="board-header-actions">
          <div className="assignee-avatars">
            {project.members.map((m) => (
              <span
                key={m._id}
                className="avatar avatar-sm"
                style={{ background: m.avatarColor }}
                title={m.name}
              >
                {m.name?.[0]?.toUpperCase()}
              </span>
            ))}
            <button className="btn-icon" onClick={() => setShowMemberPicker(!showMemberPicker)}>
              +
            </button>
          </div>
          <Link className="btn-secondary" to={`/projects/${id}/analytics`}>
            📊 Analytics
          </Link>
        </div>
      </div>

      {showMemberPicker && (
        <div className="member-picker">
          {allUsers
            .filter((u) => !project.members.some((m) => m._id === u._id))
            .map((u) => (
              <button key={u._id} className="chip" onClick={() => addMember(u._id)}>
                + {u.name}
              </button>
            ))}
        </div>
      )}

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="kanban-board">
          {columns.map((col) => (
            <KanbanColumn
              key={col}
              column={col}
              tasks={tasksForColumn(col)}
              onOpen={setOpenTaskId}
              onAddTask={addTask}
            />
          ))}
        </div>
      </DragDropContext>

      {openTaskId && (
        <TaskModal
          taskId={openTaskId}
          projectMembers={project.members}
          onClose={() => setOpenTaskId(null)}
          onUpdated={(updated) =>
            setTasks(tasks.map((t) => (t._id === updated._id ? { ...t, ...updated } : t)))
          }
          onDeleted={(id) => setTasks(tasks.filter((t) => t._id !== id))}
        />
      )}
    </div>
  );
}
