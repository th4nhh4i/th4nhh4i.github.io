---
title: "Echoes of Exfiltration"
ctf: "ASEAN StarQuest CTF 2026"
date: 2026-12-25
category: forensics
difficulty: null
points: null
flag_format: "AJCCBC{...}"
author: Th4nhH4i
---

# Echoes of Exfiltration

## Summary

Gói đầu tiên sau tín hiệu đồng bộ mang số 000e, không phải 0000. Chi tiết nhỏ này giải thích vì sao nối các truy vấn theo thời gian bắt gói sẽ làm sai thứ tự dữ liệu.

## Solution

### Step 1: Khoanh vùng phiên a7f2

Mình mở `capture.pcap` trong Wireshark và chỉ giữ chiều truy vấn. Nếu tính cả phản hồi, phần Question được lặp lại sẽ khiến cùng một mảnh bị đếm hai lần.

```text
dns.flags.response == 0 && dns.qry.name contains "a7f2."
```

Trong 5.544 truy vấn, có 34 tên bắt đầu bằng nhãn `a7f2`. Frame 1005 là `syn`; ở frame 1151 và 1349, nhãn thứ hai lần lượt là `000e` và `000f`. Mình tách nhãn phiên, số thứ tự, dữ liệu và tag trước khi xử lý phần hậu tố chung.


### Step 2: Kiểm tra mảnh thiếu và mảnh lặp

Mình xuất trường dns.qry.name của các truy vấn đã lọc, mỗi tên một dòng vào `names.txt`. Với cùng số thứ tự, mình so nội dung trước khi bỏ bản lặp. Nếu hai giá trị khác nhau, phải quay lại kiểm tra frame thay vì âm thầm ghi đè.

```python
from pathlib import Path
import base64
parts = {}
for name in Path('names.txt').read_text().splitlines():
    sid, seq, data, tag, *suffix = name.rstrip('.').split('.')
    if sid != 'a7f2' or seq == 'syn': continue
    i = int(seq, 16)
    assert parts.setdefault(i, data) == data
assert sorted(parts) == list(range(27))
blocks = [base64.b32decode(s.upper() + '=' * (-len(s) % 8))
          for s in (parts[i] for i in sorted(parts))]
print(len(blocks), sum(map(len, blocks)))  # 27 532
```

![Ảnh chụp khi kiểm chứng lại: số frame đầu phiên, dải chỉ số và kết quả đối chiếu báo cáo.](evidence.png)

Dải `0000…001a` có đủ 27 chỉ số. Sau Base32 thu được 532 byte. Đây vẫn là dữ liệu trung gian, chưa phải file TAR.


### Step 3: Xác nhận đúng tài liệu

Ở bước kiểm chứng mình dùng bản `recovered.tar` đã khôi phục trong lúc giải. Kho dài 10.240 byte, chỉ có một thành viên là `confidential_report.txt`. Mình đọc trực tiếp thành viên này thay vì giải nén cả kho ra đĩa.

```python
import tarfile, hashlib
from pathlib import Path
p = Path('recovered.tar')
assert hashlib.sha256(p.read_bytes()).hexdigest() == '9ce8040838e72b2b9d1a7345fdaae6cdb1724165ce3b3e1e3098536bf2ce3a19'
with tarfile.open(p) as tf:
    assert tf.getnames() == ['confidential_report.txt']
    lines = tf.extractfile(tf.getmembers()[0]).read().decode().splitlines()
print(next(line for line in lines if line.startswith('FLAG:')))
```

Dòng 7 là checksum firmware. Dòng 10, ngay dưới tiêu đề Security Override & Recovery Token, mới chứa flag. Bản văn bản rời và bản trong TAR khác cách xuống dòng nhưng nội dung từng dòng trùng nhau.

capture.pcap · 1,366,255 byte · SHA-256: 179ef0e90df0a7cfe6c1801589b0ae7e94647a624d0357a6ed1b72613d7d69e1

## Flag

Flag

```text
AJCCBC{dns_subd0m41n_c0v3rt_3xf1l-f346038e59d23622173734bc6312b5f9}
```
