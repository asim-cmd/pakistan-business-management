import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useLanguage } from '../../contexts/LanguageContext';
import {
  Plus,
  Search,
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  Edit,
  Trash2,
  Filter
} from 'lucide-react';

const Appointments = () => {
  const { showUrdu } = useLanguage();
  const [appointments, setAppointments] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState(null);
  const [formData, setFormData] = useState({
    serviceId: '',
    customerName: '',
    customerPhone: '',
    date: '',
    time: '',
    notes: '',
    price: ''
  });

  useEffect(() => {
    fetchAppointments();
    fetchServices();
  }, []);

  const fetchAppointments = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/appointments');
      setAppointments(response.data);
    } catch (error) {
      toast.error('اپائنٹمنٹس لانے میں خرابی / Error fetching appointments');
    } finally {
      setLoading(false);
    }
  };

  const fetchServices = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/services');
      setServices(response.data);
    } catch (error) {
      toast.error('سروسز لانے میں خرابی / Error fetching services');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = {
        ...formData,
        date: new Date(`${formData.date}T${formData.time}`),
        price: parseFloat(formData.price)
      };

      if (editingAppointment) {
        await axios.put(`/api/appointments/${editingAppointment._id}`, data);
        toast.success('اپائنٹمنٹ اپ ڈیٹ ہو گئی / Appointment updated');
      } else {
        await axios.post('/api/appointments', data);
        toast.success('اپائنٹمنٹ شامل ہو گئی / Appointment added');
      }

      fetchAppointments();
      setShowModal(false);
      setEditingAppointment(null);
      resetForm();
    } catch (error) {
      toast.error(error.response?.data?.message || 'خرابی / Error');
    }
  };

  const handleEdit = (appointment) => {
    setEditingAppointment(appointment);
    const appointmentDate = new Date(appointment.date);
    setFormData({
      serviceId: appointment.serviceId._id,
      customerName: appointment.customerName,
      customerPhone: appointment.customerPhone || '',
      date: appointmentDate.toISOString().split('T')[0],
      time: appointmentDate.toTimeString().slice(0, 5),
      notes: appointment.notes || '',
      price: appointment.price.toString()
    });
    setShowModal(true);
  };

  const handleDelete = async (appointmentId) => {
    const isConfirmed = window.confirm('کیا آپ یقینی طور پر اس اپائنٹمنٹ کو حذف کرنا چاہتے ہیں؟ / Are you sure you want to delete this appointment?');
    if (isConfirmed) {
      try {
        await axios.delete(`/api/appointments/${appointmentId}`);
        toast.success('اپائنٹمنٹ حذف ہو گئی / Appointment deleted');
        fetchAppointments();
      } catch (error) {
        toast.error('اپائنٹمنٹ حذف کرنے میں خرابی / Error deleting appointment');
      }
    }
  };

  const updateStatus = async (appointmentId, status) => {
    try {
      await axios.put(`/api/appointments/${appointmentId}`, { status });
      toast.success(`اپائنٹمنٹ ${status} ہو گئی / Appointment ${status}`);
      fetchAppointments();
    } catch (error) {
      toast.error('اسٹیٹس اپ ڈیٹ کرنے میں خرابی / Error updating status');
    }
  };

  const resetForm = () => {
    setFormData({
      serviceId: '',
      customerName: '',
      customerPhone: '',
      date: '',
      time: '',
      notes: '',
      price: ''
    });
  };

  const filteredAppointments = appointments.filter(appointment =>
    appointment.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    appointment.customerPhone?.includes(searchTerm) ||
    appointment.serviceId?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status) => {
    switch (status) {
      case 'scheduled':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4" />;
      case 'cancelled':
        return <XCircle className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 urdu-text">
            {showUrdu ? 'اپائنٹمنٹس' : 'Appointments'}
          </h1>
          <p className="text-gray-600">
            {showUrdu ? 'اپائنٹمنٹس کا انتظام / Manage appointments' : 'Manage appointments'}
          </p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setEditingAppointment(null);
            setShowModal(true);
          }}
          className="mt-4 sm:mt-0 inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
        >
          <Plus className="h-5 w-5 mr-2" />
          {showUrdu ? 'نیا اپائنٹمنٹ / New Appointment' : 'New Appointment'}
        </button>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder={showUrdu ? 'اپائنٹمنٹ تلاش کریں / Search appointments...' : 'Search appointments...'}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          />
        </div>
        <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
          <Filter className="h-5 w-5 mr-2" />
          {showUrdu ? 'فلٹر / Filter' : 'Filter'}
        </button>
      </div>

      {/* Appointments List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  تاریخ و وقت / Date & Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  گاہک / Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  سروس / Service
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  قیمت / Price
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  اسٹیٹس / Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  کارروائیاں / Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredAppointments.map((appointment) => (
                <tr key={appointment._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {new Date(appointment.date).toLocaleDateString('ur-PK')}
                    </div>
                    <div className="text-sm text-gray-500">
                      {new Date(appointment.date).toLocaleTimeString('ur-PK', { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {appointment.customerName}
                    </div>
                    {appointment.customerPhone && (
                      <div className="text-sm text-gray-500">{appointment.customerPhone}</div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {appointment.serviceId?.name}
                    </div>
                    <div className="text-sm text-gray-500">
                      {appointment.serviceId?.duration} منٹ
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    Rs {appointment.price.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(appointment.status)}`}>
                      {getStatusIcon(appointment.status)}
                      <span className="ml-1">
                        {appointment.status === 'scheduled' && 'شیڈیولڈ'}
                        {appointment.status === 'completed' && 'مکمل'}
                        {appointment.status === 'cancelled' && 'منسوخ'}
                      </span>
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      {appointment.status === 'scheduled' && (
                        <>
                          <button
                            onClick={() => updateStatus(appointment._id, 'completed')}
                            className="text-green-600 hover:text-green-900"
                            title="مکمل کریں / Complete"
                          >
                            <CheckCircle className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => updateStatus(appointment._id, 'cancelled')}
                            className="text-red-600 hover:text-red-900"
                            title="منسوخ کریں / Cancel"
                          >
                            <XCircle className="h-4 w-4" />
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => handleEdit(appointment)}
                        className="text-blue-600 hover:text-blue-900"
                        title="ایڈٹ کریں / Edit"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(appointment._id)}
                        className="text-red-600 hover:text-red-900"
                        title="حذف کریں / Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {filteredAppointments.length === 0 && (
          <div className="text-center py-12">
            <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">کوئی اپائنٹمنٹ نہیں ملی</h3>
            <p className="text-gray-500">ابھی تک کوئی اپائنٹمنٹ نہیں ہوئی / No appointments yet</p>
          </div>
        )}
      </div>

      {/* Add/Edit Appointment Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:p-0">
            <div className="fixed inset-0 transition-opacity" onClick={() => setShowModal(false)}>
              <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
            </div>

            <div className="relative inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <form onSubmit={handleSubmit}>
                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  <h3 className="text-lg font-medium text-gray-900 mb-4 urdu-text">
                    {editingAppointment ? 'اپائنٹمنٹ اپ ڈیٹ کریں' : 'نئی اپائنٹمنٹ شامل کریں'}
                  </h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        سروس / Service
                      </label>
                      <select
                        required
                        value={formData.serviceId}
                        onChange={(e) => {
                          const selectedService = services.find(s => s._id === e.target.value);
                          setFormData({
                            ...formData,
                            serviceId: e.target.value,
                            price: selectedService?.price?.toString() || ''
                          });
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      >
                        <option value="">سروس سلیکٹ کریں / Select service</option>
                        {services.map((service) => (
                          <option key={service._id} value={service._id}>
                            {service.name} - Rs {service.price} ({service.duration} منٹ)
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        گاہک کا نام / Customer Name
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.customerName}
                        onChange={(e) => setFormData({...formData, customerName: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        فون نمبر / Phone Number
                      </label>
                      <input
                        type="tel"
                        value={formData.customerPhone}
                        onChange={(e) => setFormData({...formData, customerPhone: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                        placeholder="Optional / اختیاری"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          تاریخ / Date
                        </label>
                        <input
                          type="date"
                          required
                          value={formData.date}
                          onChange={(e) => setFormData({...formData, date: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          وقت / Time
                        </label>
                        <input
                          type="time"
                          required
                          value={formData.time}
                          onChange={(e) => setFormData({...formData, time: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        قیمت / Price
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={formData.price}
                        onChange={(e) => setFormData({...formData, price: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        نوٹس / Notes
                      </label>
                      <textarea
                        rows="3"
                        value={formData.notes}
                        onChange={(e) => setFormData({...formData, notes: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                        placeholder="اضافی نوٹس / Additional notes"
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                  <button
                    type="submit"
                    className="w-full inline-flex justify-center rounded-lg border border-transparent shadow-sm px-4 py-2 bg-primary-600 text-base font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:ml-3 sm:w-auto sm:text-sm"
                  >
                    {editingAppointment ? 'اپ ڈیٹ کریں / Update' : 'شامل کریں / Add'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="mt-3 w-full inline-flex justify-center rounded-lg border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                  >
                    کینسل / Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Appointments;
