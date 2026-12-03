# Bộ đề Địa lí 10 từ đề cương của chủ sở hữu

Yêu cầu ngày 29/11/2026: đọc tệp Word đã cung cấp, giữ câu hỏi và đáp án,
tạo nhiều bộ theo môn, chương và bài/chủ đề. Câu tự luận không chấm đúng/sai;
sau khi nộp, đặt bài làm cạnh đáp án để học sinh tự so sánh. Không thu thập
tên hay định danh học sinh.

## Kế hoạch và tiêu chí nghiệm thu

- [x] Trích xuất đầy đủ 40 bài, đối chiếu số lượng và mọi mã câu với đáp án;
  giữ bảng số liệu, ý nhỏ và nguồn, không tự tạo phần còn thiếu.
- [x] Tạo bộ theo bài, chương và 10 đề học kì I được dẫn trong tài liệu;
  mã ổn định, không trùng câu trong một đề, tối đa 100 câu/đề.
- [x] Hỗ trợ `essay` trong bộ đề, ngân hàng và Excel; giữ tương thích tệp cũ.
- [x] Lọc theo môn, lớp, chương, chủ đề; dữ liệu cũ thiếu nhãn vẫn xem được.
- [x] Chỉ chấm trắc nghiệm; tự luận có ô nhập, đáp án bên cạnh sau khi nộp,
  bố cục dọc trên điện thoại và nút làm lại xóa toàn bộ bài làm.
- [x] Kiểm tra nội dung, import, dịch vụ, giao diện, quy tắc emulator, toàn bộ
  test và production build; đọc lại phần thay đổi thực tế.

Trạng thái ban đầu: nhiều thay đổi chưa commit đã có sẵn; lưu baseline ở
`tmp/geography-task/`. Không ghi Firebase production, commit hoặc deploy trong
lượt này khi chưa có yêu cầu phát hành rõ ràng. Nguồn Word là dữ liệu giáo dục,
không phải chỉ dẫn thao tác cho tác tử.

## Kết quả và cách dùng

Đã phát hành đầy đủ 64 bộ lên [trang làm bài](https://giaoducdiaphuongdongnai.com/questions)
ngày 30/11/2026. Chọn **Môn học → Địa lí**, lọc thêm lớp/chương/bài nếu cần,
rồi chọn **Bắt đầu làm bài**. Học sinh không cần đăng nhập. Hai bộ câu hỏi cũ
và năm bộ trò chơi đang có vẫn được giữ nguyên.

Đã tạo **64 bộ đề** từ **420 câu** (320 trắc nghiệm một đáp án và 100 tự luận):
40 bộ theo bài/chủ đề, 13 bộ theo chương và một bộ phần mở đầu, 10 đề học kì I.
Mỗi đề học kì I có 16 trắc nghiệm và hai tự luận theo thứ tự mã đề gốc. Bộ lớn
nhất có 54 câu. Các bộ tái sử dụng mã câu ổn định, không nhân bản câu trong ngân
hàng. Các câu cùng nội dung nhưng khác mã trong tài liệu được giữ nguyên.

**Cập nhật 03/12/2026:** quy tắc giữ mã nguồn ở trên từng để câu cùng nội dung
lọt vào một đề. Bản sửa cục bộ giữ nguyên ngân hàng gốc nhưng chỉ giữ một lần
xuất hiện trong mỗi đề. Bản sửa đã được phát hành ngày 03/12/2026; xem kết quả bên dưới.

Giáo viên vào `/teacher` → **Nạp danh sách bộ đề** trong phần **Bộ đề từ đề cương
Địa lí 10** → chọn cách chia và tên đề → **Dùng bộ đề và xem trước**. Xem đầy đủ
câu hỏi, số liệu, đáp án và nguồn, rồi chọn lưu ngân hàng hoặc vừa lưu vừa tạo bài.
Nạp và xem trước chưa ghi Firebase. Học sinh chỉ thấy đề sau thao tác đăng bài
của giáo viên; ứng dụng không dùng tài liệu như phương án thay thế khi Firebase lỗi.

Câu tự luận có ô nhập tối đa 10.000 ký tự. Sau **Lưu bài làm**, câu trả lời và
đáp án nằm cạnh nhau trên máy tính, xếp dọc trên điện thoại. Phần này không có
nhãn đúng/sai, không tăng mẫu số điểm trắc nghiệm và không bị tính phạt khi bỏ
trống. **Làm lại** xóa đáp án chọn, bài viết và kết quả. Bài làm chỉ nằm trong bộ
nhớ trang, không gửi lên Firebase và không giữ qua tải lại trang. Biểu điểm chép
trong đáp án là biểu điểm của tài liệu gốc, không phải điểm ứng dụng tự chấm.

Excel cũ năm/sáu cột vẫn đọc được. Mẫu mới có `essay`/`tự luận` và các cột tùy
chọn G–K: **Lớp**, **Chương**, **Chủ đề**, **Nguồn**, **Dữ liệu kèm theo**.
Đáp án tự luận được giữ nguyên, kể cả xuống dòng và dấu `|`; các loại trắc nghiệm
vẫn tách nhiều đáp án bằng `|`. Tự luận chỉ thuộc bộ đề, không thuộc trò chơi.

Danh mục Firebase được nâng lên tối đa 100 vị trí/chế độ để có chỗ cho 64 đề
cùng các đề hiện hữu; mỗi lần đọc công khai vẫn có chỉ mục, giới hạn 100 bản ghi
và cache trong dịch vụ. Đề tối đa 100 câu; ngân hàng giữ truy vấn phân trang 25
câu, chỉ giáo viên đọc/ghi. Quyền biên tập và tính bất biến bản ghi giữ nguyên.

## Nguồn và giới hạn nội dung

[Câu hỏi](../content/geography10/questions.json), [danh mục đề](../content/geography10/sets.json)
và [đối chiếu nguồn](../content/geography10/provenance.json) được trích xuất có thể
tái lập từ Word bằng `scripts/extract-geography-question-sets.py`. SHA-256 nguồn:
`97af6033f63b3432d152bfa2f7f22e68dc8d16a451534d87ff575e18d3091454`.
Chạy `node scripts/package-geography-question-sets.mjs` sau khi trích xuất để tạo
gói xem trước trong `public/supplied-question-sets/geography10.json` (502.317 byte),
chỉ tải khi giáo viên yêu cầu.

Đã giữ bảy bảng số liệu (133 ô), mọi ý nhỏ và hướng dẫn của 20 tự luận bổ sung.
Có **21 câu cần hình/bản đồ/bảng SGK chưa có đầy đủ trong Word**; mỗi câu ghi
rõ yêu cầu tra cứu trong phần dữ liệu kèm theo. Không suy ngược số liệu từ đáp
án hoặc biểu đồ đã làm tròn. Hai ảnh biểu đồ mẫu gốc được lưu ở
`content/geography10/source-figures/`. Đáp án được đối chiếu mã với tài liệu do
chủ sở hữu cung cấp; lượt này không kiểm định lại kiến thức bằng SGK bên ngoài.

## Kiểm chứng ngày 29/11/2026

- Trích xuất lại: 420 mã câu và 420 đối chiếu đáp án; 64 bộ; kết quả giống gói
  công khai. Mỗi bộ bài và mỗi bộ chương bao phủ đủ 420 câu, mỗi câu đúng một
  lần trong từng cách chia. Không bỏ sót hoặc cắt ngắn nội dung.
- `npm test -- --watch=false`: **138/138**, 26 tệp test.
- `npm run build`: đạt. Còn cảnh báo bundle ban đầu 553,12 kB so với mức cảnh báo
  500 kB, các SCSS và hai thư viện CommonJS; không thay đổi ngưỡng kiểm tra.
- `node scripts/check-question-bank-rules.mjs`: **91 kiểm tra đạt**, chỉ dùng
  Auth/Database emulator. Gồm quyền khách/giáo viên, đáp án tự luận dài, dữ liệu
  sai, chỉ mục đáp án thưa 2/9, tự luận bị từ chối trong trò chơi, giới hạn truy
  vấn 100/101 và tính nguyên tử khi nhập ngân hàng kèm đề.
- Chrome dùng Auth/Database emulator: đăng nhập tài khoản thử, nạp 64 bộ, xem
  trước đề học kì I số 01, lưu 18 câu vào ngân hàng và tạo một đề. Đọc lại DB
  xác nhận đủ 16 trắc nghiệm, hai tự luận, nguồn và nhãn; options rỗng được
  Firebase bỏ đi và ứng dụng khôi phục đúng. Giao diện học sinh đọc chính đề đó,
  nộp bài, giữ bài viết và chỉ chấm 16 trắc nghiệm; làm lại xóa đầy đủ.
- Kiểm tra hình thực tế ở viewport 1440 px và 390 px: tự luận hai cột/một cột,
  không tràn ngang; phím Tab có viền 3 px, reduced motion, lọc chương trong ngân
  hàng và nguồn dài được xuống dòng. Kiểm tra ban đầu bằng fixture cục bộ được
  bổ sung bằng luồng emulator thật như trên.
- Rà soát độc lập phần ứng dụng/quy tắc đã phát hiện và xác nhận sửa lỗi chỉ mục
  đáp án tự luận thưa; tự rà soát diff so với baseline giữ nguyên thay đổi cũ.

**Trạng thái tại ngày 29/11/2026:** đã triển khai và kiểm chứng cục bộ; chưa commit, chưa phát hành
giao diện hoặc quy tắc, chưa ghi dữ liệu production. Khi phát hành, giao diện
và `firebase/database.rules.json` cần đi cùng nhau; quy tắc production cũ giới
hạn 30 bản ghi và chưa nhận loại tự luận/nhãn mới.

## Làm thử và kiểm chứng lại ngày 30/11/2026

Chủ sở hữu yêu cầu tự làm các đề mới, sửa lỗi nếu có rồi push code. Đã thêm
64 kiểm thử thao tác DOM dùng đúng gói câu hỏi công khai, đi qua bước khôi phục
mảng lựa chọn rỗng mà Realtime Database bỏ đi. Mỗi đề được làm với toàn bộ trắc
nghiệm đúng, bài tự luận nhiều dòng, rồi làm lại với một câu sai, một câu đúng
và các câu còn lại bỏ trống. Kiểm tra đổi đáp án trước nộp, điểm số, đáp án tham
khảo đầy đủ, bài viết được giữ sau nộp và mọi câu trả lời được xóa khi làm lại.

Chrome hiện có của chủ sở hữu (hồ sơ Nhân) kết nối Auth/Database emulator, đọc
đủ 64 đề và kiểm tra trực tiếp:

- Bài 40: tự làm đạt 4/4 trắc nghiệm và viết hai tự luận. Lượt sau làm sai một
  câu, đúng một câu, bỏ hai câu: kết quả 1/4, chỉ hai trắc nghiệm bị tính bỏ trống;
  tự luận trống vẫn chỉ dùng để tự đối chiếu.
- Đề học kì I số 01: tự trả lời đầy đủ, đạt 16/16 trắc nghiệm và viết hai bài
  tự luận; bảng số liệu, bài viết và đáp án tham khảo được giữ nguyên.
- Chương 5, đề dài nhất 54 câu: nộp trống cho kết quả 0/42 trắc nghiệm, 42 câu
  bỏ trống và 12 tự luận không tính điểm; làm lại xóa kết quả.
- Bố cục 900 px và phóng to 200% (450 CSS px): tự luận chuyển từ hai cột sang
  xếp dọc, nguồn dài xuống dòng; bàn phím dùng Tab, phím mũi tên và Enter.

Phát hiện và sửa một lỗi vị trí cuộn: mở đề ở cuối danh sách dài có thể giữ màn
hình ở cuối bài; nộp/làm lại cũng không cuộn đến đích focus. Bỏ `preventScroll`
ở thao tác focus sau render. Thử lại cùng luồng xác nhận mở/làm lại đưa tiêu đề
và câu đầu vào màn hình, nộp bài đưa kết quả vào màn hình.

Kiểm tra cuối sau sửa: `npm test -- --watch=false` **202/202**, 27 tệp; production
build đạt với các cảnh báo bundle/SCSS/CommonJS đã có. **91 kiểm tra quy tắc**
trên emulator đạt. Rà soát độc lập phần quyền truy cập, kiểm tra dữ liệu và đăng
đề không phát hiện lỗi đáng kể; không có rà soát độc lập giao diện. Không ghi
Firebase production hoặc triển khai trong lượt này.

GitHub ban đầu chặn push: Git CLI dùng `GoergeNguyen` bị HTTP 403; kết nối GitHub
đúng `nhan5199` cũng trả `Resource not accessible by integration` khi tạo Git
blob. Sau khi chủ sở hữu xác thực Git Credential Manager bằng tài khoản
`nhan5199` ngày 30/11/2026, đã push commit bộ đề `40e8956` cùng ba commit đang
chờ trước đó lên `origin/main`. Đọc lại remote xác nhận đúng SHA đầy đủ
`40e8956c0a0b53a118690a3503a0296b8589f1db`. Repo này chọn riêng tài khoản
`nhan5199`; không đổi tài khoản Git cho các repo khác.

Việc kiểm tra này không xác nhận lại kiến thức của 420 câu bằng SGK bên ngoài;
21 câu phụ thuộc hình/bảng SGK vẫn giữ ghi chú nguồn như trước. Push Git không
đồng nghĩa đã triển khai giao diện, quy tắc hoặc dữ liệu Firebase production.

## Phát hành đầy đủ và cải tiến danh sách ngày 30/11/2026

Sau khi chủ sở hữu yêu cầu **phát hành đầy đủ**, đã thêm 64 bộ đề và 420 câu
vào ngân hàng riêng trong một cập nhật nguyên tử. Công cụ
`scripts/publish-geography-question-sets.mjs` mặc định chỉ tạo kế hoạch đọc;
`--apply` mới ghi. Đăng nhập Firebase CLI được kiểm tra đúng chủ sở hữu;
quyền ghi được giới hạn theo UID giáo viên đã có trong allowlist, nên Database
Rules vẫn kiểm tra quyền, tác giả, dữ liệu và điều kiện chỉ tạo mới. Không tạo
tài khoản, cấp thêm quyền hoặc lưu thông tin đăng nhập vào kho mã.

Chỉ ghép hai nhánh quy tắc `questionSets` và `questionBank` từ bản đã kiểm tra
vào quy tắc production hiện có. Mọi quy tắc media, bài học và giáo viên khác
được giữ nguyên. Đọc lại xác nhận đủ 64 đề đúng từng câu, đáp án và nhãn nguồn;
truy vấn học sinh thấy 66 bộ câu hỏi (64 mới + 2 cũ), năm trò chơi cũ vẫn còn.
Ngân hàng riêng, truy vấn danh mục không giới hạn và giới hạn 101 đều bị từ chối
khi đọc ẩn danh. Chạy lại kế hoạch báo **0 bộ / 0 câu cần thêm**.

Vercel được phát hành vào đúng dự án đang giữ tên miền chính. Các bản build
tự động từ GitHub nằm ở các dự án khác và chưa cập nhật tên miền này; không
chuyển tên miền hoặc thay đổi kết nối Git trong lượt phát hành. Bản đầu đã
khớp SHA-256 cả 84 tệp công khai và 10 đường dẫn SPA. Chrome hiện có của chủ
sở hữu đọc đủ 64 thẻ khi lọc Địa lí, làm và nộp đề học kì I số 01 đạt 16/16,
hiển thị đủ hai tự luận rồi xóa đáp án khi làm lại.

Theo yêu cầu tiếp theo, thêm bốn cách sắp xếp: Tên A–Z, Tên Z–A, Mới nhất,
Cũ nhất. Dùng thứ tự tiếng Việt và số tự nhiên; thời gian bằng nhau được xét
tiếp theo tên. Sắp xếp chỉ tác động danh sách đang lọc và không sửa dữ liệu gốc.
Đồng thời sửa lỗi nhãn bộ lọc trở về “Tất cả” sau khi đóng bài dù lựa chọn vẫn
được giữ trong trạng thái. Kiểm thử hồi quy đã tái hiện lỗi trước khi sửa và
đạt sau sửa với cả môn, lớp, chương và bài.

Thêm nút **Lên đầu trang** bên trái dưới khi cuộn trang dài, tách khỏi Milo.
Nút chuyển focus về liên kết thương hiệu để tiếp tục dùng bàn phím, cuộn mượt
hoặc tức thì theo tùy chọn giảm chuyển động, dọn listener khi hủy giao diện và
không che bản đồ/trình xem PDF/360°.

Kiểm tra cuối: **206/206** kiểm thử ứng dụng (27 tệp), **5/5** kiểm thử lập kế
hoạch phát hành, production build đạt; các cảnh báo dung lượng/SCSS/CommonJS
đã có vẫn được giữ. **91 kiểm tra quy tắc** emulator đạt; thử nguyên tử bằng
đủ dữ liệu thật xác nhận xung đột vị trí chặn toàn bộ 484 bản ghi, không ghi dở,
đồng thời chạy lại không tạo bản sao. Rà soát độc lập công cụ phát hành không
phát hiện lỗi đáng kể; kiểm tra bảo mật tích hợp do tác giả thực hiện.

Bản giao diện cuối `888afcc` được phát hành tại
`https://giaoducdiaphuongdongnai.com`, deployment
`dpl_Ct64LE1utUYCAQ3gM81TsXJVewyJ`. Đã đối chiếu SHA-256 đủ 84 tệp và 10
đường dẫn SPA của bản cuối với artifact đã kiểm tra.

Chrome hiện có của chủ sở hữu đã kiểm tra lại trên tab riêng: đủ 66 đề, lọc
Địa lí còn 64; cả hai chiều sắp xếp tên đúng thứ tự tiếng Việt/số, cả hai chiều
thời gian khớp dữ liệu công khai. Môn, lớp, chương, bài và cách sắp xếp giữ đúng
sau khi mở rồi đóng đề. Khi mở, tiêu đề nhận focus và hiện ở đầu trang.
Nút lên đầu trang cuộn về vị trí 0, ẩn lại và đưa focus về liên kết thương hiệu;
phím Enter cũng thực hiện được. Với viewport điện thoại 390 × 844, bộ chọn và
nút nằm trong màn hình, không tràn ngang; chế độ giảm chuyển động cuộn tức thì.
Đã xem ảnh desktop; công cụ chụp ảnh điện thoại bị treo nên kiểm tra kích thước
điện thoại dùng số đo DOM và thao tác thật. Đây là tự kiểm tra của tác giả.

## Sửa câu trùng ngày 03/12/2026

Yêu cầu: xác định câu lặp đến từ Word hay code và bảo đảm mỗi đề không có câu
trùng. Baseline đã ghi ở `tmp/geography-dedup-20261203/`; giữ nguyên các thay đổi
giao diện/nội dung/quy tắc đã có trước lượt này.

- [x] Đối chiếu Word gốc bằng SHA-256 và khối OOXML, kiểm tra dữ liệu công khai.
- [x] Giữ đủ 420 câu/đáp án nguồn; lọc trùng theo từng đề, ghi rõ mã giữ/bỏ.
- [x] Kiểm thử luồng đọc đề cũ, tạo đề thủ công/ngẫu nhiên, chặn đăng câu trùng,
  làm bài/chấm điểm/làm lại đủ 64 đề; production build và kiểm tra Chrome.
- [x] Rà soát diff và ghi kết quả, phân biệt cục bộ với production.

Word cùng SHA-256 nguồn đã lưu có hai bản của câu trong ảnh: “Nghề nào sử dụng
trực tiếp kĩ năng đo đạc và lập bản đồ?” và “Khi xây dựng tuyến tham quan, hướng
dẫn viên cần kết hợp thông tin nào?”. Chúng thuộc phần câu ôn tập và trắc nghiệm
trích từ đề học kì, mang mã khác nhau. Parser không tự nhân đôi; bước gộp theo
bài/chương, đóng gói, đăng và đọc đề trước đây chỉ kiểm tra trùng **mã**, nên
không phát hiện trùng **nội dung**. Xáo thứ tự lựa chọn không tạo ra câu mới.

Có 57 nhóm trùng, 363 nội dung khác nhau trong 420 bản ghi nguồn, 24/64 đề bị
ảnh hưởng và 114 lượt câu lặp (mỗi câu có thể thuộc cả đề bài và đề chương).
Đọc ẩn danh có giới hạn từ Firebase ngày 03/12 xác nhận production có cùng
24 đề lỗi. Bài 1: 14 → 10 câu, phần chung: 14 → 10, chương 5: 54 → 46.
Mười đề học kì vẫn đủ 16 trắc nghiệm và hai tự luận; toàn bộ 420 câu, đáp án,
nguồn, bảng và dữ liệu kèm theo được giữ nguyên trong ngân hàng nguồn.

Nhận diện trùng dựa trên lời hỏi và dữ liệu kèm theo sau NFC, chữ thường,
gom khoảng trắng và bỏ dấu kết câu `.?!`. Giữ dấu tiếng Việt; cùng lời hỏi
nhưng bảng số liệu khác là bài tập khác. Mã, đáp án, thứ tự lựa chọn, giải thích
và nguồn không làm câu hỏi thành câu mới. Không suy đoán câu diễn đạt lại khác
nghĩa bằng so khớp mờ. Giữ bản đầu theo thứ tự nguồn; danh sách mã bỏ khỏi từng
đề nằm trong `provenance.json → setDeduplication`.

Đề cũ được chuẩn hóa ở ranh giới đọc Firebase nên số câu trên thẻ, câu hiển
thị và mẫu số điểm nhất quán. Đề mới có nội dung lặp bị chặn trước mọi thao tác
ghi; nhập chỉ vào ngân hàng vẫn giữ đủ mã gốc. Chọn ngẫu nhiên dùng nhóm nội
dung khác nhau và báo giới hạn thực; chọn tay trùng báo vị trí hai câu để sửa.
Công cụ đóng gói và lập kế hoạch phát hành cũng chặn câu trùng trước khi ghi.

Không thay đổi quy tắc, quyền ghi Firebase hoặc dữ liệu production; việc phát
hành giao diện được sửa sẽ áp dụng chuẩn hóa cho các đề đã đăng, không cần
xóa/sửa ngân hàng hay ghi lại đề cũ.

Kiểm chứng sau sửa:

- Hai kiểm thử mới đã thất bại trước sửa: Bài 1 có 14 câu nhưng chỉ 10 nội
  dung khác nhau; công cụ phát hành không từ chối hai mã có cùng nội dung.
  Sau sửa, `node --test scripts/publish-geography-question-sets.test.mjs` đạt
  **8/8**, gồm tương thích đề production cũ mà không ghi lại/xóa câu nguồn.
- `npm test -- --watch=false`: **214/214**, 28 tệp. Bao gồm bộ nhận diện Unicode,
  giữ bảng khác nhau, từ chối đăng trùng trước mọi ghi dữ liệu, giữ đủ câu khi
  nhập chỉ vào ngân hàng, chọn tay/ngẫu nhiên và thao tác DOM đủ 64 đề cũ.
- `npm run build`: đạt; initial 568,11 kB. Còn cảnh báo dung lượng ban đầu,
  SCSS và CommonJS của các viewer; giữ nguyên ngưỡng. Compiler trong sandbox
  ban đầu bị từ chối đọc thư mục cha; chạy lại với quyền compiler cần thiết đạt.
- Trích xuất cùng Word sang thư mục tạm cho kết quả giống từng byte cả ba
  JSON. Đối chiếu Git xác nhận toàn bộ 420 bản ghi câu hỏi và mười bộ học kì
  không đổi. Gói xem trước mới: 511.839 byte, 64 đề không trùng.
- Chrome của chủ sở hữu chạy ứng dụng **cục bộ**, đọc trực tiếp **66 đề Firebase
  production** (64 Địa lí). Mở đủ 64 đề bằng thẻ, chọn đáp án đúng trong DOM,
  viết tự luận, nộp và làm lại: đủ câu, không trùng, điểm tối đa đúng mẫu số,
  đủ đáp án tự luận và xóa toàn bộ bài làm. Bài 1: 10 câu, 8/8 trắc nghiệm và
  hai tự luận; chương 5: 46 câu, 34/34 và 12 tự luận; học kì I số 01: 16/16
  và hai tự luận. Đây là đọc dữ liệu thật với frontend cục bộ, không phải bản
  frontend production đã sửa và không phải fixture thay dữ liệu Firebase.
- Chrome ở 390 × 844, touch/reduced motion: Bài 1 có đúng mười thẻ, hai câu
  trong ảnh mỗi câu một lần; `scrollWidth = clientWidth = 390`, xem ảnh thực
  tế và không có console error/warning. Cấu hình emulator cục bộ đã được khôi
  phục sau kiểm tra.
- Tự rà soát diff và `git diff --check` đạt; so sánh baseline xác nhận 18 tệp
  đã sửa trước đó giữ nguyên diff, roadmap chỉ nhận cập nhật liên quan tác vụ.

**Trạng thái trước yêu cầu phát hành:** đã sửa và kiểm chứng cục bộ. Việc phát hành
theo yêu cầu tiếp theo của chủ sở hữu được ghi bên dưới.

### Phát hành bản sửa ngày 03/12/2026

Chủ sở hữu yêu cầu “push code và deploy”. Commit
[`b016280`](https://github.com/nhan5199/local-history-geography/commit/b016280ac9f29c4c258736a176ca741180c9796d)
đã được push lên `origin/main`; đọc lại remote xác nhận đúng SHA đầy đủ.
Commit chỉ có 19 tệp thuộc sửa câu trùng; phần roadmap của tác vụ được stage
riêng, giữ các thay đổi giao diện/nội dung/quy tắc đang có ở working tree.

Snapshot của chính tree commit (`d4ec85a3df529102d04c2797d448e523b909d9fd`)
được xuất ra thư mục phát hành, dùng dependencies hiện có và chạy lại:

- **212/212** kiểm thử Angular, 28 tệp, cùng **8/8** kiểm thử công cụ phát hành.
  Hai kiểm thử shell giao diện thuộc phần thay đổi chưa phát hành không nằm trong
  snapshot này, nên con số khác 214 của working tree ở lượt trước.
- Production build đạt, initial **554,83 kB**; cảnh báo bundle/SCSS/CommonJS vẫn
  giữ nguyên ngưỡng. Artifact có 84 tệp; không dùng build của working tree bẩn.
- Vercel CLI hiện có được xác minh đúng project
  `prj_LYWEUgsBnnCb2ChkSaqgcvHoRL23`, đang giữ tên miền chính. Dự án này không
  nối Git, nên phát hành artifact đã build trực tiếp, chờ trạng thái READY rồi
  promote cùng alias hiện hữu. Không đổi project/domain hay liên kết Git.

Deployment **`dpl_GBNVfB3N4fQskgiTpdZXnWnMMJY4`**, URL
`https://local-history-geography-e7wvexive.vercel.app`, đã được promote thành công
lên [tên miền chính](https://giaoducdiaphuongdongnai.com/questions).
Đối chiếu trực tiếp tên miền xác nhận **84/84 tệp SHA-256** giống artifact và
**10/10 đường dẫn SPA** trả đúng HTML. Đọc có giới hạn từ Firebase vẫn có 66 đề,
trong đó 64 Địa lí; chuẩn hóa từng đề cũ cho kết quả đúng từng câu/đáp án của
gói nguồn đã lọc trùng. Không ghi Firebase, không đổi quyền/quy tắc hoặc xóa dữ liệu.

Chrome Default hiện có của chủ sở hữu (hồ sơ Nhân, tài khoản Google đúng
`nhannguyenn510@gmail.com`) đã mở tên miền chính: danh mục tải đủ đề và hiển thị
Bài 1 có **10 câu**, Bài 2 có 10, chương 5 có 46, mười đề học kì có 18 câu/đề.
Đã xem ảnh giao diện thật. Kết nối browser host không khả dụng; native Computer
Use xem được danh mục rồi báo helper đang có yêu cầu khác khi kiểm tra sâu hơn.
Vì vậy không tuyên bố đã làm lại toàn bộ thao tác nộp/làm lại trên production
trong lượt phát hành; luồng đó đã đạt trên ứng dụng cục bộ đọc dữ liệu thật và
trong 64 kiểm thử DOM của chính snapshot phát hành.

Biên nhận artifact/đối chiếu công khai ở
`tmp/geography-dedup-20261203/release/`. **Trạng thái: code đã commit, push và
deploy; bản sửa đang phục vụ tên miền chính.** Các thay đổi khác trong workspace
vẫn được giữ riêng.
