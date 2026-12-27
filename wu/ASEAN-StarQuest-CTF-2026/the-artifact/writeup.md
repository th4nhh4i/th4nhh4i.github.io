---
title: "The Artifact"
ctf: "Warm Up"
date: 2026-12-25
category: forensics
difficulty: null
points: null
flag_format: "flag{...}"
author: Th4nhH4i
---

# The Artifact

## Summary

Ảnh JPEG mở bình thường nhưng trình xem ảnh dừng trước khi đọc hết dữ liệu TCP. Phần chênh lệch giữa hai điểm kết thúc chính là thứ mình cần.

## Solution

### Step 1: Đừng để phần mở rộng đánh lừa

Tên file là `extraction.pcapng`, nhưng bốn byte đầu là `d4 c3 b2 a1`: đây là PCAP cổ điển little-endian. Mình mở bằng Wireshark, lọc `tcp.port == 8000 && tcp.len > 0` rồi tìm chữ ký `ff d8 ff` trong dữ liệu trả về.

Frame 488 đi từ cổng 8000 tới 50936. Phần dữ liệu bắt đầu bằng `FF D8 FF E0` và có chữ JFIF. Đây là lý do mình kiểm tra marker kết thúc JPEG thay vì chỉ xuất ảnh rồi mở bằng trình xem.


### Step 2: Đặt con trỏ ngay sau FF D9

Trong khung Packet Bytes, hai byte `FF D9` kết thúc ảnh nhưng chưa kết thúc payload. Byte liền sau tại offset tuyệt đối `0x1033c` là chữ f. Mình giới hạn phép đọc trong frame này để tránh lẫn header của frame tiếp theo.

![Ảnh chụp khi kiểm chứng lại: marker EOI và phần đuôi thực tế của frame 488.](evidence.png)

```python
from pathlib import Path
import struct
b = Path('extraction.pcapng').read_bytes()
assert b[:4].hex() == 'd4c3b2a1'
off = 0xfff5  # header của frame 488 trong bản capture này
size = struct.unpack_from('<I', b, off + 8)[0]
pkt = b[off+16:off+16+size]
start = pkt.index(bytes.fromhex('ffd8ffe0'))
end = pkt.index(bytes.fromhex('ffd9'), start) + 2
assert off + 16 + end == 0x1033c
print(pkt[end:].decode('ascii').strip())
```

Nếu công cụ xuất ảnh cắt đúng ở End of Image thì phần thông điệp này sẽ bị loại bỏ. Giữ lại capture gốc cho phép kiểm tra cả phần nằm ngoài cấu trúc JPEG.

extraction.pcapng · 82,209 byte · SHA-256: 7f9fe7900371595d4f185e1111075227fca77c92aeb40550452171b2435922dc

## Flag

Flag

```text
flag{n3tw0rk_f0r3ns1cs_v3ry_n0isy}
```
