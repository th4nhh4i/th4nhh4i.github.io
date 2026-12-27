---
title: "NovaCorp Linked Pivot"
ctf: "AJCCBC"
date: 2026-12-19
category: web
difficulty: medium
points: null
flag_format: "AJCCBC{...}"
author: asena
---

# NovaCorp Linked Pivot

## Summary

Bài này có một chi tiết khiến mình phải đọc lại kết quả SQL: cấu hình của ứng dụng ghi `InventoryDB`, nhưng ở phần cuối, tên database lại là `SecureCoreDB`. Không chỉ database thay đổi. Tên máy chủ và tài khoản thực thi cũng khác. Vậy đây là hai cấu hình mâu thuẫn, hay mình đang nhìn vào hai phiên làm việc khác nhau?

Mình đối chiếu ba phần trong ghi chép ngày 19/12: cấu hình đồng bộ kho bị lộ qua Apache, kết quả nhận diện phiên ở SQL Server nội bộ và quyền của thủ tục bảo trì. Chúng giải thích vì sao sự cố bắt đầu ở tầng web nhưng kết quả cuối cùng lại xuất hiện trên máy nội bộ.

## Solution

### Step 1: Đọc cấu hình bị lộ và phân biệt dữ liệu thật với dữ liệu mồi

Trang chủ NovaCorp có một dòng `Config Root`. Dòng này cho biết ứng dụng đặt cấu hình ở đâu. Mình tách nó khỏi phát hiện thứ hai trong bài: Apache đã trả về nội dung một tệp cấu hình nằm ngoài vùng nội dung công khai. Chỉ nhìn thấy tên thư mục trên giao diện chưa đủ để kết luận máy chủ cho phép đọc tệp.

Ghi chép gốc quy hiện tượng đọc vượt phạm vi thư mục cho `CVE-2021-41773`. Phần đáng chú ý trong kết quả là một cụm thông tin kết nối đi cùng nhau. Mình giữ lại hai trường giúp nhận diện hệ quản trị và database, còn thông tin đăng nhập được lược bỏ.

```text
DB_PORT=1433
DB_NAME=InventoryDB
```

**Vì sao có nhiều file cấu hình nhưng chỉ một bộ thông tin khớp?**

Bộ dữ liệu còn có cấu hình cũ, ghi chú chuyển đổi dự phòng, bản sao lưu dịch vụ và cấu hình cache. Nếu chỉ tìm những dòng có chữ password, mình sẽ gom cả dữ liệu của nhiều hệ thống vào cùng một danh sách. Trong bài này, tên file cũng không nói được bản nào đang có hiệu lực.

Mình dùng vai trò của ứng dụng để đọc các trường theo nhóm. Dịch vụ làm nhiệm vụ đồng bộ kho, nên một cấu hình có tên database hàng tồn kho là ứng viên hợp lý. Bằng chứng mạnh hơn là bản ghi phiên SQL đầu tiên trong lời giải cũng xác nhận ngữ cảnh đồng bộ kho. Chính sự trùng khớp này mới phân biệt được cấu hình đang dùng với bản cũ.

**Một điểm dễ nhầm về cổng kết nối.** Giá trị 1433 là cổng nhìn từ môi trường ứng dụng. Theo ghi chép, cổng công bố ra ngoài khác giá trị này. Hai con số có thể cùng đúng nếu chúng mô tả hai phía của một ánh xạ cổng. Chỉ riêng sự khác biệt đó không chứng minh cấu hình đã hết hạn.

### Step 2: Vì sao InventoryDB lại trở thành SecureCoreDB?

Nếu chỉ thay đổi database trên cùng một SQL Server, tên database có thể khác nhưng tên máy chủ không nhất thiết thay đổi. Vì vậy mình đặt hai ngữ cảnh cạnh nhau. Bảng dưới đây là phần tổng hợp từ ghi chép, không phải nguyên văn một lần chạy truy vấn.

```text
Thuộc tính          Phiên phía ngoài       Phiên phía trong
Máy chủ             SQL Server A           SQL Server B
Database            InventoryDB            SecureCoreDB
Vai trò đăng nhập   Đồng bộ ứng dụng       Đồng bộ kho nội bộ
```

Ở đây có ba thông tin cần đọc riêng. Tên máy chủ cho biết máy nào xử lý yêu cầu. Tên database cho biết phiên đang làm việc với cơ sở dữ liệu nào. Tên login cho biết SQL Server đang đánh giá quyền của danh tính nào. Không trường nào thay thế được hai trường còn lại.

**Linked server giải thích sự thay đổi này như thế nào?**

SQL Server A có một liên kết tới SQL Server B. Với loại cấu hình này, máy A có thể đại diện cho một yêu cầu gửi sang máy B. Phía B đánh giá quyền dựa trên danh tính mà nó nhận được theo cấu hình ánh xạ. Tên đăng nhập của ứng dụng ở A không nhất thiết xuất hiện trong nhật ký đăng nhập của B.

Ghi chép cũng cho biết liên kết được bật `RPC OUT`. Mình không coi đây là bằng chứng tài khoản có quyền quản trị. Thiết lập này mô tả khả năng gửi lời gọi thủ tục qua liên kết. Việc một thủ tục cụ thể có được phép chạy hay không còn phụ thuộc vào quyền hiệu lực ở máy nhận.

**Kết luận của bước này:** `SecureCoreDB` không phải một tên khác của `InventoryDB`. Kết quả phía trong thuộc một SQL Server khác. Khi phân tích quyền ở phần tiếp theo, mình phải dùng ngữ cảnh của B, thay vì tiếp tục gán mọi thao tác cho tài khoản ban đầu trên A.

### Step 3: Phân biệt quyền đổi ngữ cảnh với quyền thực thi thủ tục

Đến đây, mình vẫn còn một câu hỏi: tại sao một chức năng đồng bộ kho lại liên quan đến một tác vụ bảo trì hệ điều hành? Mình tách kết quả phân quyền thành hai dòng vì chúng trả lời hai câu hỏi khác nhau.

```text
Dấu vết trong ghi chép       Ý nghĩa
IMPERSONATE                 Quyền sử dụng ngữ cảnh của một login khác
SERVER_PRINCIPAL            Đối tượng được nhắc tới là danh tính cấp server
```

Điểm quan trọng là phạm vi. Một login cấp máy chủ khác với một user trong từng database. Quyền `IMPERSONATE` trong bản ghi này liên quan tới danh tính bảo trì ở cấp server. Nó không có nghĩa tài khoản đồng bộ tự nhiên trở thành quản trị viên, cũng không tự chứng minh đã có một lệnh hệ điều hành được chạy.

**Vì sao phải để ý phần `dbo` trong tên thủ tục?**

Bản ghi gốc nhắc tới `dbo.xp_cmdshell`. Nếu chỉ đọc phần tên phía sau dấu chấm, rất dễ nhầm đây là thành phần tích hợp sẵn của SQL Server. Theo mô tả của bài, đối tượng được gọi là một thủ tục tùy biến do ứng dụng tạo. Vì vậy, kiểm tra trạng thái của tính năng hệ thống cùng tên không trả lời được câu hỏi thủ tục tùy biến này làm gì.

Mình cũng không suy ra hành vi chỉ từ tên đối tượng. Theo ghi chép, phần định nghĩa thủ tục được che và kết quả thực thi trả về nội dung từ máy nội bộ. Bằng chứng về tác động là đầu ra được ghi lại trong lời giải, không phải việc một đối tượng mang tên quen thuộc tồn tại trong database.

### Step 4: Đối chiếu kết luận và cách kiểm tra lại sau khi sửa

Khi tổng hợp bài này, mình phân biệt ba loại bằng chứng: cấu hình cho biết hệ thống được thiết lập ra sao, bản ghi phiên cho biết yêu cầu được xử lý ở đâu, còn đầu ra cho biết tác động đã quan sát được. Nếu chỉ có hai loại đầu, mình sẽ chưa kết luận rằng một tác vụ hệ điều hành đã thực sự chạy.

Để kiểm tra sau khắc phục, mình sẽ dùng một tác vụ đồng bộ thử nghiệm với dữ liệu giả. Mục tiêu là giữ được luồng nghiệp vụ hợp lệ và bỏ những quyền không phục vụ đồng bộ. Đây là tiêu chí kiểm thử đề xuất, không phải log chạy lại máy chủ của giải.

```text
Kiểm tra                           Kết quả mong đợi
Đọc cấu hình qua HTTP              Không trả nội dung cấu hình
Đồng bộ một bản ghi kho mẫu         Thành công đúng phạm vi
Đổi sang danh tính bảo trì          Bị từ chối và có nhật ký
Gọi chức năng ngoài phạm vi kho     Bị từ chối và có nhật ký
```

Nếu máy web đã được vá nhưng thông tin đăng nhập cũ vẫn còn hiệu lực, phần xử lý sự cố chưa hoàn tất. Tương tự, nếu chặn toàn bộ liên kết khiến đồng bộ kho ngừng hoạt động, mình cũng chưa chứng minh được cấu hình quyền đã đúng. Cần kiểm tra cả thao tác phải thành công lẫn thao tác phải bị từ chối.

## Flag

Mình giữ nguyên flag trong ghi chép ngày 19/12/2026, bao gồm cả chữ hoa và chữ thường ở đoạn cuối.

```text
AJCCBC{n0v4c0rp_p4th_tr4v3rs4l_l1nk3d_mssql_xp_cmdsh3ll_tCGmaZ7LFEezJxsQ}
```
