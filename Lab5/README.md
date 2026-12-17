# Lab 5 Taking-Note

Ứng dụng React Native Android hỗ trợ đăng nhập Email/Password và Google, ghi chú riêng theo tài khoản và nhắc lịch bằng Firebase Cloud Messaging. Cloud Functions gửi push khi tạo ghi chú và kiểm tra lịch đến hạn mỗi phút. Mở thông báo để xem ghi chú, hoãn 10 phút hoặc bỏ qua nhắc lịch.

## Cấu hình Firebase

1. Trong Firebase Console, đăng ký ứng dụng Android với package **com.lab5** và tạo Cloud Firestore ở chế độ Native. Bật **Email/Password** và **Google** trong Authentication. Chọn email hỗ trợ khi bật Google.
2. Từ thư mục Lab5, chạy các lệnh sau để lấy SHA-1 của bản debug. Gradle dùng debug keystore riêng của máy tại `~/.android/debug.keystore`, được tạo ở lần build đầu tiên nếu chưa có.

   ```powershell
   npm.cmd ci
   npm.cmd --prefix functions ci
   .\android\gradlew.bat -p android :app:validateSigningDebug
   .\android\gradlew.bat -p android :app:signingReport
   ```

3. Thêm SHA-1 từ mục **Variant: debug** vào ứng dụng Android trong Firebase Console. Tải lại `google-services.json` và lưu ở `Lab5/android/app/google-services.json`. Ứng dụng đọc Web Client ID do Google Services Gradle plugin sinh ra từ file này.
4. Dùng Firebase CLI để triển khai rules, index và hai Cloud Functions vào cùng dự án. Thay `YOUR_PROJECT_ID` bằng ID dự án Firebase của bạn. Cloud Functions cần gói Blaze để deploy.

   ```powershell
   firebase login
   firebase deploy --project YOUR_PROJECT_ID --only firestore:rules,firestore:indexes,functions
   ```

Firestore tự tạo collection `notes` khi lưu ghi chú và `users/{uid}/devices` khi đăng ký thông báo. Cloud Functions dùng thông tin xác thực do Firebase cấp khi triển khai. Dữ liệu Lab4 chưa có `userId` nên không xuất hiện trong Lab5.

## Chạy ứng dụng

Dùng Node.js từ 22.11, JDK 21 và Android SDK platform 37, Build Tools 37.0.0, NDK 27.1.12297006. Để kiểm tra Google Sign-In và FCM, dùng thiết bị Android hoặc máy ảo có Google Play Services.

Từ thư mục Lab5, chạy Metro và cài app trong hai terminal riêng.

```powershell
npm.cmd start
npm.cmd run android
```

Chấp nhận quyền thông báo trên Android 13 trở lên. Khi chưa đặt file Firebase, app hiện màn hình **Set up Firebase**. Sau khi thêm hoặc thay file, hãy build lại app.

## Kịch bản demo

1. Đăng ký tài khoản A, đăng xuất rồi đăng nhập lại. Tạo ghi chú và nhận push. Đăng nhập tài khoản B, chẳng hạn qua Google, rồi kiểm tra danh sách của B. Quay lại A để xem và xóa ghi chú của A.
2. Tạo ghi chú có giờ nhắc tương lai gần. Kiểm tra mục **Upcoming reminders**, chỉnh giờ trong **Note details**, rồi thử nhận thông báo khi app đang mở và chạy nền. Scheduler kiểm tra mỗi phút nên thông báo có thể đến sau mốc đã đặt.
3. Chạm vào thông báo để mở ghi chú. Thử **Snooze 10 min** và kiểm tra lịch mới ở trang chủ. Thử **Dismiss** khi một lời nhắc đến hạn và **Remove reminder** để xóa giờ nhắc. Xác nhận ghi chú vẫn còn sau khi xóa riêng giờ nhắc.

```powershell
.\node_modules\.bin\tsc.cmd --noEmit
npm.cmd run lint
npm.cmd test -- --runInBand
npm.cmd --prefix functions run check
```
