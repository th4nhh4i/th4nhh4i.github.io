---
title: "Echo KEM"
ctf: "ASEAN StarQuest CTF 2026"
date: 2026-12-25
category: crypto
difficulty: null
points: null
flag_format: "AJCCBC{...}"
author: Th4nhH4i
---

# Echo KEM

## Summary

Bản ghi trao đổi khóa và thông điệp telemetry xuất hiện trong cùng một bài, nhưng chúng trả lời hai câu hỏi khác nhau. Mình tách hai lớp này khi đọc lại kết quả Echo KEM.

## Solution

### Step 1: KEM nằm ở phần nào của giao thức?

KEM là cơ chế đóng gói khóa. Vai trò của nó là giúp hai phía thiết lập bí mật dùng chung. Bản ghi ở bước này không phải bản tin cảm biến, cũng không phải một tài liệu JSON chỉ cần mở ra là đọc được.

Trong ghi chép Echo KEM, phần ứng dụng sử dụng AES-CTR cho dữ liệu telemetry. Khi xem lại bản ghi, mình phân biệt dữ liệu trao đổi khóa với dữ liệu ứng dụng và giữ nguyên thứ tự các thông điệp. Việc hai dòng log đứng cạnh nhau chưa đủ để kết luận chúng thuộc cùng phiên.


### Step 2: Đọc được JSON có đồng nghĩa với tin được JSON?

Không. Một thông điệp có thể đúng cú pháp và đúng kiểu dữ liệu, nhưng hai điều đó chỉ chứng minh trình phân tích đọc được nó. AES-CTR cung cấp tính bí mật, không tự cung cấp xác thực thông điệp. Muốn kết luận về nguồn gửi, cần biết giao thức kiểm tra tính toàn vẹn ở đâu.

Với một hệ thống mới, mình sẽ dùng giao thức đã chuẩn hóa và thư viện có sẵn cơ chế xác thực thông điệp. Nhật ký nên tách lỗi thiết lập phiên, lỗi xác thực bản tin và lỗi định dạng ứng dụng. Cách phân loại này giúp người trực vận hành tìm đúng lớp gặp sự cố mà không cần ghi bí mật phiên ra log.


### Step 3: Đối chiếu kết quả đã lưu

Mục tiêu cuối cùng trong ghi chép là thông điệp telemetry chứ không phải một giá trị trung gian trong quá trình trao đổi khóa. Mình giữ nguyên chuỗi kết quả của bài Echo KEM bên dưới. Bài này tóm tắt cấu trúc giao thức và bài học phòng thủ, không phải bản tái chạy quá trình giải.

## Flag

Flag theo bài giải gốc

```text
AJCCBC{lll_sh0rt_v3ct0r_lwe_brk-5a5c640312c6ee24db460c9dab89f99a}
```
