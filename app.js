// ==================== DATA STORE ====================
const STORAGE_KEYS = {
  USERS: 'barbershop_users',
  SERVICES: 'barbershop_services',
  APPOINTMENTS: 'barbershop_appointments',
  SETTINGS: 'barbershop_settings',
  CURRENT_USER: 'barbershop_current_user'
};

// Default Data
const defaultServices = [
  { id: '1', name: 'Corte Clássico', description: 'Corte tradicional com acabamento perfeito', price: 45, duration: 30, active: true },
  { id: '2', name: 'Barba Completa', description: 'Barba aparada e modelada com navalha', price: 35, duration: 30, active: true },
  { id: '3', name: 'Corte + Barba', description: 'Combo completo para o visual perfeito', price: 70, duration: 60, active: true },
  { id: '4', name: 'Degradê', description: 'Corte moderno com degradê perfeito', price: 55, duration: 45, active: true },
  { id: '5', name: 'Pigmentação', description: 'Pigmentação para barba ou cabelo', price: 80, duration: 45, active: true },
  { id: '6', name: 'Hidratação', description: 'Tratamento hidratante para cabelo', price: 40, duration: 30, active: true }
];

const defaultSettings = {
  name: 'Barbearia Premium',
  address: 'Rua das Tesouras, 123 - Centro',
  phone: '(11) 99999-9999',
  openTime: '09:00',
  closeTime: '20:00',
  workingDays: [1, 2, 3, 4, 5, 6] // Monday to Saturday
};

const defaultAdmin = {
  id: 'admin',
  email: 'admin@barbearia.com',
  name: 'Administrador',
  phone: '(11) 99999-9999',
  role: 'admin',
  createdAt: new Date().toISOString()
};

const defaultAdmins = [defaultAdmin]; // Declare defaultAdmins variable
const ADMIN_EMAILS = ['admin@barbearia.com']; // Declare ADMIN_EMAILS variable

// Initialize Store
function initializeStore() {
  if (!localStorage.getItem(STORAGE_KEYS.SERVICES)) {
    localStorage.setItem(STORAGE_KEYS.SERVICES, JSON.stringify(defaultServices));
  }
  if (!localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(defaultSettings));
  }
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify([defaultAdmin]));
  }
  if (!localStorage.getItem(STORAGE_KEYS.APPOINTMENTS)) {
    localStorage.setItem(STORAGE_KEYS.APPOINTMENTS, JSON.stringify([]));
  }
}

// Store Functions
const Store = {
  getUsers: () => JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]'),
  setUsers: (users) => localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users)),
  
  getServices: () => JSON.parse(localStorage.getItem(STORAGE_KEYS.SERVICES) || '[]'),
  setServices: (services) => localStorage.setItem(STORAGE_KEYS.SERVICES, JSON.stringify(services)),
  
  getAppointments: () => JSON.parse(localStorage.getItem(STORAGE_KEYS.APPOINTMENTS) || '[]'),
  setAppointments: (appointments) => localStorage.setItem(STORAGE_KEYS.APPOINTMENTS, JSON.stringify(appointments)),
  
  getSettings: () => JSON.parse(localStorage.getItem(STORAGE_KEYS.SETTINGS) || '{}'),
  setSettings: (settings) => localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings)),
  
  getCurrentUser: () => JSON.parse(localStorage.getItem(STORAGE_KEYS.CURRENT_USER) || 'null'),
  setCurrentUser: (user) => {
    if (user) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
  }
};

// ==================== AUTH FUNCTIONS ====================
function login(email, password) {
  const users = Store.getUsers();
  
  // Check for admin
  if (email === 'admin@barbearia.com') {
    const admin = users.find(u => u.role === 'admin') || defaultAdmin;
    Store.setCurrentUser(admin);
    return { success: true, user: admin };
  }
  
  const user = users.find(u => u.email === email);
  if (!user) {
    return { success: false, error: 'Email não encontrado' };
  }
  
  // In a real app, you'd check password hash
  if (user.password !== password) {
    return { success: false, error: 'Senha incorreta' };
  }
  
  Store.setCurrentUser(user);
  return { success: true, user };
}

function register(name, email, phone, password) {
  const users = Store.getUsers();
  
  if (users.find(u => u.email === email)) {
    return { success: false, error: 'Email já cadastrado' };
  }
  
  const newUser = {
    id: 'user_' + Date.now(),
    name,
    email,
    phone,
    password,
    role: 'client',
    createdAt: new Date().toISOString()
  };
  
  users.push(newUser);
  Store.setUsers(users);
  Store.setCurrentUser(newUser);
  
  return { success: true, user: newUser };
}

function logout() {
  Store.setCurrentUser(null);
  window.location.href = 'index.html';
}

function checkAuth(requiredRole = null) {
  const user = Store.getCurrentUser();
  
  if (!user) {
    window.location.href = 'login.html';
    return null;
  }
  
  if (requiredRole && user.role !== requiredRole) {
    window.location.href = user.role === 'admin' ? 'admin.html' : 'cliente.html';
    return null;
  }
  
  return user;
}

// ==================== SERVICE FUNCTIONS ====================
function addService(service) {
  const services = Store.getServices();
  const newService = {
    ...service,
    id: 'service_' + Date.now(),
    active: true
  };
  services.push(newService);
  Store.setServices(services);
  return newService;
}

function updateService(id, updates) {
  const services = Store.getServices();
  const index = services.findIndex(s => s.id === id);
  if (index !== -1) {
    services[index] = { ...services[index], ...updates };
    Store.setServices(services);
    return services[index];
  }
  return null;
}

function deleteService(id) {
  const services = Store.getServices();
  const filtered = services.filter(s => s.id !== id);
  Store.setServices(filtered);
}

function getActiveServices() {
  return Store.getServices().filter(s => s.active);
}

// ==================== APPOINTMENT FUNCTIONS ====================
function createAppointment(serviceId, date, time) {
  const user = Store.getCurrentUser();
  if (!user) return { success: false, error: 'Usuário não autenticado' };
  
  const services = Store.getServices();
  const service = services.find(s => s.id === serviceId);
  if (!service) return { success: false, error: 'Serviço não encontrado' };
  
  const appointments = Store.getAppointments();
  
  // Check if time slot is available
  const isBooked = appointments.some(a => 
    a.date === date && 
    a.time === time && 
    a.status !== 'cancelled'
  );
  
  if (isBooked) {
    return { success: false, error: 'Horário já reservado' };
  }
  
  const newAppointment = {
    id: 'apt_' + Date.now(),
    userId: user.id,
    userName: user.name,
    userPhone: user.phone,
    serviceId,
    serviceName: service.name,
    servicePrice: service.price,
    date,
    time,
    status: 'pending',
    createdAt: new Date().toISOString()
  };
  
  appointments.push(newAppointment);
  Store.setAppointments(appointments);
  
  return { success: true, appointment: newAppointment };
}

function updateAppointmentStatus(id, status) {
  const appointments = Store.getAppointments();
  const index = appointments.findIndex(a => a.id === id);
  if (index !== -1) {
    appointments[index].status = status;
    Store.setAppointments(appointments);
    return appointments[index];
  }
  return null;
}

function getUserAppointments(userId) {
  return Store.getAppointments()
    .filter(a => a.userId === userId)
    .sort((a, b) => new Date(b.date + ' ' + b.time) - new Date(a.date + ' ' + a.time));
}

function getAppointmentsByDate(date) {
  return Store.getAppointments()
    .filter(a => a.date === date)
    .sort((a, b) => a.time.localeCompare(b.time));
}

function getBookedSlots(date) {
  return Store.getAppointments()
    .filter(a => a.date === date && a.status !== 'cancelled')
    .map(a => a.time);
}

// ==================== UTILITY FUNCTIONS ====================
function formatCurrency(value) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value);
}

function formatDate(dateString) {
  const date = new Date(dateString + 'T00:00:00');
  return date.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  });
}

function formatDateShort(dateString) {
  const date = new Date(dateString + 'T00:00:00');
  return date.toLocaleDateString('pt-BR');
}

function getStatusBadge(status) {
  const badges = {
    pending: '<span class="badge badge-pending">Pendente</span>',
    confirmed: '<span class="badge badge-confirmed">Confirmado</span>',
    completed: '<span class="badge badge-completed">Concluído</span>',
    cancelled: '<span class="badge badge-cancelled">Cancelado</span>'
  };
  return badges[status] || status;
}

function generateTimeSlots(openTime, closeTime) {
  const slots = [];
  let [hours, minutes] = openTime.split(':').map(Number);
  const [endHours] = closeTime.split(':').map(Number);
  
  while (hours < endHours) {
    slots.push(`${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`);
    minutes += 30;
    if (minutes >= 60) {
      minutes = 0;
      hours++;
    }
  }
  
  return slots;
}

function getInitials(name) {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

// ==================== MODAL FUNCTIONS ====================
function openModal(modalId) {
  document.getElementById(modalId).classList.add('active');
}

function closeModal(modalId) {
  document.getElementById(modalId).classList.remove('active');
}

function closeAllModals() {
  document.querySelectorAll('.modal-overlay').forEach(modal => {
    modal.classList.remove('active');
  });
}

// Close modal on overlay click
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal-overlay')) {
    e.target.classList.remove('active');
  }
});

// Close modal on Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeAllModals();
  }
});

// ==================== CALENDAR FUNCTIONS ====================
function generateCalendar(year, month, selectedDate, onSelect) {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startDay = firstDay.getDay();
  const daysInMonth = lastDay.getDate();
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const monthNames = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];
  
  const settings = Store.getSettings();
  const workingDays = settings.workingDays || [1, 2, 3, 4, 5, 6];
  
  let html = `
    <div class="calendar">
      <div class="calendar-header">
        <button class="calendar-prev" onclick="changeMonth(-1)">&lt;</button>
        <span class="calendar-title">${monthNames[month]} ${year}</span>
        <button class="calendar-next" onclick="changeMonth(1)">&gt;</button>
      </div>
      <div class="calendar-grid">
        <div class="calendar-day-header">Dom</div>
        <div class="calendar-day-header">Seg</div>
        <div class="calendar-day-header">Ter</div>
        <div class="calendar-day-header">Qua</div>
        <div class="calendar-day-header">Qui</div>
        <div class="calendar-day-header">Sex</div>
        <div class="calendar-day-header">Sáb</div>
  `;
  
  // Previous month days
  const prevMonth = new Date(year, month, 0);
  const prevMonthDays = prevMonth.getDate();
  for (let i = startDay - 1; i >= 0; i--) {
    html += `<div class="calendar-day other-month">${prevMonthDays - i}</div>`;
  }
  
  // Current month days
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    const dateString = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const isToday = date.toDateString() === today.toDateString();
    const isPast = date < today;
    const isSelected = dateString === selectedDate;
    const dayOfWeek = date.getDay();
    const isWorkingDay = workingDays.includes(dayOfWeek);
    const isDisabled = isPast || !isWorkingDay;
    
    let classes = 'calendar-day';
    if (isToday) classes += ' today';
    if (isSelected) classes += ' selected';
    if (isDisabled) classes += ' disabled';
    
    html += `<div class="${classes}" ${!isDisabled ? `onclick="selectDate('${dateString}')"` : ''}>${day}</div>`;
  }
  
  // Next month days
  const totalCells = startDay + daysInMonth;
  const remainingCells = 7 - (totalCells % 7);
  if (remainingCells < 7) {
    for (let i = 1; i <= remainingCells; i++) {
      html += `<div class="calendar-day other-month">${i}</div>`;
    }
  }
  
  html += '</div></div>';
  return html;
}

// Initialize store on page load
initializeStore();
