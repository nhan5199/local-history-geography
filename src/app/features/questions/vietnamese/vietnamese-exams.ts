import type { QuestionSet } from '../../../core/firebase/question.models';
import { ADDITIONAL_EXAMS } from './additional-exams';
import { MATH100_EXAM } from './math100-exam';
import { HKI_2026_NOVEL_EXAMS } from './hki-2026-novel-exams';
import { underlineScore, type UnderlineSpec } from './exam-novel-types';
import { HKI_2026_SOURCE_EXAMS } from './hki-2026-source-exams';

export const VIETNAMESE_SUBJECT = 'Tiếng Việt 5';
export interface ExamFigure {src:string;alt:string;}
export interface ExamItem {
  prompt: string;
  options?: string[];
  answer: string;
  aliases?: string[];
  answerType?: 'integer';
  figures?: ExamFigure[];
  optionFigures?: Record<string,ExamFigure[]>;
}
export interface ExamQuestion {
  number: number;
  level?: number;
  points: number;
  prompt: string;
  kind: 'single' | 'multiple' | 'rows' | 'order' | 'match' | 'word-choice' | 'matrix' | 'free' | 'underline' | 'classify' | 'choice-rewrite' | 'free-annotate';
  context?: string;
  figures?: ExamFigure[];
  items: ExamItem[];
  solution: string;
  annotation?: string;
  underline?: UnderlineSpec;
  autoPoints?: number;
  manualPoints?: number;
  solutionTable?: string[][];
  scoreRule?: 'unordered' | 'rank-bands' | 'multiple-per-correct';
}
export interface VietnameseExam {
  id: string;
  title: string;
  passage: string;
  attribution: string;
  glossary?: string[];
  questions: ExamQuestion[];
  writing?: string[];
  writingSolutions?: string[];
  writingPoints?: number;
  subject?: string;
  source?: string;
  poem?: boolean;
  excerpt?: string;
  writingTableOption?: number;
  pageSize?: number;
  sectionHeadings?: Record<number,string>;
  durationMinutes?: number | null;
  scoringNote?: string;
}
const mc = (number: number, level: number, prompt: string, options: string[], answer: string, solution: string): ExamQuestion =>
  ({number, level, points: .5, prompt, kind: 'single', items: [{prompt: '', options, answer}], solution});
const rows = (number: number, level: number, points: number, prompt: string, items: ExamItem[], solution: string, context?: string): ExamQuestion =>
  ({number, level, points, prompt, kind: 'rows', items, solution, context});
const free = (number: number, level: number, points: number, prompt: string, solution: string, context?: string, annotation?: string): ExamQuestion =>
  ({number, level, points, prompt, kind: 'free', items: [], solution, context, annotation});
const tf = ['Đúng', 'Sai'];
const triAnMatch = ['a. Một quả cầu lửa', 'b. Những chú rùa khổng lồ đang say ngủ'];
const colorMatch = ['a. Áo mẹ, đất đai, gỗ rừng bát ngát', 'b. Hòn than, đôi mắt bé, màn đêm yên tĩnh', 'c. Trang giấy, hoa hồng bạch, mái tóc bà', 'd. Đồng bằng, rừng núi, biển, bầu trời'];
const meanings = ['Nghĩa gốc', 'Nghĩa chuyển'];
export const VIETNAMESE_EXAMS: VietnameseExam[] = [
{
 id: 'tieng-viet-5-binh-minh-tri-an', title: 'Bình minh trên hồ Trị An',
 attribution: 'Bài đọc do iruKa Edu biên soạn',
 passage: `Hồ Trị An nằm ở phía bắc tỉnh Đồng Nai, rộng mênh mông như một vùng biển nhỏ giữa đất liền. Em được bố đưa đi ngắm hồ vào một buổi sáng đầu đông.

Khi chúng em đến nơi, trời vẫn còn mờ tối. Mặt hồ phẳng lặng, phủ một lớp sương mỏng như tấm voan trắng. Xa xa, những hòn đảo nhỏ chỉ hiện lên lờ mờ như những chú rùa khổng lồ đang say ngủ. Gió từ mặt nước thổi vào mát rượi, mang theo mùi tanh nồng của rong rêu và cá tôm.

Rồi phía chân trời dần ửng hồng. Ông mặt trời từ từ nhô lên sau rặng núi, đỏ rực như một quả cầu lửa. Những tia nắng đầu tiên rải xuống, mặt hồ bỗng lấp lánh như được ai rắc hàng triệu hạt kim cương. Lớp sương tan dần, để lộ những rừng tràm xanh thẫm viền quanh bờ.

Trên hồ, những chiếc thuyền nan của người dân làng chài đã ra khơi từ sớm. Họ nhẹ nhàng thả lưới, rồi kéo lên những mẻ cá trắng bạc giãy đành đạch. Từng đàn cò trắng chao liệng trên đầu, thỉnh thoảng sà xuống mặt nước như muốn xin phần cá. Tiếng máy thuyền, tiếng cười nói của người đánh cá vang lên rộn rã, đánh thức cả mặt hồ.

Bố bảo em, hồ Trị An không chỉ đẹp mà còn quý giá lắm. Nước hồ chạy máy phát điện, đưa ánh sáng đến muôn nhà; hồ còn cho cá tôm nuôi sống bao người dân quanh vùng.

Đứng trên bờ, em ngắm hồ mãi không chán. Em thầm hứa sẽ cùng mọi người giữ cho hồ luôn trong xanh như sáng hôm nay.`,
 glossary: ['Hồ Trị An: hồ nước nhân tạo rất lớn ở Đồng Nai, được tạo ra khi xây nhà máy thuỷ điện Trị An trên sông Đồng Nai.', 'Voan: vải mỏng, nhẹ, trong.', 'Thuyền nan: thuyền nhỏ đan bằng tre.'],
 questions: [
 mc(1,1,'Bạn nhỏ được bố đưa đi ngắm hồ Trị An vào thời điểm nào?', ['A. Một buổi chiều mùa hè.', 'B. Một đêm trăng sáng.', 'C. Một buổi sáng đầu đông.', 'D. Một buổi trưa nắng gắt.'],'C. Một buổi sáng đầu đông.','C. Một buổi sáng đầu đông.'),
 {...rows(2,1,.5,'Nối hình ảnh ở cột A với hình ảnh được dùng để so sánh ở cột B.',[{prompt:'1. Những hòn đảo nhỏ',options:triAnMatch,answer:triAnMatch[1]}, {prompt:'2. Ông mặt trời',options:triAnMatch,answer:triAnMatch[0]}],'1 - b,\n2 - a\nMỗi cặp đúng: 0,25 điểm.'),kind:'match'},
 {...rows(3,1,.5,'Chọn Đúng hoặc Sai cho mỗi ý sau.', [{prompt:'a) Người dân làng chài ra khơi từ sớm.',options:tf,answer:'Đúng'}, {prompt:'b) Khi bạn nhỏ đến hồ, gió mang theo mùi hương của hoa sen.',options:tf,answer:'Sai'}],'a) Đúng; b) Sai. Mỗi ý đúng: 0,25 điểm.'),kind:'matrix'},
 free(4,2,1,'Vì sao bố nói hồ Trị An không chỉ đẹp mà còn quý giá? Nêu hai lợi ích của hồ.','Nước hồ phục vụ phát điện, đưa ánh sáng đến nhiều nhà (0,5); hồ cho cá tôm nuôi sống người dân quanh vùng (0,5).'),
 free(5,2,1,'Bài văn tả cảnh theo trình tự nào? Cách miêu tả ấy giúp em hình dung sự thay đổi của cảnh hồ ra sao?','Trình tự thời gian: từ lúc trời còn mờ tối đến khi mặt trời mọc và buổi sáng trên hồ (0,5). Người đọc thấy cảnh hồ từ yên ả, mờ sương trở nên sáng đẹp, nhộn nhịp (0,5).'),
 free(6,3,1,'Nếu cùng bạn bè đến tham quan hồ Trị An, em sẽ làm gì để thực hiện lời hứa giữ cho hồ luôn trong xanh của bạn nhỏ? Viết 2 – 3 câu, nêu hai việc cụ thể.','Ví dụ: Em không xả rác xuống hồ, luôn bỏ rác đúng nơi. Em cùng bạn thu gom rác ở bờ hồ khi có người lớn hướng dẫn. Mỗi việc làm phù hợp: 0,5.'),
 free(7,1,.5,'Trong đoạn thứ tư, đại từ “Họ” thay thế cho từ ngữ nào?','Những người dân làng chài (0,5).'),
 mc(8,1,'Từ nào dưới đây đồng nghĩa với “rộn rã”?',['A. Im lìm.','B. Rộn ràng.','C. Thưa thớt.','D. Lạnh lẽo.'],'B. Rộn ràng.','B. Rộn ràng.'),
 mc(9,1,'Dấu gạch ngang trong câu “Hồ Trị An – hồ nước nhân tạo ở Đồng Nai – có cảnh quan rất đẹp.” có tác dụng gì?',['A. Đánh dấu lời nói trực tiếp.','B. Đánh dấu các ý liệt kê.','C. Đánh dấu bộ phận chú thích, giải thích.','D. Nối các từ ngữ trong một liên danh.'],'C. Đánh dấu bộ phận chú thích, giải thích.','C. Đánh dấu bộ phận chú thích, giải thích.'),
 free(10,2,.5,'Trong hai cụm từ “chân trời”, “chân em”, từ “chân” ở cụm từ nào được dùng với nghĩa chuyển? Ghi rõ cụm từ.','Chân trời mang nghĩa chuyển (0,5).'),
 free(11,2,.5,'Thay từ “mênh mông” trong câu tả hồ Trị An bằng một từ đồng nghĩa phù hợp và viết lại cụm từ “rộng mênh mông”.','Ví dụ: Hồ Trị An nằm ở phía bắc tỉnh Đồng Nai, rộng bao la như một vùng biển nhỏ giữa đất liền.\nVí dụ: Hồ Trị An nằm ở phía bắc tỉnh Đồng Nai, rộng thênh thang như một vùng biển nhỏ giữa đất liền.'),
 free(12,3,1,'Đặt hai câu có từ “mặt”: một câu dùng với nghĩa gốc chỉ bộ phận phía trước đầu người và một câu dùng với nghĩa chuyển chỉ bề mặt của sự vật.','Ví dụ: Mặt em đỏ bừng vì vui sướng (0,5). Mặt hồ lấp lánh dưới nắng (0,5).')
 ]
},
{
 id:'tieng-viet-5-ngay-hanh-phuc',title:'Ngày hạnh phúc',attribution:'Theo Mai Hiền',
 passage:`Hôm nay, trường tôi tổ chức ngày hội “Mẹ và con”. Trong ngày này, các con sẽ cùng mẹ tham gia nhiều hoạt động ý nghĩa ở trường. Tôi đứng ngắm sân trường nhộn nhịp như một lễ hội với các gian hàng, các trò chơi và sân khấu biểu diễn nghệ thuật. Một nỗi buồn len nhẹ vào trái tim tôi.

Mẹ mất từ khi anh em tôi còn nhỏ. Bố vừa làm cha vừa làm mẹ, nuôi chúng tôi khôn lớn. Mỗi sáng, bố thức dậy trước cả nhà để chuẩn bị sách vở, quần áo rồi đưa chúng tôi đến trường. Công việc rất vất vả, vậy mà bố vẫn luôn cố gắng dành thời gian để nghe tôi kể chuyện ở trường. Dù không có mẹ, anh em tôi vẫn hạnh phúc đủ đầy trong tình yêu thương của bố.

Đang suy nghĩ, tôi bỗng thấy phía xa, một bóng dáng cao lớn quen thuộc. Bố tôi mặc một bộ đầm nữ màu xanh lá và đội chiếc mũ rộng vành. “Con yêu! Mẹ của con đã ở đây!” – Bố cười lớn, tiến về phía tôi. Ôi! Tôi không thể tin vào mắt mình! Sau vài phút sửng sốt, tôi chạy lại, ôm chầm lấy bố: “Bố đẹp quá, bố ơi!”.

Dường như một vài ánh mắt ngạc nhiên, nhưng mọi người nhanh chóng hiểu chuyện. Với khiếu nói chuyện hài hước, bố khiến tất cả mọi người đều vây quanh. Nhiều bạn bày tỏ sự ngưỡng mộ trước ý tưởng độc đáo của bố. Chúng tôi cười đùa và chạy nhảy khắp nơi, cảm nhận tình yêu thương tràn ngập. Các bạn mời bố con tôi tham gia thi trò chơi nhóm đôi mẹ – con. Một bác chụp ảnh cho bố con tôi và nói: “Đây là tình yêu thật sự!”.

Ngày hội kết thúc, bố và tôi bước ra khỏi cổng trường trong những ánh mắt ngưỡng mộ. Bố – người hùng đã không chỉ chiếm được trái tim của tôi, mà còn của mọi người xung quanh. Tôi tự hào về bố. Đó là một ngày hạnh phúc mà tôi sẽ không bao giờ quên.`,
 questions:[
 mc(1,1,'Trường của bạn nhỏ tổ chức ngày hội nào?',['A. Ngày hội đọc sách.','B. Ngày hội “Mẹ và con”.','C. Ngày hội thể thao.','D. Ngày hội mùa xuân.'],'B. Ngày hội “Mẹ và con”.','B. Khoanh đúng: 0,5 điểm.'),
 mc(2,1,'Mỗi sáng, bố thường làm gì trước khi đưa các con tới trường?',['A. Chuẩn bị sách vở, quần áo cho các con.','B. Đến chợ mua quà cho các con.','C. Tập luyện để biểu diễn văn nghệ.','D. Dạy các con làm đồ chơi.'],'A. Chuẩn bị sách vở, quần áo cho các con.','A. Khoanh đúng: 0,5 điểm.'),
 mc(3,1,'Khi xuất hiện ở ngày hội, bố mặc trang phục như thế nào?',['A. Áo sơ mi trắng và mũ lưỡi trai.','B. Áo khoác xanh và kính râm.','C. Bộ đầm nữ màu xanh lá và mũ rộng vành.','D. Bộ vest đen và chiếc cà vạt.'],'C. Bộ đầm nữ màu xanh lá và mũ rộng vành.','C. Khoanh đúng: 0,5 điểm.'),
 mc(4,1,'Khi nhận ra bố, sau phút sửng sốt, bạn nhỏ đã làm gì?',['A. Chạy lại, ôm chầm lấy bố.','B. Lặng lẽ bỏ về nhà.','C. Mời bố lên sân khấu biểu diễn.','D. Đứng nhìn bố từ xa.'],'A. Chạy lại, ôm chầm lấy bố.','A. Khoanh đúng: 0,5 điểm.'),
 mc(5,2,'Vì sao bố lại xuất hiện trong trang phục đặc biệt ở ngày hội?',['A. Vì bố muốn giành giải thưởng về trang phục.','B. Vì bố muốn con được tham gia ngày hội, không cảm thấy thiếu vắng mẹ.','C. Vì bố muốn trở thành người nổi tiếng nhất trường.','D. Vì bố được giao nhiệm vụ biểu diễn văn nghệ.'],'B. Vì bố muốn con được tham gia ngày hội, không cảm thấy thiếu vắng mẹ.','B. Khoanh đúng: 0,5 điểm.'),
 mc(6,2,'Thông điệp nào phù hợp nhất với nội dung câu chuyện?',['A. Ai cũng cần ăn mặc nổi bật trong ngày hội.','B. Các trò chơi ở trường luôn đem lại niềm vui cho học sinh.','C. Tình yêu gia đình được thể hiện qua sự quan tâm, thấu hiểu và những việc làm chân thành.','D. Muốn được mọi người quý mến, chúng ta phải có khiếu hài hước.'],'C. Tình yêu gia đình được thể hiện qua sự quan tâm, thấu hiểu và những việc làm chân thành.','C. Khoanh đúng: 0,5 điểm.'),
 free(7,2,1,'Nêu một chi tiết cho thấy mọi người đã đón nhận việc làm của bố bằng sự yêu thương, ngưỡng mộ. Chi tiết đó giúp em hiểu gì về cách mọi người đối xử với bố con bạn nhỏ?','Ví dụ: Các bạn mời bố con bạn nhỏ tham gia trò chơi nhóm đôi; một bác chụp ảnh và khen ngợi tình yêu của bố. Điều đó cho thấy mọi người biết cảm thông, trân trọng tình yêu thương của bố và đón nhận hai bố con một cách chân thành.\nNêu được một chi tiết đúng: 0,5đ. Lí giải hợp lí thái độ của mọi người: 0,5đ.'),
 free(8,3,1,'Nếu một người bạn trong lớp buồn vì không có người thân đến dự hoạt động của trường, em sẽ làm hai việc cụ thể nào để giúp bạn cảm thấy được quan tâm?','Ví dụ: Em đến trò chuyện, động viên bạn; em mời bạn cùng tham gia hoạt động với nhóm mình.\nMỗi việc làm cụ thể, phù hợp với hoàn cảnh: 0,5đ.'),
 mc(9,1,'Từ nào đồng nghĩa với từ “sửng sốt” trong bài?',['A. Lo lắng.','B. Kinh ngạc.','C. Buồn bã.','D. Sợ sệt.'],'B. Kinh ngạc.','B. Khoanh đúng: 0,5 điểm.'),
 mc(10,1,'Trong câu “Bố tôi mặc một bộ đầm nữ màu xanh lá và đội chiếc mũ rộng vành.”, từ “và” thuộc từ loại nào?',['A. Đại từ.','B. Danh từ.','C. Kết từ.','D. Tính từ.'],'C. Kết từ.','C. Khoanh đúng: 0,5 điểm.'),
 free(11,2,1,'Đọc hai câu đầu của đoạn văn thứ hai. Đại từ “tôi” chỉ ai? Đại từ “chúng tôi” chỉ những ai?','“Tôi”: chỉ bạn nhỏ kể chuyện. “Chúng tôi”: chỉ anh em của bạn nhỏ (bao gồm cả người kể chuyện).\nXác định đúng mỗi đại từ chỉ ai: 0,5đ.'),
 free(12,3,1,'Viết 1 – 2 câu nêu cảm nghĩ của em về người bố trong câu chuyện, trong đó sử dụng dấu gạch ngang để đánh dấu bộ phận chú thích, giải thích. Gạch chân bộ phận chú thích, giải thích đó.','Ví dụ: Em rất cảm phục người bố – người luôn dành cho các con tình yêu thương vô bờ bến. (Bộ phận chú thích: “người luôn dành cho các con tình yêu thương vô bờ bến”.)\nCâu hoàn chỉnh, phù hợp nội dung: 0,5đ. Dùng đúng dấu gạch ngang và gạch chân đúng bộ phận chú thích: 0,5đ.',undefined,'Trong ô viết, đặt bộ phận cần gạch chân trong dấu [ ] hoặc ghi riêng ở dòng cuối.')
 ],
 writing:[
 'Có những nhân vật bước ra từ trang sách và ở lại trong lòng ta chỉ bằng một lời nói, một cử chỉ thân thương. Hãy viết một đoạn văn giới thiệu một nhân vật mà em yêu thích trong câu chuyện “Ngày hạnh phúc”.',
 'Giữa sân trường rộn rã tiếng cười, một nỗi buồn khẽ len vào trái tim bạn nhỏ. Vậy mà khi bước ra khỏi cổng trường, bạn lại mang theo niềm hạnh phúc suốt đời không quên. Còn em, khi khép lại trang truyện, cảm xúc nào vẫn đọng lại trong lòng em? Hãy viết một đoạn văn thể hiện tình cảm, cảm xúc của em về câu chuyện “Ngày hạnh phúc”.'
 ]
},
{
 id:'tieng-viet-5-sac-mau-em-yeu',title:'Sắc màu em yêu',attribution:'Phạm Đình Ân',
 passage:`Em yêu màu đỏ:
Như máu con tim,
Lá cờ Tổ quốc,
Khăn quàng đội viên.

Em yêu màu xanh:
Đồng bằng, rừng núi,
Biển đầy cá tôm,
Bầu trời cao vợi.

Em yêu màu vàng:
Lúa đồng chín rộ,
Hoa cúc mùa thu,
Nắng trời rực rỡ.

Em yêu màu trắng:
Trang giấy tuổi thơ,
Đoá hoa hồng bạch,
Mái tóc của bà.

Em yêu màu đen:
Hòn than óng ánh,
Đôi mắt bé ngoan,
Màn đêm yên tĩnh.

Em yêu màu tím:
Hoa cà, hoa sim,
Chiếc khăn của chị,
Nét mực chữ em.

Em yêu màu nâu:
Áo mẹ sờn bạc,
Đất đai cần cù,
Gỗ rừng bát ngát.

Trăm nghìn cảnh đẹp
Dành cho em ngoan.
Em yêu tất cả
Sắc màu Việt Nam.`,
 questions:[
 {...rows(1,1,.5,'Nối mỗi màu sắc ở cột A với nhóm hình ảnh phù hợp ở cột B theo nội dung bài thơ.',[{prompt:'1. Màu xanh',options:colorMatch,answer:colorMatch[3]},{prompt:'2. Màu đen',options:colorMatch,answer:colorMatch[1]}],'1 - d,\n2 - b\nMỗi cặp đúng: 0,25 điểm.'),kind:'match'},
 rows(2,1,.5,'Điền từ ngữ thích hợp vào chỗ chấm dựa vào nội dung bài thơ.',[{prompt:'a) Hình ảnh “Áo mẹ sờn bạc” gắn với màu …',answer:'nâu'},{prompt:'b) Hình ảnh “Nét mực chữ em” gắn với màu …',answer:'tím'}],'a) nâu; b) tím. Điền đúng mỗi ý: 0,25 điểm.'),
 {...rows(3,1,1,'Kéo thả các ý để sắp xếp theo đúng thứ tự trong bài thơ.',[
 {prompt:'Màu vàng của lúa đồng, hoa cúc, nắng trời.',answer:'2'},
 {prompt:'Màu đỏ của máu con tim, lá cờ, khăn quàng.',answer:'1'},
 {prompt:'Màu nâu của áo mẹ, đất đai, gỗ rừng.',answer:'4'},
 {prompt:'Màu trắng của trang giấy, hoa hồng bạch, mái tóc bà.',answer:'3'}],'Thứ tự đúng: Màu đỏ – Màu vàng – Màu trắng – Màu nâu (vị trí các dòng ban đầu: 2 – 1 – 4 – 3). Mỗi vị trí đúng: 0,25 điểm.'),kind:'order'},
 {...rows(4,2,.5,'Dựa vào nội dung bài thơ, chọn Đúng hoặc Sai cho mỗi ý sau.',[
 {prompt:'Hình ảnh máu con tim gợi lên màu đỏ gần gũi, thiêng liêng như sự sống.',options:tf,answer:'Đúng'},
 {prompt:'Bạn nhỏ yêu màu đỏ chỉ vì đó là một màu sắc rực rỡ, bắt mắt.',options:tf,answer:'Sai'}],'Ý thứ nhất: Đúng; ý thứ hai: Sai. Chọn đúng mỗi ý: 0,25 điểm.'),kind:'matrix'},
 mc(5,2,'Bài thơ muốn nói lên điều gì? Khoanh vào chữ cái trước câu đúng.',['A. Niềm say mê vẽ tranh bằng nhiều hộp màu khác nhau','B. Bạn nhỏ chỉ yêu thích màu đỏ và màu xanh da trời','C. Tình yêu quê hương qua những sắc màu thân thuộc','D. Cách pha trộn các màu sắc để vẽ một bức tranh đẹp'],'C. Tình yêu quê hương qua những sắc màu thân thuộc','C. Khoanh đúng: 0,5 điểm.'),
 free(6,2,.5,'Hình ảnh “Áo mẹ sờn bạc” gợi cho em cảm nhận gì về người mẹ?','Hình ảnh gợi lên sự tần tảo, vất vả, giản dị của mẹ khi chăm lo cho gia đình.\nNêu được một cảm nhận hợp lí: 0,5 điểm.'),
 free(7,2,.5,'Điệp ngữ nào được sử dụng ở đầu mỗi khổ thơ sau? Điệp ngữ đó có tác dụng gì?','Điệp ngữ: “Em yêu màu”. Tác dụng: nhấn mạnh tình yêu tha thiết của bạn nhỏ đối với những sắc màu, cảnh vật của quê hương; tạo nhịp điệu cho bài thơ.\nChỉ đúng điệp ngữ: 0,25 điểm; nêu đúng tác dụng: 0,25 điểm.','Em yêu màu đỏ:\nNhư máu con tim,\nLá cờ Tổ quốc,\nKhăn quàng đội viên.\n\nEm yêu màu xanh:\nĐồng bằng, rừng núi,\nBiển đầy cá tôm,\nBầu trời cao vợi.'),
 free(8,3,1,'Em sẽ làm gì để thể hiện tình yêu với quê hương?','Ví dụ: Em sẽ giữ gìn vệ sinh nơi công cộng, không xả rác, chăm sóc cây xanh để quê hương luôn xanh, sạch, đẹp.\nNêu được việc làm cụ thể, phù hợp, diễn đạt rõ: 1,0 điểm; nêu ý chung chung nhưng phù hợp: 0,5 điểm.'),
 {...rows(9,1,.5,'Chọn từ khác từ loại trong mỗi dòng sau:',[{prompt:'a)', options:['lá cờ','khăn quàng','trang giấy','rực rỡ'],answer:'rực rỡ'},{prompt:'b)',options:['yên tĩnh','bát ngát','cao vợi','đồng bằng'],answer:'đồng bằng'}],'a) rực rỡ (tính từ); b) đồng bằng (danh từ). Chọn đúng mỗi dòng được 0,25 điểm.'),kind:'word-choice'},
 mc(10,1,'Từ “yêu” ở dòng thơ “Em yêu tất cả” là:',['A. Danh từ','B. Động từ','C. Tính từ','D. Đại từ'],'B. Động từ','B. Khoanh đúng: 0,5 điểm.'),
 {...rows(11,2,1,'Từ in đậm trong mỗi câu dưới đây được dùng theo nghĩa gốc hay nghĩa chuyển? Chọn ô thích hợp.',[{prompt:'a) Em bé có đôi **mắt** đen láy.',options:meanings,answer:meanings[0]},{prompt:'b) Quả na đã mở **mắt**.',options:meanings,answer:meanings[1]},{prompt:'c) Bà đeo kính vì **mắt** đã kém.',options:meanings,answer:meanings[0]},{prompt:'d) Cây tre có nhiều **mắt** rất cứng.',options:meanings,answer:meanings[1]}],'a) Nghĩa gốc; b) Nghĩa chuyển; c) Nghĩa gốc; d) Nghĩa chuyển. Chọn đúng mỗi dòng: 0,25 điểm.'),kind:'matrix'},
 free(12,3,1,'Viết hai câu nói về cảnh đẹp quê hương em, trong đó câu thứ hai có đại từ thay thế cho từ ngữ ở câu thứ nhất. Gạch chân đại từ và ghi rõ từ ngữ được thay thế.','Dòng sông Đồng Nai lấp lánh dưới nắng mai. Nó uốn mình qua những hàng cây xanh mát.\nĐại từ “Nó” thay cho “Dòng sông Đồng Nai”.\nViết hai câu phù hợp, mạch lạc: 0,5 điểm; dùng đúng đại từ, gạch chân và xác định đúng từ ngữ thay thế: 0,5 điểm.',undefined,'Trong ô viết, đặt đại từ cần gạch chân trong dấu [ ] hoặc ghi riêng ở dòng cuối.')
 ],
 writing:['Mỗi sắc màu của cuộc sống giống như một nét vẽ tô điểm cho bức tranh tuổi thơ, gợi lên biết bao tình cảm đẹp đẽ trong tâm hồn mỗi người. Em hãy viết một đoạn văn thể hiện tình cảm, cảm xúc của em đối với bài thơ “Sắc màu em yêu”.']
}
];
// Catalog projections stay local (not Firebase records and not teacher-bank entries).
// Only the dedicated exam component handles these IDs; legacy review flows remain untouched.
export const PRACTICE_EXAMS: VietnameseExam[] = [...VIETNAMESE_EXAMS, ...ADDITIONAL_EXAMS, MATH100_EXAM, ...HKI_2026_SOURCE_EXAMS, ...HKI_2026_NOVEL_EXAMS];
export const PRACTICE_CATALOG: QuestionSet[] = PRACTICE_EXAMS.map(exam => ({
 id: exam.id, title: (HKI_2026_SOURCE_EXAMS.includes(exam)||HKI_2026_NOVEL_EXAMS.includes(exam))?exam.source!.split(' – ')[0]+': '+exam.title:exam.title, mode:'questions', createdAt:Date.UTC(2026,11,(HKI_2026_SOURCE_EXAMS.includes(exam)||HKI_2026_NOVEL_EXAMS.includes(exam))?26:ADDITIONAL_EXAMS.includes(exam)||exam===MATH100_EXAM?25:24), createdBy:'owner-source',
 questions:exam.questions.map(q=>({id:exam.id+'-'+q.number, type:'essay', prompt:q.prompt, options:[], answers:[], explanation:'', subject:exam.subject??VIETNAMESE_SUBJECT, grade:'5'}))
}));
export const getPracticeExam = (id: string) => PRACTICE_EXAMS.find(exam=>exam.id===id);
const normalized = (value: string) => value.normalize('NFC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('vi');
export function itemCorrect(item: ExamItem, actual: string): boolean {
 if(!actual?.trim())return false;
 if(item.answerType==='integer'){
  // Accept ordinary Vietnamese digit grouping, not a fractional number or arbitrary punctuation.
  const integer=(value:string)=>{const v=value.trim();return /^(?:\d+|\d{1,3}(?:[ .\u00a0]\d{3})+)$/.test(v)?v.replace(/[ .\u00a0]/g,''):null;};
  const value=integer(actual);return value!==null&&value===integer(item.answer);
 }
 return [item.answer,...(item.aliases??[])].some(value=>normalized(value)===normalized(actual));
}
export function rowCorrect(q:ExamQuestion, answers:readonly string[], index:number):boolean {
 if(q.scoreRule!=='unordered')return itemCorrect(q.items[index],answers[index]??'');
 const unused=new Set(q.items.map((_,i)=>i));
 // Each correct concept can earn credit only once, whichever blank it occupies.
 for(let i=0;i<=index;i++){
  const match=[...unused].find(j=>itemCorrect(q.items[j],answers[i]??''));
  if(i===index)return match!==undefined;
  if(match!==undefined)unused.delete(match);
 }return false;
}
export function pointsFor(q: ExamQuestion, answers: readonly string[]): number {
 if(q.kind==='free'||q.kind==='free-annotate')return 0;
 if(q.kind==='underline')return underlineScore(q.context??'',q.underline!,answers[0]??'');
 if(q.kind==='choice-rewrite')return itemCorrect(q.items[0],answers[0]??'')?(q.autoPoints??0):0;
 if(q.kind==='multiple'){
  const options=q.items[0]?.options??[];
  const selected=[...new Set(answers.filter(value=>options.includes(value)))];
  const correct=selected.filter(value=>q.items.some(item=>itemCorrect(item,value))).length;
  if(q.scoreRule==='multiple-per-correct')return correct*q.points/q.items.length;
  return Math.max(0,Math.min(q.points,(correct-(selected.length-correct))*q.points/q.items.length));
 }
 const correct=q.items.reduce((sum,_,i)=>sum+(rowCorrect(q,answers,i)?1:0),0);
 if(q.scoreRule==='rank-bands')return correct===q.items.length?q.points:correct>=2?q.points/2:0;
 return correct*q.points/q.items.length;
}
export function autoMaximum(q:ExamQuestion):number { return q.kind==='free'||q.kind==='free-annotate'?0:q.kind==='underline'?q.underline!.autoPoints:q.kind==='choice-rewrite'?(q.autoPoints??0):q.points; }
export function objectiveMaximum(exam:VietnameseExam):number { return exam.questions.reduce((n,q)=>n+autoMaximum(q),0); }
