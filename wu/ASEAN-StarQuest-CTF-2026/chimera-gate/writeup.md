---
title: "Chimera Gate"
ctf: "ASEAN StarQuest CTF 2026"
date: 2026-12-25
category: forensics
difficulty: null
points: null
flag_format: "AJCCBC{...}"
author: Th4nhH4i
---

# Chimera Gate

## Summary

Trên thẻ có mã nhân viên, mã vạch và cả một trường biometric hash. Trước khi phân tích chúng, mình muốn biết trình xem ảnh đã thực sự đọc hết file chưa.

## Solution

### Step 1: Xác định byte cuối của ảnh

Trong PNG, mỗi chunk có bốn byte độ dài, bốn byte tên, phần dữ liệu và bốn byte CRC. Chunk `IEND` không có dữ liệu. Mình đi theo độ dài của từng chunk từ sau chữ ký PNG thay vì tìm chữ IEND ở một vị trí bất kỳ trong dữ liệu nén.

Điểm ngay sau CRC cuối là `0xaa63`, tức 43.619 byte tính từ đầu file. Trong khi đó, ảnh thẻ dài 190.066 byte. Phần dư 146.447 byte bắt đầu bằng `50 4b 03 04`, trùng chữ ký local file header của ZIP.


### Step 2: Kiểm tra danh mục ZIP

Mình chỉ đọc phần dư trong bộ nhớ. ZIP có ba thành viên: `exfil_report.txt` (2.308 byte), `weights_manifest.json` (673 byte) và `model_weights_slice.bin` (144.384 byte). Cả ba đều vượt qua kiểm tra CRC của kho.

![Ảnh chụp khi kiểm chứng lại: điểm kết thúc PNG và ba thành viên ZIP sau IEND.](evidence.png)

Tệp lớn nhất dễ thu hút sự chú ý, nhưng mình ưu tiên đọc báo cáo văn bản trước. Trong đó đã có đúng một chuỗi theo định dạng AJCCBC. Không cần nạp mô hình hoặc thực thi dữ liệu nhị phân.


### Step 3: Tách phần đuôi và đọc báo cáo

```python
from pathlib import Path
from zipfile import ZipFile
from io import BytesIO
import re, zlib
b = Path('badge_verification.png').read_bytes()
assert b[:8].hex() == '89504e470d0a1a0a'
i = 8
while i + 12 <= len(b):
    n = int.from_bytes(b[i:i+4], 'big')
    tag = b[i+4:i+8]
    end = i + 12 + n
    assert end <= len(b)
    assert zlib.crc32(b[i+4:end-4]) == int.from_bytes(b[end-4:end], 'big')
    i = end
    if tag == b'IEND': break
assert b[i:i+4] == b'PK\x03\x04'
with ZipFile(BytesIO(b[i:])) as z:
    assert z.testzip() is None
    report = z.read('exfil_report.txt')
    flag, = re.findall(rb'AJCCBC\{[^}\r\n]+\}', report)
    print(flag.decode())
```

Nếu dùng trình chỉnh sửa để lưu lại ảnh trước khi phân tích, phần sau IEND có thể biến mất. Mình giữ nguyên file ban đầu và đọc theo offset để tránh mất dấu vết này.

badge_verification.png · 190,066 byte · SHA-256: 3913efc5e6f104085115bb4691e3f42df7fcfff873ab3098acc5f1a520f147e6

## Flag

Flag

```text
AJCCBC{p0lygl0t_tr41l3r-331c8cea864a8b3fd46202c4b4137a15}
```
