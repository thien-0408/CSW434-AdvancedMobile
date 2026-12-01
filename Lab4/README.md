# Lab 4 Notes

Ứng dụng React Native cho Android lưu ghi chú trong collection `notes` của Cloud Firestore. Màn hình **My Notes** cập nhật theo thời gian thực và sắp xếp ghi chú mới nhất trước. Chạm vào ghi chú để xác nhận xóa. Khi có ghi chú mới, Firebase Admin SDK gửi thông báo đến các thiết bị đã đăng ký topic `notes`. Chạm vào thông báo sẽ mở danh sách ghi chú.

## Cấu hình và chạy

1. Dùng Node.js 22.11 trở lên, JDK 21 và Android SDK với platform 37, Build Tools 37.0.0 và NDK 27.1.12297006. Để thử FCM, dùng điện thoại Android có Google Play Services hoặc máy ảo Android có Google Play.
2. Trong Firebase Console, tạo dự án của bạn và thêm ứng dụng Android có package `com.lab4`. Tải `google-services.json` vào `android/app/`.
3. Tạo Cloud Firestore trong cùng dự án. Chế độ Test mode trong hướng dẫn cấp quyền đọc và ghi công khai trong thời gian thử nghiệm, nên chỉ dùng dữ liệu demo. Mỗi ghi chú có `text` kiểu chuỗi và `createdAt` kiểu timestamp. Màn hình danh sách truy vấn theo `createdAt`.
4. Vào **Project settings → Service accounts** và tạo khóa Firebase Admin của cùng dự án. Lưu khóa tại `functions/service-account-key.json` trên máy chạy bộ gửi. Git bỏ qua cả hai tệp cấu hình. Giữ khóa Admin ngoài bản nộp.
5. Cài thư viện tại thư mục Lab4.

   ```powershell
   npm ci
   npm --prefix functions ci
   ```

6. Mở các terminal riêng tại thư mục Lab4. Chạy bộ gửi trước và chờ dòng `Sender ready`. Sau đó chạy Metro và cài ứng dụng trên Android.

   ```powershell
   npm --prefix functions start
   npm start
   npm run android
   ```

## Kiểm tra

- Mở ứng dụng trên hai thiết bị dùng cùng dự án Firebase và cấp quyền thông báo. Từ thiết bị thứ nhất, tạo ghi chú bằng **Save Note** rồi xem danh sách trên thiết bị thứ hai tự cập nhật.
- Trên thiết bị thứ hai, thử nhận thông báo khi app đang mở, chạy nền và đã vuốt khỏi danh sách gần đây. Chạm vào thông báo để mở **My Notes**, kể cả từ màn hình **New note**.
- Chạm vào ghi chú và xác nhận **Delete**. Danh sách trên cả hai thiết bị sẽ cập nhật và không phát thông báo mới.
- Theo PDF, nộp mã nguồn dưới tên `StudentID_Lab4.rar` và video khoảng 3 phút trở lên. Video cần cho thấy mở app, thêm, xem và xóa ghi chú, nhận thông báo và chạm để mở lại app.

```powershell
npx tsc --noEmit
npm run lint
npm test -- --runInBand
npm --prefix functions test
```
