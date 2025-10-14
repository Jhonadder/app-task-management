import React, { useState, useEffect, useRef } from 'react';
import { tasksAPI, usersAPI } from '../../services/api';

const TasksABM = () => {
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [deleteModal, setDeleteModal] = useState({ show: false, taskId: null, taskTitle: '' });
  const noButtonRef = useRef(null);
  
  // Estados para el selector de fecha y hora
  const [showCalendar, setShowCalendar] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedTime, setSelectedTime] = useState({
    hours: '12',
    minutes: '00',
    period: 'AM'
  });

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

  const getMonthName = (date) => {
    const months = [
      'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
      'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'
    ];
    return months[date.getMonth()];
  };

  const generateCalendarDays = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    const firstDayOfWeek = firstDay.getDay();
    
    const days = [];
    
    // Días del mes anterior
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      days.push({
        date: new Date(year, month - 1, prevMonthLastDay - i),
        isCurrentMonth: false
      });
    }
    
    // Días del mes actual
    for (let i = 1; i <= lastDay.getDate(); i++) {
      days.push({
        date: new Date(year, month, i),
        isCurrentMonth: true
      });
    }
    
    // Días del siguiente mes
    const totalCells = 42;
    const nextMonthDays = totalCells - days.length;
    for (let i = 1; i <= nextMonthDays; i++) {
      days.push({
        date: new Date(year, month + 1, i),
        isCurrentMonth: false
      });
    }
    
    return days;
  };

const handleDayClick = (day) => {
  // Calcular horas en formato 24h
  const hours24 = selectedTime.period === 'PM' && selectedTime.hours !== '12' 
    ? parseInt(selectedTime.hours) + 12 
    : selectedTime.period === 'AM' && selectedTime.hours === '12' 
      ? 0 
      : parseInt(selectedTime.hours);
  
  const newDate = new Date(day.date);
  newDate.setHours(hours24, parseInt(selectedTime.minutes || 0));
  
  // Formatear correctamente
  const year = newDate.getFullYear();
  const month = (newDate.getMonth() + 1).toString().padStart(2, '0');
  const dayNum = newDate.getDate().toString().padStart(2, '0');
  const hours = newDate.getHours().toString().padStart(2, '0');
  const minutes = newDate.getMinutes().toString().padStart(2, '0');
  
  const isoString = `${year}-${month}-${dayNum}T${hours}:${minutes}`;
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
  
  // Formatear correctamente
  const year = now.getFullYear();
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  const day = now.getDate().toString().padStart(2, '0');
  const hours = now.getHours().toString().padStart(2, '0');
  const minutes = now.getMinutes().toString().padStart(2, '0');
  
  const isoString = `${year}-${month}-${day}T${hours}:${minutes}`;
  setFormData({ ...formData, FechaVencimiento: isoString });
  
  // Actualizar también la hora en el selector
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
  setSelectedTime(prev => ({ ...prev, [field]: value }));
  
  // Actualizar la fecha completa si ya hay una fecha seleccionada
  if (formData.FechaVencimiento) {
    const currentDate = new Date(formData.FechaVencimiento);
    
    // Calcular horas en formato 24h
    let hours24;
    if (field === 'hours') {
      hours24 = selectedTime.period === 'PM' && value !== '12' 
        ? parseInt(value) + 12 
        : selectedTime.period === 'AM' && value === '12' 
          ? 0 
          : parseInt(value);
    } else if (field === 'period') {
      hours24 = value === 'PM' && selectedTime.hours !== '12' 
        ? parseInt(selectedTime.hours) + 12 
        : value === 'AM' && selectedTime.hours === '12' 
          ? 0 
          : parseInt(selectedTime.hours);
    } else {
      hours24 = currentDate.getHours();
    }
    
    const minutes = field === 'minutes' ? parseInt(value) : currentDate.getMinutes();
    
    currentDate.setHours(hours24, minutes);
    
    // Formatear correctamente para enviar al backend
    const year = currentDate.getFullYear();
    const month = (currentDate.getMonth() + 1).toString().padStart(2, '0');
    const day = currentDate.getDate().toString().padStart(2, '0');
    const hours = currentDate.getHours().toString().padStart(2, '0');
    const mins = currentDate.getMinutes().toString().padStart(2, '0');
    
    // Formato: YYYY-MM-DDTHH:mm (sin información de zona horaria)
    const isoString = `${year}-${month}-${day}T${hours}:${mins}`;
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

  // Resto de tus funciones existentes...
  const loadTasks = async () => {
    try {
      setError('');
      const response = await tasksAPI.getAll();
      console.log('Tasks response:', response);
      setTasks(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Error loading tasks:', error);
      setError('Error al cargar las tareas');
      setTasks([]);
    }
  };

  const loadUsers = async () => {
    try {
      setError('');
      const response = await usersAPI.getAll();
      console.log('Users response:', response);
      
      let usersData = [];
      
      if (response.data && response.data.success && Array.isArray(response.data.data)) {
        usersData = response.data.data;
      } else if (Array.isArray(response.data)) {
        usersData = response.data;
      }
      
      console.log('Processed users data:', usersData);
      setUsers(usersData);
    } catch (error) {
      console.error('Error loading users:', error);
      setError('Error al cargar los usuarios');
      setUsers([]);
    }
  };

const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);

  try {
    // Convertir la fecha local a UTC antes de enviar
    let formDataToSend = { ...formData };
    
    if (formDataToSend.FechaVencimiento) {
      const localDate = new Date(formDataToSend.FechaVencimiento);
      // Convertir a UTC manteniendo el mismo momento temporal
      const utcDate = new Date(
        Date.UTC(
          localDate.getFullYear(),
          localDate.getMonth(),
          localDate.getDate(),
          localDate.getHours(),
          localDate.getMinutes()
        )
      );
      
      // Formatear como ISO string en UTC
      formDataToSend.FechaVencimiento = utcDate.toISOString().slice(0, 16);
    }

    if (editingTask) {
      await tasksAPI.update(editingTask.TareaID, formDataToSend);
    } else {
      await tasksAPI.create(formDataToSend);
    }
    setShowModal(false);
    setEditingTask(null);
    resetForm();
    loadTasks();
  } catch (error) {
    console.error('Error saving task:', error);
    setError('Error al guardar la tarea');
  } finally {
    setLoading(false);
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

  const handleEdit = (task) => {
    setEditingTask(task);
    
    // Parsear la fecha existente para el selector
    let initialDate = '';
    let initialHours = '12';
    let initialMinutes = '00';
    let initialPeriod = 'AM';
    
    if (task.FechaVencimiento) {
      const date = new Date(task.FechaVencimiento);
      initialDate = task.FechaVencimiento.slice(0, 16); // Mantener formato YYYY-MM-DDTHH:mm
      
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

  const handleDelete = async (TareaID) => {
    if (window.confirm('¿Estás seguro de eliminar esta tarea?')) {
      try {
        await tasksAPI.delete(TareaID);
        loadTasks();
      } catch (error) {
        console.error('Error deleting task:', error);
        setError('Error al eliminar la tarea');
      }
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingTask(null);
    resetForm();
  };

  const handleDeleteClick = (task) => {
    setDeleteModal({
      show: true,
      taskId: task.TareaID,
      taskTitle: task.Titulo
    });
  };

  const handleConfirmDelete = async () => {
    if (deleteModal.taskId) {
      try {
        await tasksAPI.delete(deleteModal.taskId);
        loadTasks();
        setDeleteModal({ show: false, taskId: null, taskTitle: '' });
      } catch (error) {
        console.error('Error deleting task:', error);
        setError('Error al eliminar la tarea');
        setDeleteModal({ show: false, taskId: null, taskTitle: '' });
      }
    }
  };

  const handleCancelDelete = () => {
    setDeleteModal({ show: false, taskId: null, taskTitle: '' });
  };

  useEffect(() => {
    if (deleteModal.show && noButtonRef.current) {
      noButtonRef.current.focus();
    }
  }, [deleteModal.show]);

  const renderUsersOptions = () => {
    if (!Array.isArray(users)) {
      console.warn('Users no es un array:', users);
      return <option value="">No hay usuarios disponibles</option>;
    }

    const validUsers = users.filter(user => 
      user && user.UsuarioID != null && user.nombre
    );

    console.log('Valid users for dropdown:', validUsers);

    if (validUsers.length === 0) {
      return <option value="">No hay usuarios disponibles</option>;
    }

    return validUsers.map((user) => (
      <option key={`user-${user.UsuarioID}`} value={user.UsuarioID}>
        {user.nombre} - {user.NombreRol || 'Sin rol'}
      </option>
    ));
  };

  const getTaskKey = (task) => {
    return task.id || task.UsuarioID || `task-${Math.random().toString(36).substr(2, 9)}`;
  };

  const calendarDays = generateCalendarDays();
  const weekdays = ['LU', 'MA', 'MI', 'JU', 'VI', 'SA', 'DO'];

  // Función para formatear fecha de tareas
const formatTaskDate = (dateString) => {
  try {
    const date = new Date(dateString);
    
    // Usar componentes UTC para evitar conversiones de zona horaria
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

  return (
    <div>
      {/* Mensaje de error */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
          {error}
        </div>
      )}

      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Gestión de Tareas</h2>
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
        >
          Nueva Tarea
        </button>
      </div>

      {/* Tasks Table - Mantener igual */}
      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Título
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Descripción
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Fecha Vencimiento
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Creado por
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Asignado a
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Estado
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {Array.isArray(tasks) && tasks.map((task) => (
              <tr key={getTaskKey(task)} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {task.Titulo}
                </td>
                <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                  {task.Descripcion}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {task.FechaVencimiento ? formatTaskDate(task.FechaVencimiento).toLocaleString() : 'No definida'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {task.CreadorNombre || 'N/A'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {task.AsignadoNombre || 'No asignado'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    task.NombreEstado === 'Completada' 
                      ? 'bg-green-100 text-green-800'
                      : task.NombreEstado === 'En Progreso'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {task.NombreEstado || 'Pendiente'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                  <button
                    onClick={() => handleEdit(task)}
                    className="text-blue-600 hover:text-blue-900 px-2 py-1 rounded hover:bg-blue-50"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => handleDeleteClick(task)}
                    className="text-red-600 hover:text-red-900 px-2 py-1 rounded hover:bg-red-50"
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {(!Array.isArray(tasks) || tasks.length === 0) && (
          <div className="text-center py-8">
            <p className="text-gray-500">No hay tareas registradas</p>
          </div>
        )}
      </div>

      {/* Modal para Nueva/Editar Tarea */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                {editingTask ? 'Editar Tarea' : 'Nueva Tarea'}
              </h3>
              <button
                onClick={closeModal}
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
                  value={formData.Titulo || ''}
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
                  value={formData.Descripcion || ''}
                  onChange={(e) => setFormData({ ...formData, Descripcion: e.target.value })}
                  rows="3"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Descripción de la tarea (opcional)"
                />
              </div>

              {/* NUEVO SELECTOR DE FECHA Y HORA */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Fecha de Vencimiento *
                </label>
                
                {/* Input de fecha que muestra la fecha seleccionada */}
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

                {/* Selector de hora */}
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
                      className={`flex-1 px-3 py-2 border rounded-md text-sm ${
                        selectedTime.period === 'AM' 
                          ? 'bg-blue-600 text-white border-blue-600' 
                          : 'bg-white text-gray-700 border-gray-300'
                      }`}
                      onClick={() => handleTimeChange('period', 'AM')}
                    >
                      AM
                    </button>
                    <button
                      type="button"
                      className={`flex-1 px-3 py-2 border rounded-md text-sm ${
                        selectedTime.period === 'PM' 
                          ? 'bg-blue-600 text-white border-blue-600' 
                          : 'bg-white text-gray-700 border-gray-300'
                      }`}
                      onClick={() => handleTimeChange('period', 'PM')}
                    >
                      PM
                    </button>
                  </div>
                </div>

                {/* Calendario */}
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
                          className={`p-2 text-sm text-center hover:bg-gray-50 ${
                            !day.isCurrentMonth ? 'text-gray-400 bg-gray-50' : 'bg-white'
                          } ${
                            isSelected(day.date) ? 'bg-blue-600 text-white hover:bg-blue-700' : ''
                          } ${
                            isToday(day.date) && !isSelected(day.date) ? 'font-bold text-blue-600' : ''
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
                  Asignar a *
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
                  onClick={closeModal}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed font-medium"
                >
                  {loading ? 'Guardando...' : editingTask ? 'Actualizar' : 'Crear'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Confirmación de Eliminación */}
      {deleteModal.show && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-sm w-full p-6">
            <div className="text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                <svg className="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Confirmar Eliminación
              </h3>
              
              <p className="text-sm text-gray-500 mb-6">
                ¿Estás seguro de eliminar la tarea "<span className="font-semibold">{deleteModal.taskTitle}</span>"? Esta acción no se puede deshacer.
              </p>

              <div className="flex justify-center space-x-3">
                <button
                  ref={noButtonRef}
                  onClick={handleCancelDelete}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors"
                >
                  No, Cancelar
                </button>
                <button
                  onClick={handleConfirmDelete}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors"
                >
                  Sí, Eliminar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TasksABM;