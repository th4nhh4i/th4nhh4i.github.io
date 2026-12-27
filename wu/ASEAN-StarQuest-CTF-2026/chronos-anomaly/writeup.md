---
title: "Chronos Anomaly"
ctf: "ASEAN StarQuest CTF 2026"
date: 2026-12-25
category: forensics
difficulty: null
points: null
flag_format: "AJCCBC{...}"
author: Th4nhH4i
---

# Chronos Anomaly

## Summary

Nếu chỉ xem ngày sửa cuối, mình sẽ loại ngay một tệp có vẻ đã nằm yên từ năm 2021. Nhưng nhật ký NTFS cho thấy chính mốc năm 2021 lại là giá trị được ghi sau cùng trong sự cố tháng 11/2026.

## Solution

### Step 1: Lần từ Security.evtx đến luồng dữ liệu

Trong Security.evtx, mình tìm chuỗi `EncodedCommand` dưới dạng UTF-16LE. Bản ghi bắt đầu ở `0x9170`, có EventRecordID gốc 2473 và nhắc đến `WmiPrvSE.exe`. Bản export đánh số lại các record, nên tìm bản ghi thứ 2473 theo thứ tự trong file sẽ không ra.

Mình chỉ đọc phần Base64 dưới dạng UTF-16LE, không chạy lệnh. Hai chuỗi đáng chú ý là `C:\ProgramData\Diagnostics\diagtrack_cache.dat` và `syspulse.dat`. Tên thứ hai là luồng dữ liệu thay thế (ADS) của tệp thứ nhất. Vì thế, tìm một file riêng tên syspulse.dat sẽ bỏ sót nó.


### Step 2: Chọn đúng một trong hai bản ghi MFT

Tìm tên luồng trong `$MFT` trả về hai kết quả. Mỗi bản ghi dài 1.024 byte. Sau khi kiểm tra fixup và cờ tại offset 0x16, mình giữ record 153662 đang sử dụng. Record 154857 đã bị giải phóng nhưng vẫn còn tên luồng và một đoạn dữ liệu khác.

![Ảnh chụp khi kiểm chứng lại: hai record cùng tên nhưng chỉ một record còn được sử dụng.](evidence.png)

Thuộc tính `$DATA` có tên nằm ngay trong record. Đoạn 233 byte bắt đầu tại `0x960fa18` khớp toàn bộ bản trích đã lưu, kể cả BOM UTF-8 và CRLF. Có thể kiểm tra riêng bước này bằng Python 3 trong thư mục chứa hai file:

```python
from pathlib import Path
with open('$MFT', 'rb') as f:
    f.seek(0x960fa18)
    ads = f.read(233)
assert ads == Path('syspulse.dat.b64').read_bytes()
print(ads[:11].hex(' '))
```


### Step 3: Đọc lịch sử thay vì tin ngày sửa hiện tại

Mình đối chiếu các giao dịch trỏ về đúng record trong `$LogFile`. Ở `0x407bf0` là thao tác thêm thuộc tính mang tên luồng. Hai lần cập nhật sau có giá trị mới của lần đầu trùng giá trị cũ của lần sau. Đây là cách nối hai giao dịch thay vì chỉ so ngày tháng.

```text
UTC                     Dấu vết
17/11/2026 23:32:36.903603  Giá trị cũ, khớp $FILE_NAME
17/11/2026 23:32:46.773633  Redo tại 0x4088e0
24/03/2021 06:15:00         Redo tại 0x40a280, khớp $SI
17/11/2026 23:33:12.938198  Security 2473
```

Ba dòng đầu là các giá trị LastWrite theo thứ tự cập nhật, không phải ba thời điểm thực thi. Sự kiện 2473 xuất hiện sau đó nên riêng nó chưa đủ để kết luận đây là điểm xâm nhập đầu tiên. Trong bản cấu hình đã khôi phục, giá trị cần lấy nằm ở trường `payload` của `staging.json`, không phải tên stream.

```python
import json
from pathlib import Path
print(json.loads(Path('staging.json').read_text('utf-8'))['payload'])
```

$MFT · 173,015,040 byte · SHA-256: b760abf58a3d18a5a34d58c1b1289dc98312550ce87a34734eb6776877b0a0fd

## Flag

Flag

```text
AJCCBC{mft_t1m3st0mp_4ds_hunt-faed7d39aa0e6c7222ce39fa48ef7f2f}
```
