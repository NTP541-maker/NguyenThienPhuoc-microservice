import { useEffect, useMemo, useState } from 'react';
import { customerService, orderService } from './services/api.js';

const initialForm = {
  customerId: '',
  receiverName: '',
  receiverPhone: '',
  receiverAddress: '',
  parcelDescription: '',
  weight: '1',
  lengthCm: '',
  widthCm: '',
  heightCm: '',
  shippingFee: '30000',
  codAmount: '0',
};

function money(value) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 })
    .format(Number(value || 0));
}

function App() {
  const [customers, setCustomers] = useState([]);
  const [customersLoading, setCustomersLoading] = useState(true);
  const [customersError, setCustomersError] = useState('');
  const [form, setForm] = useState(initialForm);
  const [creating, setCreating] = useState(false);
  const [createdOrder, setCreatedOrder] = useState(null);
  const [trackingCode, setTrackingCode] = useState('');
  const [trackingOrder, setTrackingOrder] = useState(null);
  const [trackingError, setTrackingError] = useState('');
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [activeServiceTab, setActiveServiceTab] = useState('tracking');

  const selectedCustomer = useMemo(
    () => customers.find((customer) => String(customer.id) === String(form.customerId)),
    [customers, form.customerId],
  );

  useEffect(() => {
    let active = true;
    customerService.getAll()
      .then((result) => {
        if (!active) return;
        const available = result.filter((customer) => customer.active);
        setCustomers(available);
        if (available.length) {
          setForm((current) => ({ ...current, customerId: String(available[0].id) }));
        }
      })
      .catch((error) => {
        if (active) setCustomersError(error.message);
      })
      .finally(() => {
        if (active) setCustomersLoading(false);
      });
    return () => { active = false; };
  }, []);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setSubmitError('');
  }

  async function submitOrder(event) {
    event.preventDefault();
    setCreating(true);
    setSubmitError('');
    setCreatedOrder(null);
    const order = {
      customerId: Number(form.customerId),
      receiverName: form.receiverName.trim(),
      receiverPhone: form.receiverPhone.trim(),
      receiverAddress: form.receiverAddress.trim(),
      parcelDescription: form.parcelDescription.trim(),
      weight: Number(form.weight),
      lengthCm: form.lengthCm === '' ? null : Number(form.lengthCm),
      widthCm: form.widthCm === '' ? null : Number(form.widthCm),
      heightCm: form.heightCm === '' ? null : Number(form.heightCm),
      shippingFee: Number(form.shippingFee),
      codAmount: Number(form.codAmount),
    };
    try {
      const result = await orderService.create(order);
      setCreatedOrder(result);
      setForm((current) => ({
        ...initialForm,
        customerId: current.customerId,
      }));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      setSubmitError(error.message);
    } finally {
      setCreating(false);
    }
  }

  async function trackOrder(event) {
    event.preventDefault();
    setTrackingLoading(true);
    setTrackingError('');
    setTrackingOrder(null);
    try {
      const result = await orderService.getById(trackingCode.trim());
      setTrackingOrder(result);
    } catch (error) {
      setTrackingError(error.message);
    } finally {
      setTrackingLoading(false);
    }
  }

  return (
    <div className="client-app" id="top">
      <div className="utility-bar">
        <div className="utility-bar-inner">
          <span>GỬI HÀNG CHỦ ĐỘNG · THEO DÕI MINH BẠCH</span>
          <a href="#support">Tìm hiểu dịch vụ <span aria-hidden="true">→</span></a>
        </div>
      </div>
      <header className="site-header">
        <a className="client-brand" href="#top" aria-label="Giao Hàng Nhanh">
          <span className="client-brand-mark">GHN</span>
          <span><strong>Giao Hàng Nhanh</strong><small>GỬI HÀNG TOÀN QUỐC</small></span>
        </a>
        <nav className="header-nav" aria-label="Điều hướng">
          <a className="nav-active" href="#top">Trang chủ</a>
          <a href="#services">Dịch vụ</a>
          <a href="#tracking" onClick={() => setActiveServiceTab('tracking')}>Tra cứu vận đơn</a>
          <a href="#guides">Tin tức & hướng dẫn</a>
          <a href="#support">Hỗ trợ</a>
        </nav>
        <a className="header-cta" href="#create">Tạo đơn <span aria-hidden="true">→</span></a>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="hero-kicker"><span></span> GIAO HÀNG TẬN TÂM · KẾT NỐI MỌI NHÀ</div>
            <h1>Gửi trọn yêu thương,<br /><em>giao nhanh an tâm.</em></h1>
            <p>Tạo đơn giao hàng nhanh chóng, theo dõi hành trình rõ ràng và chủ động trong từng lần gửi.</p>
            <a className="hero-cta" href="#create">Tạo đơn ngay <span>→</span></a>
            <div className="hero-trust"><span>✓</span> Thông tin được xác nhận trước khi tạo vận đơn</div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="art-sun"></div><div className="art-route route-one"></div><div className="art-route route-two"></div>
            <div className="art-package"><div className="package-tape"></div><div className="package-label"><i></i><i></i><i></i></div><div className="package-stamp">GHN</div></div>
            <div className="art-pin pin-a"><span>●</span></div><div className="art-pin pin-b"><span>●</span></div>
            <div className="art-spark spark-a">✦</div><div className="art-spark spark-b">✧</div>
            <div className="art-caption"><span className="caption-dot"></span><span><strong>Đơn hàng được bảo vệ</strong><small>Theo dõi rõ từng chặng đường</small></span></div>
          </div>
          <div className="hero-shape"></div>
        </section>

        <section className="service-strip" id="services" aria-label="Dịch vụ và tiện ích">
          <div><span className="strip-icon strip-red">↗</span><span><strong>Gửi hàng tiện lợi</strong><small>Tạo vận đơn trực tuyến</small></span></div>
          <div><span className="strip-icon strip-green">◎</span><span><strong>Minh bạch hành trình</strong><small>Tra cứu trạng thái dễ dàng</small></span></div>
          <div><span className="strip-icon strip-gold">₫</span><span><strong>Chủ động COD</strong><small>Nhập tiền thu hộ linh hoạt</small></span></div>
          <div><span className="strip-icon strip-blue">♡</span><span><strong>Đồng hành tận tâm</strong><small>Hỗ trợ trong suốt hành trình</small></span></div>
        </section>

        <section className="workflow">
          <div className="workflow-heading"><div><p className="section-kicker">BẮT ĐẦU GỬI HÀNG</p><h2>Chỉ vài bước để gửi đơn</h2></div><p>Điền thông tin người nhận và kiện hàng.<br />Chúng tôi sẽ tiếp nhận yêu cầu của bạn.</p></div>
          <div className="steps"><div className="step active"><span>01</span><strong>Thông tin gửi hàng</strong></div><i></i><div className="step"><span>02</span><strong>Xác nhận vận đơn</strong></div><i></i><div className="step"><span>03</span><strong>Theo dõi giao hàng</strong></div></div>
        </section>

        {createdOrder && (
          <section className="success-card" role="status">
            <div className="success-check">✓</div>
            <div><p className="section-kicker">TẠO VẬN ĐƠN THÀNH CÔNG</p><h2>Mã đơn hàng <strong>#{createdOrder.id}</strong></h2><p>Đơn đang ở trạng thái {createdOrder.status === 'NEW' ? 'mới tạo' : createdOrder.status}. Lưu lại mã đơn để tiện tra cứu.</p></div>
            <a href="#tracking" onClick={() => {
              setTrackingCode(String(createdOrder.id));
              setActiveServiceTab('tracking');
            }}>Theo dõi đơn <span>→</span></a>
          </section>
        )}

        <section className="form-section" id="create">
          <div className="form-intro"><p className="section-kicker">THÔNG TIN VẬN CHUYỂN</p><h2>Tạo đơn giao hàng</h2><p>Thông tin người gửi được xác thực từ hồ sơ khách hàng.</p></div>
          <form className="shipment-form" onSubmit={submitOrder}>
            {customersError && <div className="notice notice-error"><strong>Chưa tải được hồ sơ khách hàng.</strong> {customersError}</div>}
            <div className="form-card">
              <div className="form-card-heading"><span className="form-step-number">1</span><div><h3>Người gửi & người nhận</h3><p>Kiểm tra kỹ số điện thoại và địa chỉ giao hàng.</p></div></div>
              <div className="form-card-content">
                <div className="sender-summary">
                  <div className="field-label"><label htmlFor="customerId">Hồ sơ người gửi <b>*</b></label><span>Được kiểm tra qua Customer Service</span></div>
                  <select id="customerId" name="customerId" value={form.customerId} onChange={updateField} required disabled={customersLoading || customers.length === 0}>
                    {customersLoading && <option value="">Đang tải hồ sơ...</option>}
                    {!customersLoading && customers.length === 0 && <option value="">Chưa có khách hàng khả dụng</option>}
                    {customers.map((customer) => <option value={customer.id} key={customer.id}>{customer.name} · {customer.phone}</option>)}
                  </select>
                  {selectedCustomer && <div className="sender-address"><span>✓</span><div><strong>{selectedCustomer.name} · {selectedCustomer.phone}</strong><small>{selectedCustomer.defaultAddress}</small></div></div>}
                </div>
                <div className="form-grid">
                  <label className="field"><span>Tên người nhận <b>*</b></span><input name="receiverName" value={form.receiverName} onChange={updateField} placeholder="Nhập họ và tên người nhận" maxLength="150" required></input></label>
                  <label className="field"><span>Số điện thoại người nhận <b>*</b></span><input name="receiverPhone" type="tel" value={form.receiverPhone} onChange={updateField} placeholder="Ví dụ: 0912 345 678" pattern="[0-9+() -]{8,20}" required></input></label>
                  <label className="field full"><span>Địa chỉ giao hàng <b>*</b></span><input name="receiverAddress" value={form.receiverAddress} onChange={updateField} placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành" maxLength="500" required></input></label>
                </div>
              </div>
            </div>

            <div className="form-card">
              <div className="form-card-heading"><span className="form-step-number">2</span><div><h3>Thông tin kiện hàng</h3><p>Cung cấp kích thước và khối lượng kiện hàng.</p></div></div>
              <div className="form-card-content">
                <div className="form-grid">
                  <label className="field full"><span>Mô tả hàng hóa</span><textarea name="parcelDescription" value={form.parcelDescription} onChange={updateField} placeholder="Ví dụ: Quần áo, đồ gia dụng..." maxLength="1000" rows="2"></textarea></label>
                  <label className="field"><span>Khối lượng (kg) <b>*</b></span><div className="input-unit"><input name="weight" type="number" min="0.01" step="0.01" value={form.weight} onChange={updateField} required></input><i>kg</i></div></label>
                  <div className="dimension-field"><span>Kích thước (cm)</span><div className="dimension-inputs"><input aria-label="Chiều dài cm" name="lengthCm" type="number" min="0" placeholder="Dài" value={form.lengthCm} onChange={updateField}></input><b>×</b><input aria-label="Chiều rộng cm" name="widthCm" type="number" min="0" placeholder="Rộng" value={form.widthCm} onChange={updateField}></input><b>×</b><input aria-label="Chiều cao cm" name="heightCm" type="number" min="0" placeholder="Cao" value={form.heightCm} onChange={updateField}></input></div></div>
                </div>
              </div>
            </div>

            <div className="form-card">
              <div className="form-card-heading"><span className="form-step-number">3</span><div><h3>Cước phí & thu hộ</h3><p>Thông tin phí hiện nhập thủ công trong phạm vi Lab 03.</p></div></div>
              <div className="form-card-content">
                <div className="form-grid">
                  <label className="field"><span>Cước vận chuyển (₫) <b>*</b></span><input name="shippingFee" type="number" min="0" step="1" value={form.shippingFee} onChange={updateField} required></input><small className="field-hint">Chưa kết nối dịch vụ tính cước tự động.</small></label>
                  <label className="field"><span>Tiền thu hộ COD (₫)</span><input name="codAmount" type="number" min="0" step="1" value={form.codAmount} onChange={updateField}></input><small className="field-hint">Nhập 0 nếu đơn không thu hộ.</small></label>
                </div>
              </div>
            </div>

            {submitError && <div className="notice notice-error"><strong>Không thể tạo đơn.</strong> {submitError}</div>}
            <div className="submit-row"><span><i>♧</i> Tạo đơn đồng nghĩa với việc xác nhận thông tin trên là chính xác.</span><button type="submit" className="submit-button" disabled={creating || customersLoading || customers.length === 0}>{creating ? 'Đang xác nhận...' : 'Xác nhận tạo đơn'} <b>→</b></button></div>
          </form>
        </section>

        <section className="tracking-section" id="tracking">
          <div className="tracking-heading">
            <div className="tracking-copy"><p className="section-kicker">TRUNG TÂM TIỆN ÍCH</p><h2>Tra cứu & dịch vụ</h2><p>Chủ động gửi hàng và kiểm tra trạng thái đơn của bạn.</p></div>
            <span className="tracking-heading-note"><span aria-hidden="true">✓</span> Nhanh chóng · Thuận tiện · Minh bạch</span>
          </div>
          <div className="tracking-panel">
            <div className="tracking-tabs" role="tablist" aria-label="Tra cứu và dịch vụ">
              <button type="button" id="tracking-tab" role="tab" aria-selected={activeServiceTab === 'tracking'} aria-controls="tracking-panel" className={activeServiceTab === 'tracking' ? 'active' : ''} onClick={() => setActiveServiceTab('tracking')}>
                <span aria-hidden="true">⌕</span> Tra cứu vận đơn
              </button>
              <button type="button" id="services-tab" role="tab" aria-selected={activeServiceTab === 'services'} aria-controls="tracking-panel" className={activeServiceTab === 'services' ? 'active' : ''} onClick={() => setActiveServiceTab('services')}>
                <span aria-hidden="true">▦</span> Dịch vụ
              </button>
            </div>
            <div className="tracking-panel-content" id="tracking-panel" role="tabpanel" aria-labelledby={activeServiceTab === 'tracking' ? 'tracking-tab' : 'services-tab'}>
              {activeServiceTab === 'tracking' ? (
                <div className="tracking-search-view">
                  <div className="tracking-form-intro">
                    <span className="tracking-illustration" aria-hidden="true">GHN</span>
                    <div><h3>Tra cứu hành trình đơn hàng</h3><p>Nhập mã đơn để xem trạng thái vận chuyển mới nhất.</p></div>
                  </div>
                  <form className="tracking-form" onSubmit={trackOrder}>
                    <label htmlFor="trackingCode">Mã vận đơn</label>
                    <div><input id="trackingCode" inputMode="numeric" value={trackingCode} onChange={(event) => setTrackingCode(event.target.value)} placeholder="Ví dụ: 1001" required></input><button type="submit" disabled={trackingLoading}>{trackingLoading ? 'Đang tra...' : 'Tra cứu'} <b aria-hidden="true">→</b></button></div>
                  </form>
                </div>
              ) : (
                <div className="service-panel-grid">
                  <a className="service-panel-card" href="#create"><span className="service-card-icon">↗</span><strong>Tạo vận đơn</strong><small>Gửi yêu cầu giao hàng trực tuyến trong vài bước.</small><span className="service-card-link">Bắt đầu tạo đơn <b aria-hidden="true">→</b></span></a>
                  <button className="service-panel-card" type="button" onClick={() => setActiveServiceTab('tracking')}><span className="service-card-icon">⌕</span><strong>Tra cứu đơn hàng</strong><small>Kiểm tra trạng thái hiện tại bằng mã vận đơn.</small><span className="service-card-link">Tra cứu ngay <b aria-hidden="true">→</b></span></button>
                  <a className="service-panel-card" href="#create"><span className="service-card-icon">₫</span><strong>Dịch vụ thu hộ COD</strong><small>Nhập số tiền cần thu hộ trong biểu mẫu tạo đơn.</small><span className="service-card-link">Tìm hiểu cách gửi <b aria-hidden="true">→</b></span></a>
                </div>
              )}
            </div>
          </div>
        </section>
        {trackingError && <div className="tracking-message error-message">{trackingError}</div>}
        {trackingOrder && <article className="tracking-card"><div className="tracking-card-top"><div><small>MÃ VẬN ĐƠN</small><h3>#{trackingOrder.id}</h3></div><span className="order-status">{trackingOrder.status}</span></div><div className="tracking-card-route"><div><i></i><small>NGƯỜI GỬI</small><strong>{trackingOrder.senderName}</strong><p>{trackingOrder.senderAddress}</p></div><div className="route-line"></div><div><i></i><small>NGƯỜI NHẬN</small><strong>{trackingOrder.receiverName}</strong><p>{trackingOrder.receiverAddress}</p></div></div><div className="tracking-card-bottom"><span>Khối lượng <strong>{trackingOrder.weight} kg</strong></span><span>Cước phí <strong>{money(trackingOrder.shippingFee)}</strong></span><span>COD <strong>{money(trackingOrder.codAmount)}</strong></span></div></article>}

        <section className="guides-section" id="guides">
          <div className="guides-heading">
            <div><p className="section-kicker">CẨM NANG GỬI HÀNG</p><h2>Thông tin hữu ích cho bạn</h2></div>
            <a href="#create">Bắt đầu gửi hàng <span aria-hidden="true">→</span></a>
          </div>
          <div className="guide-grid">
            <article className="guide-card"><div className="guide-card-top"><span className="guide-icon guide-icon-red">01</span><span className="guide-category">HƯỚNG DẪN</span></div><h3>Chuẩn bị thông tin người nhận</h3><p>Kiểm tra họ tên, số điện thoại và địa chỉ giao hàng trước khi xác nhận vận đơn.</p><a href="#create">Tạo đơn hàng <span aria-hidden="true">→</span></a></article>
            <article className="guide-card"><div className="guide-card-top"><span className="guide-icon guide-icon-gold">02</span><span className="guide-category">TRA CỨU</span></div><h3>Theo dõi đơn hàng dễ dàng</h3><p>Sau khi tạo đơn, lưu lại mã vận đơn để kiểm tra trạng thái bất cứ lúc nào.</p><a href="#tracking" onClick={() => setActiveServiceTab('tracking')}>Tra cứu vận đơn <span aria-hidden="true">→</span></a></article>
            <article className="guide-card"><div className="guide-card-top"><span className="guide-icon guide-icon-green">03</span><span className="guide-category">LƯU Ý</span></div><h3>Chủ động với dịch vụ COD</h3><p>Nếu cần thu hộ, nhập số tiền COD chính xác trong phần cước phí khi tạo đơn.</p><a href="#create">Tìm hiểu cách gửi <span aria-hidden="true">→</span></a></article>
          </div>
        </section>

        <section className="bottom-note" id="support"><span>✦</span><div><strong>Chúng tôi luôn sẵn sàng đồng hành cùng bạn</strong><p>Hệ thống hiện hỗ trợ tạo đơn và tra cứu trạng thái; thông tin hành trình chi tiết sẽ được bổ sung ở các bước tiếp theo.</p></div></section>
      </main>
      <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-about"><a className="client-brand footer-brand" href="#top"><span className="client-brand-mark">GHN</span><span><strong>Giao Hàng Nhanh</strong><small>GỬI HÀNG TOÀN QUỐC</small></span></a><p>Nền tảng giao hàng thực hành, tập trung vào trải nghiệm tạo đơn rõ ràng và tra cứu thuận tiện.</p></div>
          <div className="footer-links"><strong>DỊCH VỤ</strong><a href="#create">Tạo vận đơn</a><a href="#tracking" onClick={() => setActiveServiceTab('tracking')}>Tra cứu đơn hàng</a><a href="#create">Thu hộ COD</a></div>
          <div className="footer-links"><strong>HỖ TRỢ</strong><a href="#guides">Hướng dẫn gửi hàng</a><a href="#support">Thông tin dịch vụ</a><a href="#top">Về Giao Hàng Nhanh</a></div>
          <div className="footer-project"><span className="footer-project-mark">03</span><div><strong>ĐỒ ÁN THỰC HÀNH</strong><p>Microservices Lab 03<br />Quản lý giao hàng</p></div></div>
        </div>
        <div className="footer-bottom"><span>Giao Hàng Nhanh · Bản mô phỏng Lab 03</span><span>Giao diện học tập độc lập, không phải website chính thức.</span><a href="#top">Lên đầu trang ↑</a></div>
      </footer>
    </div>
  );
}

export default App;
