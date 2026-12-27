---
title: "Rogue MDM Core"
ctf: "ASEAN StarQuest CTF 2026"
date: 2026-12-25
category: reverse
difficulty: null
points: null
flag_format: "AJCCBC{...}"
author: Th4nhH4i
---

# Rogue MDM Core

## Summary

Bài này bắt đầu với một flag ứng viên. Trước khi đối chiếu kết quả trong ghi chép, mình cần xác định đang xem đúng APK và đúng bản thư viện native. Cả hai kiến trúc đều dùng tên libmdmcore.so.

## Solution

### Step 1: Nhận diện mẫu không cần cài APK

Bản `RogueMDM.apk` dài 10.953 byte. SHA-256 khớp đủ 64 ký tự với giá trị trong bài giải gốc. Trên PowerShell, có thể kiểm tra bằng hai lệnh chỉ đọc:

```powershell
Get-FileHash -Algorithm SHA256 -LiteralPath .\RogueMDM.apk
tar -tf .\RogueMDM.apk
```

Bên cạnh `classes.dex` là hai bản `libmdmcore.so`: bản x86-64 dài 14.376 byte và bản arm64-v8a dài 67.680 byte. Đây là kích thước sau giải nén, nên từng file có thể lớn hơn chính APK.


### Step 2: Phân biệt tên phương thức và địa chỉ hàm

Trong DEX có tên `verifyEnrollment` và thông báo từ chối đăng ký. Đó là dấu hiệu để đối chiếu với JNI, chưa phải bằng chứng về điều kiện chấp nhận. Mình tìm tên phương thức trong từng thành viên sau khi đọc ra từ ZIP, không chạy ứng dụng.

![Ảnh chụp khi kiểm chứng lại: vị trí chuỗi verifyEnrollment trong DEX và hai thư viện ELF.](evidence.png)

```python
from zipfile import ZipFile
from hashlib import sha256
from pathlib import Path
p = Path('RogueMDM.apk')
assert sha256(p.read_bytes()).hexdigest() == 'b9e9db00b8744ba2c9a3865272eef1b74849d6c450db94e85ecab0ba82161c37'
with ZipFile(p) as apk:
    for name in ['classes.dex','lib/x86_64/libmdmcore.so','lib/arm64-v8a/libmdmcore.so']:
        data = apk.read(name)
        print(name, len(data), hex(data.index(b'verifyEnrollment')))
```

Ba offset lần lượt là `0x30c`, `0x20c4` và `0xd28`. Chúng chỉ vị trí chuỗi trong từng file. Trong bản phân tích gốc, bảng đăng ký JNI của x86-64 liên kết phương thức này với hàm native tại `0x1180`. Đây là địa chỉ hàm trong bản phân tích, không phải offset chuỗi. Cũng không thể chuyển nguyên địa chỉ này sang bản ARM.


### Step 3: Điều gì đã được xác nhận?

Mình đã đối chiếu được đúng APK, hai kiến trúc và tên phương thức chung. Các bước trên xác nhận danh tính hiện vật, không tự chứng minh một mã đăng ký được ứng dụng chấp nhận. Kết quả bên dưới lấy từ phần kết luận của bản phân tích tĩnh x86-64, không phải ảnh chụp đăng ký trên thiết bị.

RogueMDM.apk · 10,953 byte · SHA-256: b9e9db00b8744ba2c9a3865272eef1b74849d6c450db94e85ecab0ba82161c37

## Flag

Flag theo bài giải gốc

```text
AJCCBC{jn1_sbox_ch3ck5um-7e750c1d7798b48ed0d4499c9467acaf}
```
