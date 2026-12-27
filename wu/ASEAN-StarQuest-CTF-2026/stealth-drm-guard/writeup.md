---
title: "Stealth DRM Guard"
ctf: "ASEAN StarQuest CTF 2026"
date: 2026-12-25
category: reverse
difficulty: null
points: null
flag_format: "AJCCBC{...}"
author: Th4nhH4i
---

# Stealth DRM Guard

## Summary

Thư mục phân tích còn ba bản đầu ra dài 48, 59 và 64 byte. Mình dùng quan hệ giữa các file để kiểm tra bản nào giữ nguyên nội dung, thay vì chọn chuỗi đầu tiên trông giống flag.

## Solution

### Step 1: Tách hiện vật gốc và file dẫn xuất

Đầu vào là `StealthDRM.apk` dài 11.525 byte. Trong quá trình phân tích, phần DEX và thư viện native được xem riêng. Ghi chú về `checkToken` thuộc bước kiểm tra đầu vào; `stage2.decrypted.bin` dài 1.952 byte là dữ liệu trung gian, chưa phải câu trả lời.

Để kiểm tra kết quả cuối, mình so `plaintext_nopad.bin` với hai bản `plaintext_0.bin` và `plaintext_1.bin`. Câu hỏi cần trả lời là: nếu bỏ đi một số byte ở cuối, phần bỏ đi có đúng cấu trúc padding hay không?


### Step 2: Đọc năm byte cuối

Bản 64 byte kết thúc bằng `05 05 05 05 05`. Với padding PKCS#7, byte cuối cho biết số byte cần bỏ, và cả năm byte đều phải cùng giá trị. Phần còn lại dài 59 byte, bằng chính xác bản số 0. Bản 48 byte không thể là kết quả chỉ bỏ năm byte này.

![Ảnh chụp khi kiểm chứng lại: so sánh phần đệm, kích thước và SHA-256 của bản kết quả.](evidence.png)

```python
from pathlib import Path
import hashlib
raw = Path('plaintext_nopad.bin').read_bytes()
assert len(raw) == 64 and raw[-5:] == bytes([5])*5
result = raw[:-5]
assert result == Path('plaintext_0.bin').read_bytes()
assert result == Path('flag.bin').read_bytes()
assert Path('reencrypted.bin').read_bytes() == Path('ciphertext.bin').read_bytes()
print(hashlib.sha256(result).hexdigest())
print(result.decode('ascii'))
```

SHA-256 của 59 byte là `e4c9235ef7f0e8551addb298d8a657afa7544a5f98f0e031ddca6663b551eaba`. Việc hai bản nhị phân trùng nhau xác nhận tính nhất quán của kết quả đã lưu. Phép kiểm tra này không cần chạy APK trên điện thoại.

StealthDRM.apk · 11,525 byte · SHA-256: 0f706d6fbb304315383fd2c9ac982856c67950d5320bd9d4b246b4df595ad2ae

## Flag

Flag

```text
AJCCBC{fr1da_unh00k_gu4rd-dede786c3f19938f9c9454ad1a8dcba8}
```
