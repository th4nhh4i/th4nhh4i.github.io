---
title: "Covert Pixel Dispatcher"
ctf: "ASEAN StarQuest CTF 2026"
date: 2026-12-25
category: forensics
difficulty: null
points: null
flag_format: "AJCCBC{...}"
author: Th4nhH4i
---

# Covert Pixel Dispatcher

## Summary

Bài này có hai thứ tự cần phân biệt: thứ tự duyệt điểm ảnh và thứ tự các bit trong một byte. Chỉ cần sai một trong hai, bốn byte đầu sẽ báo một kích thước vô lý.

## Solution

### Step 1: Đọc đúng 13 byte IHDR

Báo cáo `incident_intel.txt` mô tả cách đọc dữ liệu từ `profile_avatar.png`. Mình dùng 13 byte dữ liệu IHDR ở khoảng `[16:29]`. Không đưa tên chunk vào phép tính và cũng không lấy giá trị CRC được lưu sẵn trong PNG, vì CRC chuẩn PNG tính trên cả tên lẫn dữ liệu.

Kết quả CRC32 là `0xd7fb37af`. Khởi tạo danh sách theo từng hàng, tức y ở vòng ngoài và x ở vòng trong. Sau khi xáo trộn bằng Random của Python, ba tọa độ đầu phải là `(30, 240)`, `(105, 219)` và `(236, 198)`.


### Step 2: Dùng độ dài để kiểm tra thứ tự bit

Với mỗi tọa độ, `(x + y) % 3` chọn kênh R, G hoặc B. Mỗi pixel chỉ đóng góp bit thấp nhất của một kênh. 90.000 pixel tương ứng tối đa 11.250 byte, bao gồm cả header.

Đọc bit cao trước cho bốn byte đầu `00 00 02 26`, tức 550 byte. Hai byte tiếp theo là `78 da`, phù hợp với zlib. Mình chỉ lấy đúng 550 byte sau header; phần còn lại của ảnh không thuộc bản tin.

![Ảnh chụp khi kiểm chứng lại: ba tọa độ đầu, header độ dài và kích thước JSON sau giải nén.](evidence.png)


### Step 3: Đọc trường operator_flag

```python
from PIL import Image
from pathlib import Path
import random, zlib, json
p = Path('profile_avatar.png')
b = p.read_bytes()
assert b[12:16] == b'IHDR' and int.from_bytes(b[8:12], 'big') == 13
seed = zlib.crc32(b[16:29])
im = Image.open(p).convert('RGB')
xy = [(x,y) for y in range(im.height) for x in range(im.width)]
random.Random(seed).shuffle(xy)
bits = [im.getpixel((x,y))[(x+y)%3] & 1 for x,y in xy]
raw = bytes(sum(bit << (7-j) for j,bit in enumerate(bits[i:i+8]))
            for i in range(0, len(bits)-7, 8))
n = int.from_bytes(raw[:4], 'big')
assert n == 550 and n <= len(raw)-4
text = zlib.decompress(raw[4:4+n])
assert len(text) == 851
print(json.loads(text)['operator_flag'])
```

Kết quả giải nén dài 851 byte và phân tích được thành JSON. Mình chỉ đọc trường `operator_flag`, không thực thi hay gửi đi bất kỳ nội dung nào khác trong cấu hình.

profile_avatar.png · 18,012 byte · SHA-256: 0641edd3e9284b3893652879ae64db01624e8c2eae6222cf7bf40812b5831810

## Flag

Flag

```text
AJCCBC{prng_p1x3l_m4tr1x-aa502a8afd103b526bf8d3f8a8a8f663}
```
