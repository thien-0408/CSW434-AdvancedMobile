# Kịch bản quay Lab 4 · Ghi chú và thông báo FCM

**Thời lượng mục tiêu 3 phút 15 giây.** Quay trên Android. Clip cần cho thấy mở danh sách, thêm, xem và xóa ghi chú, nhận push khi có ghi chú mới, rồi chạm push để mở lại danh sách. [Đề Lab 4](Lab%204.pdf)

## Trước khi bấm quay

1. Mở **Lab 4 Notes** trên điện thoại và cấp quyền thông báo. Kiểm tra **My Notes** đã tải xong.
2. Trên PC, chạy `npm --prefix functions start` từ thư mục `Lab4` và chờ dòng **Sender ready**. Nếu dùng bản debug, giữ Metro chạy trong terminal riêng. Bộ gửi hiện tại theo dõi Firestore và gửi FCM qua Firebase Admin SDK. [Hướng dẫn chạy Lab 4](README.md)
3. Chuẩn bị nội dung ghi chú `Lab 4 demo - Submit the Firebase assignment`. Bật mic của trình quay màn hình nếu đọc lời thoại trực tiếp.

## Cảnh quay và lời thoại

| Thời gian | Thao tác trên điện thoại | Lời thoại gợi ý |
|---|---|---|
| **0:00–0:30** | Mở **Lab 4 Notes** từ màn hình chính. Giữ ở **My Notes** để thấy danh sách đã tải và nút **+ New note**. | “Đây là Lab 4, ứng dụng ghi chú React Native dùng Cloud Firestore để lưu dữ liệu và Firebase Cloud Messaging để gửi thông báo. Màn hình My Notes cập nhật theo thời gian thực khi dữ liệu thay đổi.” |
| **0:30–1:15** | Bấm **+ New note**, nhập nội dung demo và bấm **Save Note**. Khi về **My Notes**, giữ vài giây để thấy ghi chú mới hiện trên danh sách. | “Mình nhập một ghi chú mẫu rồi lưu. App ghi nội dung và thời điểm tạo lên Firestore. Danh sách cập nhật tự động và hiển thị ghi chú mới nhất ở đầu.” |
| **1:15–2:15** | Quay thông báo **New Note Added** khi xuất hiện. Bấm **Home** để về màn hình chính, kéo thanh thông báo xuống rồi chạm thông báo mang nội dung demo. Giữ màn hình **My Notes** sau khi app mở lại. | “Bộ gửi trên PC phát hiện tài liệu ghi chú vừa được tạo và gửi push đến topic `notes`. Nội dung thông báo trùng với ghi chú vừa lưu. Khi mình chạm vào thông báo từ màn hình chính, app mở lại đúng danh sách ghi chú.” |
| **2:15–2:55** | Chạm ghi chú demo trên **My Notes**, quay hộp thoại **Delete note?**, rồi xác nhận **Delete**. Giữ danh sách để thấy ghi chú demo biến mất. | “Chạm vào ghi chú để mở xác nhận xóa. Mình chọn Delete. Tài liệu bị xóa trong Firestore và danh sách tự cập nhật.” |
| **2:55–3:15** | Giữ ở **My Notes** và kết thúc video. | “Phần demo đã cho thấy việc thêm, hiển thị và xóa ghi chú, nhận thông báo khi tạo ghi chú mới, và mở danh sách bằng cách chạm vào push.” |

Nếu có hai thiết bị, có thể tạo ghi chú mới trên thiết bị A và quay thiết bị B nhận thông báo khi đang ở màn hình chính. Sau đó chạm thông báo trên B để mở **My Notes**.

## Kiểm tra khi chưa thấy push

- Kiểm tra terminal bộ gửi có dòng **Sender ready**, rồi tạo một ghi chú demo mới. Bộ gửi chỉ phát push cho ghi chú được thêm sau khi bắt đầu theo dõi Firestore.
- Kiểm tra quyền thông báo của **Lab 4 Notes** và xem ngăn thông báo nếu banner đã biến mất. Nội dung push cần trùng với ghi chú vừa thêm để clip thể hiện rõ luồng gửi.

Đề yêu cầu mã nguồn mang tên `StudentID_Lab4.rar`. Video có thể nộp riêng, kèm bản nén hoặc qua liên kết YouTube. [Định dạng nộp Lab 4](Lab%204.pdf)
