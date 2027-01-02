# CB Rewind V3.5

- Admin → Sản phẩm: kéo tay nắm ở đầu dòng đến vạch trên hoặc dưới sản phẩm đích. Khi lọc danh sách, thao tác sắp xếp chỉ đổi chỗ các sản phẩm đang có trong kết quả lọc. Cửa hàng áp dụng thứ tự đã lưu khi khách chọn Catalog order.

- Sao luu JSON san pham va bai viet tu Admin cu. JSON khong bao gom byte anh/video; giu ban goc neu co.
- Giai nen ZIP, dua noi dung vao dung repository GitHub cua OUTLAW GEAR cu (khong phai TRUCKER GEAR), commit va cho Netlify Published. Giu nguyen site, ADMIN_PASSWORD, domain va Netlify Blobs.
- Ten hien thi CB Rewind; shop nam tren banner. Kho du lieu outlaw-gear-content-v1 va cac key cu khong doi. Khong tu doi ten domain, repository hay tracking ID.
- Chọn phim rồi bấm ảnh, tên danh mục hoặc nút danh mục để mở trang danh sách sản phẩm. Trang này có ô tìm kiếm và sắp xếp. Bấm vào ảnh hoặc tên một sản phẩm để xem chi tiết. Sản phẩm đang hiển thị được tự động xếp theo phim và nhóm.
- Admin: chon movie, category va subcategory. Goi y subcategory theo phim; co the nhap truc tiep. Excel cu 17 cot van dung, khong doi header. Dien movie va subcategory dung ten ben duoi. Cac nhom co the rong cho den khi them san pham that.

| movie | category goi y | subcategory |
|---|---|---|
| Smokey and the Bandit | Diecast & collectibles | Diecast Cars & Trucks |
| Smokey and the Bandit | Movie night | Movies & Box Sets |
| The Dukes of Hazzard | Diecast & collectibles | General Lee Models |
| The Dukes of Hazzard | Movie night | TV Seasons & Box Sets |
| Convoy | Garage & decor | Rubber Duck Hood Ornaments |
| Convoy | Movie night | Blu-ray & 4K |
| Smokey and the Bandit | Vintage apparel | Apparel |
| The Dukes of Hazzard | Vintage apparel | Apparel |
| Convoy | Vintage apparel | Apparel |

- Phien Admin 60 phut nhu ban truoc. Kiem tra lai so luong san pham, bai viet, anh, link Amazon va thu nhap mot san pham sau deploy. Khong nhap de cap nhat SKU cu neu chua sao luu.
- Khong them listing Amazon chua xac minh, khong gan tracking ID moi. Chua deploy production.
