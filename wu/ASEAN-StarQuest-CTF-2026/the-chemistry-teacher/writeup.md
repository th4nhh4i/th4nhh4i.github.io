---
title: "The Chemistry Teacher"
ctf: "ASEAN StarQuest CTF 2026"
date: 2026-12-19
category: osint
difficulty: medium
points: null
flag_format: "AJCCBC{...}"
author: "Th4nhH4i"
---

# The Chemistry Teacher

## Summary

Bài OSINT này bắt đầu từ một trang lưu trữ hồ sơ hóa học. Thông tin trong tài liệu dẫn mình đến tài khoản Reddit `Ortity`, rồi tới hai câu hỏi: tên con chó trong bài đăng và tên cửa hàng phía sau biển xanh trong ảnh đường phố. Phần khó nhất không phải đọc biển bị mờ, mà là chứng minh ảnh được chụp ở giao lộ nào. Mình kết hợp dấu vạch sang đường, hình dạng bãi xe, dữ liệu đèn tín hiệu của Đài Bắc và ảnh Street View để định vị, sau đó đối chiếu tên cửa hàng trong ảnh.

Bài dưới đây gộp ghi chép giải challenge với nghiên cứu giao lộ Wuchang mà mình đã thực hiện riêng; đây là **một writeup cho một challenge**, không phải hai bài độc lập. Ảnh đối chiếu, phụ lục dữ liệu và mã tìm ứng viên được đính kèm để người đọc tự kiểm tra. Các kết quả xác thực lấy từ ghi chép lời giải, mình không gửi lại yêu cầu đến máy chủ bài thi.

## Solution

### Step 1: Từ trang lưu trữ đến người đăng manh mối

Bản ghi giải bài cho thấy `robots.txt` chỉ ra tài liệu Batch-42 của kho lưu trữ và cổng kiểm tra câu trả lời. Tệp PDF mang nhan đề *Synthesis Protocol & Batch Log: #B-42* có dòng `Authorized & Verified by: Ortity` cùng gợi ý xem bài đăng Reddit mới nhất về điểm hẹn. Đây là chỗ mình chuyển từ trang web sang nguồn OSINT: `Ortity` là tên tài khoản cần tra cứu, không phải mật khẩu hay một phần flag.

Mình cũng thấy khu vực backup và trang admin trong ghi chép. Chúng chứa dữ liệu trông có vẻ hữu ích nhưng không cần thiết để trả lời hai câu hỏi của cổng xác minh. Vì vậy mình bám theo chỉ dẫn của PDF, thay vì xem những tệp mồi là lời giải.

### Step 2: Xác nhận câu thứ nhất và lấy ảnh cho câu thứ hai

Bài đăng của `Ortity` cho biết con chó tên **Oliang** và kèm ảnh một ngã tư. Theo phản hồi đã lưu, khi gửi tên chó cho câu thứ nhất, cổng trả kết quả thành công, mảnh Flag 1 và một token dành cho câu thứ hai. Mình chỉ ghi lại phần kết quả, không đăng lại token phiên.

#### Flag 1 — tên con chó

Mình trả lời **Oliang**. Phản hồi xác nhận câu thứ nhất đúng và trả mảnh đầu:

```text
AJCCBC{0s1nt_tr4ck3r_
```

Mảnh này chưa phải flag hoàn chỉnh. Cổng còn trả một token phiên để kiểm tra câu thứ hai; mình không đăng token đó.

Câu thứ hai hỏi **cửa hàng phía sau biển xanh** trong ảnh. Tên chó không giúp suy ra tên cửa hàng; mình cần xác định đúng góc phố và quay lại ảnh ở cùng hướng nhìn. Phần tiếp theo trình bày toàn bộ quá trình đối chiếu giao lộ.

### Step 3: Tìm giao lộ Wuchang từ các chi tiết trong ảnh

Trong ảnh có một biển xanh nhưng không thể đọc được chữ. Mình bắt đầu từ hai dải ô vàng ở mép vạch sang đường và bãi xe hình chữ nhật bên kia đường. Phân tích đầy đủ dưới đây dựa trên tài liệu nghiên cứu giao lộ kèm theo:

![Ảnh gốc ngã tư dùng để định vị](hinh/01-anh-ban-dau.jpg)

#### 3.1. Chọn những chi tiết có thể kiểm tra


Trên Windows, bạn có thể nhấp chuột phải vào ảnh, chọn **Properties → Details** và tìm mục **GPS**. Bản JPEG trong bài có kích thước 3.024 × 1.376 pixel và không chứa tọa độ GPS. Mình cũng không đọc được tên đường từ biển xanh đã bị làm mờ.

Thay vì cố đoán chữ, mình ghi lại bốn nhóm dấu hiệu, mỗi nhóm dùng cho một bước khác nhau.

| Chi tiết trong ảnh | Cách dùng |
|---|---|
| Chữ Hán trên mặt đường, taxi vàng, nhiều xe máy, đèn tín hiệu đặt ngang | Bắt đầu tra ở Đài Loan. Từng đặc điểm riêng lẻ cũng xuất hiện ở nơi khác. |
| Hai hàng ô vàng xen kẽ, ôm lấy các sọc trắng | Tìm tên kiểu vạch và những thành phố đã triển khai. |
| Bãi xe ngoài trời ở góc ngã tư, dãy nhà cũ phía sau, tòa trắng có các thanh dọc ở đầu bên trái | Đối chiếu vị trí các công trình trên bản đồ và ảnh chụp từ trên cao. |
| Xe trắng nằm chéo trên vạch, người đi xe máy gần vạch dừng, taxi vàng cạnh cột đèn | Giữ lại để kiểm tra xem có tìm được đúng lần Google ghi hình hay không. |

#### 3.2. Tra kiểu vạch sang đường bằng tiếng Trung

Mình bắt đầu bằng mô tả thứ nhìn thấy. Trong tiếng Trung phồn thể, **斑馬線** là vạch sang đường, **黃色棋盤格** là ô bàn cờ màu vàng, còn **國小** là trường tiểu học. Bạn có thể sao chép lần lượt hai truy vấn sau.

```text
台灣 斑馬線 兩側 黃色方格
site:gov.taipei 行人穿越道線 黃色棋盤格 國小
```

Truy vấn đầu dẫn đến [thông báo thử nghiệm của Đài Bắc từ năm 2020](https://www.gov.taipei/News_Content.aspx?n=F0DDAF49B89E9413&s=F2AFE106F20ADB99&sms=72544237BBE4C5F6). Truy vấn sau dẫn đến [danh sách công trình của Sở Giao thông Đài Bắc](https://pedestriansafety.gov.taipei/Results/strategy?id=270003000000000020&page=1). Thành phố đã mở rộng chương trình đến nhiều trường học. Vì vậy, nếu chỉ kiểm tra năm giao lộ thí điểm ban đầu, bạn sẽ bỏ sót Wuchang.

![Ví dụ ở trường Yingqiao với hai dải ô vàng dọc vạch trắng, phía sau là hàng rào và hai ghế dài](hinh/01b-vach-vang.jpg)

*Hình 2. Một địa điểm khác có cùng kiểu vạch, gần [Trường tiểu học Yingqiao, Đài Bắc](https://pedestriansafety.gov.taipei/Results/strategy_more?id=327272440130572288&classId=270003000000000020). Hàng rào và hai chiếc ghế dài khác hẳn bãi xe trong Hình 1.*

[Đài Trung cũng dùng kiểu vạch này](https://www.taichung.gov.tw/3233848/post). Mình ưu tiên kiểm tra Đài Bắc trước vì thành phố công bố cả ảnh giao lộ lẫn tọa độ đèn tín hiệu. Đến đây, Đài Bắc vẫn là một giả thuyết.

#### 3.3. Dùng bãi xe để lập danh sách giao lộ

![Phần phóng to của ảnh ban đầu cho thấy hai dãy ô tô, lối đi giữa bãi và hàng rào thấp sát vỉa hè](hinh/02-bai-do-xe.png)

*Hình 3. Bãi đỗ nằm giữa đường và dãy nhà cũ. Hai hàng ô tô có lối đi ở giữa, cạnh dài của bãi chạy song song với đường.*

Từ trên cao, bãi xe này sẽ hiện ra như một hình chữ nhật dài và hẹp ở sát góc phố. Đây là đặc điểm có thể dùng để tìm hàng loạt giao lộ, kể cả khi chưa biết tên bất kỳ con đường nào.

Mình ghép hai nguồn dữ liệu theo vị trí địa lý.

- Trong [bảng dữ liệu đèn tín hiệu của Đài Bắc](https://data.taipei/dataset/detail?id=0d639f73-cbcc-42c3-aa53-20efac199701), mình lấy tên giao lộ, kinh độ và vĩ độ. Sau khi lọc, có **2.807 dòng** dùng được. Một giao lộ có thể có nhiều dòng.
- Trên [OpenStreetMap](https://www.openstreetmap.org/copyright), mình lấy các vùng có nhãn `amenity=parking`, bỏ những bãi được ghi rõ là ngầm hoặc nhiều tầng. Trong phạm vi tra cứu có **1.896 vùng bãi xe**.

Với từng bãi, mình tìm các điểm đèn tín hiệu gần đó. Mình giữ lại những bãi có chiều rộng khoảng 7–60 m, chiều dài 22–110 m, tâm ước tính cách đèn dưới 90 m và ít nhất một đỉnh của đường bao cách đèn tối đa 31 m. Các ngưỡng này do mình chọn để lọc sơ bộ từ ảnh. Chúng không phải số đo tại hiện trường.

Kết quả còn **166 cặp bãi xe và điểm đèn**. Mình xếp những cặp có hình dạng và khoảng cách gần với ước lượng ban đầu lên trước. Đây là năm kết quả đầu của lần tra cứu này.

| Thứ tự | Giao lộ theo dữ liệu thành phố | Kích thước bãi ước tính |
|---:|---|---:|
| 1 | 農安街 × 吉林路 | 17 × 37 m |
| 2 | 延平北六段 × 社中街南 | 19 × 40 m |
| 3 | 大業路 × 雙全街 | 22 × 37 m |
| 4 | 研究院二段12巷 × 57、58弄 | 18 × 49 m |
| **5** | **五常街 × 民權東三段39巷** | **15 × 51 m** |

**Vì sao kết quả thứ năm đáng chú ý?** Mình đã ước lượng bãi xe dài khoảng 39 m nên kết quả đầu tiên được xếp cao hơn. Khi tra thêm tên đường của từng ứng viên, mình tìm thấy [bãi đỗ Wuchang có 32 chỗ](https://atis.taipei.gov.tw/aspx/park/parkF.aspx?lang=zh-Hant-TW&region=%E4%B8%AD%E5%B1%B1%E5%8D%80&sn=TPE1128) ngay tại giao lộ thứ năm và [Trường tiểu học Wuchang ở số 16](https://www.wcps.tp.edu.tw/) bên kia đường. Nơi này khớp đồng thời với hai manh mối độc lập.

#### 3.4. Xác định phía đặt máy ảnh

![Bản đồ khu vực Wuchang, bãi xe ở góc trên bên trái ngã tư và trường tiểu học nằm phía dưới](hinh/03-ban-do.png)

*Hình 4. Bản đồ [NLSC Đài Loan, lớp EMAP](https://maps.nlsc.gov.tw/S09SOA/pro/Wmts_ajax_main.jsp). Hướng bắc ở phía trên. Đường 五常街 chạy ngang và ngõ 民權東路三段39巷 chạy dọc.*

Trên bản đồ, tìm ký hiệu **P** màu xanh ở gần giữa hình. Ngay dưới chữ P là đường Wuchang. Đi dọc con đường này sang phải đến giao lộ đầu tiên, bạn sẽ thấy trường tiểu học **五常國小** ở góc dưới bên trái và trường trung học **五常國中** ở bên phải.

![Ảnh hàng không thể hiện hai hàng ô tô ở góc tây bắc, một dãy mái nhà và sân thể thao phía đông](hinh/04-anh-hang-khong.png)

*Hình 5. Ảnh hàng không [NLSC Đài Loan, lớp PHOTO2](https://maps.nlsc.gov.tw/S09SOA/pro/Wmts_ajax_main.jsp), ghi năm 2024. Hai hàng xe nằm phía trên bên trái tâm ảnh. Sát phía bắc bãi xe là dãy mái nhà dài.*

Hai hình cho biết nên thử đứng **trên ngõ 39, ngay phía nam giao lộ, nhìn chếch về tây bắc**. Từ hướng này, cổng trường nằm bên trái, bãi xe nằm bên kia đường và ngõ tiếp tục chạy về bên phải khung hình.

Mình kiểm tra thêm bằng truy vấn `"五常街" "民權東路3段39巷" "五常國小"`. Trong báo cáo của thành phố, cột ngoài cùng bên phải chụp về phía trường. Chòi có mái cong xanh và cột biển cạnh gốc cây khớp với mép trái Hình 1.

![Trang báo cáo giao thông Đài Bắc, cột cuối cho thấy cổng trường Wuchang và vạch ô vàng trước cổng](hinh/05-bao-cao-giao-thong.png)

*Hình 6. [Báo cáo giao thông Đài Bắc, trang PDF 59](https://pedestriansafety.gov.taipei/Files/Download?fileDir=Briefing&fileName=41fa2e6c-9e64-4f6a-aae9-5bdf2761218e.pdf#page=59), số in ở góc là 60. Xem hai ảnh ở cột cuối. Góc nhìn ở đây quay về phía cổng trường.*

#### 3.5. Tìm đúng lần ghi hình trên Street View

1. Mở [vị trí đèn tín hiệu trên Google Maps](https://www.google.com/maps?q=25.064293,121.542560). Nếu muốn tìm bằng chữ, hãy dán `五常街與民權東路三段39巷口`.
2. Kéo biểu tượng người màu vàng vào ngõ 39, cách giao lộ khoảng 8 m về phía nam. Xoay về hướng tây bắc, khoảng **313°**, cho đến khi thấy tòa nhà trắng ở bên trái bãi xe.
3. Nếu Google hiển thị một đợt chụp khác, mở **Xem các ngày khác** (*See more dates*) và chọn **tháng 1/2025**. Bạn cũng có thể [mở thẳng ảnh toàn cảnh đã đối chiếu](https://www.google.com/maps/@25.0642229,121.542541,4a,90y,313h,94t/data=!3m4!1e1!3m2!1sQ61O4kMTWjoD6GZeZwX5yw!2e0).

![Ảnh Street View tháng 1/2025 có biển 五常街, tòa nhà trắng, dãy nhà cũ, ô tô trắng và xe máy ở đúng vị trí](hinh/06-street-view.jpg)

*Hình 7. © Google Street View, tháng 1/2025. Google hiển thị địa chỉ “7 Lane 39, Section 3, Minquan E Rd”. Trên cột đèn bên trái, biển xanh ghi 五常街 (Wu Chang St.).*

**Đối chiếu hai lượt.** Trước tiên hãy so các công trình cố định với [Hình 1](hinh/01-anh-ban-dau.jpg). Tòa trắng có những thanh dọc, dãy nhà cũ có mái nghiêng và bãi xe có hàng rào thấp đều xuất hiện theo đúng thứ tự. Sau đó nhìn xuống mặt đường. Chiếc ô tô trắng nằm chéo trên vạch, người đi xe máy dừng ngay bên trái và chiếc taxi vàng khuất một phần sau cột đèn. Cả ba cùng khớp, đủ để xác định đúng ảnh toàn cảnh.

| Tọa độ theo thứ tự vĩ độ, kinh độ | Ý nghĩa |
|---|---|
| `25.064293, 121.542560` | Điểm đèn tín hiệu trong [dữ liệu thành phố](https://data.taipei/dataset/detail?id=4a599738-6550-448a-9a78-03b26c67e249), dùng để tìm giao lộ. |
| **`25.0642229, 121.542541`** | Điểm đặt máy ảnh của Google, dùng để mở lại góc chụp. |

Tháng 1/2025 là thời điểm **Google ghi hình**. File JPEG ban đầu không cho biết người dùng đã lưu ảnh vào ngày nào.

---

### Step 4: Đọc tên cửa hàng và kiểm tra câu trả lời

Sau khi đối chiếu ảnh, mình xác định vị trí là **五常街 (Wuchang St.) × 民權東路三段39巷 (Lane 39, Sec. 3, Minquan East Rd)**, quận Zhongshan, Đài Bắc. Điểm đặt máy ảnh Street View là `25.0642229, 121.542541`; điểm đèn tín hiệu dùng khi lọc ứng viên là `25.064293, 121.542560`. Đây là hai loại tọa độ khác nhau nên mình không dùng chúng thay thế cho nhau.

Tại góc nhìn đã xác minh, biển xanh phía trước là biển bãi đỗ `P 五常街臨時平面停車場 / Wuchang St. Car Park`. Biển hiệu cửa hàng nằm phía **sau** nó ghi **BOSCH**. Câu hỏi yêu cầu chữ trên biển hiệu, nên mình trả lời `BOSCH`, không thay bằng nhãn dài hơn do dịch vụ bản đồ hiển thị.

#### Flag 2 — biển hiệu cửa hàng

Mình trả lời **BOSCH**. Theo kết quả đã lưu, câu thứ hai cần token của câu thứ nhất và trả mảnh tiếp theo:

```text
ch3m1st_l0c4t3d_72BqhhrIYFEtxSTl}
```

Token chỉ xác định phiên kiểm tra; mình không đăng lại token hoặc gửi lại yêu cầu đến máy chủ.

Ghép hai `flag_segment` theo đúng thứ tự 1 rồi 2 sẽ cho flag đầy đủ. Mình không dùng tọa độ hay tên đường làm đáp án cuối: chúng là bằng chứng trung gian để đọc chữ **BOSCH**.

### Step 5: Tài liệu thực hành và nguồn dữ liệu

Mình đính kèm bảy ảnh minh họa trong thư mục `hinh/`. Phần chạy thử ngoại tuyến gồm [`tim_giao_lo.py`](thuc-hanh/tim_giao_lo.py), [`areas.json`](thuc-hanh/areas.json) và [`signals.csv`](thuc-hanh/signals.csv); hướng dẫn về nguồn, giấy phép và thời điểm dữ liệu nằm trong [`NGUON.md`](thuc-hanh/NGUON.md). Chương trình dùng dữ liệu bãi xe OpenStreetMap và đèn tín hiệu Đài Bắc để xếp hạng ứng viên, **không tự động nhận diện tên cửa hàng**. Theo lần chạy được ghi trong nghiên cứu, nó lọc được 166 cặp và xếp Wuchang thứ 5; thứ tự có thể đổi khi dữ liệu cập nhật. Ảnh Street View và đối chiếu vật thể cố định vẫn là bước xác minh quyết định.

## Flag hoàn chỉnh

Mình nối Flag 1 rồi Flag 2, không thêm ký tự ở giữa:

```text
AJCCBC{0s1nt_tr4ck3r_ch3m1st_l0c4t3d_72BqhhrIYFEtxSTl}
```
