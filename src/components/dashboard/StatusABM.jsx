import React, { useState, useEffect } from 'react';
import { statusAPI } from '../../services/api';

const StatusABM = () => {
  const [status, setStatus] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingStatus, setEditingStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    color: '#3B82F6' // Color por defecto azul
  });

  useEffect(() => {
    loadStatus();
  }, []);

  const loadStatus = async () => {
    try {
      const response = await statusAPI.getAll();
      setStatus(response.data);
    } catch (error) {
      console.error('Error loading status:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (editingStatus) {
        await statusAPI.update(editingStatus.id, formData);
      } else {
        await statusAPI.create(formData);
      }
      setShowModal(false);
      setEditingStatus(null);
      setFormData({
        nombre: '',
        descripcion: '',
        color: '#3B82F6'
      });
      loadStatus();
    } catch (error) {
      console.error('Error saving status:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (statusItem) => {
    setEditingStatus(statusItem);
    setFormData({
      nombre: statusItem.nombre,
      descripcion: statusItem.descripcion,
      color: statusItem.color
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Estás seguro de eliminar este estado?')) {
      try {
        await statusAPI.delete(id);
        loadStatus();
      } catch (error) {
        console.error('Error deleting status:', error);
      }
    }
  };

  const colorOptions = [
    { value: '#3B82F6', name: 'Azul' },
    { value: '#10B981', name: 'Verde' },
    { value: '#F59E0B', name: 'Ambar' },
    { value: '#EF4444', name: 'Rojo' },
    { value: '#8B5CF6', name: 'Púrpura' },
    { value: '#06B6D4', name: 'Cian' },
    { value: '#F97316', name: 'Naranja' },
    { value: '#6B7280', name: 'Gris' }
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Gestión de Estados</h2>
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
        >
          Nuevo Estado
        </button>
      </div>

      {/* Status Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {status.map((statusItem) => (
          <div 
            key={statusItem.id} 
            className="bg-white rounded-lg shadow-md p-6 border-l-4"
            style={{ borderLeftColor: statusItem.color }}
          >
            <div className="flex justify-between items-start mb-3">
              <h3 className="text-lg font-semibold text-gray-900">
                {statusItem.nombre}
              </h3>
              <span 
                className="w-4 h-4 rounded-full"
                style={{ backgroundColor: statusItem.color }}
              ></span>
            </div>
            <p className="text-gray-600 mb-4 text-sm">
              {statusItem.descripcion || 'Sin descripción'}
            </p>
            <div className="flex space-x-2">
              <button
                onClick={() => handleEdit(statusItem)}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg transition-colors text-sm"
              >
                Editar
              </button>
              <button
                onClick={() => handleDelete(statusItem.id)}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg transition-colors text-sm"
              >
                Eliminar
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-semibold mb-4">
              {editingStatus ? 'Editar Estado' : 'Nuevo Estado'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nombre del Estado
                </label>
                <input
                  type="text"
                  value={formData.nombre}
                  onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Ej: En Progreso, Completado, etc."
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Descripción
                </label>
                <textarea
                  value={formData.descripcion}
                  onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                  rows="3"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Descripción opcional del estado..."
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Color
                </label>
                <div className="grid grid-cols-4 gap-2 mb-2">
                  {colorOptions.map((color) => (
                    <button
                      key={color.value}
                      type="button"
                      onClick={() => setFormData({ ...formData, color: color.value })}
                      className={`h-8 rounded-md border-2 ${
                        formData.color === color.value ? 'border-gray-800' : 'border-gray-300'
                      }`}
                      style={{ backgroundColor: color.value }}
                      title={color.name}
                    />
                  ))}
                </div>
                <input
                  type="color"
                  value={formData.color}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  className="w-full h-10 cursor-pointer"
                />
              </div>
              
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingStatus(null);
                  }}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-blue-400"
                >
                  {loading ? 'Guardando...' : editingStatus ? 'Actualizar' : 'Crear'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StatusABM;