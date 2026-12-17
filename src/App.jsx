
import { useEffect, useState } from 'react';
import './App.css';

const projectColors = ['#398779', '#8296a0', '#a18f70', '#8b9b83', '#71899b', '#9b806f'];
const projectCategories = ['Work', 'College', 'Personal', 'Other'];

const oldDemoProjects = ['Website Redesign', 'College Work', 'Personal Goals'];

function App() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [projects, setProjects] = useState(() => {
    const saved = JSON.parse(localStorage.getItem('taskflowProjects') || '[]');
    return saved.filter(project => !oldDemoProjects.includes(project.name));
  });

  const [tasks, setTasks] = useState(() => {
    const saved = JSON.parse(localStorage.getItem('taskflowTasks') || '[]');
    return saved.filter(task => !oldDemoProjects.includes(task.project));
  });

  const [theme, setTheme] = useState(() => localStorage.getItem('taskflowTheme') || 'light');
  const [activePage, setActivePage] = useState('Dashboard');
  const [search, setSearch] = useState('');
  const [selectedProjectCategory, setSelectedProjectCategory] = useState('All');
  const [selectedProjectName, setSelectedProjectName] = useState('');
  const [openCategories, setOpenCategories] = useState({});
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const [projectName, setProjectName] = useState('');
  const [projectDescription, setProjectDescription] = useState('');
  const [projectCategory, setProjectCategory] = useState('Work');

  const [taskForm, setTaskForm] = useState({
    title: '',
    project: '',
    category: 'Work',
    priority: 'Medium',
    status: 'To Do',
    dueDate: ''
  });

  useEffect(() => {
    localStorage.setItem('taskflowProjects', JSON.stringify(projects));
  }, [projects]);

  useEffect(() => {
    localStorage.setItem('taskflowTasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('taskflowTheme', theme);
  }, [theme]);

  const completedTasks = tasks.filter(task => task.status === 'Completed').length;
  const pendingTasks = tasks.length - completedTasks;
  const progress = tasks.length
    ? Math.round(completedTasks / tasks.length * 100)
    : 0;

  const filteredTasks = tasks.filter(task => {
    const matchesSearch =
      task.title.toLowerCase().includes(search.toLowerCase()) ||
      (task.project || '').toLowerCase().includes(search.toLowerCase());

    return matchesSearch &&
      (statusFilter === 'All' || task.status === statusFilter) &&
      (priorityFilter === 'All' || task.priority === priorityFilter) &&
      (categoryFilter === 'All' || task.category === categoryFilter) &&
      (activePage !== 'Completed' || task.status === 'Completed');
  });

  const filteredProjects = projects.filter(project =>
    (selectedProjectCategory === 'All' ||
      (project.category || 'Other') === selectedProjectCategory) &&
    (!selectedProjectName || project.name === selectedProjectName) &&
    project.name.toLowerCase().includes(search.toLowerCase())
  );

  const upcomingTasks = [...tasks]
    .filter(task => task.status !== 'Completed' && task.dueDate)
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

  function openNewTask() {
    setEditingTask(null);

    setTaskForm({
      title: '',
      project: projects[0]?.name || '',
      category: 'Work',
      priority: 'Medium',
      status: 'To Do',
      dueDate: ''
    });

    setShowTaskModal(true);
  }

  function openEditTask(task) {
    setEditingTask(task);
    setTaskForm({ ...task });
    setShowTaskModal(true);
  }

  function saveTask(event) {
    event.preventDefault();

    if (!taskForm.title.trim()) return;

    if (editingTask) {
      setTasks(tasks.map(task =>
        task.id === editingTask.id
          ? { ...taskForm, id: task.id }
          : task
      ));
    } else {
      setTasks([...tasks, {
        ...taskForm,
        id: Date.now()
      }]);
    }

    setShowTaskModal(false);
    setEditingTask(null);
  }

  function deleteTask(id) {
    if (window.confirm('Delete this task?')) {
      setTasks(tasks.filter(task => task.id !== id));
    }
  }

  function toggleTask(id) {
    setTasks(tasks.map(task =>
      task.id === id
        ? {
            ...task,
            status: task.status === 'Completed' ? 'To Do' : 'Completed'
          }
        : task
    ));
  }

  function updateTaskStatus(id, status) {
    setTasks(tasks.map(task =>
      task.id === id ? { ...task, status } : task
    ));
  }

  function addProject(event) {
    event.preventDefault();

    if (!projectName.trim()) return;

    const newProject = {
      id: Date.now(),
      name: projectName.trim(),
      description: projectDescription.trim(),
      category: projectCategory,
      color: projectColors[projects.length % projectColors.length]
    };

    setProjects([...projects, newProject]);

    setOpenCategories(previous => ({
      ...previous,
      [projectCategory]: true
    }));

    setProjectName('');
    setProjectDescription('');
    setProjectCategory('Work');
    setShowProjectModal(false);
  }

  function deleteProject(id) {
    const project = projects.find(item => item.id === id);

    if (tasks.some(task => task.project === project?.name)) {
      alert('This project has tasks. Delete or move those tasks first.');
      return;
    }

    if (window.confirm('Delete this project?')) {
      setProjects(projects.filter(item => item.id !== id));
      setSelectedProjectName('');
    }
  }

  function toggleCategory(category) {
    setOpenCategories(previous => ({
      ...previous,
      [category]: !previous[category]
    }));
  }

  function openProjectCategory(category) {
    setSelectedProjectCategory(category);
    setSelectedProjectName('');
    setSearch('');
    setActivePage('Projects');
  }

  function openProject(project) {
    setSelectedProjectCategory(project.category || 'Other');
    setSelectedProjectName(project.name);
    setSearch('');
    setActivePage('Projects');
  }

  function showAllProjects() {
    setSelectedProjectCategory('All');
    setSelectedProjectName('');
    setSearch('');
    setActivePage('Projects');
  }

  function openNewProject(category = 'Work') {
    setProjectName('');
    setProjectDescription('');
    setProjectCategory(category);
    setShowProjectModal(true);
  }

  return (
    <div className={`app-shell ${theme === 'dark' ? 'dark' : ''}`}>

      <aside className={`sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>

  <div className="brand">
    <div className="brand-icon">&#10003;</div>
    <span className="brand-name">TaskFlow</span>

    <button
      className="sidebar-toggle"
      onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
      title={sidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
      aria-label={sidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
    >
      {sidebarCollapsed ? <>&#9776;</> : <>&#171;</>}
   </button>
  </div>

  <div className="sidebar-label">MENU</div>

  <nav className="navigation">
    {['Dashboard', 'My Tasks', 'Projects', 'Calendar', 'Completed'].map(page => (
      <button
        key={page}
        className={`nav-item ${activePage === page ? 'active' : ''}`}
        onClick={() => {
          setActivePage(page);
          setSearch('');

          if (page === 'Projects') {
            setSelectedProjectCategory('All');
            setSelectedProjectName('');
          }
        }}
        title={sidebarCollapsed ? page : ''}
      >
        <span className="nav-icon">
          {page === 'Dashboard' ? <>&#9635;</> :
            page === 'My Tasks' ? <>&#9776;</> :
            page === 'Projects' ? <>&#9632;</> :
            page === 'Calendar' ? <>&#128197;</> :
            <>&#10003;</>}
        </span>

        <span className="nav-text">{page}</span>

        {page === 'My Tasks' && (
          <small>{pendingTasks}</small>
        )}
      </button>
    ))}
  </nav>

  <div className="sidebar-project-heading">
    <span>MY PROJECTS</span>
    <button onClick={() => openNewProject()}>+</button>
  </div>

  <div className="sidebar-projects">
    {projectCategories.map(category => {
      const categoryProjects = projects.filter(project =>
        (project.category || 'Other') === category
      );

      return (
        <div className="project-category-group" key={category}>
          <button
            className={`sidebar-project category-button ${
              selectedProjectCategory === category &&
              activePage === 'Projects' ? 'active' : ''
            }`}
            onClick={() => toggleCategory(category)}
          >
            <span className="category-arrow">
              {openCategories[category]
                ? <>&#9662;</>
                : <>&#9656;</>}
            </span>

            <span className={`category-dot ${category.toLowerCase()}`}></span>
            <span className="category-name">{category}</span>
            <small>{categoryProjects.length}</small>
          </button>

          {openCategories[category] && categoryProjects.length > 0 && (
            <div className="nested-projects">
              {categoryProjects.map(project => (
                <button
                  key={project.id}
                  className={`nested-project ${
                    selectedProjectName === project.name &&
                    activePage === 'Projects' ? 'active' : ''
                  }`}
                  onClick={() => openProject(project)}
                  title={project.name}
                >
                  <span style={{ background: project.color }}></span>
                  <span>{project.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      );
    })}
  </div>

  <div className="sidebar-bottom">
    <button
      className="theme-button"
      onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
      title={theme === 'light' ? 'Dark Mode' : 'Light Mode'}
    >
      <span className="theme-icon">
        {theme === 'light' ? <>&#9790;</> : <>&#9788;</>}
      </span>
      <span className="theme-text">
        {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
      </span>
    </button>
  </div>

</aside>

      <main className="main-area">

        <header className="topbar">
          <div>
            <h2>{activePage}</h2>
            <p>Manage your work and stay organised.</p>
          </div>

          <div className="topbar-actions">
            <input
              className="search-input"
              placeholder="Search tasks or projects..."
              value={search}
              onChange={event => setSearch(event.target.value)}
            />

            <button className="primary-button" onClick={openNewTask}>
              + Add Task
            </button>
          </div>
        </header>

        <div className="page-content">

          {activePage === 'Dashboard' && (
            <>
              <div className="welcome-section">
                <div>
                  <h1>Your Workspace</h1>
                  <p>Plan, organise and keep track of everything that matters to you.</p>
                </div>

                <button
                  className="primary-button"
                  onClick={() => openNewProject()}
                >
                  + New Project
                </button>
              </div>

              <div className="stats-grid">
                <StatCard
                  title="Total Tasks"
                  value={tasks.length}
                  symbol={<>&#9776;</>}
                />

                <StatCard
                  title="Completed"
                  value={completedTasks}
                  symbol={<>&#10003;</>}
                />

                <StatCard
                  title="Pending"
                  value={pendingTasks}
                  symbol={<>&#9202;</>}
                />

                <StatCard
                  title="Projects"
                  value={projects.length}
                  symbol={<>&#9632;</>}
                />
              </div>

              <div className="dashboard-grid">

                <section className="panel progress-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Overall Progress</h3>
                      <p>Your task completion overview</p>
                    </div>
                  </div>

                  <div className="progress-content">
                    <div
                      className="progress-ring"
                      style={{ '--progress': `${progress}%` }}
                    >
                      <div>
                        <strong>{progress}%</strong>
                        <span>Completed</span>
                      </div>
                    </div>

                    <div className="progress-details">
                      <p>
                        <span className="legend-dot completed-dot"></span>
                        Completed <strong>{completedTasks}</strong>
                      </p>

                      <p>
                        <span className="legend-dot pending-dot"></span>
                        Pending <strong>{pendingTasks}</strong>
                      </p>
                    </div>
                  </div>
                </section>

                <section className="panel">
                  <div className="panel-heading">
                    <div>
                      <h3>My Projects</h3>
                      <p>Keep your activities organised.</p>
                    </div>

                    <button className="text-button" onClick={showAllProjects}>
                      View all
                    </button>
                  </div>

                  {projects.length === 0 ? (
                    <EmptyState
                      icon={<>&#9632;</>}
                      title="Your workspace is ready"
                      message="Create a project to organise your activities."
                      action="Create Project"
                      onClick={() => openNewProject()}
                    />
                  ) : (
                    <div className="project-list">
                      {projects.slice(0, 4).map(project => {
                        const items = tasks.filter(task =>
                          task.project === project.name
                        );

                        const done = items.filter(task =>
                          task.status === 'Completed'
                        ).length;

                        const percent = items.length
                          ? Math.round(done / items.length * 100)
                          : 0;

                        return (
                          <div className="project-progress-item" key={project.id}>
                            <div className="project-item-top">
                              <span
                                className="project-color-dot"
                                style={{ background: project.color }}
                              ></span>

                              <strong>{project.name}</strong>
                              <span>{percent}%</span>
                            </div>

                            <div className="progress-track">
                              <div
                                style={{
                                  width: `${percent}%`,
                                  background: project.color
                                }}
                              ></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>

              </div>

              <TaskSection
                tasks={filteredTasks.slice(0, 5)}
                onEdit={openEditTask}
                onDelete={deleteTask}
                onToggle={toggleTask}
                onStatus={updateTaskStatus}
                onViewAll={() => setActivePage('My Tasks')}
              />
            </>
          )}

          {activePage === 'My Tasks' && (
            <TaskSection
              tasks={filteredTasks}
              onEdit={openEditTask}
              onDelete={deleteTask}
              onToggle={toggleTask}
              onStatus={updateTaskStatus}
              filters={{
                statusFilter, setStatusFilter,
                priorityFilter, setPriorityFilter,
                categoryFilter, setCategoryFilter
              }}
            />
          )}

          {activePage === 'Completed' && (
            <TaskSection
              tasks={filteredTasks}
              onEdit={openEditTask}
              onDelete={deleteTask}
              onToggle={toggleTask}
              onStatus={updateTaskStatus}
            />
          )}

          {activePage === 'Calendar' && (
            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h3>Upcoming Deadlines</h3>
                  <p>Tasks arranged by due date</p>
                </div>
              </div>

              {upcomingTasks.length === 0 ? (
                <EmptyState
                  icon={<>&#128197;</>}
                  title="No upcoming deadlines"
                  message="Tasks with due dates will appear here."
                />
              ) : (
                <div className="task-list">
                  {upcomingTasks.map(task => (
                    <TaskRow
                      key={task.id}
                      task={task}
                      onEdit={openEditTask}
                      onDelete={deleteTask}
                      onToggle={toggleTask}
                      onStatus={updateTaskStatus}
                    />
                  ))}
                </div>
              )}
            </section>
          )}

          {activePage === 'Projects' && (
            <section className="projects-page">

              <div className="section-heading">
                <div>
                  <h3>
                    {selectedProjectName
                      ? selectedProjectName
                      : selectedProjectCategory === 'All'
                        ? 'All Projects'
                        : `${selectedProjectCategory} Projects`}
                  </h3>

                  <p>View and manage your projects.</p>
                </div>

                <button
                  className="primary-button"
                  onClick={() => openNewProject(
                    selectedProjectCategory === 'All'
                      ? 'Work'
                      : selectedProjectCategory
                  )}
                >
                  + New Project
                </button>
              </div>

              <div className="project-category-filters">
                <button
                  className={selectedProjectCategory === 'All' ? 'active' : ''}
                  onClick={() => {
                    setSelectedProjectCategory('All');
                    setSelectedProjectName('');
                  }}
                >
                  All
                </button>

                {projectCategories.map(category => (
                  <button
                    key={category}
                    className={selectedProjectCategory === category ? 'active' : ''}
                    onClick={() => {
                      setSelectedProjectCategory(category);
                      setSelectedProjectName('');
                    }}
                  >
                    {category}
                  </button>
                ))}
              </div>

              {filteredProjects.length === 0 ? (
                <div className="panel">
                  <EmptyState
                    icon={<>&#9632;</>}
                    title="No projects found"
                    message="Create a project to organise your activities."
                    action="Create New Project"
                    onClick={() => openNewProject(
                      selectedProjectCategory === 'All'
                        ? 'Work'
                        : selectedProjectCategory
                    )}
                  />
                </div>
              ) : (
                <div className="project-cards">
                  {filteredProjects.map(project => {
                    const items = tasks.filter(task =>
                      task.project === project.name
                    );

                    const done = items.filter(task =>
                      task.status === 'Completed'
                    ).length;

                    const percent = items.length
                      ? Math.round(done / items.length * 100)
                      : 0;

                    return (
                      <div className="project-card" key={project.id}>
                        <div className="project-card-top">
                          <span
                            className="project-color-dot"
                            style={{ background: project.color }}
                          ></span>

                          <button
                            className="delete-icon"
                            onClick={() => deleteProject(project.id)}
                          >
                            &#10005;
                          </button>
                        </div>

                        <h3>{project.name}</h3>
                        <p>{project.description || 'No description added.'}</p>

                        <div className="project-card-meta">
                          <span>{project.category || 'Other'}</span>
                          <strong>{percent}%</strong>
                        </div>

                        <div className="progress-track">
                          <div
                            style={{
                              width: `${percent}%`,
                              background: project.color
                            }}
                          ></div>
                        </div>

                        <span className="project-task-count">
                          {items.length} tasks
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

            </section>
          )}

        </div>
      </main>

      {showTaskModal && (
        <div className="modal-overlay">
          <form className="modal" onSubmit={saveTask}>

            <div className="modal-heading">
              <div>
                <h2>{editingTask ? 'Edit Task' : 'Create New Task'}</h2>
                <p>Enter the details for your task.</p>
              </div>

              <button
                type="button"
                className="close-button"
                onClick={() => setShowTaskModal(false)}
              >
                &#10005;
              </button>
            </div>

            <label>Task Name</label>
            <input
              required
              value={taskForm.title}
              onChange={event => setTaskForm({
                ...taskForm,
                title: event.target.value
              })}
              placeholder="Enter task name"
            />

            <label>Project</label>
            <select
              value={taskForm.project}
              onChange={event => setTaskForm({
                ...taskForm,
                project: event.target.value
              })}
            >
              <option value="">No Project</option>
              {projects.map(project => (
                <option key={project.id} value={project.name}>
                  {project.name}
                </option>
              ))}
            </select>

            <div className="form-row">
              <div>
                <label>Category</label>
                <select
                  value={taskForm.category}
                  onChange={event => setTaskForm({
                    ...taskForm,
                    category: event.target.value
                  })}
                >
                  {projectCategories.map(category => (
                    <option key={category}>{category}</option>
                  ))}
                </select>
              </div>

              <div>
                <label>Priority</label>
                <select
                  value={taskForm.priority}
                  onChange={event => setTaskForm({
                    ...taskForm,
                    priority: event.target.value
                  })}
                >
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div>
                <label>Status</label>
                <select
                  value={taskForm.status}
                  onChange={event => setTaskForm({
                    ...taskForm,
                    status: event.target.value
                  })}
                >
                  <option>To Do</option>
                  <option>In Progress</option>
                  <option>Completed</option>
                </select>
              </div>

              <div>
                <label>Due Date</label>
                <input
                  type="date"
                  value={taskForm.dueDate}
                  onChange={event => setTaskForm({
                    ...taskForm,
                    dueDate: event.target.value
                  })}
                />
              </div>
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={() => setShowTaskModal(false)}
              >
                Cancel
              </button>

              <button type="submit" className="primary-button">
                {editingTask ? 'Save Changes' : 'Create Task'}
              </button>
            </div>

          </form>
        </div>
      )}

      {showProjectModal && (
        <div className="modal-overlay">
          <form className="modal" onSubmit={addProject}>

            <div className="modal-heading">
              <div>
                <h2>Create New Project</h2>
                <p>Add a project to organise your activities.</p>
              </div>

              <button
                type="button"
                className="close-button"
                onClick={() => setShowProjectModal(false)}
              >
                &#10005;
              </button>
            </div>

            <label>Project Name</label>
            <input
              required
              value={projectName}
              onChange={event => setProjectName(event.target.value)}
              placeholder="Enter project name"
            />

            <label>Category</label>
            <select
              value={projectCategory}
              onChange={event => setProjectCategory(event.target.value)}
            >
              {projectCategories.map(category => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <label>Description</label>
            <textarea
              value={projectDescription}
              onChange={event => setProjectDescription(event.target.value)}
              placeholder="Write a short description"
              rows="3"
            ></textarea>

            <div className="modal-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={() => setShowProjectModal(false)}
              >
                Cancel
              </button>

              <button type="submit" className="primary-button">
                Create Project
              </button>
            </div>

          </form>
        </div>
      )}

    </div>
  );
}

function EmptyState({ icon, title, message, action, onClick }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{message}</p>
      {action && (
        <button className="primary-button" onClick={onClick}>
          {action}
        </button>
      )}
    </div>
  );
}

function StatCard({ title, value, symbol }) {
  return (
    <div className="stat-card">
      <div className="stat-card-top">
        <span>{title}</span>
        <span className="stat-icon">{symbol}</span>
      </div>
      <h2>{value}</h2>
    </div>
  );
}

function TaskSection({
  tasks,
  onEdit,
  onDelete,
  onToggle,
  onStatus,
  onViewAll,
  filters
}) {
  return (
    <section className="panel task-panel">

      <div className="panel-heading">
        <div>
          <h3>Tasks</h3>
          <p>View and manage your tasks</p>
        </div>

        {onViewAll && (
          <button className="text-button" onClick={onViewAll}>
            View all
          </button>
        )}
      </div>

      {filters && (
        <div className="filter-row">
          <select
            value={filters.statusFilter}
            onChange={event => filters.setStatusFilter(event.target.value)}
          >
            <option>All</option>
            <option>To Do</option>
            <option>In Progress</option>
            <option>Completed</option>
          </select>

          <select
            value={filters.priorityFilter}
            onChange={event => filters.setPriorityFilter(event.target.value)}
          >
            <option>All</option>
            <option>High</option>
            <option>Medium</option>
            <option>Low</option>
          </select>

          <select
            value={filters.categoryFilter}
            onChange={event => filters.setCategoryFilter(event.target.value)}
          >
            <option>All</option>
            <option>Work</option>
            <option>College</option>
            <option>Personal</option>
            <option>Other</option>
          </select>
        </div>
      )}

      {tasks.length === 0 ? (
        <EmptyState
          icon={<>&#10003;</>}
          title="No tasks yet"
          message="Your tasks will appear here after you create them."
        />
      ) : (
        <div className="task-list">
          {tasks.map(task => (
            <TaskRow
              key={task.id}
              task={task}
              onEdit={onEdit}
              onDelete={onDelete}
              onToggle={onToggle}
              onStatus={onStatus}
            />
          ))}
        </div>
      )}

    </section>
  );
}

function TaskRow({ task, onEdit, onDelete, onToggle, onStatus }) {
  return (
    <div className="task-row">

      <button
        className={`task-check ${task.status === 'Completed' ? 'checked' : ''}`}
        onClick={() => onToggle(task.id)}
      >
        {task.status === 'Completed' ? <>&#10003;</> : null}
      </button>

      <div className="task-info">
        <strong className={task.status === 'Completed' ? 'task-done' : ''}>
          {task.title}
        </strong>

        <span>
          {task.project || 'No Project'} &bull; {task.category}
        </span>
      </div>

      <span className={`priority-badge ${task.priority.toLowerCase()}`}>
        {task.priority}
      </span>

      <select
        className={`status-select ${task.status.toLowerCase().replace(' ', '-')}`}
        value={task.status}
        onChange={event => onStatus(task.id, event.target.value)}
      >
        <option>To Do</option>
        <option>In Progress</option>
        <option>Completed</option>
      </select>

      <span className="task-date">
        {task.dueDate || 'No date'}
      </span>

      <div className="task-actions">
        <button onClick={() => onEdit(task)} title="Edit">
          &#9998;
        </button>

        <button onClick={() => onDelete(task.id)} title="Delete">
          &#10005;
        </button>
      </div>

    </div>
  );
}

export default App;
