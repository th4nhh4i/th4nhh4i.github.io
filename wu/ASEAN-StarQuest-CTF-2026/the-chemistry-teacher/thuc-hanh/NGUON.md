# Dữ liệu thực hành

Chạy `python tim_giao_lo.py` từ thư mục này bằng Python 3. Không cần cài thêm thư viện.

- **areas.json** gồm 1.896 đường bao bãi xe trích từ [OpenStreetMap](https://www.openstreetmap.org/copyright), © OpenStreetMap contributors, bản dữ liệu ngày 19/12/2026. Phần dữ liệu trích xuất tiếp tục được cung cấp theo [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Mỗi đối tượng giữ mã, loại đối tượng, nhãn bãi xe và tọa độ các đỉnh.
- **signals.csv** gồm 2.807 dòng từ [臺北市路口號誌時制計畫](https://data.taipei/dataset/detail?id=0d639f73-cbcc-42c3-aa53-20efac199701) của Sở Giao thông Đài Bắc, theo [Giấy phép dữ liệu mở của Chính phủ Đài Loan, phiên bản 1.0](https://data.gov.tw/license). Tệp giữ sáu cột đầu và loại hai dòng bị lệch cột kinh độ.
- **tim_giao_lo.py** là đoạn mã trong phụ lục của bài viết. Các ngưỡng kích thước, khoảng cách và trọng số dùng để sắp xếp ứng viên, không biểu thị xác suất.
