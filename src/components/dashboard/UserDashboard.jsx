import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../contexts/AuthContext';
import { tasksAPI, usersAPI } from '../../services/api';

const UserDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const [tasks, setTasks] = useState([]);
  const [assignedTasks, setAssignedTasks] = useState([]);
  const [createdTasks, setCreatedTasks] = useState([]);
  const [completedTasks, setCompletedTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [activeTab, setActiveTab] = useState('assigned');
  const [error, setError] = useState('');
  const [loadingTaskId, setLoadingTaskId] = useState(null);

  // Estados para el selector de fecha y hora
  const [showCalendar, setShowCalendar] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedTime, setSelectedTime] = useState({
    hours: '12',
    minutes: '00',
    period: 'AM'
  });

  // Estados para el modo calendario
  const [calendarViewDate, setCalendarViewDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [showDateTasksModal, setShowDateTasksModal] = useState(false);
  const [showTaskDetailModal, setShowTaskDetailModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [dateTasks, setDateTasks] = useState([]);

  const [formData, setFormData] = useState({
    Titulo: '',
    Descripcion: '',
    FechaVencimiento: '',
    AsignadoID: ''
  });

  useEffect(() => {
    loadTasks();
    loadUsers();
  }, []);

  // Funciones para el calendario
  const formatDate = (date) => {
    if (!date) return '';
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  // Función para obtener tareas por fecha
  const getTasksByDate = (date) => {
    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);

    const allTasks = [...assignedTasks, ...createdTasks, ...completedTasks];

    return allTasks.filter(task => {
      if (!task.FechaVencimiento) return false;

      const taskDate = new Date(task.FechaVencimiento);
      taskDate.setHours(0, 0, 0, 0);

      return taskDate.getTime() === targetDate.getTime();
    });
  };

  // Función para manejar clic en día del calendario
  const handleCalendarDayClick = (date) => {
    const tasksForDate = getTasksByDate(date);
    setSelectedDate(date);
    setDateTasks(tasksForDate);
    setShowDateTasksModal(true);
  };

  // Función para manejar clic en tarea en el modal
  const handleTaskClick = (task) => {
    setSelectedTask(task);
    setShowDateTasksModal(false);
    setShowTaskDetailModal(true);
  };

  // Función para cerrar modales
  const closeModals = () => {
    setShowDateTasksModal(false);
    setShowTaskDetailModal(false);
    setSelectedTask(null);
    setSelectedDate(null);
  };

  // Función para obtener clases CSS según el estado de la tarea
  const getTaskStatusClass = (task) => {
    if (task.EstadoID === 3 || task.NombreEstado === 'Completado') {
      return 'bg-green-100 text-green-800';
    } else if (task.EstadoID === 2 || task.NombreEstado === 'En Progreso') {
      return 'bg-yellow-100 text-yellow-800';
    } else {
      return 'bg-gray-100 text-gray-800';
    }
  };

  // Función para generar días del calendario mensual
  const generateCalendarDays = (date = new Date()) => {
    const year = date.getFullYear();
    const month = date.getMonth();

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    const firstDayOfWeek = firstDay.getDay();

    const days = [];

    // Días del mes anterior
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      days.push({
        date: new Date(year, month - 1, prevMonthLastDay - i),
        isCurrentMonth: false,
        hasTasks: getTasksByDate(new Date(year, month - 1, prevMonthLastDay - i)).length > 0
      });
    }

    // Días del mes actual
    for (let i = 1; i <= lastDay.getDate(); i++) {
      const currentDate = new Date(year, month, i);
      days.push({
        date: currentDate,
        isCurrentMonth: true,
        hasTasks: getTasksByDate(currentDate).length > 0
      });
    }

    // Días del mes siguiente
    const totalCells = 42;
    const nextMonthDays = totalCells - days.length;
    for (let i = 1; i <= nextMonthDays; i++) {
      days.push({
        date: new Date(year, month + 1, i),
        isCurrentMonth: false,
        hasTasks: getTasksByDate(new Date(year, month + 1, i)).length > 0
      });
    }

    return days;
  };

  // Navegación del calendario
  const changeCalendarMonth = (increment) => {
    setCalendarViewDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() + increment);
      return newDate;
    });
  };

  const getMonthName = (date) => {
    const months = [
      'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
      'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'
    ];
    return months[date.getMonth()];
  };

  // const generateCalendarDays = () => {
  //   const year = currentMonth.getFullYear();
  //   const month = currentMonth.getMonth();

  //   const firstDay = new Date(year, month, 1);
  //   const lastDay = new Date(year, month + 1, 0);
  //   const prevMonthLastDay = new Date(year, month, 0).getDate();
  //   const firstDayOfWeek = firstDay.getDay();

  //   const days = [];

  //   for (let i = firstDayOfWeek - 1; i >= 0; i--) {
  //     days.push({
  //       date: new Date(year, month - 1, prevMonthLastDay - i),
  //       isCurrentMonth: false
  //     });
  //   }

  //   for (let i = 1; i <= lastDay.getDate(); i++) {
  //     days.push({
  //       date: new Date(year, month, i),
  //       isCurrentMonth: true
  //     });
  //   }

  //   const totalCells = 42;
  //   const nextMonthDays = totalCells - days.length;
  //   for (let i = 1; i <= nextMonthDays; i++) {
  //     days.push({
  //       date: new Date(year, month + 1, i),
  //       isCurrentMonth: false
  //     });
  //   }

  //   return days;
  // };

  const formatDateForBackend = (date) => {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');

    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  const handleDayClick = (day) => {
    const hours24 = selectedTime.period === 'PM' && selectedTime.hours !== '12'
      ? parseInt(selectedTime.hours) + 12
      : selectedTime.period === 'AM' && selectedTime.hours === '12'
        ? 0
        : parseInt(selectedTime.hours);

    const minutes = parseInt(selectedTime.minutes || 0);

    const newDate = new Date(day.date);
    newDate.setHours(hours24, minutes, 0, 0);

    const isoString = formatDateForBackend(newDate);
    setFormData({ ...formData, FechaVencimiento: isoString });

    setCurrentMonth(new Date(day.date));
    setShowCalendar(false);
  };

  const changeMonth = (increment) => {
    setCurrentMonth(prev => {
      const newMonth = new Date(prev);
      newMonth.setMonth(prev.getMonth() + increment);
      return newMonth;
    });
  };

  const setToday = () => {
    const now = new Date();
    const isoString = formatDateForBackend(now);
    setFormData({ ...formData, FechaVencimiento: isoString });

    let h = now.getHours();
    const p = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;

    setSelectedTime({
      hours: h.toString().padStart(2, '0'),
      minutes: now.getMinutes().toString().padStart(2, '0'),
      period: p
    });

    setCurrentMonth(now);
    setShowCalendar(false);
  };

  const handleTimeChange = (field, value) => {
    const newTime = { ...selectedTime, [field]: value };
    setSelectedTime(newTime);

    if (formData.FechaVencimiento) {
      const currentDate = new Date(formData.FechaVencimiento);

      let hours24;
      if (field === 'hours') {
        hours24 = newTime.period === 'PM' && value !== '12'
          ? parseInt(value) + 12
          : newTime.period === 'AM' && value === '12'
            ? 0
            : parseInt(value);
      } else if (field === 'period') {
        hours24 = value === 'PM' && newTime.hours !== '12'
          ? parseInt(newTime.hours) + 12
          : value === 'AM' && newTime.hours === '12'
            ? 0
            : parseInt(newTime.hours);
      } else {
        hours24 = currentDate.getHours();
      }

      const minutes = field === 'minutes' ? parseInt(value || 0) : parseInt(newTime.minutes || 0);

      const newDate = new Date(currentDate);
      newDate.setHours(hours24, minutes, 0, 0);

      const isoString = formatDateForBackend(newDate);
      setFormData({ ...formData, FechaVencimiento: isoString });
    }
  };

  const isToday = (date) => {
    const today = new Date();
    return date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear();
  };

  const isSelected = (date) => {
    if (!formData.FechaVencimiento) return false;
    const selectedDate = new Date(formData.FechaVencimiento);
    return date.getDate() === selectedDate.getDate() &&
      date.getMonth() === selectedDate.getMonth() &&
      date.getFullYear() === selectedDate.getFullYear();
  };

  // FUNCIONES PARA MANEJAR ESTADOS DE TAREAS
  const handleStartTask = async (taskId) => {
    setLoadingTaskId(taskId);
    try {
      await tasksAPI.update(taskId, { EstadoID: 2 });
      await loadTasks();
    } catch (error) {
      console.error('Error al empezar tarea:', error);
      setError('Error al empezar la tarea');
    } finally {
      setLoadingTaskId(null);
    }
  };

  const handleFinishTask = async (taskId) => {
    setLoadingTaskId(taskId);
    try {
      await tasksAPI.update(taskId, { EstadoID: 3 });
      await loadTasks();
    } catch (error) {
      console.error('Error al finalizar tarea:', error);
      setError('Error al finalizar la tarea');
    } finally {
      setLoadingTaskId(null);
    }
  };

  // NUEVA FUNCIÓN: Restablecer tarea completada
  const handleRestoreTask = async (taskId) => {
    setLoadingTaskId(taskId);
    try {
      await tasksAPI.update(taskId, { EstadoID: 1 });
      await loadTasks();
    } catch (error) {
      console.error('Error al restablecer tarea:', error);
      setError('Error al restablecer la tarea');
    } finally {
      setLoadingTaskId(null);
    }
  };

  // Función para verificar si una tarea puede ser empezada
  const canStartTask = (task) => {
    return task.EstadoID === 1 || task.estado?.nombre === 'Pendiente';
  };

  // Función para verificar si una tarea puede ser finalizada
  const canFinishTask = (task) => {
    return task.EstadoID === 2 || task.estado?.nombre === 'En Progreso';
  };

  // Función para verificar si una tarea está completada
  const isCompletedTask = (task) => {
    return task.EstadoID === 3 || task.estado?.nombre === 'Completado';
  };

  const loadTasks = async () => {
    try {
      const [assignedResponse, createdResponse, finishedResponse] = await Promise.all([
        tasksAPI.getAssigned(),
        tasksAPI.getCreated(),
        tasksAPI.getFinished()
      ]);

      setAssignedTasks(assignedResponse.data);
      setCreatedTasks(createdResponse.data);

      const completed = finishedResponse.data;
      setCompletedTasks(completed);

      if (activeTab === 'assigned') {
        setTasks(assignedResponse.data);
      } else if (activeTab === 'created') {
        setTasks(createdResponse.data);
      } else if (activeTab === 'completed') {
        setTasks(completed);
      } else if (activeTab === 'calendar') {
        // Para el modo calendario, no necesitamos setear tasks
      }
    } catch (error) {
      console.error('Error loading tasks:', error);
    }
  };

  const loadUsers = async () => {
    try {
      setError('');
      const response = await usersAPI.getAll();

      let usersData = [];

      if (response.data && response.data.success && Array.isArray(response.data.data)) {
        usersData = response.data.data;
      } else if (Array.isArray(response.data)) {
        usersData = response.data;
      }

      setUsers(usersData);
    } catch (error) {
      console.error('Error loading users:', error);
      setError('Error al cargar los usuarios');
      setUsers([]);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (tab === 'assigned') {
      setTasks(assignedTasks);
    } else if (tab === 'created') {
      setTasks(createdTasks);
    } else if (tab === 'completed') {
      setTasks(completedTasks);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingTask) {
        await tasksAPI.update(editingTask.TareaID, formData);
      } else {
        await tasksAPI.create(formData);
      }
      setShowModal(false);
      setEditingTask(null);
      resetForm();
      loadTasks();
    } catch (error) {
      console.error('Error saving task:', error);
      setError('Error al guardar la tarea');
    }
  };

  const resetForm = () => {
    setFormData({
      Titulo: '',
      Descripcion: '',
      FechaVencimiento: '',
      AsignadoID: '',
    });
    setSelectedTime({
      hours: '12',
      minutes: '00',
      period: 'AM'
    });
    setShowCalendar(false);
  };

  // FUNCIÓN PARA EDITAR TAREAS
  const handleEdit = (task) => {
    setEditingTask(task);

    // Parsear la fecha existente para el selector
    let initialDate = '';
    let initialHours = '12';
    let initialMinutes = '00';
    let initialPeriod = 'AM';

    if (task.FechaVencimiento) {
      const date = new Date(task.FechaVencimiento);
      initialDate = formatDateForBackend(date);

      let h = date.getHours();
      initialPeriod = h >= 12 ? 'PM' : 'AM';
      h = h % 12 || 12;
      initialHours = h.toString().padStart(2, '0');
      initialMinutes = date.getMinutes().toString().padStart(2, '0');
    }

    setFormData({
      Titulo: task.Titulo || '',
      Descripcion: task.Descripcion || '',
      FechaVencimiento: initialDate,
      AsignadoID: task.AsignadoID || '',
    });

    setSelectedTime({
      hours: initialHours,
      minutes: initialMinutes,
      period: initialPeriod
    });

    setShowModal(true);
  };

  // Función para verificar si el usuario puede editar la tarea
  const canEdit = (task) => {
    const userId = user?.id;
    const creatorId = task.CreadorID;
    const assignedId = task.AsignadoID;

    // Convertir a número para comparación estricta
    const numUserId = Number(userId);
    const numCreatorId = Number(creatorId);
    const numAssignedId = Number(assignedId);

    // Si el usuario es Administrador, puede editar cualquier tarea
    if (user?.rol === 'Administrador') {
      return true;
    }

    // Si el usuario es el creador de la tarea, puede editarla
    if (numCreatorId === numUserId) {
      return true;
    }

    // Para usuarios comunes, también permitir editar si son los asignados
    if (user?.rol === 'Comun' && numAssignedId === numUserId) {
      return true;
    }

    return true;
  };

  const formatTaskDate = (dateString) => {
    try {
      const date = new Date(dateString);

      const day = date.getUTCDate().toString().padStart(2, '0');
      const month = (date.getUTCMonth() + 1).toString().padStart(2, '0');
      const year = date.getUTCFullYear();
      const hours = date.getUTCHours().toString().padStart(2, '0');
      const minutes = date.getUTCMinutes().toString().padStart(2, '0');

      return `${day}/${month}/${year} ${hours}:${minutes}`;
    } catch (error) {
      console.error('Error formateando fecha:', error);
      return 'Fecha inválida';
    }
  };

  const renderUsersOptions = () => {
    if (!Array.isArray(users)) {
      return <option value="">No hay usuarios disponibles</option>;
    }

    const validUsers = users.filter(user =>
      user && user.UsuarioID != null && user.nombre
    );

    const filteredUsers = validUsers.filter(usuario => {
      if (user?.NombreRol === 'Comun') {
        const usuarioRol = usuario.NombreRol || usuario.rol || '';
        return usuarioRol !== 'Administrador';
      }
      return true;
    });

    if (filteredUsers.length === 0) {
      return <option value="">No hay usuarios disponibles para asignar</option>;
    }

    return filteredUsers.map((usuario) => (
      <option key={`user-${usuario.UsuarioID}`} value={usuario.UsuarioID}>
        {usuario.nombre} - {usuario.NombreArea || usuario.rol || 'Sin rol'}
      </option>
    ));
  };

  const calendarDays = generateCalendarDays();
  const weekdays = ['LU', 'MA', 'MI', 'JU', 'VI', 'SA', 'DO'];

  const renderCalendar = () => {
    const calendarDays = generateCalendarDays(calendarViewDate);
    const weekdays = ['LU', 'MA', 'MI', 'JU', 'VI', 'SA', 'DO'];
    const monthNames = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];

    return (
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-semibold text-gray-900">
            {monthNames[calendarViewDate.getMonth()]} {calendarViewDate.getFullYear()}
          </h3>
          <div className="flex space-x-2">
            <button
              onClick={() => changeCalendarMonth(-1)}
              className="p-2 hover:bg-gray-100 rounded-lg"
            >
              ‹
            </button>
            <button
              onClick={() => setCalendarViewDate(new Date())}
              className="px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Hoy
            </button>
            <button
              onClick={() => changeCalendarMonth(1)}
              className="p-2 hover:bg-gray-100 rounded-lg"
            >
              ›
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 mb-2">
          {weekdays.map(day => (
            <div key={day} className="text-center text-sm font-medium text-gray-500 py-2">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {calendarDays.map((day, index) => {
            const isToday = new Date().toDateString() === day.date.toDateString();
            const isSelected = selectedDate && selectedDate.toDateString() === day.date.toDateString();

            return (
              <button
                key={index}
                onClick={() => handleCalendarDayClick(day.date)}
                className={`
                  min-h-[80px] p-2 border rounded-lg text-left transition-colors
                  ${!day.isCurrentMonth ? 'text-gray-400 bg-gray-50' : 'bg-white'}
                  ${isToday ? 'border-2 border-blue-500' : 'border-gray-200'}
                  ${isSelected ? 'bg-blue-50 border-blue-300' : ''}
                  hover:bg-gray-50
                `}
              >
                <div className="flex justify-between items-start">
                  <span className={`text-sm ${!day.isCurrentMonth ? 'text-gray-400' :
                      isToday ? 'font-bold text-blue-600' : 'text-gray-700'
                    }`}>
                    {day.date.getDate()}
                  </span>
                  {day.hasTasks && (
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  )}
                </div>

                {/* Mostrar mini vista de tareas del día */}
                {day.isCurrentMonth && day.hasTasks && (
                  <div className="mt-1 space-y-1">
                    {getTasksByDate(day.date).slice(0, 2).map(task => (
                      <div
                        key={task.TareaID}
                        className={`text-xs px-1 py-0.5 rounded ${task.EstadoID === 3 ? 'bg-green-100 text-green-800' :
                            task.EstadoID === 2 ? 'bg-yellow-100 text-yellow-800' :
                              'bg-gray-100 text-gray-800'
                          }`}
                      >
                        {task.Titulo}
                      </div>
                    ))}
                    {getTasksByDate(day.date).length > 2 && (
                      <div className="text-xs text-gray-500 text-center">
                        +{getTasksByDate(day.date).length - 2} más
                      </div>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-2xl font-bold text-gray-900">
              Mis Tareas
            </h1>
            <div className="flex items-center space-x-4">
              <span className="text-gray-700">Hola, {user?.nombre}</span>
              <button
                onClick={logout}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg"
              >
                Cerrar Sesión
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              Gestión de Tareas
            </h2>
            <button
              onClick={() => setShowModal(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
            >
              Nueva Tarea
            </button>
          </div>

          {/* Tabs - AGREGAR LA NUEVA SOLAPA */}
          <div className="bg-white rounded-lg shadow-sm border mb-6">
            <nav className="flex">
              <button
                onClick={() => handleTabChange('assigned')}
                className={`flex-1 py-4 px-6 text-center font-medium ${activeTab === 'assigned'
                    ? 'border-b-2 border-blue-500 text-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                  }`}
              >
                Tareas Asignadas ({assignedTasks.length})
              </button>
              <button
                onClick={() => handleTabChange('created')}
                className={`flex-1 py-4 px-6 text-center font-medium ${activeTab === 'created'
                    ? 'border-b-2 border-blue-500 text-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                  }`}
              >
                Tareas Creadas ({createdTasks.length})
              </button>
              <button
                onClick={() => handleTabChange('completed')}
                className={`flex-1 py-4 px-6 text-center font-medium ${activeTab === 'completed'
                    ? 'border-b-2 border-blue-500 text-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                  }`}
              >
                Tareas Finalizadas ({completedTasks.length})
              </button>
              {/* NUEVA SOLAPA CALENDARIO */}
              <button
                onClick={() => handleTabChange('calendar')}
                className={`flex-1 py-4 px-6 text-center font-medium ${activeTab === 'calendar'
                    ? 'border-b-2 border-blue-500 text-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                  }`}
              >
                Modo Calendario
              </button>
            </nav>
          </div>

          {/* CONTENIDO DE LA SOLAPA CALENDARIO */}
          {activeTab === 'calendar' ? (
            renderCalendar()
          ) : (
            /* Tu contenido existente para las otras solapas */
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {tasks.map((task) => (
                <div key={task.TareaID || task.id} className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500">
                  {/* ... (mantén tu contenido existente de las tarjetas de tareas) */}
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {task.Titulo}
                </h3>
                <p className="text-gray-600 mb-4">{task.Descripcion}</p>
                <div className="space-y-2 text-sm text-gray-500">
                  <div>
                    <strong>Vence:</strong> {task.FechaVencimiento ? formatTaskDate(task.FechaVencimiento) : 'No definida'}
                  </div>
                  <div>
                    <strong>Creada por:</strong> {task.CreadorNombre}
                  </div>
                  <div>
                    <strong>Asignada a:</strong> {task.AsignadoNombre}
                  </div>
                  <div>
                    <strong>Estado:</strong>
                    <span className={`ml-1 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${task.estado?.nombre === 'Completado' || task.EstadoID === 3
                        ? 'bg-green-100 text-green-800'
                        : task.estado?.nombre === 'En Progreso' || task.EstadoID === 2
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                      {task.estado?.nombre || (task.EstadoID === 2 ? 'En Progreso' : task.EstadoID === 3 ? 'Completado' : 'Pendiente')}
                    </span>
                  </div>

                  {/* Botones de acción para tareas asignadas */}
                  {activeTab === 'assigned' && (
                    <div className="flex flex-col space-y-2 mt-3">
                      <div className="flex space-x-2">
                        {/* Botón Empezar Tarea */}
                        {canStartTask(task) ? (
                          <button
                            onClick={() => handleStartTask(task.TareaID || task.id)}
                            disabled={loadingTaskId === (task.TareaID || task.id)}
                            className={`flex-1 px-3 py-2 rounded-lg transition-colors ${loadingTaskId === (task.TareaID || task.id)
                                ? 'bg-gray-400 cursor-not-allowed'
                                : 'bg-green-600 hover:bg-green-700 text-white'
                              }`}
                          >
                            {loadingTaskId === (task.TareaID || task.id) ? 'Cargando...' : 'Empezar Tarea'}
                          </button>
                        ) : (
                          <button
                            disabled
                            className="flex-1 px-3 py-2 bg-gray-300 text-gray-600 rounded-lg cursor-not-allowed"
                          >
                            Tarea Empezada
                          </button>
                        )}

                        {/* Botón Finalizar Tarea */}
                        {canFinishTask(task) ? (
                          <button
                            onClick={() => handleFinishTask(task.TareaID || task.id)}
                            disabled={loadingTaskId === (task.TareaID || task.id)}
                            className={`flex-1 px-3 py-2 rounded-lg transition-colors ${loadingTaskId === (task.TareaID || task.id)
                                ? 'bg-gray-400 cursor-not-allowed'
                                : 'bg-red-600 hover:bg-red-700 text-white'
                              }`}
                          >
                            {loadingTaskId === (task.TareaID || task.id) ? 'Cargando...' : 'Finalizar Tarea'}
                          </button>
                        ) : (
                          <button
                            disabled
                            className="flex-1 px-3 py-2 bg-gray-300 text-gray-600 rounded-lg cursor-not-allowed"
                          >
                            {task.EstadoID === 3 || task.estado?.nombre === 'Completado' ? 'Tarea Finalizada' : 'No empezada'}
                          </button>
                        )}
                      </div>

                      {/* Botón Editar Tarea para tareas asignadas - SIEMPRE visible si tiene permiso */}
                      {canEdit(task) && (
                        <button
                          onClick={() => handleEdit(task)}
                          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg transition-colors"
                        >
                          Editar Tarea
                        </button>
                      )}
                    </div>
                  )}

                  {/* Botones para tareas creadas */}
                  {activeTab === 'created' && (
                    <div className="flex flex-col space-y-2 mt-3">
                      <div className="flex space-x-2">
                        {/* Botón Empezar Tarea */}
                        {canStartTask(task) ? (
                          <button
                            onClick={() => handleStartTask(task.TareaID || task.id)}
                            disabled={loadingTaskId === (task.TareaID || task.id)}
                            className={`flex-1 px-3 py-2 rounded-lg transition-colors ${loadingTaskId === (task.TareaID || task.id)
                                ? 'bg-gray-400 cursor-not-allowed'
                                : 'bg-green-600 hover:bg-green-700 text-white'
                              }`}
                          >
                            {loadingTaskId === (task.TareaID || task.id) ? 'Cargando...' : 'Empezar Tarea'}
                          </button>
                        ) : (
                          <button
                            disabled
                            className="flex-1 px-3 py-2 bg-gray-300 text-gray-600 rounded-lg cursor-not-allowed"
                          >
                            Tarea Empezada
                          </button>
                        )}

                        {/* Botón Finalizar Tarea */}
                        {canFinishTask(task) ? (
                          <button
                            onClick={() => handleFinishTask(task.TareaID || task.id)}
                            disabled={loadingTaskId === (task.TareaID || task.id)}
                            className={`flex-1 px-3 py-2 rounded-lg transition-colors ${loadingTaskId === (task.TareaID || task.id)
                                ? 'bg-gray-400 cursor-not-allowed'
                                : 'bg-red-600 hover:bg-red-700 text-white'
                              }`}
                          >
                            {loadingTaskId === (task.TareaID || task.id) ? 'Cargando...' : 'Finalizar Tarea'}
                          </button>
                        ) : (
                          <button
                            disabled
                            className="flex-1 px-3 py-2 bg-gray-300 text-gray-600 rounded-lg cursor-not-allowed"
                          >
                            {task.EstadoID === 3 || task.estado?.nombre === 'Completado' ? 'Tarea Finalizada' : 'No empezada'}
                          </button>
                        )}
                      </div>

                      {/* Botón Editar Tarea para tareas creadas - SIEMPRE visible si tiene permiso */}
                      {canEdit(task) && (
                        <button
                          onClick={() => handleEdit(task)}
                          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg transition-colors"
                        >
                          Editar Tarea
                        </button>
                      )}
                    </div>
                  )}

                  {/* Botón Restablecer para tareas finalizadas */}
                  {activeTab === 'completed' && (
                    <div className="flex flex-col space-y-2 mt-3">
                      <button
                        onClick={() => handleRestoreTask(task.TareaID || task.id)}
                        disabled={loadingTaskId === (task.TareaID || task.id)}
                        className={`w-full px-3 py-2 rounded-lg transition-colors ${loadingTaskId === (task.TareaID || task.id)
                            ? 'bg-gray-400 cursor-not-allowed'
                            : 'bg-purple-600 hover:bg-purple-700 text-white'
                          }`}
                      >
                        {loadingTaskId === (task.TareaID || task.id) ? 'Cargando...' : 'Restablecer Tarea'}
                      </button>

                      {/* Botón Editar Tarea para tareas finalizadas */}
                      {canEdit(task) && (
                        <button
                          onClick={() => handleEdit(task)}
                          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg transition-colors"
                        >
                          Editar Tarea
                        </button>
                      )}
                    </div>
                  )}
                </div>
                </div>
              ))}

            </div>
          )}

          {activeTab !== 'calendar' && tasks.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">
                {activeTab === 'assigned'
                  ? 'No tienes tareas asignadas'
                  : activeTab === 'created'
                    ? 'No has creado ninguna tarea'
                    : 'No tienes tareas finalizadas'}
              </p>
            </div>
          )}

          {tasks.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">
                {activeTab === 'assigned'
                  ? 'No tienes tareas asignadas'
                  : activeTab === 'created'
                    ? 'No has creado ninguna tarea'
                    : 'No tienes tareas finalizadas'}
              </p>
            </div>
          )}
        </div>
      </main>

      {/* Modal de tareas por fecha */}
      {showDateTasksModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b">
              <h3 className="text-lg font-semibold text-gray-900">
                Tareas para {selectedDate?.toLocaleDateString('es-ES')}
              </h3>
              <button
                onClick={closeModals}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-6">
              {dateTasks.length === 0 ? (
                <p className="text-gray-500 text-center">No hay tareas para esta fecha</p>
              ) : (
                <div className="space-y-3">
                  {dateTasks.map(task => (
                    <div
                      key={task.TareaID}
                      onClick={() => handleTaskClick(task)}
                      className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-semibold text-gray-900">{task.Titulo}</h4>
                        <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${getTaskStatusClass(task)}`}>
                          {task.NombreEstado}
                        </span>
                      </div>
                      <p className="text-gray-600 text-sm mb-2">{task.Descripcion}</p>
                      <div className="text-xs text-gray-500">
                        <div>Asignado a: {task.AsignadoNombre}</div>
                        <div>Creado por: {task.CreadorNombre}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end p-6 border-t">
              <button
                onClick={closeModals}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de detalle de tarea */}
      {showTaskDetailModal && selectedTask && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b">
              <h3 className="text-lg font-semibold text-gray-900">
                Detalle de Tarea
              </h3>
              <button
                onClick={closeModals}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Título</label>
                <p className="text-gray-900">{selectedTask.Titulo}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
                <p className="text-gray-900">{selectedTask.Descripcion || 'Sin descripción'}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de Vencimiento</label>
                <p className="text-gray-900">
                  {selectedTask.FechaVencimiento ? formatTaskDate(selectedTask.FechaVencimiento) : 'No definida'}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
                <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${getTaskStatusClass(selectedTask)}`}>
                  {selectedTask.NombreEstado}
                </span>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Creado por</label>
                <p className="text-gray-900">{selectedTask.CreadorNombre}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Asignado a</label>
                <p className="text-gray-900">{selectedTask.AsignadoNombre}</p>
              </div>
            </div>

            <div className="flex justify-end space-x-3 p-6 border-t">
              <button
                onClick={() => {
                  closeModals();
                  handleEdit(selectedTask);
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Editar Tarea
              </button>
              <button
                onClick={closeModals}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Modal para crear/editar tareas */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                {editingTask ? 'Editar Tarea' : 'Nueva Tarea'}
              </h3>
              <button
                onClick={() => {
                  setShowModal(false);
                  setEditingTask(null);
                  resetForm();
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Título *
                </label>
                <input
                  type="text"
                  value={formData.Titulo}
                  onChange={(e) => setFormData({ ...formData, Titulo: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ingrese el título de la tarea"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Descripción
                </label>
                <textarea
                  value={formData.Descripcion}
                  onChange={(e) => setFormData({ ...formData, Descripcion: e.target.value })}
                  rows="3"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Descripción de la tarea (opcional)"
                />
              </div>

              {/* Selector de fecha y hora */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Fecha de Vencimiento *
                </label>

                <div className="relative mb-2">
                  <input
                    type="text"
                    readOnly
                    value={formData.FechaVencimiento ? formatDate(new Date(formData.FechaVencimiento)) : ''}
                    onClick={() => setShowCalendar(!showCalendar)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer bg-white"
                    placeholder="Selecciona una fecha"
                  />
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 cursor-pointer" onClick={() => setShowCalendar(!showCalendar)}>
                    <span className="text-gray-400">📅</span>
                  </div>
                </div>

                <div className="flex space-x-2 mb-3">
                  <div className="flex-1">
                    <input
                      type="text"
                      value={selectedTime.hours}
                      onChange={(e) => handleTimeChange('hours', e.target.value)}
                      maxLength="2"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-center focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="12"
                    />
                  </div>
                  <span className="flex items-center">:</span>
                  <div className="flex-1">
                    <input
                      type="text"
                      value={selectedTime.minutes}
                      onChange={(e) => handleTimeChange('minutes', e.target.value)}
                      maxLength="2"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-center focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="00"
                    />
                  </div>
                  <div className="flex space-x-1 flex-1">
                    <button
                      type="button"
                      className={`flex-1 px-3 py-2 border rounded-md text-sm ${selectedTime.period === 'AM'
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white text-gray-700 border-gray-300'
                        }`}
                      onClick={() => handleTimeChange('period', 'AM')}
                    >
                      AM
                    </button>
                    <button
                      type="button"
                      className={`flex-1 px-3 py-2 border rounded-md text-sm ${selectedTime.period === 'PM'
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white text-gray-700 border-gray-300'
                        }`}
                      onClick={() => handleTimeChange('period', 'PM')}
                    >
                      PM
                    </button>
                  </div>
                </div>

                {showCalendar && (
                  <div className="border border-gray-200 rounded-lg overflow-hidden shadow-sm mb-3">
                    <div className="flex justify-between items-center p-3 bg-gray-50 border-b">
                      <button
                        type="button"
                        onClick={() => changeMonth(-1)}
                        className="p-1 hover:bg-gray-200 rounded"
                      >
                        ‹
                      </button>
                      <div className="font-medium text-gray-700">
                        {getMonthName(currentMonth)} de {currentMonth.getFullYear()}
                      </div>
                      <button
                        type="button"
                        onClick={() => changeMonth(1)}
                        className="p-1 hover:bg-gray-200 rounded"
                      >
                        ›
                      </button>
                    </div>

                    <div className="grid grid-cols-7 bg-gray-100 text-xs font-medium text-gray-500">
                      {weekdays.map(day => (
                        <div key={day} className="p-2 text-center">{day}</div>
                      ))}
                    </div>

                    <div className="grid grid-cols-7 gap-px bg-gray-200">
                      {calendarDays.map((day, index) => (
                        <button
                          key={index}
                          type="button"
                          className={`p-2 text-sm text-center hover:bg-gray-50 ${!day.isCurrentMonth ? 'text-gray-400 bg-gray-50' : 'bg-white'
                            } ${isSelected(day.date) ? 'bg-blue-600 text-white hover:bg-blue-700' : ''
                            } ${isToday(day.date) && !isSelected(day.date) ? 'font-bold text-blue-600' : ''
                            }`}
                          onClick={() => handleDayClick(day)}
                        >
                          {day.date.getDate()}
                        </button>
                      ))}
                    </div>

                    <div className="flex justify-between p-3 bg-gray-50 border-t">
                      <button
                        type="button"
                        onClick={() => setShowCalendar(false)}
                        className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800"
                      >
                        Cerrar
                      </button>
                      <button
                        type="button"
                        onClick={setToday}
                        className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
                      >
                        Hoy
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Asignar a
                  {user?.rol === 'Comun' && (
                    <span className="text-xs text-gray-500 ml-2">
                      (No puedes asignar a administradores)
                    </span>
                  )}
                </label>
                <select
                  value={formData.AsignadoID || ''}
                  onChange={(e) => setFormData({ ...formData, AsignadoID: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="">Seleccionar usuario</option>
                  {renderUsersOptions()}
                </select>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingTask(null);
                    resetForm();
                  }}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium"
                >
                  {editingTask ? 'Actualizar' : 'Crear Tarea'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserDashboard;