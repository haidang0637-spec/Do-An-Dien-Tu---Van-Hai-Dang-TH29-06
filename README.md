# 💬 Web Chat Support System

Ứng dụng **Web Chat Support** cho phép **Admin và Người dùng trao đổi tin nhắn trực tuyến** nhằm hỗ trợ và giải đáp thắc mắc nhanh chóng.
Hệ thống hoạt động theo cơ chế **chat thời gian thực**, giúp việc giao tiếp trở nên thuận tiện và hiệu quả.

---

## 📖 Tổng quan dự án

Web Chat Support System được xây dựng nhằm cung cấp một nền tảng hỗ trợ khách hàng trực tuyến.
Người dùng có thể gửi câu hỏi hoặc yêu cầu hỗ trợ, và Admin sẽ phản hồi trực tiếp thông qua giao diện quản trị.

Mục tiêu của hệ thống:

* Tăng tốc độ phản hồi cho người dùng
* Hỗ trợ khách hàng trực tuyến
* Quản lý các cuộc trò chuyện dễ dàng

---

## ✨ Tính năng của hệ thống

### Người dùng

* Tạo tài khoản và đăng nhập
* Gửi tin nhắn hỗ trợ đến Admin
* Nhận phản hồi trực tiếp
* Xem lại lịch sử trò chuyện

### Admin

* Đăng nhập trang quản trị
* Theo dõi danh sách cuộc trò chuyện
* Trả lời tin nhắn của người dùng
* Quản lý thông tin người dùng
* Xem lịch sử chat

---

## 🛠 Công nghệ sử dụng

Dự án được xây dựng bằng các công nghệ web phổ biến:

| Công nghệ             | Vai trò                 |
| --------------------- | ----------------------- |
| HTML                  | Tạo cấu trúc trang web  |
| CSS                   | Thiết kế giao diện      |
| JavaScript            | Xử lý tương tác         |
| PHP / NodeJS          | Xử lý logic phía server |
| MySQL / MongoDB       | Lưu trữ dữ liệu         |
| Socket.io / WebSocket | Chat realtime           |

---

## ⚙️ Hướng dẫn cài đặt

### Bước 1: Clone project

```bash
git clone https://github.com/haidang0637-spec/Do-An-Dien-Tu---Van-Hai-Dang-TH29-06.git
```

### Bước 2: Vào thư mục dự án

```bash
cd Do-An-Dien-Tu---Van-Hai-Dang-TH29-06
```

### Bước 3: Cài đặt thư viện cần thiết

```bash
npm install
```

### Bước 4: Khởi động server

```bash
npm start
```

---

## 🌍 Truy cập hệ thống

Sau khi chạy server thành công, mở trình duyệt và truy cập:

```
http://localhost:3000
```

---

## 🗄 Ví dụ dữ liệu tin nhắn

| ID | User ID | Nội dung                      | Người gửi | Thời gian |
| -- | ------- | ----------------------------- | --------- | --------- |
| 1  | 3       | Xin chào admin                | User      | 09:20     |
| 2  | 3       | Tôi có thể hỗ trợ gì cho bạn? | Admin     | 09:21     |

---

## 🔐 Bảo mật hệ thống

Hệ thống có các cơ chế bảo mật cơ bản:

* Xác thực đăng nhập
* Phân quyền Admin và User
* Mã hóa mật khẩu người dùng

---

## 🚀 Phát triển trong tương lai

Một số tính năng có thể bổ sung:

* Thông báo tin nhắn mới
* Gửi hình ảnh hoặc file
* Chat nhóm
* Lưu trữ lịch sử chat lâu dài
* Tích hợp chatbot AI

---

## 👨‍💻 Author

**Van Hai Dang**

---

## 📜 License

Distributed under the MIT License.
