---
title: "Green vs Red"
ctf: "Warm Up"
date: 2026-12-25
category: forensics
difficulty: null
points: null
flag_format: "flag{...}"
author: Th4nhH4i
---

# Green vs Red

## Summary

Ảnh có rất nhiều chấm màu gần giống nhau. Thay vì tìm chữ trong từng kênh riêng lẻ, mình thử đặt một câu hỏi cho mỗi pixel: màu xanh lá có lớn hơn màu đỏ không?

## Solution

### Step 1: Giữ lại chiều của phép trừ

![Ảnh gốc 1.800 × 500 pixel. Các chấm màu che gần hết đường nét của chữ.](input.png)

Gợi ý nằm ngay trong tên bài. Mình lấy G trừ R, giữ giá trị dương và đưa các giá trị âm về 0. Nếu dùng trị tuyệt đối, cả những chấm có R lớn hơn G cũng được giữ lại. Nếu trừ trực tiếp trên mảng uint8, số âm có thể quay vòng thành giá trị lớn.


### Step 2: Đưa chênh lệch nhỏ lên toàn thang sáng

Sau phép trừ, giá trị lớn nhất chỉ là 8 trên thang 255. Mở ảnh hiệu trực tiếp sẽ gần như chỉ thấy màu đen. Các mức dương quan sát được là 3 đến 8, nên chỉ cần đặt mọi pixel dương thành trắng.

```python
from PIL import Image, ImageChops
im = Image.open('color_blind_hard_fixed.png').convert('RGB')
r, g, _ = im.split()
diff = ImageChops.subtract(g, r)
print(diff.getextrema())  # (0, 8)
mask = diff.point(lambda v: 255 if v > 0 else 0)
mask.save('mask.png')
```

![Kết quả G > R. Nhấn vào ảnh để xem các nét chữ ở kích thước gốc.](mask.png)

Mặt nạ dựng lại khớp từng pixel với ảnh đã lưu khi giải. Dòng chữ sử dụng cả số và chữ cái; mình giữ nguyên cách đọc trên ảnh thay vì tự đổi thành một câu tiếng Anh chuẩn.

color_blind_hard_fixed.png · 658,122 byte · SHA-256: 5cdc69caefabbc3690b78e42ba3d7e27320c1da8e9c78e34be5edf9bac611ded

## Flag

Flag đọc từ ảnh

```text
flag{RGB_1s_N0t_Enough}
```
