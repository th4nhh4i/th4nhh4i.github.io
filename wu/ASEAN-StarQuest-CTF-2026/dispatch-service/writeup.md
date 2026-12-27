---
title: "Dispatch Service"
ctf: "ASEAN StarQuest CTF 2026"
date: 2026-12-25
category: crypto
difficulty: null
points: null
flag_format: "AJCCBC{...}"
author: Th4nhH4i
---

# Dispatch Service

## Summary

Một ticket chứa JSON dễ khiến mình chú ý ngay tới nội dung của nó. Nhưng khi đánh giá quyết định mở vault, điều cần hỏi trước tiên là dịch vụ đã xác thực những byte nào và ai được phép thực hiện thao tác đó.

## Solution

### Step 1: Hai ticket, ba câu hỏi

Ghi chép của bài Dispatch Service xoay quanh hai ticket, dữ liệu telemetry và bước kiểm tra ở vault. Mình tách chúng thành ba câu hỏi: thông điệp được biểu diễn thế nào, dịch vụ xác nhận tính toàn vẹn ra sao và chính sách nào quyết định quyền truy cập?

Một bộ phân tích JSON chỉ trả lời câu hỏi đầu. Nó có thể đọc được tên trường và giá trị nhưng không thể chứng minh ai đã phát hành ticket. Ngay cả khi thông điệp hợp lệ, dịch vụ vẫn phải đối chiếu mục đích sử dụng của nó trước khi cho phép mở vault.


### Step 2: Kiểm tra cơ chế tiếp nhận AES-GCM

Ở phía nhận, mình muốn thấy một điểm kiểm tra rõ ràng: thư viện AEAD xác thực thành công trước khi ứng dụng dùng nội dung. Nếu xác thực thất bại, quy trình phải dừng và không đưa dữ liệu chưa tin cậy cho phần xử lý nghiệp vụ.

Ở phía phát hành, mình sẽ kiểm tra cách quản lý nonce cho từng khóa, nhất là lúc dịch vụ khởi động lại hoặc có nhiều tiến trình cùng phát ticket. Log vận hành chỉ cần mã sự kiện, phiên bản khóa và trạng thái xác thực; không cần lưu nguyên ticket hoặc khóa.


### Step 3: Phân biệt hai loại quyết định

Trong bộ kiểm thử nội bộ, mình tách ba tình huống để khi có lỗi còn biết phải sửa ở đâu:

```text
Xác thực     Phân quyền        Kết quả mong đợi
Thất bại     Không xét         Dừng trước khi đọc nội dung
Thành công   Không phù hợp     Từ chối thao tác vault
Thành công   Phù hợp           Xử lý theo chính sách
```

Đây là ghi chú phòng thủ dựa trên bài giải Dispatch Service. Flag bên dưới được chép từ kết quả đã lưu, không phải đầu ra của một phiên kiểm thử mới.

## Flag

Flag theo bài giải gốc

```text
AJCCBC{gcm_f0rb1dd3n_gh4sh_k3y-c0df528bedafd8af5cb5a6e7cb78231b}
```
