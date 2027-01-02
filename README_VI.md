# OUTLAW GEAR V2.1 — Hướng dẫn tiếng Việt

Website affiliate phim đường trường Mỹ, giữ lại giao diện và kho dữ liệu bản cũ. Kèm 9 sản phẩm mẫu, 9 bài viết mẫu tiếng Anh cho Smokey and the Bandit, Convoy và The Dukes of Hazzard. Ảnh mẫu là minh họa, không phải ảnh sản phẩm thật hay ảnh phim chính thức.

## Cập nhật App ĐANG CÓ trên Netlify (khuyến nghị)
1. Vào trang quản trị OUTLAW GEAR cũ, xuất dữ liệu JSON sản phẩm để lưu dự phòng. Tải về các ảnh/video gốc nếu cần. Bản JSON không chứa file ảnh/video.
2. Giải nén OUTLAW_GEAR_V2_1_Netlify.zip trên máy tính.
3. Mở đúng repository GitHub đã liên kết với App OUTLAW GEAR (không phải TRUCKER GEAR). Chọn Add file → Upload files.
4. Kéo toàn bộ nội dung thư mục đã giải nén lên GitHub, gồm các thư mục public, netlify, tests và file netlify.toml, package.json, README_VI.md, .gitignore. Giữ nguyên thư mục và đường dẫn. Commit changes lên nhánh đang triển khai (thường là main). Nếu được hỏi ghi đè, cập nhật các file cùng tên.
5. Netlify tự build khi kết nối GitHub và auto publishing được bật. Không cần import App mới. Vào Activity / Builds and deploy để kiểm tra lần triển khai mới thành công. Nếu chưa có deploy mới, kiểm tra đúng repository và nhánh production; nếu có Trigger deploy, có thể triển khai từ commit mới nhất. Không tạo App khác chỉ để cập nhật. Sau khi Published, mở /admin/ và nhấn Ctrl+F5.
6. Mở domain cũ; kiểm tra trang sản phẩm, phim và /admin/. Tên kho Blobs và khóa catalog được giữ nguyên. Trên cùng App, dữ liệu cũ không cần nhập lại; ảnh cũ được giữ và tự tương thích dạng 1 ảnh.
7. Nếu thay App/tài khoản, không giả định dữ liệu Blobs sẽ tự chuyển. Cần sao lưu và di chuyển riêng. Không xóa App cũ trước khi kiểm tra.

## Tạo App mới (chỉ khi cần)
Tạo repository GitHub, tải toàn bộ thư mục giải nén như bước trên, import repository vào Netlify. Cấu hình sẵn: publish public, functions netlify/functions, Node 22; lệnh build trong netlify.toml. Netlify cài dependency từ package.json. Có 6 Functions: catalog, image, upload, video, video-upload, articles. Kiểm tra trạng thái deploy và credits. Nếu deploy bị pause do hết credits, cần chờ kỳ mới/giải quyết theo Netlify trước khi có bản live mới.

## Đăng nhập
Vào Manage → Keys and secrets (hoặc Project configuration → Environment variables).
- Name chính xác: ADMIN_PASSWORD
- Chọn Contains secret values. Live app (Production): mật khẩu mới riêng của bạn, 8–24 ký tự ASCII không khoảng trắng; khuyến nghị ngẫu nhiên 16–24 ký tự.
- Scope bao gồm Functions. Save rồi redeploy nếu cần; không đặt mật khẩu vào GitHub.
Mở https://TEN-APP.netlify.app/admin/ và nhập mật khẩu. Nếu đã cài trên App cũ và vẫn giữ App đó, thường không cần nhập biến lại. Không dùng mật khẩu đã lộ trong ảnh hoặc chat. Kiểm tra đăng nhập sai bị từ chối trước khi công khai. Bản xem trước offline không kết nối dữ liệu thật.

## Quản lý sản phẩm
- Sản phẩm → + Thêm sản phẩm hoặc Sửa. Điền tên, danh mục, bộ phim, mô tả ngắn, mô tả chi tiết tối đa 5.000 ký tự, link Amazon Affiliate. Link riêng được giữ nguyên; không có link thì chuyển sang kết quả tìm kiếm Amazon. Tracking ID chung trong Hình ảnh & cài đặt.
- Chọn tối đa 8 ảnh JPG/PNG/WebP từ máy; ảnh đầu tiên là ảnh bìa. Giữ chuột trên ảnh rồi kéo và thả vào vị trí mới; kéo ảnh lên đầu để làm ảnh bìa. Có thể dùng nút mũi tên thay thế, thêm hoặc xóa từng ảnh. Bấm Lưu sản phẩm để lưu thứ tự mới. Ảnh tối đa 2 MB sau nén. Chỉ dùng ảnh được phép.
- Tùy chọn video review: MP4 tối đa 15 MB hoặc link YouTube (video phải cho phép nhúng). Video dài nên dùng YouTube; dùng MP4 H.264/AAC. Không dùng clip phim, nhạc, ảnh sản phẩm mà bạn không có quyền.
- Lưu sản phẩm. Khách bấm ảnh/tên mở trang chi tiết; sản phẩm có link riêng sẽ có Checkout on Amazon và công bố hoa hồng. Không có thanh toán trực tiếp trên OUTLAW GEAR.

## Quản lý Film Journal
- Bài viết — Film Journal → + Thêm bài viết. Nhập tiêu đề, phim/series, chủ đề, loại bài (Film guides, Vehicles, Characters, Behind the scenes hoặc loại tự đặt), giới thiệu, nội dung, ảnh bìa có sẵn hoặc tải mới.
- Nội dung tối đa 16.000 ký tự, tối đa 100 bài; dùng ## cho tiêu đề lớn, ### cho tiêu đề nhỏ, - cho gạch đầu dòng và dòng trống giữa đoạn.
- Thêm tối đa 5 nguồn HTTPS, mỗi dòng “Tên nguồn | URL”. Link affiliate Amazon và nhãn nút tùy chọn.
- Bỏ chọn hiển thị để lưu bản nháp, hoặc chọn để xuất bản. Sửa, ẩn, xóa, đổi thứ tự và xuất JSON. Không cần deploy lại mỗi lần lưu.
- Mỗi ảnh/tên phim ở Movie legends dẫn đến bài giới thiệu tương ứng. Nếu bài đó bị ẩn/xóa, hệ thống tìm bài công khai khác về cùng phim. Khi không còn bài công khai, trang báo không có bài. Bộ lọc Film Journal lọc theo phim và loại bài.

## Lỗi thường gặp
- /api/catalog phải trả JSON. /api/articles phải trả danh sách bài viết. Nếu lỗi, kiểm tra Netlify Functions, dependency, log và credits.
- HTTP 409: dữ liệu đã đổi tại nơi khác, tải lại trước khi lưu.
- Admin chưa cấu hình: kiểm tra ADMIN_PASSWORD, Production và Functions scope; deploy lại.
- Xem xét mức dùng Blobs/Functions/băng thông của Netlify; video có thể dùng nhiều credits. Không thử ghi/xóa từ Deploy Preview trên cùng App chứa dữ liệu thật.
- Giới hạn sản phẩm 250. Sản phẩm và bài viết lưu riêng; xóa mục không tự dọn file media cũ để tránh xóa tài nguyên đang dùng.
