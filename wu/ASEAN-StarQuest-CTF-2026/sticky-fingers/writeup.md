---
title: "Sticky Fingers"
ctf: "ASEAN StarQuest CTF 2026"
date: 2026-12-25
category: forensics
difficulty: null
points: null
flag_format: "token"
author: Th4nhH4i
---

# Sticky Fingers

## Summary

USB đã rời máy nhưng Explorer vẫn nhớ đường dẫn từng mở. Mình cần nối được ổ đĩa với đúng người dùng, rồi xác định bản sao nào trong Registry còn hiệu lực.

## Solution

### Step 1: Ổ E: thuộc về thiết bị nào?

Mình bắt đầu ở `SYSTEM\MountedDevices`. Giá trị `\DosDevices\E:` và một mục `\??\Volume{…}` có cùng dữ liệu nhị phân. So sánh dữ liệu thay vì chỉ dựa vào ký tự ổ giúp tránh nhầm khi Windows gán lại E: cho thiết bị khác.

Từ model và serial của thiết bị, mình đối chiếu `ControlSet001\Enum\USBSTOR` với dòng Hardware initiated trong `setupapi.dev.log`. Sau đó mình tìm GUID volume trong `MountPoints2` của NTUSER.DAT. SetupAPI cho biết máy đã nhận thiết bị; ShellBag mới là nơi mình tìm dấu vết duyệt thư mục.


### Step 2: Đi theo thứ tự Explorer lưu lại

Trong `UsrClass.dat`, mình mở `Local Settings\Software\Microsoft\Windows\Shell\BagMRU`. Ở từng cấp, đọc chỉ số little-endian trong `MRUListEx` rồi đi tiếp vào khóa con mang chỉ số đó. `FFFFFFFF` đánh dấu kết thúc danh sách.

Mục gốc có kiểu 0x2F và chứa E:. Các mục thư mục có kiểu 0x31. Hai tên xuất hiện trên nhánh này là `Confidential_Payroll` và `Executive_Comp`. Ở cấp cuối cùng, tên bắt đầu bằng `TOKEN-` và theo sau là 102 ký tự hex.


### Step 3: Phân biệt cell trống với cell đang dùng

Cùng một tên xuất hiện ở 0x17e525 và 0x17e6f7. Đọc kích thước cell dưới dạng số nguyên có dấu cho kết quả +264 và −272. Trong hive, dấu âm cho biết cell đã được cấp phát. Vì vậy mình lấy bản thứ hai, thay vì coi hai kết quả tìm kiếm là hai lần truy cập.

![Ảnh chụp khi kiểm chứng lại: hai cell chứa cùng một token, chỉ cell có kích thước âm đang được dùng.](evidence.png)

```python
from pathlib import Path
import struct
b = Path('UsrClass.dat').read_bytes()
assert struct.unpack_from('<i', b, 0x17e6c8)[0] == -272
s = b[0x17e6f7:0x17e6f7+216].decode('utf-16le')
assert s.startswith('TOKEN-')
token = bytes.fromhex(s[6:])
assert len(token) == 51
print(token.decode('ascii'))
```

Kết quả khớp từng byte với bản trích đã lưu. Tên thư mục không chứa cặp ngoặc nhọn nên mình giữ nguyên token, không tự thêm tiền tố. ShellBag cho thấy đường dẫn đã được duyệt, chưa chứng minh tài liệu đã được sao chép.

UsrClass.dat · 1,568,768 byte · SHA-256: 478920d85501356a193d73f055c0d2e60783a59ff5c8e9eed734c3fc434ff92e

## Flag

Token khôi phục

```text
usb_sn1ff_sh3llb4g-8e74997a1e763169d9d30fdf08f2f778
```
