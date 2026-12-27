---
title: "Beacon in the Dark"
ctf: "ASEAN StarQuest CTF 2026"
date: 2026-12-25
category: forensics
difficulty: null
points: null
flag_format: "AJCCBC{...}"
author: Th4nhH4i
---

# Beacon in the Dark

## Summary

Nếu mở từng gói UDP và tìm nguyên chuỗi flag, mình không thấy kết quả. Câu trả lời dài 72 byte, nằm vắt qua năm mảnh và có một mảnh được gửi hai lần.

## Solution

### Step 1: Tách đúng chiều của luồng cảm biến

Mình mở `sensor_stream.pcapng` trong Wireshark. File dùng định dạng PCAP cổ điển dù tên có đuôi pcapng. Bộ lọc dưới đây giữ lại đúng 186 datagram từ frame 243 đến 1552 trong capture gốc.

```text
ip.src == 10.42.1.88 && ip.dst == 10.42.1.15 && udp.srcport == 9200 && udp.dstport == 9200
```

Đầu mỗi payload có chữ `BMSP`. Đọc 10 byte đầu theo big-endian sẽ tách được magic (4 byte), stream (2), số thứ tự (2), loại (1) và độ dài (1). Mình đối chiếu độ dài khai báo với số byte thực tế còn lại trước khi ghép.


### Step 2: Sắp theo sequence thay vì thời gian

Các frame 314, 763, 1114, 1258 và 1352 không thỏa bộ điều kiện header. Với stream `0x1337`, loại 3, mình thu được dải sequence liên tục 100–152. Mỗi lần gặp lại một sequence, mình yêu cầu nội dung phải giống hệt bản trước.

![Ảnh chụp khi kiểm chứng lại: các mảnh 132–136 và frame tương ứng trong capture gốc.](evidence.png)

Tính từ đầu tài liệu sau khi ghép, flag bắt đầu ở offset 657. Đối chiếu vùng này với ranh giới các mảnh cho thấy thứ tự cần đọc là:

```text
Sequence    132    133    134        135    136
Frame       447    946    280/460    979    491
```

Frame 280 và 460 đều chứa mảnh 134. Chỉ giữ một bản, đặt nó sau frame 946. Nếu nối theo thời gian capture thì không những đảo thứ tự mà còn thừa dữ liệu.


### Step 3: Kiểm tra điểm kết thúc runbook

Đoạn Python 3 dưới đây chỉ đọc capture bằng thư viện chuẩn. Mình kiểm tra đủ 53 mảnh và dấu kết thúc tài liệu trước khi lấy dòng ngay sau nhãn yêu cầu.

```python
from pathlib import Path
import struct
b = Path('sensor_stream.pcapng').read_bytes()
assert b[:4].hex() == 'd4c3b2a1'
i, parts = 24, {}
while i < len(b):
    cap, wire = struct.unpack_from('<II', b, i+8)
    f = b[i+16:i+16+cap]
    i += 16 + cap
    if f[12:14] != b'\x08\x00' or f[23] != 17: continue
    if f[26:34] != bytes([10,42,1,88,10,42,1,15]): continue
    u = f[14 + 4*(f[14] & 15):]
    src, dst, size = struct.unpack_from('!HHH', u)
    if (src, dst) != (9200, 9200): continue
    assert cap == wire and size == len(u)
    magic, sid, seq, kind, n = struct.unpack_from('!4sHHBB', u, 8)
    if (magic, sid, kind, n) != (b'BMSP', 0x1337, 3, len(u)-18): continue
    assert parts.setdefault(seq, u[18:]) == u[18:]
assert sorted(parts) == list(range(100,153))
doc = b''.join(parts[k] for k in sorted(parts))
assert len(doc) == 1046 and doc.endswith(b'[END OF RUNBOOK STREAM]\n')
print(doc.split(b'EMERGENCY CONTROLLER OVERRIDE TOKEN:\n')[1].splitlines()[0].decode())
```

sensor_stream.pcapng · 444,683 byte · SHA-256: 4ee94162e673fe574bbb327812913a15b2ddef20222b4416e095258713637aca

## Flag

Flag

```text
AJCCBC{un3ncrypt3d_s3ns0r_chunk_str34m-69513bd5ab12f45abee69696c162b6e9}
```
