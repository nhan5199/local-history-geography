import type { ExamQuestion, VietnameseExam } from './vietnamese-exams';

const single = (number: number, level: number|undefined, prompt: string, options: string[], correct: number, solution: string): ExamQuestion => ({
  number, level, points: 0.5, prompt, kind: 'single', items: [{prompt:'', options, answer:options[correct]}], solution
});
const free = (number: number, level:number|undefined, points:number, prompt:string, solution:string, context?:string, annotation?:string):ExamQuestion => ({
  number, level, points, prompt, kind:'free', items:[], solution, context, annotation
});
const forestOptions = ['a. vi vu, thầm thì','b. xôn xao, xôn xao','c. rì rào, dặt dìu, khe khẽ','d. nhè nhẹ, mềm mại, du dương'];
export const ADDITIONAL_EXAMS: VietnameseExam[] = [
 {
  id:'tieng-viet-5-khuc-ca-rung-xanh',title:'Khúc ca rừng xanh',poem:true,
  attribution:'Phạm Anh Xuân, Tập thơ Chú cá con và ngôi sao nhỏ, Nhà xuất bản Kim Đồng, 2025',
  source:'Sở GD&ĐT TP. Hồ Chí Minh · Kiểm tra cuối HKI ngày 21/12/2026',
  passage:`Mẹ ơi! Mẹ thấy không
Cả khu rừng đang hát
Lá rung lên khúc nhạc
Nghe xôn xao, xôn xao

Có tiếng suối rì rào
Dặt dìu và khe khẽ
Tiếng cỏ xanh nhè nhẹ
Mềm mại và du dương

Lũ chim chóc ven đường
Cứ véo von trầm bổng
Rừng thông cao lồng lộng
Hát vi vu thầm thì

Ồ, tiếng vó ngựa phi
Hí vang lừng núi biếc
Nai gọi bạn da diết
Thăm thẳm phía rừng xa

Rừng cất lên bài ca
Thân thương mà hùng vĩ
Thật bình yên mẹ nhỉ
Khúc hát của rừng xanh.`,
  questions:[
   single(1,undefined,'Bạn nhỏ trong bài thơ muốn mẹ cảm nhận điều gì?',['A. Bạn nhỏ đang đi vào rừng.','B. Cả khu rừng đang hát.','C. Khu rừng thật thân thương.','D. Các sự vật chào đón bạn nhỏ.'],1,'B. Cả khu rừng đang hát.\nCách làm: Đọc hai dòng thơ đầu để xác định điều bạn nhỏ muốn mẹ cảm nhận.'),
   {number:2,points:.5,prompt:'Mỗi sự vật dưới đây góp những âm thanh gì vào khúc hát của khu rừng? Nối mỗi sự vật ở cột A với một từ ngữ phù hợp ở cột B.',kind:'match',items:['1. lá','2. suối','3. cỏ','4. thông'].map((prompt,i)=>({prompt,options:forestOptions,answer:forestOptions[[1,2,3,0][i]]})),solution:'1 – b; 2 – c; 3 – d; 4 – a.\nCách làm: Tìm tên từng sự vật trong bài thơ rồi đọc từ ngữ miêu tả âm thanh đi kèm. Nối mỗi sự vật đúng một lần.'},
   free(3,undefined,.5,'Tác giả sử dụng những từ nào để gợi tả khúc hát của mỗi loài vật? Viết tiếp câu trả lời của em.','Chim chóc: véo von, trầm bổng\nNgựa: (hí) vang lừng\nNai: (gọi bạn) da diết\nCách làm: Tìm các loài vật trong khổ 3, khổ 4; chép đúng những từ ngữ gợi tả tiếng hót, tiếng hí và tiếng gọi bạn. Không thay bằng từ đồng nghĩa.','Chim chóc: …\nNgựa: …\nNai: …'),
   single(4,undefined,'Theo bạn nhỏ, bài ca của rừng có đặc điểm gì?',['A. Du dương, hùng vĩ và bình yên.','B. Trầm bổng, hùng vĩ và bình yên.','C. Thăm thẳm, hùng vĩ và bình yên.','D. Thân thương, hùng vĩ và bình yên.'],3,'D. Thân thương, hùng vĩ và bình yên.\nCách làm: Đọc khổ thơ cuối và chọn phương án nêu đủ ba đặc điểm của bài ca rừng xanh.'),
   free(5,undefined,1,'Theo em, khổ thơ cuối bài nói về điều gì?','Khổ thơ cuối nói về vẻ đẹp của khúc ca rừng xanh. Những âm thanh của thiên nhiên hòa quyện thành một bài ca vừa thân thương, hùng vĩ, vừa mang đến cho bạn nhỏ cảm giác bình yên.\nCách làm: Nêu ý chính của cả khổ thơ bằng lời của mình, không chỉ chép lại các dòng thơ. Có thể nêu tình yêu thiên nhiên của bạn nhỏ nếu giải thích phù hợp.\nBiểu điểm: Nêu được điều khổ thơ cuối muốn nói theo ý kiến cá nhân: 1,0 điểm.'),
   free(6,undefined,1,'Em thích âm thanh hoặc hình ảnh nào trong bài thơ? Vì sao?','Em thích nhất tiếng suối rì rào, dặt dìu và khe khẽ vì âm thanh ấy êm dịu như một bản nhạc, khiến em tưởng tượng mình đang đứng bên dòng suối trong mát và cảm thấy thật bình yên.\nCách trả lời khác: Em thích hình ảnh lá cây rung lên thành khúc nhạc vì hình ảnh ấy làm em hình dung những chiếc lá như đang cùng nhau hát, khiến khu rừng trở nên sống động và gần gũi.\nCách làm: Trả lời đủ hai ý: em thích âm thanh/hình ảnh nào → vì sao em thích. Lí do phải gắn với chi tiết đã chọn.\nBiểu điểm: Nêu một âm thanh hoặc hình ảnh: 0,25 điểm; lí giải hợp lí, thuyết phục: 0,75 điểm.'),
   free(7,undefined,1,'Em có muốn được cảm nhận “khúc ca rừng xanh” không? Vì sao?','Em rất muốn được cảm nhận “khúc ca rừng xanh” vì em muốn tận mắt ngắm nhìn khu rừng, lắng nghe tiếng suối, tiếng chim hót và cảm nhận vẻ đẹp bình yên của thiên nhiên.\nCách trả lời khác: Em không muốn nghe những âm thanh vang lừng trong rừng vì em dễ giật mình và thích những nơi yên tĩnh hơn.\nCách làm: Nêu rõ có hoặc không, sau đó giải thích lí do của riêng mình. Cả hai ý kiến đều có thể được điểm nếu hợp lí, thuyết phục.\nBiểu điểm: Khẳng định ý kiến cá nhân và giải thích phù hợp: 1,0 điểm.'),
   single(8,undefined,'Từ nào dưới đây đồng nghĩa với từ “khe khẽ”?',['A. xôn xao','B. rì rào','C. nhè nhẹ','D. vi vu'],2,'C. nhè nhẹ.\n“Khe khẽ” nghĩa là nhẹ, nhỏ, êm; “nhè nhẹ” cũng gợi mức độ nhẹ nhàng. Các từ còn lại gợi những âm thanh khác nhau, không đồng nghĩa trong ngữ cảnh này.'),
   {number:9,points:.5,prompt:'Tìm một từ trong bài thơ:',kind:'rows',items:[{prompt:'Gợi tả chiều cao:',answer:'lồng lộng'},{prompt:'Gợi tả chiều sâu hoặc xa:',answer:'thăm thẳm'}],solution:'Gợi tả chiều cao: lồng lộng (0,25 điểm).\nGợi tả chiều sâu hoặc xa: thăm thẳm (0,25 điểm).\nCách làm: Đọc khổ 3 để tìm từ tả chiều cao của rừng thông; đọc khổ 4 để tìm từ gợi độ sâu, xa của khu rừng. Yêu cầu chỉ tìm một từ cho mỗi ý.'},
   free(10,undefined,1,'Ở khổ thơ đầu tiên, từ “lá” được dùng với nghĩa gốc hay nghĩa chuyển? Đặt một câu có từ “lá” được dùng với nghĩa chuyển.','Từ “lá” được dùng với nghĩa gốc, chỉ bộ phận của cây. (0,5 điểm)\nĐặt câu: Những lá cờ đỏ sao vàng tung bay trên sân trường. (0,5 điểm)\nVí dụ khác: Em viết một lá thư gửi ông bà.\nCách làm: Nghĩa gốc là nghĩa ban đầu của từ. Nghĩa chuyển được hình thành trên cơ sở nghĩa gốc. Lá cờ, lá thư đều gợi những vật mỏng, dẹt như lá cây. Đặt một câu hoàn chỉnh, dùng từ đúng nghĩa chuyển.'),
   free(11,undefined,1,'Đặt câu giới thiệu bài thơ hoặc một sự vật trong bài thơ “Khúc ca rừng xanh”, trong câu có sử dụng dấu gạch ngang để đánh dấu bộ phận chú thích, giải thích.','Bài thơ “Khúc ca rừng xanh” – một sáng tác của Phạm Anh Xuân – giúp em thêm yêu thiên nhiên.\nVí dụ khác: Tiếng suối – một âm thanh dịu dàng của núi rừng – làm cho khúc ca rừng xanh thêm êm ái.\nCách làm: Chọn bài thơ hoặc một sự vật trong bài thơ. Nêu thêm thông tin chú thích, giải thích rồi đặt bộ phận đó giữa hai dấu gạch ngang. Khi bỏ phần chú thích, câu chính vẫn đầy đủ ý.\nBiểu điểm: Đặt được câu đúng yêu cầu: 1,0 điểm. Không dùng dấu gạch ngang làm dấu đầu dòng hoặc đánh dấu lời thoại.')
  ],
  writing:['Viết đoạn văn thể hiện tình cảm, cảm xúc của em về bài thơ “Khúc ca rừng xanh”.','Viết bài văn tả một cảnh đẹp thiên nhiên (cánh rừng, dòng sông, núi đồi, bãi biển,…) mà em thích.'],
  writingPoints:10,
  writingSolutions:[
`HƯỚNG DẪN LẬP Ý
• Mở đoạn: Giới thiệu tên bài thơ, tác giả và tình cảm chung.
• Thân đoạn: Nêu nội dung, lựa chọn hình ảnh/âm thanh tiêu biểu, dẫn chứng từ thơ, bộc lộ cảm xúc và giải thích; nêu tác dụng của từ láy, nhân hóa hoặc nhịp thơ.
• Kết đoạn: Khẳng định lại tình cảm với bài thơ, liên hệ hoặc rút ra bài học.

BÀI LÀM THAM KHẢO
Đọc bài thơ “Khúc ca rừng xanh” của nhà thơ Phạm Anh Xuân, em như được cùng bạn nhỏ bước vào một khu rừng đầy âm thanh. Em say mê vẻ đẹp sống động của thiên nhiên và cảm thấy thật bình yên trước khúc hát của núi rừng. Qua cuộc trò chuyện với mẹ, bạn nhỏ giúp em khám phá tiếng hát riêng của từng sự vật. Em thích nhất hình ảnh lá cây rung lên thành khúc nhạc. Bằng biện pháp nhân hóa, nhà thơ khiến cả khu rừng như một dàn đồng ca đang cất tiếng hát. Những từ láy “xôn xao”, “rì rào”, “khe khẽ” gợi cho em tiếng lá lay động và tiếng suối chảy êm đềm. Em tưởng như đang lắng nghe một bản nhạc dịu dàng giữa không gian xanh mát. Tiếng chim véo von, tiếng ngựa hí vang lừng và tiếng nai gọi bạn da diết cũng làm em thích thú. Những âm thanh lúc trầm, lúc bổng khiến khu rừng hiện lên thật rộn ràng và giàu sức sống. Đặc biệt, câu thơ “Thật bình yên mẹ nhỉ” giúp em cảm nhận được niềm vui của bạn nhỏ khi được sẻ chia vẻ đẹp thiên nhiên với mẹ. Thể thơ năm chữ cùng ngôn ngữ giàu hình ảnh và âm thanh làm cho khúc hát trở nên gần gũi. Qua bài thơ, em hiểu rằng thiên nhiên cũng có những âm thanh kì diệu nếu chúng ta biết lắng nghe. Em cảm ơn nhà thơ Phạm Anh Xuân đã viết nên bài thơ “Khúc ca rừng xanh” thật hay và ý nghĩa. Những vần thơ ấy khiến em thêm yêu thiên nhiên và mong được góp sức giữ gìn màu xanh của núi rừng.
Lưu ý: Đây là một đoạn văn hoàn chỉnh (14 câu), chỉ lùi đầu dòng một lần.

BIỂU ĐIỂM PHẦN VIẾT (10 điểm)
Bố cục, nội dung: 5,0; kĩ năng (dùng từ, đặt câu, liên kết câu,…): 3,0; hình thức (chữ viết, chính tả, trình bày): 1,5; sáng tạo: 0,5.`,
`HƯỚNG DẪN LẬP Ý
• Mở bài: Giới thiệu cảnh đẹp và thời điểm quan sát.
• Thân bài: Tả bao quát rồi tả chi tiết; có thể tả cảnh thay đổi theo thời gian; kết hợp màu sắc, âm thanh, hoạt động của con người.
• Kết bài: Nêu tình cảm của em đối với cảnh đẹp và mong muốn giữ gìn cảnh quan.

BÀI LÀM THAM KHẢO – BÌNH MINH TRÊN HỒ TRỊ AN
Quê hương Đồng Nai có nhiều cảnh đẹp, nhưng nơi em yêu thích nhất là hồ Trị An. Một buổi sáng cuối tuần, em được cùng gia đình đến ngắm bình minh trên hồ. Khung cảnh thanh bình ấy đã để lại trong em ấn tượng khó quên.

Khi trời còn tờ mờ sáng, mặt hồ rộng lớn chìm trong màn sương mỏng. Từ xa, những dãy núi chỉ hiện lên như những nét vẽ mờ trên nền trời xám nhạt. Mặt nước lặng lẽ, đôi lúc gợn lên những vòng sóng nhỏ. Một làn gió mát từ hồ thổi tới, mang theo hơi nước trong lành. Em đứng yên, lặng nghe tiếng chim ríu rít gọi nhau trên những tán cây ven bờ.

Chẳng bao lâu, phía chân trời bắt đầu hửng sáng. Mặt trời từ từ nhô lên, nhuộm hồng những đám mây. Ánh nắng đầu ngày trải một dải vàng lung linh trên mặt hồ. Màn sương dần tan, để lộ màu xanh của rừng cây và mặt nước mênh mông. Những chiếc thuyền đánh cá nhỏ bé lướt qua, để lại sau lưng những vệt sóng dài. Thỉnh thoảng, một chú chim trắng sà xuống mặt nước rồi vỗ cánh bay lên. Tiếng máy thuyền từ xa vọng lại làm cho khung cảnh thêm nhộn nhịp. Em thích thú ngắm nhìn mặt hồ thay đổi từng phút dưới ánh nắng ban mai. Càng nhìn, em càng thấy thiên nhiên quê mình thật đẹp và đáng quý.

Rời hồ Trị An, em vẫn lưu luyến vẻ đẹp bình dị của buổi sáng hôm ấy. Em mong có dịp trở lại nơi đây và tự nhủ sẽ luôn có ý thức giữ gìn môi trường để hồ mãi xanh, trong lành.

BIỂU ĐIỂM PHẦN VIẾT (10 điểm)
Bố cục, nội dung: 5,0; kĩ năng: 3,0; hình thức: 1,5; sáng tạo: 0,5. Bài mẫu chỉ là một cách làm; học sinh có thể tả cảnh thiên nhiên khác phù hợp đề bài.`
  ]
 },
 {
  id:'tieng-viet-5-doi-giay-ba-ta-mau-xanh',title:'Đôi giày ba ta màu xanh',attribution:'Theo Hàng Chức Nguyên',source:'Đề kiểm tra thử cuối học kì I · Đề 02 · Năm học 2026–2027',
  passage:`Ngày còn bé, có lần tôi đã thấy anh họ tôi đi đôi giày ba ta màu xanh nước biển. Chao ôi! Đôi giày mới đẹp làm sao! Cổ giày ôm sát chân. Thân giày làm bằng vải cứng, dáng thon thả, màu vải như màu da trời những ngày thu. Phần thân giày gần sát cổ có hai hàng khuy dập và luồn một sợi dây trắng nhỏ vắt ngang. Tôi tưởng tượng nếu mang nó vào chắc bước đi sẽ nhẹ và nhanh hơn, tôi sẽ chạy trên những con đường đất mịn trong làng trước cái nhìn thèm muốn của các bạn tôi…

Sau này làm công tác Đội ở một phường, có lần tôi phải vận động Lái, một cậu bé lang thang, đi học. Tôi đi theo Lái trên khắp các đường phố. Một lần, tôi bắt gặp cậu ngẩn ngơ nhìn theo đôi giày ba ta màu xanh của một cậu bé đang dạo chơi. Hoá ra trẻ con thời nào cũng giống nhau. Tôi quyết định chọn đôi giày ba ta màu xanh để thưởng cho Lái trong buổi đầu tiên cậu đến lớp.

Hôm nhận giày, tay Lái run run, môi cậu mấp máy, mắt hết nhìn đôi giày, lại nhìn xuống đôi bàn chân mình đang ngọ nguậy dưới đất. Lúc ra khỏi lớp, Lái cột hai chiếc giày vào nhau, đeo vào cổ, nhảy tưng tưng.`,
  glossary:['Giày ba ta: giày làm bằng vải cứng, cổ thấp.','Vận động: tuyên truyền, giải thích, động viên để người khác tự nguyện làm một việc nào đó.','Cột: buộc.'],
  questions:[
   single(1,1,'Ngày bé, nhân vật “tôi” từng ước mơ điều gì?',['A. Sau này lớn lên sẽ được làm phụ trách Đội để giúp đỡ trẻ em.','B. Có một đôi giày ba ta màu xanh giống như đôi giày của anh họ.','C. Sau này lớn lên sẽ mở một cửa hàng bán giày ba ta thật đẹp.','D. Được chạy trên những con đường làng cùng với anh họ của mình.'],1,'B. Có một đôi giày ba ta màu xanh giống như đôi giày của anh họ.'),
   single(2,1,'Màu xanh của đôi giày ba ta được tác giả ví với hình ảnh nào?',['A. Màu da trời những ngày xuân.','B. Màu da trời những ngày hạ.','C. Màu da trời những ngày thu.','D. Màu da trời những ngày đông.'],2,'C. Màu da trời những ngày thu.'),
   single(3,1,'Khi làm công tác Đội ở một phường, nhân vật “tôi” được giao nhiệm vụ gì?',['A. Khuyên nhủ một cậu bé thường xuyên bỏ học đi chơi trở lại trường.','B. Dạy kèm môn Toán cho Lái để cậu có thể theo kịp các bạn cùng lớp.','C. Tìm một mái ấm gia đình để nhận nuôi cậu bé mồ côi tên Lái.','D. Vận động Lái, một cậu bé sống lang thang trên đường phố, đi học.'],3,'D. Vận động Lái, một cậu bé sống lang thang trên đường phố, đi học.'),
   single(4,1,'Hôm nhận được quà, khi ra khỏi lớp, Lái đã làm gì với đôi giày ba ta màu xanh?',['A. Mang ngay vào chân và chạy khắp sân trường.','B. Nhờ nhân vật “tôi” cất giữ giúp vào trong cặp.','C. Cột hai chiếc giày vào nhau, đeo vào cổ, nhảy tưng tưng.','D. Ngồi ngắm nhìn đôi giày mãi ở cuối lớp học.'],2,'C. Cột hai chiếc giày vào nhau, đeo vào cổ, nhảy tưng tưng.'),
   single(5,2,'Vì sao nhân vật “tôi” quyết định chọn đôi giày ba ta màu xanh để thưởng cho Lái?',['A. Vì đó là đôi giày rẻ tiền và dễ tìm mua ở ngoài chợ.','B. Vì nhân vật “tôi” muốn tạo một bất ngờ lớn cho cả lớp.','C. Vì nhân vật “tôi” thấu hiểu ước mơ, sở thích của Lái giống hệt mình thuở nhỏ.','D. Vì Lái đã trực tiếp xin nhân vật “tôi” mua tặng đôi giày đó.'],2,'C. Vì nhân vật “tôi” thấu hiểu ước mơ, sở thích của Lái giống hệt mình thuở nhỏ.'),
   single(6,2,'Dòng nào dưới đây nêu đúng ý nghĩa của câu chuyện “Đôi giày ba ta màu xanh”?',['A. Ca ngợi vẻ đẹp bền bỉ, tiện lợi của những đôi giày ba ta truyền thống.','B. Kể lại kỉ niệm tuổi thơ đáng nhớ của nhân vật “tôi” với người anh họ.','C. Ca ngợi tấm lòng nhân hậu, sự quan tâm tinh tế của chị phụ trách Đội đã giúp cậu bé lang thang thực hiện ước mơ và vui sướng đến trường.','D. Khuyên trẻ em phải biết giữ gìn quần áo, giày dép sạch đẹp khi đi học.'],2,'C. Ca ngợi tấm lòng nhân hậu, sự quan tâm tinh tế của chị phụ trách Đội đã giúp cậu bé lang thang thực hiện ước mơ và vui sướng đến trường.'),
   free(7,2,1,'Tìm những chi tiết trong bài miêu tả sự xúc động, vui sướng của Lái ngay lúc nhận được đôi giày?','Tay Lái run run (0,25 điểm), môi cậu mấp máy (0,25 điểm), mắt hết nhìn đôi giày lại nhìn xuống đôi bàn chân mình đang ngọ nguậy dưới đất (0,5 điểm).'),
   free(8,3,1,'Qua câu chuyện, em học tập được điều gì từ cách quan tâm, giúp đỡ người khác của nhân vật “tôi”?','Qua câu chuyện, em học được từ nhân vật “tôi”: cần có lòng nhân hậu, biết quan tâm, yêu thương và tinh tế thấu hiểu ước mơ, sở thích của người khác để giúp đỡ họ một cách ý nghĩa nhất.'),
   single(9,1,'Từ nào dưới đây đồng nghĩa với từ “thèm muốn” trong câu: “Tôi sẽ chạy trên những con đường đất mịn trong làng trước cái nhìn thèm muốn của các bạn tôi”?',['A. Ao ước','B. Thất vọng','C. Ngạc nhiên','D. Hài lòng'],0,'A. Ao ước.'),
   single(10,1,'Trong câu: “Tôi tưởng tượng nếu mang nó vào chắc bước đi sẽ nhẹ và nhanh hơn...”, từ “nó” thuộc loại đại từ nào và dùng để làm gì?',['A. Đại từ xưng hô, dùng để chỉ người nói.','B. Đại từ nghi vấn, dùng để hỏi về sự vật.','C. Đại từ thay thế, dùng để thay thế cho cụm từ “đôi giày ba ta”.','D. Đại từ xưng hô, dùng để chỉ người nghe.'],2,'C. Đại từ thay thế, dùng để thay thế cho cụm từ “đôi giày ba ta”.'),
   single(11,1,'Dấu gạch ngang trong câu “Ông nội của Nam – một người nông dân hiền lành – đã gắn bó với mảnh vườn sau nhà suốt mấy chục năm.” có tác dụng gì?',['A. Đánh dấu lời nói của nhân vật.','B. Đánh dấu các ý được liệt kê.','C. Nối các từ ngữ trong một liên danh.','D. Đánh dấu phần chú thích, giải thích.'],3,'D. Đánh dấu phần chú thích, giải thích.'),
   free(12,3,1.5,'Em hãy viết 2 – 3 câu giới thiệu một đồ dùng học tập hoặc một món quà em yêu thích, trong đó có sử dụng đại từ thay thế, rồi gạch chân dưới đại từ đó.','Em được mẹ tặng cho một chiếc xe đạp. [Đó] là món quà mà em đã ao ước có từ lâu.\nEm rất thích chiếc kẹp tóc mẹ đã tặng em. [Nó] là một món quà rất dễ thương.\nBiểu điểm đã điều chỉnh theo yêu cầu: Viết câu phù hợp, mạch lạc (0,5 điểm); dùng đúng đại từ thay thế (0,5 điểm); xác định và đánh dấu đại từ đó (0,5 điểm).',undefined,'Trong ô viết, đặt đại từ cần gạch chân trong dấu [ ] hoặc ghi riêng ở dòng cuối.')
  ]
 },
 {
  id:'toan-5-de-thi-thu-cuoi-hoc-ki-1-02',title:'Đề kiểm tra thử cuối học kì I – Đề 02',subject:'Toán 5',attribution:'',passage:'',source:'Năm học 2026–2027 · Đề 02',
  questions:[
   single(1,undefined,'Số thập phân gồm năm mươi lăm đơn vị và bảy phần trăm được viết là',['A. 55,7','B. 55,07','C. 55,007','D. 505,7'],1,'B. 55,07.'),
   single(2,undefined,'Chữ số 7 trong số thập phân 42,179 có giá trị là:',['A. 7','B. 7/10','C. 7/100','D. 7/1000'],2,'C. Số 7 nằm ở hàng phần trăm → giá trị của số 7 là 7/100 = 0,07.'),
   single(3,undefined,'Số nào dưới đây bé hơn 18,5 nhưng khi làm tròn đến hàng phần mười lại được 18,5?',['A. 18,44','B. 18,462','C. 18,52','D. 18,505'],1,'B. 18,462.'),
   single(4,undefined,'Đơn vị đo diện tích nào dưới đây thường dùng để đo diện tích đất nông nghiệp, lâm nghiệp hoặc một khu vực rộng lớn?',['A. cm²','B. dm²','C. mm²','D. ha'],3,'D. ha.'),
   single(5,undefined,'Dựa vào các góc, tên gọi chung của hình tam giác có ba góc nhọn là gì?',['A. Hình tam giác vuông','B. Hình tam giác tù','C. Hình tam giác nhọn','D. Hình tam giác đều'],2,'C. Hình tam giác nhọn.'),
   single(6,undefined,'Một hình tam giác có độ dài đáy là 6,4 cm và chiều cao tương ứng là 35 mm. Diện tích của hình tam giác đó là',['A. 22,4 cm²','B. 11,2 cm²','C. 9,9 cm²','D. 19,8 cm²'],1,'B. 11,2 cm².\nĐổi: 35 mm = 3,5 cm.\nDiện tích hình tam giác = a × h : 2 = 6,4 × 3,5 : 2 = 11,2 cm².'),
   single(7,undefined,'Một biển báo giao thông hình tròn có bán kính 35 cm. Chu vi của biển báo đó là',['A. 1,099 m','B. 2,198 m','C. 21,98 m','D. 3,8465 m'],1,'B. 2,198 m.\nChu vi biển báo = r × 2 × 3,14 = 35 × 2 × 3,14 = 219,8 cm.\nĐổi: 219,8 cm = 2,198 m.'),
   single(8,undefined,'Mẹ mua 2,5 kg cam với giá 32 000 đồng/kg và đưa cho cô thu ngân tờ tiền 100 000 đồng. Cô thu ngân phải trả lại cho mẹ bao nhiêu tiền?',['A. 80 000 đồng','B. 30 000 đồng','C. 20 000 đồng','D. 15 000 đồng'],2,'C. 20 000 đồng.\nSố tiền mua 2,5 kg cam: 32 000 × 2,5 = 80 000 đồng.\nCô thu ngân phải trả lại: 100 000 – 80 000 = 20 000 đồng.'),
   free(9,undefined,2,'Đặt tính rồi tính.','a) 45,87 + 19,6 = 65,47\nb) 72,4 − 38,56 = 33,84\nc) 24,5 × 3,4 = 83,3\nd) 19,72 : 5,8 = 3,4','a) 45,87 + 19,6\nb) 72,4 − 38,56\nc) 24,5 × 3,4\nd) 19,72 : 5,8','Trình bày phép đặt tính và kết quả từng ý a, b, c, d.'),
   free(10,undefined,1,'Viết số thập phân thích hợp vào chỗ chấm.','a) 5 km 48 m = 5 + 48/1000 = 5,048 km.\nb) 3 tấn 125 kg = 3 + 125/1000 = 3,125 tấn.\nc) 14 m² 9 dm² = 14 + 9/100 = 14,09 m².\nd) 650 ha = 650/100 = 6,5 km².','a) 5 km 48 m = … km\nb) 3 tấn 125 kg = … tấn\nc) 14 m² 9 dm² = … m²\nd) 650 ha = … km²'),
   free(11,undefined,1,'Một thửa ruộng hình thang có độ dài hai đáy lần lượt là 42 m và 28 m, chiều cao bằng trung bình cộng của hai đáy. Tính diện tích thửa ruộng hình thang đó.','Chiều cao thửa ruộng hình thang là:\n(42 + 28) : 2 = 35 (m)\nDiện tích thửa ruộng hình thang là:\nS = (a + b) × h : 2\n(42 + 28) × 35 : 2 = 1 225 (m²)\nĐáp số: 1 225 m².'),
   free(12,undefined,2,'Một cửa hàng nhập về 1,5 tấn gạo. Ngày thứ nhất cửa hàng bán được 2/5 số gạo đó. Ngày thứ hai cửa hàng bán được nhiều hơn ngày thứ nhất 145 kg gạo. Hỏi sau hai ngày, cửa hàng đó còn lại bao nhiêu ki-lô-gam gạo?','Đổi: 1,5 tấn = 1500 kg.\nNgày thứ nhất cửa hàng bán được: 1500 × 2/5 = 600 (kg), hoặc 1500 : 5 × 2 = 600 (kg).\nNgày thứ hai cửa hàng bán được: 600 + 145 = 745 (kg).\nSau hai ngày cửa hàng đó còn: 1500 − (600 + 745) = 155 (kg), hoặc 1500 − 600 − 745 = 155 (kg).\nĐáp số: 155 kg.')
  ]
 },
 {
  id:'tieng-viet-5-bac-tho-gom',title:'Bác thợ gốm',poem:true,
  attribution:'Đàm Chu Văn (Chùm thơ thiếu nhi, Hội Nhà văn Việt Nam)',
  source:'Đề ôn tập cuối học kì I · Năm học 2026 – 2027',
  passage:`Xoay, xoay, xoay, xoay!
Tinh anh đôi mắt
Dẻo mềm đôi tay

Xoay, xoay, xoay, xoay!
Ngổn ngang đất sét
Đã đâu hình hài
Bình hoa chậu cảnh
Hiện dần vòng xoay

Xoay, xoay, xoay, xoay!
Xoay nước sang lửa
Xoay đêm sang ngày
Từ tuổi thanh niên
Đến khi đầu bạc
Một đời bác thợ
Xoay cùng bàn xoay

Xoay, xoay, xoay, xoay!
Giọt mồ hôi hát
Giọt mồ hôi bay…`,
  questions:[
   single(1,1,'Bác thợ dùng nguyên liệu gì để làm gốm?',['A. Cát vàng.','B. Đất sét.','C. Đá vôi.','D. Bột gỗ.'],1,'B. Đất sét.\nDẫn chứng: “Ngổn ngang đất sét”. Bác thợ dùng đất sét để tạo hình đồ gốm.'),
   single(2,1,'Những sản phẩm nào hiện dần trên bàn xoay?',['A. Bát đũa, xoong nồi.','B. Tượng đá, đồ đồng.','C. Gạch ngói, ấm chén.','D. Bình hoa, chậu cảnh.'],3,'D. Bình hoa, chậu cảnh.\nDẫn chứng: “Bình hoa chậu cảnh / Hiện dần vòng xoay”.'),
   single(3,1,'Bác thợ gắn bó với bàn xoay trong khoảng thời gian nào?',['A. Chỉ trong những năm còn trẻ.','B. Chỉ trong một ngày.','C. Từ tuổi thanh niên đến khi đầu bạc.','D. Từ sáng sớm đến buổi trưa.'],2,'C. Từ tuổi thanh niên đến khi đầu bạc.\nDẫn chứng: “Từ tuổi thanh niên / Đến khi đầu bạc”. Bác gắn bó với nghề suốt một đời.'),
   single(4,1,'Đôi mắt và đôi tay của bác thợ được miêu tả như thế nào?',['A. Đôi mắt tinh anh, đôi tay dẻo mềm.','B. Đôi mắt mệt mỏi, đôi tay run rẩy.','C. Đôi mắt hiền từ, đôi tay chai sạn.','D. Đôi mắt lim dim, đôi tay vụng về.'],0,'A. Đôi mắt tinh anh, đôi tay dẻo mềm.\nDẫn chứng: “Tinh anh đôi mắt / Dẻo mềm đôi tay”. Tinh anh gợi đôi mắt nhanh nhạy, dẻo mềm gợi đôi tay khéo léo.'),
   single(5,2,'Nội dung chính của bài thơ là gì?',['A. Miêu tả vẻ đẹp của những sản phẩm gốm.','B. Ca ngợi sự khéo léo, cần cù và say mê nghề của bác thợ gốm.','C. Giới thiệu những nguyên liệu dùng để làm gốm.','D. Hướng dẫn cách sử dụng bàn xoay để làm gốm.'],1,'B. Ca ngợi sự khéo léo, cần cù và say mê nghề của bác thợ gốm.\nCách làm: Xác định bài thơ viết về ai và muốn ca ngợi điều gì. Bài thơ tập trung vào người lao động, không phải hướng dẫn cách làm gốm.'),
   free(6,2,1,'Việc lặp lại từ “xoay” và dòng thơ “Xoay, xoay, xoay, xoay!” nhiều lần trong bài có tác dụng gì?','Cách làm: Nêu hai ý: (1) nhịp điệu gợi bàn xoay quay liên tục; (2) làm nổi bật sự chăm chỉ, bền bỉ, say mê nghề của bác thợ.\nPhương án trả lời 1: Việc lặp lại từ “xoay” và dòng thơ “Xoay, xoay, xoay, xoay!” tạo nhịp điệu đều đặn như vòng quay của bàn xoay, đồng thời nhấn mạnh sự cần cù, bền bỉ và niềm say mê nghề của bác thợ gốm.\nPhương án trả lời 2: Điệp từ “xoay” và việc lặp lại dòng thơ ở đầu mỗi khổ tạo nhịp điệu đều đặn, gợi hình ảnh bàn xoay quay không ngừng, qua đó làm nổi bật sự chăm chỉ và gắn bó lâu dài với nghề của bác thợ.\nHướng dẫn chấm: Nêu được tác dụng tạo nhịp điệu, gợi vòng quay liên tục: 0,5 điểm; nêu được tác dụng làm nổi bật phẩm chất hoặc sự gắn bó với nghề của bác thợ: 0,5 điểm. Chấp nhận diễn đạt tương đương.'),
   free(7,3,1,'Em sẽ làm gì để thể hiện sự trân trọng công sức của người thợ gốm? (Viết một câu.)','Cách làm: Nêu một việc làm cụ thể, phù hợp với khả năng của em. Có thể nêu thêm lí do trong cùng một câu.\nPhương án trả lời 1: Em sẽ giữ gìn những đồ dùng bằng gốm thật cẩn thận vì đó là thành quả lao động của người thợ.\nPhương án trả lời 2: Em sẽ tìm hiểu về nghề gốm truyền thống để hiểu và trân trọng công sức của các bác thợ gốm.\nPhương án trả lời 3: Em sẽ không nghịch ngợm làm vỡ những sản phẩm gốm.\nHướng dẫn chấm: Nêu được một việc làm phù hợp, rõ ý: 1 điểm. Không bắt buộc giải thích lí do vì đề chỉ hỏi việc làm. Chấp nhận câu trả lời tương đương.'),
   single(8,1,'Từ nào đồng nghĩa với từ “dẻo mềm” trong bài thơ?',['A. Cứng cáp.','B. Nhanh nhẹn.','C. Mạnh mẽ.','D. Mềm mại.'],3,'D. Mềm mại.\nTrong ngữ cảnh miêu tả đôi tay, hai từ đều gợi sự mềm dẻo, uyển chuyển.'),
   single(9,1,'Trong câu “Ai đã làm chiếc bình này?”, từ nào là đại từ dùng để hỏi?',['A. Làm.','B. Chiếc.','C. Ai.','D. Bình.'],2,'C. Ai.\n“Ai” dùng để hỏi về người thực hiện hành động làm chiếc bình.'),
   single(10,2,'Từ “đầu” trong câu “Nhà bác thợ nằm ở đầu làng.” được dùng với nghĩa nào?',['A. Vị trí bắt đầu của một nơi.','B. Bộ phận trên cùng của cơ thể người.','C. Người đứng đầu một nhóm.','D. Thời điểm kết thúc một việc.'],0,'A. Vị trí bắt đầu của một nơi.\nĐây là nghĩa chuyển, chỉ vị trí bắt đầu của làng, không chỉ bộ phận cơ thể.'),
   {number:11,level:2,points:1,prompt:'Nối mỗi câu ở cột A với công dụng của dấu gạch ngang ở cột B.',kind:'match',items:[
    {prompt:'1. Bàn xoay – dụng cụ tạo hình đồ gốm – quay đều.',options:['a. Đánh dấu lời nói trực tiếp của nhân vật.','b. Đánh dấu bộ phận chú thích, giải thích.'],answer:'b. Đánh dấu bộ phận chú thích, giải thích.'},
    {prompt:'2. Bác thợ nói:\n– Cháu hãy quan sát nhé!',options:['a. Đánh dấu lời nói trực tiếp của nhân vật.','b. Đánh dấu bộ phận chú thích, giải thích.'],answer:'a. Đánh dấu lời nói trực tiếp của nhân vật.'}
   ],solution:'1 – b; 2 – a.\n1. Bàn xoay – dụng cụ tạo hình đồ gốm – quay đều. Cặp dấu gạch ngang đánh dấu bộ phận chú thích, giải thích cho “bàn xoay”.\n2. Bác thợ nói:\n– Cháu hãy quan sát nhé!\nDấu gạch ngang đánh dấu lời nói trực tiếp của bác thợ. Mỗi ý nối đúng: 0,5 điểm.'},
   free(12,3,1,'Đặt hai câu với từ “tay”, trong đó một câu sử dụng từ “tay” với nghĩa gốc, một câu sử dụng từ “tay” với nghĩa chuyển.','Cách làm: Nghĩa gốc chỉ bộ phận cơ thể người; nghĩa chuyển chỉ bộ phận của đồ vật có sự liên hệ với tay người về vị trí, hình dáng hoặc chức năng.\nPhương án trả lời 1:\n• Nghĩa gốc: Em rửa tay trước khi ăn.\n• Nghĩa chuyển: Tay áo của em bị dính đất.\nPhương án trả lời 2:\n• Nghĩa gốc: Bé giơ tay xin phát biểu.\n• Nghĩa chuyển: Hai tay ghế được làm bằng gỗ.\nHướng dẫn chấm: Mỗi câu dùng đúng nghĩa, rõ ý: 0,5 điểm. Chấp nhận các câu tương đương.','Nghĩa gốc: …\nNghĩa chuyển: …')
  ]
 },
 {
  id:'tieng-viet-5-su-tich-cay-lua',title:'Sự tích cây lúa',
  source:'Đề 05 · Ôn tập cuối học kì I · Năm học 2026 – 2027',
  attribution:'Trích dẫn từ đề tài “Văn hoá, văn nghệ dân gian dân tộc S’tiêng”, Hội Văn học Nghệ thuật tỉnh Bình Phước, trang 279 – 280; Nguồn: Tài liệu Giáo dục địa phương tỉnh Bình Phước, lớp 6, trang 23',
  glossary:['Buôn sóc: làng, nơi sinh sống của cộng đồng','Củ mì: củ sắn.'],
  passage:`Xưa kia, người S’tiêng không có cây lúa, không biết hạt gạo là cái gì. Họ chỉ biết ăn củ khoai, củ mì. Con trai, con gái không đi đâu ra khỏi buôn sóc, lớn lên tự uống nước ngoài suối, ăn thịt thú rừng.

Một buổi chiều nọ, vị già làng đi săn được một con nai tơ đẹp lắm. Cũng như mọi lần, già làng gọi mọi người hôm sau tới ăn thịt nai. Tối đến, ông buộc con nai dưới sàn nhà. Cô con gái già làng đi lấy nước dưới suối về ngang qua chỗ con nai bị buộc bèn dừng lại cho nai uống nước. Cô thì thầm: “Nai con đẹp thế này, sao lại lạc rừng để bị bắt?”. Con nai giương đôi mắt ươn ướt nhìn cô gái, cái chân cào cào vào váy cô. Cô thấy lạ nên lại gần xoa đầu vỗ về con nai như an ủi. Bất ngờ có tiếng nói:
– Cô gái ơi, hãy thả tôi đi, tôi sẽ chỉ cho cô nơi có thức ăn ngon nuôi sống cả dân làng.
Cô gái nhìn quanh:
– Ai nói thế?
Nai cọ đầu vào tay cô:
– Tôi đây mà.

Cô gái ngạc nhiên lắm, biết đây không phải con nai bình thường nên cô bèn len lén cởi dây dắt con nai vào rừng. Nai dẫn cô gái đi xa lắm, leo lên tận ngọn núi cao nhất, tới một cái hang. Nai chỉ cho cô những hạt thóc mầm, bảo đem về gieo trồng. Sau đó con nai hoá thành một vị thần áo trắng rồi từ từ bay lên trời. Tiếng nói của thần còn vọng xuống:
– Ta là thần lúa mang lương thực mới đến cho dân làng. Con hãy bảo mọi người trồng lúa, đừng ăn thịt thú rừng nữa.

Nghe lời thần dặn, cô gái về bảo mọi người trồng thử loại cây lạ. Từ đó, buôn làng có thóc lúa để ăn và không phải ăn thịt thú rừng nữa.`,
  questions:[
   {number:1,level:1,points:.5,prompt:'Trước khi biết đến cây lúa, ngoài thịt thú rừng, người S’tiêng thường ăn hai loại củ nào?',kind:'rows',scoreRule:'unordered',items:[{prompt:'Loại củ thứ nhất:',answer:'củ khoai',aliases:['khoai']},{prompt:'Loại củ thứ hai:',answer:'củ mì',aliases:['mì','củ sắn','sắn']}],solution:'Củ khoai và củ mì (củ sắn).\nDẫn chứng: “Họ chỉ biết ăn củ khoai, củ mì.” Mỗi loại củ đúng: 0,25 điểm.'},
   single(2,1,'Tối đến, vị già làng buộc con nai ở đâu?',['A. Dưới sàn nhà.','B. Trong hang đá.','C. Bên bờ suối.','D. Trên ngọn núi.'],0,'A. Dưới sàn nhà.\nDẫn chứng: “Tối đến, ông buộc con nai dưới sàn nhà.”'),
   {number:3,level:2,points:.5,prompt:'Kéo thả các ý để sắp xếp theo đúng trình tự các sự việc.',kind:'order',scoreRule:'rank-bands',items:[{prompt:'Nai hoá thành vị thần áo trắng.',answer:'3'},{prompt:'Cô gái cho nai uống nước.',answer:'1'},{prompt:'Dân làng trồng thử loại cây lạ.',answer:'4'},{prompt:'Cô gái cởi dây, dắt nai vào rừng.',answer:'2'}],solution:'Thứ tự điền từ trên xuống: 3 – 1 – 4 – 2.\n3. Nai hoá thành vị thần áo trắng.\n1. Cô gái cho nai uống nước.\n4. Dân làng trồng thử loại cây lạ.\n2. Cô gái cởi dây, dắt nai vào rừng.\nCách làm: Tìm sự việc xảy ra trước, sau theo diễn biến câu chuyện.\nHướng dẫn chấm: Đúng cả 4 vị trí: 0,5 điểm; đúng 2–3 vị trí: 0,25 điểm; đúng 0–1 vị trí: 0 điểm.'},
   single(4,1,'Nai chỉ cho cô gái những hạt thóc mầm ở đâu?',['A. Bên một bờ suối.','B. Dưới sàn nhà.','C. Một cánh đồng dưới chân núi.','D. Một cái hang trên ngọn núi cao nhất.'],3,'D. Một cái hang trên ngọn núi cao nhất.\nDựa vào chi tiết nai dẫn cô gái leo lên tận ngọn núi cao nhất, tới một cái hang rồi chỉ những hạt thóc mầm.'),
   {number:5,level:2,points:1,prompt:'Những việc làm nào cho thấy cô gái có tấm lòng nhân hậu? Chọn Đúng hoặc Sai cho mỗi ý.',kind:'matrix',items:['A. Gọi dân làng đến ăn thịt nai.','B. Cho nai uống nước, xoa đầu vỗ về nai.','C. Cởi dây, dắt nai vào rừng.','D. Buộc nai dưới sàn nhà.'].map((prompt,i)=>({prompt,options:['Đúng','Sai'],answer:['Sai','Đúng','Đúng','Sai'][i]})),solution:'A. Sai; B. Đúng; C. Đúng; D. Sai.\nB, C là hành động của cô gái thể hiện tình thương và giúp nai thoát khỏi nguy hiểm. A, D là việc làm của già làng, không phải cô gái.\nHướng dẫn chấm: Mỗi ý đúng: 0,25 điểm.'},
   {number:6,level:2,points:1,prompt:'Câu chuyện “Sự tích cây lúa” có những ý nghĩa nào?',kind:'multiple',items:['A. Giải thích nguồn gốc cây lúa của người S’tiêng.','D. Ca ngợi lòng nhân hậu, tình yêu thương loài vật.'].map(answer=>({prompt:'',options:['A. Giải thích nguồn gốc cây lúa của người S’tiêng.','B. Khuyên mọi người săn bắt thật nhiều thú rừng.','C. Khuyên mọi người không cần lao động.','D. Ca ngợi lòng nhân hậu, tình yêu thương loài vật.'],answer})),solution:'Đánh dấu X vào A và D.\nA. Giải thích nguồn gốc cây lúa của người S’tiêng.\nD. Ca ngợi lòng nhân hậu, tình yêu thương loài vật.\nB sai vì thần lúa dặn không ăn thịt thú rừng nữa; C sai vì dân làng phải gieo trồng lúa.\nHướng dẫn chấm: Mỗi ý đúng được chọn: 0,5 điểm; mỗi ý sai được chọn trừ 0,5 điểm; thấp nhất 0 điểm.'},
   free(7,3,1,'Nếu nhìn thấy một bạn định phá tổ chim, em sẽ khuyên bạn như thế nào? Giải thích vì sao em khuyên bạn như vậy.','Cách làm: Viết lời khuyên cụ thể, sau đó nêu lí do hợp lí. Có thể viết thành hai câu hoặc một câu đủ hai ý.\nPhương án trả lời 1: Bạn đừng phá tổ chim nhé! Tổ chim là nơi chim non sinh sống, nếu bị phá chúng sẽ mất nơi ở và có thể gặp nguy hiểm.\nPhương án trả lời 2: Mình khuyên bạn không nên phá tổ chim vì chúng ta cần yêu thương, bảo vệ các loài vật và giữ gìn thiên nhiên.\nHướng dẫn chấm: Lời khuyên phù hợp: 0,5 điểm; giải thích lí do hợp lí: 0,5 điểm.'),
   single(8,1,'Dấu gạch ngang đầu dòng trước câu “– Ai nói thế?” dùng để làm gì?',['A. Đánh dấu tên riêng.','B. Đánh dấu các ý liệt kê.','C. Đánh dấu lời nói trực tiếp của nhân vật.','D. Đánh dấu bộ phận giải thích.'],2,'C. Đánh dấu lời nói trực tiếp của nhân vật.\n– Ai nói thế?\nDấu gạch ngang ở đầu dòng đánh dấu lời nói trực tiếp của cô gái.'),
   {number:9,level:1,points:.5,prompt:'Trong câu “Cô gái ơi, hãy thả tôi đi”, đại từ xưng hô là gì và đại từ đó chỉ ai?',kind:'rows',items:[{prompt:'Đại từ xưng hô:',answer:'tôi'},{prompt:'Đại từ đó chỉ:',answer:'con nai',aliases:['nai','nai con','thần lúa trong hình dạng con nai']}],solution:'Đại từ xưng hô: tôi; đại từ đó chỉ: con nai.\nCô gái ơi, hãy thả tôi đi.\n“Tôi” là lời tự xưng của con nai (thần lúa trong hình dạng con nai). Mỗi ý đúng 0,25 điểm.'},
   free(10,2,.5,'Thay từ “ngạc nhiên” trong câu văn sau bằng một từ đồng nghĩa phù hợp rồi viết lại câu.','Cách làm: Chọn từ có nghĩa giống hoặc gần giống “ngạc nhiên”, phù hợp với câu và giữ nguyên ý của câu.\nPhương án trả lời 1: Cô gái rất bất ngờ khi nghe nai con nói.\nPhương án trả lời 2: Cô gái rất kinh ngạc khi nghe nai con nói.\nHướng dẫn chấm: Viết lại câu rõ ý với từ đồng nghĩa phù hợp: 0,5 điểm. Chấp nhận từ phù hợp khác.','Cô gái rất ngạc nhiên khi nghe nai con nói.'),
   single(11,1,'Trong cụm từ “xoa đầu”, từ “đầu” được dùng với nghĩa nào?',['A. Nghĩa gốc.','B. Nghĩa chuyển.','C. Nghĩa chỉ thời gian bắt đầu.','D. Nghĩa chỉ vị trí trước nhất của một con đường.'],0,'A. Nghĩa gốc.\n“Đầu” chỉ bộ phận cơ thể ở phía trên của con nai.'),
   free(12,3,1,'Đặt hai câu với từ “đầu”: một câu với từ “đầu” mang nghĩa gốc và một câu với từ “đầu” mang nghĩa chuyển.','Cách làm: Nghĩa gốc chỉ bộ phận cơ thể người hoặc vật; nghĩa chuyển có liên hệ về vị trí, như đầu làng, đầu đường.\nPhương án trả lời 1: Nghĩa gốc: Em đội mũ lên đầu. Nghĩa chuyển: Nhà bà em ở đầu làng.\nPhương án trả lời 2: Nghĩa gốc: Mẹ xoa đầu em. Nghĩa chuyển: Có một cây đa ở đầu đường.\nHướng dẫn chấm: Mỗi câu đúng nghĩa, rõ ý: 0,5 điểm. Chấp nhận câu tương đương.','Nghĩa gốc: …\nNghĩa chuyển: …')
  ]
 },
 {
  id:'tieng-viet-5-gom-co-song-dong-nai',title:'Gốm cổ sông Đồng Nai',
  source:'Đề 06 · Ôn tập cuối học kì I · Năm học 2026 – 2027',
  attribution:'Theo Huỳnh Văn Tới – Phan Đình Dũng, Đồng Nai – góc nhìn văn hoá, NXB Đồng Nai, 2010; Tài liệu Giáo dục địa phương Đồng Nai, lớp 6, trang 34. Số liệu, địa danh theo tư liệu gốc.',
  glossary:['Trục vớt: đưa vật chìm dưới nước lên; cứ liệu: tài liệu, bằng chứng để nghiên cứu;','Sơ sử: thời kì chuyển tiếp từ tiền sử sang lịch sử có ghi chép;','Cận đại: thời kì gần thời hiện đại.'],
  passage:`Sông Đồng Nai bắt nguồn từ cao nguyên Lang Biang, đổ ra cửa biển Cần Giờ, dài 610 km. Lòng sông Đồng Nai ngoài việc cung cấp thuỷ sản nước ngọt vùng miền Đông, nước sinh hoạt, cát xây dựng, thuỷ điện, còn là nơi ẩn chứa nhiều điều kì diệu liên quan đến thành tựu văn hoá của cư dân cổ Đồng Nai hàng trăm năm trước. Vào năm 1977, ngư dân đã phát hiện ra một số tượng đá cổ, đồ gốm, đồ đồng ở lòng sông Đồng Nai, mở ra nhiều hướng nghiên cứu khoa học trong và ngoài tỉnh về nền văn hoá cổ ở vùng đất này. Đầu tháng 11 năm 1994, một ngư dân địa phương tình cờ vớt được một số đồ gốm không men thuộc loại hình bình, hũ, ghè,… còn tương đối nguyên vẹn trong khi đánh bắt thuỷ sản ở sông Đồng Nai đoạn Cù lao Rùa. Liên tiếp trong 4 năm (1994 – 1998), những ngư dân đánh bắt ở sông Đồng Nai đã trục vớt được vô số đồ gốm cũng tương ứng với loại hình gốm phát hiện ban đầu nhưng phong phú và đa dạng hơn nhiều. Cũng trong khoảng thời gian trên, cơ quan chuyên môn phối hợp với ngư dân địa phương tổ chức trục vớt, thu thập và đưa về bảo tàng bộ hiện vật gồm 1 141 hiện vật, trong đó có 1 090 hiện vật là đồ gốm gồm đủ loại hình có men, không men, đồ sành sứ và trên 50 hiện vật đồ đồng, đá chủ yếu được khai thác từ đoạn Cù lao Rùa đến Bến Gỗ.

Bộ hiện vật gốm lòng sông thực sự là một kho tàng cổ vật vô giá, là bằng chứng hùng hồn cho truyền thống làm gốm lâu đời của cư dân Đồng Nai. Bộ hiện vật giúp cho giới nghiên cứu khoa học có những cứ liệu quan trọng về một nền văn minh cổ lưu vực sông Đồng Nai thời kì sơ sử đến cận đại cần được khám phá, bảo tồn.`,
  questions:[
   single(1,1,'Sông Đồng Nai bắt nguồn từ đâu?',['A. Cao nguyên Lang Biang.','B. Cù lao Rùa.','C. Cửa biển Cần Giờ.','D. Bến Gỗ.'],0,'A. Cao nguyên Lang Biang.\nDựa vào câu mở đầu bài đọc. Cửa biển Cần Giờ là nơi sông đổ ra, không phải nơi bắt nguồn.'),
   {number:2,level:1,points:.5,prompt:'Nối mỗi mốc thời gian với phát hiện tương ứng.',kind:'match',items:['1. Năm 1977','2. Đầu tháng 11 năm 1994'].map((prompt,i)=>({prompt,options:['a. Một ngư dân tình cờ vớt đồ gốm không men.','b. Phát hiện tượng đá cổ, đồ gốm và đồ đồng.'],answer:['b. Phát hiện tượng đá cổ, đồ gốm và đồ đồng.','a. Một ngư dân tình cờ vớt đồ gốm không men.'][i]})),solution:'1 – b; 2 – a.\n1. Năm 1977: Phát hiện tượng đá cổ, đồ gốm và đồ đồng.\n2. Đầu tháng 11 năm 1994: Một ngư dân tình cờ vớt đồ gốm không men.\nHướng dẫn chấm: Mỗi ý nối đúng: 0,25 điểm.'},
   {number:3,level:1,points:.5,prompt:'Điền số liệu phù hợp vào chỗ chấm: Bộ hiện vật đưa về bảo tàng gồm … hiện vật, trong đó có … hiện vật là đồ gốm.',kind:'rows',items:[{prompt:'Tổng số hiện vật:',answer:'1 141',answerType:'integer'},{prompt:'Số hiện vật là đồ gốm:',answer:'1 090',answerType:'integer'}],solution:'1 141 hiện vật, trong đó có 1 090 hiện vật là đồ gốm.\nDựa vào đoạn đầu bài đọc, phân biệt tổng số hiện vật và số hiện vật là đồ gốm. Mỗi số đúng: 0,25 điểm.'},
   {number:4,level:2,points:1,prompt:'Các nhận xét nào đúng về cách tác giả trình bày những sự việc phát hiện và trục vớt gốm cổ? Chọn Đúng hoặc Sai.',kind:'matrix',items:['A. Trình bày theo không gian từ trong nhà ra ngoài sân.','B. Trình bày theo trình tự thời gian.','C. Giúp người đọc theo dõi quá trình phát hiện, thu thập hiện vật.','D. Miêu tả sự thay đổi cảnh sắc bốn mùa.'].map((prompt,i)=>({prompt,options:['Đúng','Sai'],answer:['Sai','Đúng','Đúng','Sai'][i]})),solution:'A. Sai; B. Đúng; C. Đúng; D. Sai.\nTác giả trình bày các sự việc theo trình tự thời gian: năm 1977, đầu tháng 11 năm 1994, giai đoạn 1994 – 1998. Cách trình bày giúp người đọc dễ theo dõi quá trình phát hiện, thu thập hiện vật.\nHướng dẫn chấm: Mỗi ý đúng: 0,25 điểm.'},
   {...single(5,2,'Vì sao các hiện vật tìm được cần đưa về bảo tàng?',['A. Giúp hiện vật được gìn giữ, bảo quản tốt để mọi người tìm hiểu lịch sử, văn hoá địa phương.','B. Để trình bày theo trình tự thời gian.','C. Để giúp người đọc theo dõi quá trình phát hiện, thu thập hiện vật.','D. Để miêu tả sự thay đổi cảnh sắc bốn mùa.'],0,'Đánh dấu X vào A.\nA. Giúp hiện vật được gìn giữ, bảo quản tốt để mọi người tìm hiểu lịch sử, văn hoá địa phương.\nB, C nói về cách trình bày văn bản, không phải mục đích đưa hiện vật về bảo tàng; D không liên quan.\nHướng dẫn chấm: Chỉ đánh dấu đúng A: 1 điểm.'),points:1},
   free(6,3,1,'Hãy tưởng tượng em là hướng dẫn viên nhỏ tuổi ở bảo tàng. Viết một câu giới thiệu giá trị của gốm cổ sông Đồng Nai và một câu nhắc khách tham quan giữ gìn hiện vật khi tham quan bảo tàng.','Cách làm: Viết đúng hai câu: câu 1 giới thiệu một giá trị của gốm cổ; câu 2 nhắc khách tham quan một việc làm cụ thể để bảo vệ hiện vật. Lời nhắc lịch sự.\nPhương án trả lời 1: Gốm cổ sông Đồng Nai là bằng chứng cho truyền thống làm gốm lâu đời của cư dân Đồng Nai. Xin quý khách không chạm tay vào hiện vật để tránh làm hư hỏng.\nPhương án trả lời 2: Những cổ vật gốm này giúp chúng ta hiểu thêm về lịch sử và văn hoá của vùng đất Đồng Nai. Xin quý khách giữ khoảng cách an toàn với các hiện vật khi tham quan.\nHướng dẫn chấm: Câu giới thiệu giá trị đúng: 0,5 điểm; câu nhắc giữ gìn hiện vật phù hợp: 0,5 điểm.'),
   single(7,1,'Từ nào đồng nghĩa với “nguyên vẹn” trong bài đọc?',['A. Vỡ tan.','B. Mới tinh.','C. Còn nguyên.','D. Rời rạc.'],2,'C. Còn nguyên.\n“Nguyên vẹn” nghĩa là vẫn còn đầy đủ, chưa bị hư hỏng hoặc mất mát. “Mới tinh” không đồng nghĩa vì đồ vật cũ vẫn có thể còn nguyên vẹn.'),
   {number:8,level:1,points:.5,prompt:'Trong lời giới thiệu “Chúng em rất thích tìm hiểu về gốm cổ”, từ nào là đại từ xưng hô?',kind:'rows',items:[{prompt:'Đại từ xưng hô:',answer:'Chúng em'}],solution:'Chúng em.\n“Chúng em rất thích tìm hiểu về gốm cổ”.\n“Chúng em” là đại từ xưng hô chỉ những người đang nói, ở ngôi thứ nhất số nhiều. Cần xác định cả cụm “Chúng em”.'},
   {...single(9,1,'Dấu gạch ngang trong phần thông tin dưới đây có tác dụng gì?',['A. Đánh dấu lời nói trực tiếp.','B. Đánh dấu các ý liệt kê.','C. Đánh dấu phần chú thích.','D. Nối các từ trong liên danh.'],1,'B. Đánh dấu các ý liệt kê.\nNhững loại hiện vật được tìm thấy:\n– Đồ gốm.\n– Tượng đá.\n– Đồ đồng.\nMỗi dấu gạch ngang đứng đầu một ý, liệt kê các loại hiện vật.'),context:'Những loại hiện vật được tìm thấy:\n– Đồ gốm.\n– Tượng đá.\n– Đồ đồng.'},
   single(10,2,'Nội dung chính của bài đọc là gì?',['A. Giới thiệu đặc điểm và những nguồn lợi tự nhiên của sông Đồng Nai.','B. Giới thiệu những phát hiện về gốm cổ dưới lòng sông Đồng Nai và khẳng định giá trị lịch sử, văn hoá của các cổ vật này.','C. Giới thiệu quá trình hình thành và phát triển nghề đánh bắt thuỷ sản của người dân Đồng Nai.','D. Giới thiệu các loại đồ gốm và cách làm gốm truyền thống của người dân Đồng Nai.'],1,'B. Giới thiệu những phát hiện về gốm cổ dưới lòng sông Đồng Nai và khẳng định giá trị lịch sử, văn hoá của các cổ vật này.\nĐoạn đầu trình bày quá trình phát hiện và trục vớt; đoạn cuối khẳng định giá trị của bộ hiện vật. Đáp án A chỉ nói một phần nhỏ; C, D không phải nội dung chính.'),
   {number:11,level:2,points:.5,prompt:'Chọn từ “bảo quản” hoặc “bảo tồn” điền vào mỗi chỗ chấm cho phù hợp.',kind:'rows',items:[{prompt:'a) Nhân viên bảo tàng … hiện vật để tránh hư hỏng.',options:['bảo quản','bảo tồn'],answer:'bảo quản'},{prompt:'b) Mọi người cần chung tay … di sản văn hoá cho thế hệ mai sau.',options:['bảo quản','bảo tồn'],answer:'bảo tồn'}],solution:'a) Nhân viên bảo tàng bảo quản hiện vật để tránh hư hỏng.\nb) Mọi người cần chung tay bảo tồn di sản văn hoá cho thế hệ mai sau.\nBảo quản: giữ gìn để vật không bị hư hỏng. Bảo tồn: gìn giữ, duy trì giá trị không để mất đi. Mỗi từ đúng 0,25 điểm.'},
   free(12,3,1,'Đặt hai câu với từ “cổ”, trong đó một câu sử dụng từ “cổ” với nghĩa gốc, một câu sử dụng từ “cổ” với nghĩa chuyển.','Cách làm: Nghĩa gốc chỉ bộ phận nối đầu với thân; nghĩa chuyển chỉ bộ phận có hình dáng hoặc vị trí tương tự, chẳng hạn cổ chai, cổ áo.\nPhương án trả lời 1:\n• Nghĩa gốc: Em quàng khăn quanh cổ khi trời lạnh.\n• Nghĩa chuyển: Chiếc chai có cổ dài và nhỏ.\nPhương án trả lời 2:\n• Nghĩa gốc: Hươu cao cổ có chiếc cổ rất dài.\n• Nghĩa chuyển: Mẹ cài chiếc cúc ở cổ áo cho em.\nHướng dẫn chấm: Mỗi câu dùng đúng nghĩa, rõ ý: 0,5 điểm. Không dùng “cổ” trong “cổ vật”, “gốm cổ” làm ví dụ nghĩa chuyển, vì “cổ” ở đây nghĩa là xưa, khác với từ chỉ bộ phận cơ thể.','Nghĩa gốc: …\nNghĩa chuyển: …')
  ]
 }
];
