# Giao Hàng Nhanh — Hệ thống quản lý giao hàng

Ứng dụng giao nhận theo kiến trúc microservices, phát triển trong các bài thực hành Lab 01, Lab 02 và Lab 03. Dự án gồm giao diện khách hàng, dashboard quản trị và các dịch vụ quản lý khách hàng, vận đơn, tài xế, phương tiện.

> “Giao Hàng Nhanh” được dùng làm tên hiển thị cho bản mô phỏng học tập này. Giao diện và biểu tượng chữ GHN được thiết kế riêng; đây không phải website chính thức và không đại diện cho doanh nghiệp cùng tên.

## Tính năng

- Tạo vận đơn và tra cứu trạng thái từ giao diện React.
- Xác thực người gửi qua Customer Service trước khi Order Service lưu vận đơn.
- Quản lý hồ sơ khách hàng, địa chỉ, tài xế, phương tiện và phân công giao hàng.
- Dùng DTO, validation, xử lý lỗi tập trung và dữ liệu mẫu.

## Kiến trúc

```mermaid
flowchart LR
    Client["React Client :5173"] -->|Khách hàng| Customer["Customer Service :8083"]
    Client -->|Tạo / tra cứu vận đơn| Order["Order Service :8081"]
    Order -->|RestClient: xác minh người gửi| Customer
    Admin["Admin Dashboard :5500"] --> Customer
    Admin --> Order
    Admin --> Delivery["Delivery Service :8082"]
    Customer --> CustomerDB[("MySQL: customer_db")]
    Order --> OrderDB[("MySQL: order_db")]
    Delivery --> DeliveryDB[("SQL Server: delivery_db")]
```

### Các dịch vụ

| Thành phần | Thư mục hiện tại | Cổng | Cơ sở dữ liệu | Trách nhiệm |
|---|---|---:|---|---|
| Customer Service | `customer-service` | 8083 | MySQL `customer_db` | Hồ sơ khách hàng và địa chỉ |
| Order Service | `product-service` | 8081 | MySQL `order_db` | Vận đơn, kiện hàng, cước phí và COD |
| Delivery Service | `order-service` | 8082 | SQL Server `delivery_db` | Tài xế, phương tiện và phân công |
| React Client | `frontend/client` | 5173 | — | Tạo và tra cứu vận đơn |
| Admin Dashboard | `frontend/admin` | 5500 | — | Dashboard vận hành |

Hai thư mục `product-service` và `order-service` được giữ nguyên tên từ các bài Lab trước; tên ứng dụng và package bên trong vẫn theo đúng vai trò Order và Delivery.

## Cấu trúc repository

```text
.
|-- customer-service/       # Customer Service
|-- product-service/        # Order Service
|-- order-service/          # Delivery Service
|-- frontend/
|   |-- admin/
|   `-- client/
|-- .gitignore
`-- README.md
```

## Công nghệ

- Java 21, Spring Boot, Spring Web, Spring Data JPA, Hibernate, Maven
- MySQL cho Customer và Order; SQL Server cho Delivery
- React, Vite, JavaScript cho Client
- HTML, CSS, JavaScript cho Admin Dashboard

## Yêu cầu

- JDK 21 và Maven 3.9 trở lên
- Node.js và npm
- MySQL (có thể dùng MySQL trong XAMPP) để chạy Customer và Order
- SQL Server chỉ cần cho Delivery Service và chức năng phân công
- Python 3 chỉ cần nếu muốn chạy Admin bằng web server đơn giản

## Chuẩn bị cơ sở dữ liệu

Trong MySQL Workbench hoặc phpMyAdmin, tạo hai database rỗng:

```sql
CREATE DATABASE customer_db;
CREATE DATABASE order_db;
```

Customer và Order Service tự tạo bảng khi khởi động. Nếu dùng SQL Server, tạo database `delivery_db` trước khi chạy Delivery Service.

Đặt mật khẩu qua biến môi trường trong **từng terminal chạy service**; không ghi mật khẩu vào README hoặc commit lên GitHub:

```powershell
$env:MYSQL_PASSWORD='mat_khau_MySQL_cua_ban'
```

Chạy lệnh trên trong terminal của Customer và Order nếu MySQL có mật khẩu. Nếu tài khoản MySQL không có mật khẩu, có thể bỏ qua biến này. Delivery Service đọc biến `SQLSERVER_PASSWORD`.

Khi các bảng chưa có dữ liệu, ứng dụng thêm 5 khách hàng kèm địa chỉ mặc định, 5 tài xế và 5 phương tiện. Vận đơn được tạo qua giao diện hoặc API.

## Chạy ứng dụng

Mở mỗi service trong một terminal riêng. Chạy Customer trước để Order Service có thể gọi API xác minh khách hàng.

### 1. Customer Service

```powershell
Set-Location .\customer-service
mvn spring-boot:run
```

### 2. Order Service

```powershell
Set-Location .\product-service
.\mvnw.cmd spring-boot:run
```

Đặt `$env:MYSQL_PASSWORD` trước khi chạy nếu MySQL có mật khẩu.

### 3. Delivery Service (tùy chọn)

```powershell
Set-Location .\order-service
.\mvnw.cmd spring-boot:run
```

Đặt `$env:SQLSERVER_PASSWORD` nếu SQL Server yêu cầu mật khẩu.

### 4. React Client

```powershell
Set-Location .\frontend\client
npm install
npm run dev
```

Mở [http://localhost:5173](http://localhost:5173). Có thể chỉnh URL API trong `frontend/client/.env`; file `.env` không được commit.

### 5. Admin Dashboard (tùy chọn)

```powershell
Set-Location .\frontend\admin
python -m http.server 5500
```

Mở [http://localhost:5500](http://localhost:5500). Dashboard cần các service và database tương ứng đang hoạt động.

## API tiêu biểu

| Service | API |
|---|---|
| Customer | `GET/POST /api/customers`, `GET/PUT/DELETE /api/customers/{id}` |
| Customer Address | CRUD `/api/addresses` và `/api/addresses/{id}` |
| Order | CRUD `/api/orders` và `/api/orders/{id}` |
| Delivery | CRUD `/api/drivers`, `/api/vehicles`, `/api/assignments` và endpoint theo ID |

Order Service nhận `customerId`, sau đó lấy thông tin người gửi từ Customer Service. Client không gửi thông tin người gửi để ghi trực tiếp vào vận đơn.

Ví dụ tạo đơn (`POST http://localhost:8081/api/orders`):

```json
{
  "customerId": 1,
  "receiverName": "Trần Bình",
  "receiverPhone": "0902000007",
  "receiverAddress": "25 Đường B, Quận 3, TP. Hồ Chí Minh",
  "parcelDescription": "Hồ sơ",
  "weight": 1.5,
  "lengthCm": 20,
  "widthCm": 10,
  "heightCm": 5,
  "shippingFee": 35000,
  "codAmount": 150000
}
```

Ví dụ tạo phân công (`POST http://localhost:8082/api/assignments`):

```json
{
  "orderId": 1,
  "driverId": 1,
  "vehicleId": 1,
  "status": "ASSIGNED",
  "resultNote": "Giao trong giờ hành chính"
}
```

Order Service trả `404` nếu không tìm thấy khách hàng, `503` nếu Customer Service không kết nối được và `502` nếu dịch vụ phụ thuộc trả lỗi.

## Kiểm tra

- Chạy `mvn test` trong `customer-service`.
- Chạy `.\mvnw.cmd test` trong `product-service` và `order-service`.
- Build React Client bằng `npm run build` trong `frontend/client`.

## Phạm vi hiện tại

Giá cước được nhập thủ công; Pricing & Promotion, Fleet & Zone, Payment & COD và Tracking & Notification chưa được tách thành service riêng. Tra cứu hiển thị trạng thái hiện tại, chưa có timeline chi tiết các sự kiện giao hàng.
