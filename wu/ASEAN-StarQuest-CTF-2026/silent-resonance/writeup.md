---
title: "Silent Resonance"
ctf: "ASEAN StarQuest CTF 2026"
date: 2026-12-25
category: forensics
difficulty: null
points: null
flag_format: "AJCCBC{...}"
author: Th4nhH4i
---

# Silent Resonance

## Summary

Nghe bản ghi không giúp mình phân biệt hai âm nằm sát ngưỡng nghe. Thay vào đó, mình đếm xem cứ bao lâu tín hiệu lại đổi tần số, rồi đối chiếu độ dài giải được với thời lượng mà cảm biến ghi nhận.

## Solution

### Step 1: Chọn đúng 22,08 giây

File `auditorium_ambient.wav` là PCM mono 16-bit, 48.000 mẫu mỗi giây. Tổng cộng có 1.251.840 mẫu, tương ứng 26,08 giây. Nhật ký `sensor_telemetry.log` khoanh vùng bất thường từ giây 2,000 đến 24,080. Mình cắt mảng mẫu tại `[96000:1155840]`, bỏ hai giây nền mỗi đầu.

Khi chia thành cửa sổ 10 ms, đỉnh phổ trong dải 18,5–20,5 kHz chỉ rơi vào hai vị trí: 19 kHz và 20 kHz. Các lần đổi tần số đều nằm trên ranh giới từng cặp cửa sổ. Mình thử 20 ms cho mỗi bit, tương ứng 960 mẫu và tốc độ 50 bit/giây.


### Step 2: Tìm đồng bộ và kiểm tra độ dài

Với 960 mẫu, mỗi bin FFT cách nhau 50 Hz. Hai sóng mang nằm đúng ở bin 380 và 400. Mình so biên độ tại hai bin, gán 19 kHz là 0 và 20 kHz là 1. Đếm được 624 bit 0 và 480 bit 1.

![Ảnh chụp khi kiểm chứng lại: số cửa sổ theo mỗi tần số và kích thước khung âm thanh.](evidence.png)

Ghép bit cao trước cho `AA 55 00 86`. Hai byte đầu xen kẽ bit 0 và 1, hai byte sau đọc theo big-endian là 134. Kiểm tra độc lập: 22,08 giây × 50 bit/giây = 1.104 bit = 138 byte. Trừ header 4 byte vừa đúng 134 byte. Phần sau bắt đầu bằng `SEC_ALERT:`.


### Step 3: Đọc dữ liệu mà không cần phát âm thanh

```python
import wave, re
import numpy as np
with wave.open('auditorium_ambient.wav', 'rb') as w:
    assert (w.getframerate(), w.getnchannels(), w.getsampwidth()) == (48000,1,2)
    w.setpos(96000)
    x = np.frombuffer(w.readframes(1059840), dtype='<i2')
spectrum = np.abs(np.fft.rfft(x.reshape(-1,960), axis=1))
bits = spectrum[:, [380,400]].argmax(axis=1)
frame = np.packbits(bits, bitorder='big').tobytes()
assert frame[:2] == b'\xaa\x55'
assert int.from_bytes(frame[2:4], 'big') == len(frame)-4 == 134
flag, = re.findall(rb'AJCCBC\{[^}]+\}', frame[4:])
print(flag.decode())
```

Nếu đảo quy ước hai tần số, phần đồng bộ vẫn trông có vẻ hợp lý vì `55 AA` cũng xen kẽ bit. Chính trường độ dài và tiền tố ASCII giúp mình chọn đúng chiều.

auditorium_ambient.wav · 2,503,724 byte · SHA-256: 298a80f57294153de2205248c8dfca99571ef5bb0369702aa0e318ebf5126195

## Flag

Flag

```text
AJCCBC{ultr4s0n1c_c0v3rt_str34m-7b946b9a3e02bc26d15e3d8e51b28257}
```
