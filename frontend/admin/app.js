const API = {
  orders: 'http://localhost:8081/api/orders',
  drivers: 'http://localhost:8082/api/drivers',
  vehicles: 'http://localhost:8082/api/vehicles',
  assignments: 'http://localhost:8082/api/assignments',
  customers: 'http://localhost:8083/api/customers',
};

const state = {
  orders: [],
  drivers: [],
  vehicles: [],
  assignments: [],
  customers: [],
  modal: null,
};

const labels = {
  NEW: 'Mới tạo',
  CONFIRMED: 'Đã xác nhận',
  PICKUP_PENDING: 'Chờ lấy hàng',
  PICKED_UP: 'Đã lấy hàng',
  IN_TRANSIT: 'Đang vận chuyển',
  DELIVERING: 'Đang giao',
  DELIVERED: 'Giao thành công',
  FAILED: 'Giao thất bại',
  RETURNING: 'Đang hoàn hàng',
  CANCELLED: 'Đã hủy',
  AVAILABLE: 'Sẵn sàng',
  BUSY: 'Đang hoạt động',
  UNAVAILABLE: 'Không sẵn sàng',
  ASSIGNED: 'Đã phân công',
  IN_PROGRESS: 'Đang thực hiện',
  COMPLETED: 'Hoàn tất',
};

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[character]));
}

function formatMoney(value) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 })
    .format(Number(value || 0));
}

function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '—' : new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  }).format(date);
}

function badge(value) {
  const key = String(value || 'NEW').toUpperCase();
  const category = {
    NEW: 'new', CONFIRMED: 'confirmed', PICKUP_PENDING: 'pending', PICKED_UP: 'transit',
    IN_TRANSIT: 'transit', DELIVERING: 'delivering', DELIVERED: 'delivered',
    FAILED: 'failed', CANCELLED: 'cancelled', RETURNING: 'transit',
    AVAILABLE: 'available', BUSY: 'busy', UNAVAILABLE: 'unavailable',
    ASSIGNED: 'assigned', IN_PROGRESS: 'transit', COMPLETED: 'delivered',
  }[key] || 'pending';
  return `<span class="badge badge-${category}">${escapeHtml(labels[key] || key)}</span>`;
}

function showToast(message, isError = false) {
  const toast = document.createElement('div');
  toast.className = `toast${isError ? ' error' : ''}`;
  toast.textContent = message;
  $('#toastRegion').append(toast);
  window.setTimeout(() => toast.remove(), 4000);
}

async function request(url, options = {}) {
  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers },
    });
  } catch {
    throw new Error('Không kết nối được API. Hãy kiểm tra service và cấu hình CORS.');
  }

  if (!response.ok) {
    let message = `Yêu cầu thất bại (${response.status})`;
    try {
      const body = await response.json();
      message = body.error || body.message || message;
    } catch {
      // Keep the HTTP status when the server does not return JSON.
    }
    throw new Error(message);
  }

  if (response.status === 204) return null;
  return response.json();
}

async function loadResource(key, url, render) {
  try {
    state[key] = await request(url);
    render();
    return true;
  } catch (error) {
    state[key] = [];
    render();
    const serviceName = key === 'orders' ? 'Order Service'
      : key === 'customers' ? 'Customer Service'
        : 'Delivery Service';
    showToast(`${serviceName}: ${error.message}`, true);
    return false;
  }
}

async function refreshOrders() {
  return loadResource('orders', API.orders, renderOrders);
}

async function refreshDrivers() {
  return loadResource('drivers', API.drivers, renderDrivers);
}

async function refreshVehicles() {
  return loadResource('vehicles', API.vehicles, renderVehicles);
}

async function refreshAssignments() {
  return loadResource('assignments', API.assignments, renderAssignments);
}

async function refreshCustomers() {
  return loadResource('customers', API.customers, () => {});
}

async function refreshAll() {
  const results = await Promise.all([
    refreshOrders(), refreshDrivers(), refreshVehicles(), refreshAssignments(), refreshCustomers(),
  ]);
  const status = $('#apiStatus');
  status.textContent = results.every(Boolean) ? 'Các dịch vụ đang hoạt động' : 'Có dịch vụ chưa kết nối';
  status.parentElement.classList.toggle('online', results.every(Boolean));
  status.parentElement.classList.toggle('offline', !results.every(Boolean));
  renderOverview();
}

function orderCells(order, compact = false) {
  const recipient = `<div class="person-cell"><strong>${escapeHtml(order.receiverName)}</strong><small>${escapeHtml(order.receiverPhone)}</small></div>`;
  const sender = `<div class="person-cell"><strong>${escapeHtml(order.senderName)}</strong><small>${escapeHtml(order.senderPhone)}</small></div>`;
  const actions = `<div class="table-actions"><button class="row-action" title="Sửa đơn" data-edit="order" data-id="${order.id}">✎</button><button class="row-action danger" title="Xóa đơn" data-delete="order" data-id="${order.id}">×</button></div>`;
  if (compact) {
    return `<tr><td class="order-code">#${order.id}</td><td>${recipient}</td><td class="address-cell" title="${escapeHtml(order.receiverAddress)}">${escapeHtml(order.receiverAddress)}</td><td>${badge(order.status)}</td><td class="money">${formatMoney(order.shippingFee)}</td></tr>`;
  }
  return `<tr>
    <td class="order-code">#${order.id}</td><td>${sender}</td><td>${recipient}</td>
    <td class="address-cell" title="${escapeHtml(order.receiverAddress)}">${escapeHtml(order.receiverAddress)}</td>
    <td>${escapeHtml(order.weight)} kg</td><td>${badge(order.status)}</td>
    <td class="money">${formatMoney(order.shippingFee)}</td><td>${formatMoney(order.codAmount)}</td><td>${actions}</td>
  </tr>`;
}

function renderOrders() {
  const search = ($('#orderSearch')?.value || '').trim().toLocaleLowerCase('vi');
  const filter = $('#orderFilter')?.value || '';
  const filtered = state.orders.filter((order) => {
    const matchesStatus = !filter || order.status === filter;
    const haystack = [order.id, order.senderName, order.senderPhone, order.receiverName, order.receiverPhone, order.receiverAddress]
      .join(' ').toLocaleLowerCase('vi');
    return matchesStatus && haystack.includes(search);
  });
  $('#ordersTable').innerHTML = filtered.map((order) => orderCells(order)).join('');
  $('#recentOrders').innerHTML = [...state.orders].slice(-5).reverse().map((order) => orderCells(order, true)).join('');
  $('#ordersEmpty').classList.toggle('hidden', filtered.length > 0);
  $('#recentEmpty').classList.toggle('hidden', state.orders.length > 0);
  $('#ordersNavCount').textContent = String(state.orders.length);
  renderOverview();
}

function renderOverview() {
  $('#statTotal').textContent = String(state.orders.length);
  $('#statPending').textContent = String(state.orders.filter((order) => ['NEW', 'CONFIRMED', 'PICKUP_PENDING'].includes(order.status)).length);
  $('#statTransit').textContent = String(state.orders.filter((order) => ['PICKED_UP', 'IN_TRANSIT', 'DELIVERING'].includes(order.status)).length);
  $('#statDrivers').textContent = String(state.drivers.filter((driver) => driver.status === 'AVAILABLE').length);
}

function renderDrivers() {
  const search = ($('#driverSearch')?.value || '').trim().toLocaleLowerCase('vi');
  const drivers = state.drivers.filter((driver) => [driver.name, driver.phone, driver.licenseNumber].join(' ').toLocaleLowerCase('vi').includes(search));
  $('#driversTable').innerHTML = drivers.map((driver) => `
    <tr>
      <td><div class="person-cell"><strong>${escapeHtml(driver.name)}</strong><small>Tài xế giao hàng</small></div></td>
      <td>${escapeHtml(driver.phone)}</td><td>${escapeHtml(driver.licenseNumber)}</td><td>${badge(driver.status)}</td>
      <td><div class="table-actions"><button class="row-action" title="Sửa tài xế" data-edit="driver" data-id="${driver.id}">✎</button><button class="row-action danger" title="Xóa tài xế" data-delete="driver" data-id="${driver.id}">×</button></div></td>
    </tr>`).join('');
  $('#driversEmpty').classList.toggle('hidden', drivers.length > 0);
  renderOverview();
}

function renderVehicles() {
  const search = ($('#vehicleSearch')?.value || '').trim().toLocaleLowerCase('vi');
  const vehicles = state.vehicles.filter((vehicle) => [vehicle.plateNumber, vehicle.type].join(' ').toLocaleLowerCase('vi').includes(search));
  $('#vehiclesTable').innerHTML = vehicles.map((vehicle) => `
    <tr><td class="order-code">${escapeHtml(vehicle.plateNumber)}</td><td>${escapeHtml(vehicle.type)}</td>
      <td>${escapeHtml(vehicle.capacityKg)} kg</td><td>${badge(vehicle.status)}</td>
      <td><div class="table-actions"><button class="row-action" title="Sửa phương tiện" data-edit="vehicle" data-id="${vehicle.id}">✎</button><button class="row-action danger" title="Xóa phương tiện" data-delete="vehicle" data-id="${vehicle.id}">×</button></div></td>
    </tr>`).join('');
  $('#vehiclesEmpty').classList.toggle('hidden', vehicles.length > 0);
}

function renderAssignments() {
  $('#assignmentsTable').innerHTML = state.assignments.map((assignment) => `
    <tr><td class="order-code">#${assignment.id}</td><td>#${escapeHtml(assignment.orderId)}</td>
      <td><div class="person-cell"><strong>${escapeHtml(assignment.driver?.name || '—')}</strong><small>${escapeHtml(assignment.driver?.phone || '')}</small></div></td>
      <td>${escapeHtml(assignment.vehicle?.plateNumber || '—')}<small class="cell-subtitle">${escapeHtml(assignment.vehicle?.type || '')}</small></td>
      <td>${formatDate(assignment.assignedAt)}</td><td>${badge(assignment.status)}</td>
      <td><div class="table-actions"><button class="row-action" title="Sửa phân công" data-edit="assignment" data-id="${assignment.id}">✎</button><button class="row-action danger" title="Xóa phân công" data-delete="assignment" data-id="${assignment.id}">×</button></div></td>
    </tr>`).join('');
  $('#assignmentsEmpty').classList.toggle('hidden', state.assignments.length > 0);
}

const statusOptions = [
  ['NEW', 'Mới tạo'], ['CONFIRMED', 'Đã xác nhận'], ['PICKUP_PENDING', 'Chờ lấy hàng'],
  ['PICKED_UP', 'Đã lấy hàng'], ['IN_TRANSIT', 'Đang vận chuyển'], ['DELIVERING', 'Đang giao'],
  ['DELIVERED', 'Giao thành công'], ['FAILED', 'Giao thất bại'], ['RETURNING', 'Đang hoàn hàng'], ['CANCELLED', 'Đã hủy'],
];

function field(name, label, type = 'text', options = {}) {
  const { required = true, full = false, value = '', choices = [], min, step, placeholder } = options;
  const attrs = `${required ? 'required' : ''}${min !== undefined ? ` min="${min}"` : ''}${step ? ` step="${step}"` : ''}${placeholder ? ` placeholder="${escapeHtml(placeholder)}"` : ''}`;
  let control;
  if (type === 'select') {
    control = `<select name="${name}" ${required ? 'required' : ''}>${choices.map(([choice, text]) => `<option value="${escapeHtml(choice)}" ${String(value) === String(choice) ? 'selected' : ''}>${escapeHtml(text)}</option>`).join('')}</select>`;
  } else if (type === 'textarea') {
    control = `<textarea name="${name}" ${attrs}>${escapeHtml(value)}</textarea>`;
  } else {
    control = `<input name="${name}" type="${type}" value="${escapeHtml(value)}" ${attrs}>`;
  }
  return `<div class="form-field${full ? ' full' : ''}"><label>${escapeHtml(label)}</label>${control}</div>`;
}

function openModal({ title, type, record = null, fields, submitText }) {
  state.modal = { type, record };
  $('#modalTitle').textContent = title;
  $('#modalSubmit').textContent = submitText || (record ? 'Lưu thay đổi' : 'Tạo mới');
  $('#modalFields').innerHTML = fields;
  $('#modalBackdrop').classList.remove('hidden');
  const first = $('input, select, textarea', $('#modalFields'));
  window.setTimeout(() => first?.focus(), 0);
}

function closeModal() {
  $('#modalBackdrop').classList.add('hidden');
  $('#modalForm').reset();
  state.modal = null;
}

function openOrderModal(order = null) {
  const value = (key, fallback = '') => order?.[key] ?? fallback;
  const status = statusOptions.map(([key, text]) => [key, text]);
  const fields = [
    field('customerId', 'Khách hàng gửi', 'select', {
      value: value('customerId', state.customers[0]?.id ?? ''),
      choices: state.customers.filter((customer) => customer.active)
        .map((customer) => [customer.id, `${customer.name} · ${customer.phone}`]),
      full: true,
    }),
    field('receiverName', 'Tên người nhận', 'text', { value: value('receiverName') }),
    field('receiverPhone', 'Số điện thoại người nhận', 'tel', { value: value('receiverPhone') }),
    field('receiverAddress', 'Địa chỉ giao hàng', 'text', { value: value('receiverAddress'), full: true }),
    field('parcelDescription', 'Mô tả kiện hàng', 'textarea', { value: value('parcelDescription'), required: false, full: true }),
    field('weight', 'Khối lượng (kg)', 'number', { value: value('weight', '1'), min: 0.01, step: '0.01' }),
    field('shippingFee', 'Cước vận chuyển (₫)', 'number', { value: value('shippingFee', '30000'), min: 0, step: '1' }),
    field('codAmount', 'Tiền thu hộ COD (₫)', 'number', { value: value('codAmount', '0'), min: 0, step: '1' }),
    field('lengthCm', 'Dài (cm)', 'number', { value: value('lengthCm'), required: false, min: 0 }),
    field('widthCm', 'Rộng (cm)', 'number', { value: value('widthCm'), required: false, min: 0 }),
    field('heightCm', 'Cao (cm)', 'number', { value: value('heightCm'), required: false, min: 0 }),
  ];
  if (order) fields.push(field('status', 'Trạng thái', 'select', { value: value('status', 'NEW'), choices: status, full: true }));
  openModal({ type: 'order', record: order, title: order ? `Cập nhật đơn #${order.id}` : 'Tạo đơn vận chuyển', fields: fields.join('') });
}

function openDriverModal(driver = null) {
  const value = (key, fallback = '') => driver?.[key] ?? fallback;
  const fields = [
    field('name', 'Họ và tên', 'text', { value: value('name') }),
    field('phone', 'Số điện thoại', 'tel', { value: value('phone') }),
    field('licenseNumber', 'Số giấy phép lái xe', 'text', { value: value('licenseNumber'), full: true }),
  ];
  if (driver) fields.push(field('status', 'Trạng thái', 'select', { value: value('status', 'AVAILABLE'), choices: [['AVAILABLE', 'Sẵn sàng'], ['BUSY', 'Đang hoạt động'], ['UNAVAILABLE', 'Không sẵn sàng']], full: true }));
  openModal({ type: 'driver', record: driver, title: driver ? `Cập nhật tài xế #${driver.id}` : 'Thêm tài xế', fields: fields.join('') });
}

function openVehicleModal(vehicle = null) {
  const value = (key, fallback = '') => vehicle?.[key] ?? fallback;
  const fields = [
    field('plateNumber', 'Biển số xe', 'text', { value: value('plateNumber') }),
    field('type', 'Loại phương tiện', 'select', { value: value('type', 'Xe máy'), choices: [['Xe máy', 'Xe máy'], ['Xe van', 'Xe van'], ['Xe tải', 'Xe tải'], ['Xe đạp', 'Xe đạp']] }),
    field('capacityKg', 'Tải trọng (kg)', 'number', { value: value('capacityKg', '20'), min: 0.1, step: '0.1' }),
  ];
  if (vehicle) fields.push(field('status', 'Trạng thái', 'select', { value: value('status', 'AVAILABLE'), choices: [['AVAILABLE', 'Sẵn sàng'], ['BUSY', 'Đang hoạt động'], ['UNAVAILABLE', 'Không sẵn sàng']], full: true }));
  openModal({ type: 'vehicle', record: vehicle, title: vehicle ? `Cập nhật phương tiện #${vehicle.id}` : 'Thêm phương tiện', fields: fields.join('') });
}

function openAssignmentModal(assignment = null) {
  if (!state.drivers.length || !state.vehicles.length) {
    showToast('Hãy thêm tài xế và phương tiện trước khi phân công.', true);
    return;
  }
  const value = (key, fallback = '') => assignment?.[key] ?? fallback;
  const driverId = assignment?.driver?.id ?? '';
  const vehicleId = assignment?.vehicle?.id ?? '';
  const fields = [
    field('orderId', 'Mã đơn vận chuyển', 'number', { value: value('orderId'), min: 1 }),
    field('status', 'Trạng thái phân công', 'select', { value: value('status', 'ASSIGNED'), choices: [['ASSIGNED', 'Đã phân công'], ['IN_PROGRESS', 'Đang thực hiện'], ['COMPLETED', 'Hoàn tất'], ['FAILED', 'Thất bại']] }),
    field('driverId', 'Tài xế', 'select', { value: driverId, choices: state.drivers.map((driver) => [driver.id, `${driver.name} · ${driver.phone}`]) }),
    field('vehicleId', 'Phương tiện', 'select', { value: vehicleId, choices: state.vehicles.map((vehicle) => [vehicle.id, `${vehicle.plateNumber} · ${vehicle.type}`]) }),
    field('resultNote', 'Ghi chú điều phối', 'textarea', { value: value('resultNote'), required: false, full: true }),
  ];
  openModal({ type: 'assignment', record: assignment, title: assignment ? `Cập nhật phân công #${assignment.id}` : 'Tạo phân công giao hàng', fields: fields.join('') });
}

function numericValue(formData, key) {
  const raw = formData.get(key);
  return raw === '' || raw === null ? null : Number(raw);
}

function formPayload(formData, type) {
  const payload = Object.fromEntries(formData.entries());
  if (type === 'order') {
    payload.customerId = Number(payload.customerId);
    for (const key of ['weight', 'shippingFee', 'codAmount', 'lengthCm', 'widthCm', 'heightCm']) {
      payload[key] = numericValue(formData, key);
    }
  }
  if (type === 'vehicle') payload.capacityKg = Number(payload.capacityKg);
  if (type === 'assignment') {
    return {
      orderId: Number(payload.orderId),
      status: payload.status,
      driverId: Number(payload.driverId),
      vehicleId: Number(payload.vehicleId),
      resultNote: payload.resultNote || null,
    };
  }
  return payload;
}

function endpoint(type) {
  return { order: API.orders, driver: API.drivers, vehicle: API.vehicles, assignment: API.assignments }[type];
}

const refreshFor = {
  order: refreshOrders,
  driver: refreshDrivers,
  vehicle: refreshVehicles,
  assignment: refreshAssignments,
};

async function saveModal(event) {
  event.preventDefault();
  if (!state.modal) return;
  const { type, record } = state.modal;
  const url = `${endpoint(type)}${record ? `/${record.id}` : ''}`;
  const method = record ? 'PUT' : 'POST';
  const payload = formPayload(new FormData(event.currentTarget), type);
  $('#modalSubmit').disabled = true;
  try {
    await request(url, { method, body: JSON.stringify(payload) });
    closeModal();
    await refreshAll();
    showToast(record ? 'Đã cập nhật thông tin.' : 'Đã tạo dữ liệu mới.');
  } catch (error) {
    showToast(error.message, true);
  } finally {
    $('#modalSubmit').disabled = false;
  }
}

async function deleteRecord(type, id) {
  if (!window.confirm(`Bạn có chắc muốn xóa ${type === 'order' ? 'đơn hàng' : type === 'driver' ? 'tài xế' : type === 'vehicle' ? 'phương tiện' : 'phân công'} #${id}?`)) return;
  try {
    await request(`${endpoint(type)}/${id}`, { method: 'DELETE' });
    await refreshFor[type]();
    showToast('Đã xóa dữ liệu.');
  } catch (error) {
    showToast(error.message, true);
  }
}

function openEdit(type, id) {
  const collection = { order: state.orders, driver: state.drivers, vehicle: state.vehicles, assignment: state.assignments }[type];
  const record = collection.find((item) => Number(item.id) === Number(id));
  if (!record) {
    showToast('Không tìm thấy dữ liệu cần cập nhật. Hãy tải lại danh sách.', true);
    return;
  }
  ({ order: openOrderModal, driver: openDriverModal, vehicle: openVehicleModal, assignment: openAssignmentModal })[type](record);
}

async function trackOrder(event) {
  event.preventDefault();
  const id = Number($('#trackingId').value);
  const result = $('#trackingResult');
  result.classList.add('hidden');
  try {
    const order = await request(`${API.orders}/${id}`);
    const assignment = state.assignments.find((item) => Number(item.orderId) === id);
    result.innerHTML = `<article class="panel tracking-order">
      <div class="tracking-order-head"><div><h2>Vận đơn #${escapeHtml(order.id)}</h2><p>Tạo lúc ${formatDate(order.createdAt)}</p></div>${badge(order.status)}</div>
      <div class="tracking-details">
        <div><small>NGƯỜI GỬI</small><strong>${escapeHtml(order.senderName)}</strong><small>${escapeHtml(order.senderPhone)}</small></div>
        <div><small>NGƯỜI NHẬN</small><strong>${escapeHtml(order.receiverName)}</strong><small>${escapeHtml(order.receiverPhone)}</small></div>
        <div><small>ĐỊA CHỈ LẤY HÀNG</small><strong>${escapeHtml(order.senderAddress)}</strong></div>
        <div><small>ĐỊA CHỈ GIAO HÀNG</small><strong>${escapeHtml(order.receiverAddress)}</strong></div>
      </div>
      <div class="tracking-foot">${assignment ? `Phân công #${assignment.id} · ${escapeHtml(assignment.driver?.name || 'Tài xế chưa rõ')} · ${escapeHtml(assignment.vehicle?.plateNumber || 'Chưa có xe')}` : 'Chưa có thông tin phân công.'} · Cước ${formatMoney(order.shippingFee)} · COD ${formatMoney(order.codAmount)}</div>
    </article>`;
    result.classList.remove('hidden');
  } catch (error) {
    showToast(error.message, true);
  }
}

function showPage(name) {
  $$('.page-section').forEach((section) => section.classList.toggle('active', section.id === `page-${name}`));
  $$('.nav-link').forEach((link) => link.classList.toggle('active', link.dataset.page === name));
  const active = $(`.nav-link[data-page="${name}"]`);
  $('#breadcrumbCurrent').textContent = active ? active.textContent.trim() : 'Tổng quan';
  $('#sidebar').classList.remove('open');
  if (name === 'dispatch') refreshAssignments();
  if (name === 'drivers') refreshDrivers();
  if (name === 'vehicles') refreshVehicles();
}

function handleAction(action) {
  if (action === 'new-order') openOrderModal();
  if (action === 'new-driver') openDriverModal();
  if (action === 'new-vehicle') openVehicleModal();
  if (action === 'new-assignment') openAssignmentModal();
}

document.addEventListener('click', (event) => {
  const pageLink = event.target.closest('[data-page]');
  const pageButton = event.target.closest('[data-page-link]');
  const actionButton = event.target.closest('[data-action]');
  const editButton = event.target.closest('[data-edit]');
  const deleteButton = event.target.closest('[data-delete]');
  if (pageLink) showPage(pageLink.dataset.page);
  if (pageButton) showPage(pageButton.dataset.pageLink);
  if (actionButton) handleAction(actionButton.dataset.action);
  if (editButton) openEdit(editButton.dataset.edit, editButton.dataset.id);
  if (deleteButton) deleteRecord(deleteButton.dataset.delete, deleteButton.dataset.id);
});

$('#modalClose').addEventListener('click', closeModal);
$('#modalCancel').addEventListener('click', closeModal);
$('#modalBackdrop').addEventListener('click', (event) => {
  if (event.target === event.currentTarget) closeModal();
});
$('#modalForm').addEventListener('submit', saveModal);
$('#menuToggle').addEventListener('click', () => $('#sidebar').classList.toggle('open'));
$('#orderSearch').addEventListener('input', renderOrders);
$('#orderFilter').addEventListener('change', renderOrders);
$('#driverSearch').addEventListener('input', renderDrivers);
$('#vehicleSearch').addEventListener('input', renderVehicles);
$('#refreshOrders').addEventListener('click', refreshOrders);
$('#refreshAssignments').addEventListener('click', refreshAssignments);
$('#refreshDrivers').addEventListener('click', refreshDrivers);
$('#refreshVehicles').addEventListener('click', refreshVehicles);
$('#trackingForm').addEventListener('submit', trackOrder);
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !$('#modalBackdrop').classList.contains('hidden')) closeModal();
});

$('#todayLabel').textContent = new Intl.DateTimeFormat('vi-VN', {
  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
}).format(new Date()).toLocaleUpperCase('vi');

refreshAll();
