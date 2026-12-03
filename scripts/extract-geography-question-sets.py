"""Extract the owner's geography question document; stdlib only, no network writes.

The DOCX is data. Only its OOXML paragraph styles, text and table cells are read.
Run from the repository root: python scripts/extract-geography-question-sets.py
"""
from __future__ import annotations

import argparse
from collections import Counter
import hashlib
import json
from pathlib import Path
import re
import unicodedata
import xml.etree.ElementTree as ET
import zipfile

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_SOURCE = Path('C:/Users/KATANA/Downloads/De_cuong_Dia_li_10_KNTT_da_doi_chieu_SGK_va_Chuyen_de.docx')
NS = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
W = '{' + NS['w'] + '}'


def paragraph_text(element):
    parts = []
    for node in element.iter():
        if node.tag == W + 't':
            parts.append(node.text or '')
        elif node.tag == W + 'tab':
            parts.append('\t')
        elif node.tag in (W + 'br', W + 'cr'):
            parts.append('\n')
    return ''.join(parts).strip()


def read_blocks(source):
    with zipfile.ZipFile(source) as doc:
        root = ET.fromstring(doc.read('word/document.xml'))
    result = []
    for index, element in enumerate(root.find('w:body', NS)):
        if element.tag == W + 'p':
            style = element.find('w:pPr/w:pStyle', NS)
            result.append({'index': index, 'kind': 'paragraph',
                           'style': style.get(W + 'val') if style is not None else '',
                           'text': paragraph_text(element),
                           'images': len(element.findall('.//w:drawing', NS))})
        elif element.tag == W + 'tbl':
            rows = []
            for row in element.findall('w:tr', NS):
                rows.append(['\n'.join(paragraph_text(p) for p in cell.findall('w:p', NS)).strip()
                             for cell in row.findall('w:tc', NS)])
            result.append({'index': index, 'kind': 'table', 'style': '', 'rows': rows,
                           'text': '\n'.join(' | '.join(row) for row in rows)})
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--source', type=Path, default=DEFAULT_SOURCE)
    parser.add_argument('--out', type=Path, default=ROOT / 'content/geography10')
    parser.add_argument('--inspect', type=int, nargs='*', help='Print all body blocks of selected lessons, without writing')
    args = parser.parse_args()
    blocks = read_blocks(args.source)
    if args.inspect is not None:
        lesson = 0
        for block in blocks:
            match = re.match(r'Bài (\d+)\.', block['text'])
            if block['style'] == 'Heading1':
                lesson = int(match[1]) if match else 0
            if lesson in args.inspect:
                print(json.dumps(block, ensure_ascii=False))
        return
    extract(args.source, blocks, args.out)


def extract(source, blocks, out):
    question_start = re.compile(r'^(Câu|TN|TL)\s+(\d+)\.\s*(.*)$')
    answer_start = re.compile(r'^(?:(TN|TL)\s+)?(\d+)(?:\.\s*|\s+(?=\())(.*)$')
    lessons, raw_questions, raw_answers = {}, [], {}
    chapter, lesson, current, answer_mode = '', None, None, False
    for block in blocks:
        text, style = block['text'], block['style']
        if style == 'Heading1' and text == 'Đáp án và hướng dẫn':
            answer_mode, current, lesson = True, None, None
            continue
        if style == 'Heading1' and text == 'Biểu đồ mẫu':
            break
        if style == 'SectionLabel' and not answer_mode:
            chapter, current = text, None
            continue
        match = re.match(r'Bài (\d+)\.\s*(.*)', text)
        if style == ('Heading2' if answer_mode else 'Heading1') and match:
            lesson, current = int(match[1]), None
            if not answer_mode:
                assert lesson not in lessons, f'Duplicate lesson {lesson}'
                lessons[lesson] = {'number': lesson, 'topic': text, 'chapter': chapter,
                                   'sgk': '', 'questionIds': []}
            continue
        if lesson is None:
            continue
        if style in ('PartLabel', 'Meta'):
            current = None
            if not answer_mode and style == 'Meta' and text.startswith('SGK trang'):
                lessons[lesson]['sgk'] = text.split('    ·')[0]
            continue
        if answer_mode:
            if style != 'Answer' and block['kind'] != 'table':
                continue
            match = answer_start.match(text) if style == 'Answer' else None
            if match:
                code = (match[1] or 'Câu', int(match[2]))
                key = (lesson, *code)
                assert key not in raw_answers, f'Duplicate answer {key}'
                current = {'text': [match[3]], 'blocks': [block['index']]}
                raw_answers[key] = current
            elif current is not None and text:
                current['text'].append(text)
                current['blocks'].append(block['index'])
            continue
        match = question_start.match(text) if style == 'Question' else None
        if match:
            kind, number = match[1], int(match[2])
            prompt = match[3]
            exam = re.match(r'\((?:Điều chỉnh từ )?Đề (\d+), câu (\d+)\)\s*(.*)', prompt)
            current = {'lesson': lesson, 'code': kind, 'number': number,
                       'type': 'essay' if kind == 'TL' or (kind == 'Câu' and number > 4) else 'single',
                       'prompt': [exam[3] if exam else prompt], 'options': {},
                       'context': [], 'blocks': [block['index']], 'tables': [],
                       'adjusted': prompt.startswith('(Điều chỉnh từ '),
                       'exam': [int(exam[1]), int(exam[2])] if exam else None}
            raw_questions.append(current)
            continue
        if current is None or not text:
            continue
        if block['kind'] == 'table':
            cells = [cell for row in block['rows'] for cell in row]
            if current['type'] == 'single' and all(re.match(r'^[A-D]\.\s', cell) for cell in cells):
                for cell in cells:
                    add_options(current, cell)
            else:
                current['context'].append('Bảng số liệu (các ô cùng hàng ngăn cách bằng |):\n' + text)
                current['tables'].append({'block': block['index'], 'rows': block['rows']})
        elif current['type'] == 'single' and style == 'Option':
            add_options(current, text)
        elif style == 'Caption':
            current['context'].append(text)
        elif style == 'Option':
            current['prompt'].append(text)
        else:
            raise ValueError(f'Unexpected question continuation at {block["index"]}: {style}: {text}')
        current['blocks'].append(block['index'])

    assert len(lessons) == 40, len(lessons)
    assert len(raw_questions) == 420, len(raw_questions)
    assert len(raw_answers) == 420, len(raw_answers)
    assert Counter(q['type'] for q in raw_questions) == {'single': 320, 'essay': 100}
    questions, mappings, dependencies = [], [], []
    raw_by_key = {(q['lesson'], q['code'], q['number']): q for q in raw_questions}
    assert len(raw_by_key) == len(raw_questions)
    assert set(raw_by_key) == set(raw_answers), 'Questions and answer keys differ'
    # Reuse only source tables explicitly identified as the SAME SGK source.
    table13 = raw_by_key[(13, 'TL', 1)]
    table16 = raw_by_key[(16, 'TL', 1)]
    for raw in raw_questions:
        info = lessons[raw['lesson']]
        code = 'c' if raw['code'] == 'Câu' else raw['code'].lower()
        qid = f'geo10-b{raw["lesson"]:02d}-{code}{raw["number"]:02d}'
        info['questionIds'].append(qid)
        answer = raw_answers[(raw['lesson'], raw['code'], raw['number'])]
        reference = '\n'.join(answer['text']).strip()
        context = list(raw['context'])
        reused = []
        prompt = '\n'.join(raw['prompt'])
        if raw['lesson'] == 13 and raw['code'] == 'Câu':
            context.extend(table13['context'])
            reused = [entry['block'] for entry in table13['tables']]
        if (raw['lesson'] == 16 and raw['code'] == 'Câu' and raw['number'] == 4) or (raw['lesson'] == 16 and raw['code'] == 'TN' and raw['number'] == 1):
            context.extend(table16['context'])
            reused = [entry['block'] for entry in table16['tables']]
        dependency = source_dependency(raw)
        if dependency:
            context.append(dependency)
            dependencies.append({'questionId': qid, 'note': dependency})
        source_label = f'{source.name} · Bài {raw["lesson"]} · {raw["code"]} {raw["number"]:02d} · {info["sgk"]}'
        if raw['exam']:
            source_label += f' · {"Điều chỉnh từ " if raw["adjusted"] else ""}Đề {raw["exam"][0]:02d}, câu {raw["exam"][1]}'
        question = {'id': qid, 'type': raw['type'], 'prompt': prompt,
                    'options': [], 'answers': [], 'explanation': '', 'difficulty': 1,
                    'subject': 'Địa lí', 'grade': '10', 'chapter': info['chapter'],
                    'topic': info['topic'], 'source': source_label}
        letter = None
        if raw['type'] == 'single':
            assert set(raw['options']) == set('ABCD'), (qid, raw['options'])
            question['options'] = [raw['options'][label] for label in 'ABCD']
            match = re.match(r'^([A-D])\s*—\s*(.*)$', reference, re.DOTALL)
            assert match, (qid, reference)
            letter = match[1]
            question['answers'] = [raw['options'][letter]]
            question['explanation'] = match[2]
        else:
            assert reference, qid
            question['answers'] = [reference]
            if raw['code'] == 'TL':
                for subpart in ('a)', 'b)', 'c)'):
                    assert '\n' + subpart in prompt, (qid, 'Missing prompt subpart', subpart)
                    assert '\n' + subpart in reference, (qid, 'Missing rubric subpart', subpart)
        if context:
            question['context'] = '\n\n'.join(context)
        validate_question(question)
        questions.append(question)
        mappings.append({'questionId': qid, 'lesson': raw['lesson'],
                         'code': raw['code'], 'number': raw['number'],
                         'questionBlocks': raw['blocks'], 'answerBlocks': answer['blocks'],
                         'answerLabel': letter, 'exam': raw['exam'],
                         'adjustedFromOriginalExam': raw['adjusted'],
                         'tables': raw['tables'], 'reusedTableBlocks': reused})

    sets, duplicate_occurrences = [], []
    by_id = {q['id']: q for q in questions}
    for number, info in lessons.items():
        add_sets(sets, f'geo10-topic-{number:02d}', short_title(info['topic']),
                 'topic', info['questionIds'], info['chapter'], info['topic'], by_id, duplicate_occurrences)
    chapters = list(dict.fromkeys(info['chapter'] for info in lessons.values()))
    assert len(chapters) == 14, chapters
    for number, chapter in enumerate(chapters):
        ids = [q['id'] for q in questions if q['chapter'] == chapter]
        add_sets(sets, f'geo10-chapter-{number:02d}', chapter.capitalize(), 'chapter', ids, chapter, '', by_id, duplicate_occurrences)
    for exam in range(1, 11):
        items = [m for m in mappings if m['exam'] and m['exam'][0] == exam]
        items.sort(key=lambda m: (m['code'] == 'TL', m['exam'][1]))
        assert len(items) == 18 and Counter(m['code'] for m in items) == {'TN': 16, 'TL': 2}, (exam, [(m['questionId'], m['exam']) for m in items])
        assert [m['exam'][1] for m in items if m['code'] == 'TN'] == list(range(1, 17))
        assert [m['exam'][1] for m in items if m['code'] == 'TL'] == [1, 2]
        add_sets(sets, f'geo10-hki-{exam:02d}', f'Địa lí 10 · Đề học kì I số {exam:02d}',
                 'semester', [m['questionId'] for m in items], 'Ôn tập học kì I', 'Bài 1–18', by_id, duplicate_occurrences)
    assert len(sets) == 64
    all_ids = {q['id'] for q in questions}
    for group in sets:
        assert 0 < len(group['questionIds']) <= 100
        assert len(group['questionIds']) == len(set(group['questionIds']))
        assert len(group['questionIds']) == len({question_content_key(by_id[qid]) for qid in group['questionIds']})
        assert set(group['questionIds']) <= all_ids
        assert len(group['title']) <= 120
    for kind in ('topic', 'chapter'):
        occurrences = Counter(question_content_key(by_id[qid]) for group in sets if group['kind'] == kind for qid in group['questionIds'])
        assert occurrences == Counter(set(question_content_key(q) for q in questions)), f'{kind} sets do not cover each distinct question exactly once'
    maximums = {field: max(len(q.get(field, '')) for q in questions)
                for field in ('prompt', 'explanation', 'context', 'chapter', 'topic', 'source')}
    maximums['option'] = max(len(o) for q in questions for o in q['options'])
    maximums['answer'] = max(len(a) for q in questions for a in q['answers'])
    by_lesson = [{**info, 'single': sum(q['type'] == 'single' for q in questions if q['topic'] == info['topic']),
                  'essay': sum(q['type'] == 'essay' for q in questions if q['topic'] == info['topic'])}
                 for info in lessons.values()]
    with zipfile.ZipFile(source) as doc:
        original_xml = ET.fromstring(doc.read('word/document.xml'))
    provenance = {'schemaVersion': 1, 'sourceFilename': source.name,
                  'sourceSha256': hashlib.sha256(source.read_bytes()).hexdigest(),
                  'extraction': 'Python stdlib zipfile and ElementTree; original OOXML body order; no generated questions or inferred answers',
                  'counts': {'questions': len(questions), 'single': 320, 'essay': 100, 'lessons': 40,
                             'chaptersIncludingGeneral': 14, 'sets': len(sets),
                             'topicSets': 40, 'chapterSets': 14, 'semesterSets': 10,
                             'sourceBodyTables': sum(b['kind'] == 'table' for b in blocks),
                             'sourceParagraphsIncludingTables': len(original_xml.findall('.//w:p', NS)),
                             'sourceQuestionParagraphs': sum(b['style'] == 'Question' for b in blocks),
                             'questionDataTables': sum(len(m['tables']) for m in mappings),
                             'questionDataCells': sum(sum(len(row) for row in table['rows']) for m in mappings for table in m['tables']),
                             'answerMappings': len(mappings), 'questionsWithSourceDependencies': len(dependencies)},
                  'setDeduplication': {'identity': 'NFC, lowercase, collapsed whitespace; prompt without final .!? plus supplied context; first source occurrence per set',
                                       'uniqueQuestionContents': len({question_content_key(q) for q in questions}),
                                       'affectedSets': len({item['setId'] for item in duplicate_occurrences}),
                                       'removedOccurrences': duplicate_occurrences},
                  'maximumLengths': maximums, 'lessons': by_lesson,
                  'answerMappings': mappings, 'sourceDependencies': dependencies,
                  'caveats': [
                      'Giữ đủ các mã câu gốc trong ngân hàng và đối chiếu nguồn. Trong mỗi đề chỉ giữ lần xuất hiện đầu của cùng nội dung câu hỏi và dữ liệu kèm theo; mã bị loại khỏi đề được ghi ở setDeduplication.',
                      'Bài 9, TN 19 được bản nguồn ghi rõ là điều chỉnh từ Đề 10, câu 8; bộ học kì I giữ phiên bản điều chỉnh có trong tài liệu cung cấp.',
                      'Đáp án chép từ tài liệu do người dùng cung cấp, chưa kiểm định kiến thức hoặc đối chiếu lại SGK. Điểm trong hướng dẫn tự luận là biểu điểm của đề gốc.',
                      'Tự luận dùng đáp án tham khảo để học sinh tự so sánh; không dùng so khớp văn bản để chấm đúng/sai.',
                      'Bảng 13 được lấy nguyên từ TL 01 của Bài 13 và đính kèm sáu câu đề cương cùng nguồn. Bảng rút gọn Hình 16.3 chỉ đính kèm hai câu hỏi có thể trả lời đủ bằng phần bảng đó.',
                      'Bảng 27 với sản lượng từng loại chưa có trong phần văn bản/bảng của DOCX; hình tròn mẫu chỉ ghi tỉ trọng đã làm tròn. Giữ yêu cầu tra SGK, không suy ngược số liệu từ đáp án.',
                      'Hai biểu đồ mẫu nhúng trong DOCX được lưu nguyên gốc ở source-figures; không dùng hình mẫu đáp án để thay số liệu đầu vào của bài tập.',
                      'Các bảng giữ nguyên hàng, cột, đơn vị và ghi chú nguồn. Dữ liệu giả định vẫn được gắn nhãn như bản gốc.',
                      'Cấp độ khó mặc định 1 vì bản nguồn không phân loại 1–5. Chỉ rút gọn tiêu đề hiển thị dài; trường topic giữ toàn bộ tên bài gốc.'
                  ]}
    out.mkdir(parents=True, exist_ok=True)
    for filename, value in [('questions.json', questions), ('sets.json', sets), ('provenance.json', provenance)]:
        (out / filename).write_text(json.dumps(value, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    with zipfile.ZipFile(source) as doc:
        figures = out / 'source-figures'
        figures.mkdir(exist_ok=True)
        for name in sorted(n for n in doc.namelist() if n.startswith('word/media/')):
            (figures / Path(name).name).write_bytes(doc.read(name))
    print(json.dumps({'counts': provenance['counts'], 'maximumLengths': maximums,
                      'lessonCounts': [{k: row[k] for k in ('number', 'single', 'essay')} for row in by_lesson]}, ensure_ascii=False, indent=2))


def add_options(question, text):
    matches = list(re.finditer(r'(?:^|\t)([A-D])\.\s*', text))
    assert matches, text
    for index, match in enumerate(matches):
        label = match[1]
        assert label not in question['options'], (question, text)
        end = matches[index + 1].start() if index + 1 < len(matches) else len(text)
        question['options'][label] = text[match.end():end].strip()


def validate_question(question):
    for field, limit in [('prompt', 4000), ('explanation', 6000), ('context', 10000),
                         ('chapter', 160), ('topic', 200), ('source', 240)]:
        assert len(question.get(field, '')) <= limit, (question['id'], field, len(question[field]))
    assert question['prompt'] and len(question['answers']) == 1
    assert all(0 < len(a) <= 6000 for a in question['answers'])
    assert all(0 < len(o) <= 300 for o in question['options'])
    if question['type'] == 'single':
        assert len(question['options']) == 4 and len(set(question['options'])) == 4
        assert question['answers'][0] in question['options']
    else:
        assert question['options'] == []


def short_title(topic):
    replacements = {
        10: 'Bài 10. Thực hành · Đọc bản đồ và phân tích biểu đồ khí hậu',
        23: 'Bài 23. Vai trò, đặc điểm và nhân tố phát triển nông, lâm nghiệp, thuỷ sản',
        26: 'Bài 26. Tổ chức lãnh thổ và định hướng phát triển nông nghiệp',
        28: 'Bài 28. Vai trò, đặc điểm, cơ cấu và nhân tố phát triển công nghiệp',
        31: 'Bài 31. Công nghiệp, môi trường, năng lượng tái tạo và định hướng phát triển',
    }
    number = int(re.match(r'Bài (\d+)\.', topic)[1])
    return replacements.get(number, topic)


def question_content_key(question):
    # Keep this small normalization in sync with question-content.mjs; the
    # packaging check validates the extracted sets with that shared JS helper.
    normalize = lambda value: re.sub(r'\s+', ' ', unicodedata.normalize('NFC', value)).strip().lower()
    return (normalize(question['prompt']).rstrip('.!?'), normalize(question.get('context', '')))


def add_sets(sets, sid, title, kind, ids, chapter, topic, by_id, duplicates):
    seen, unique_ids = {}, []
    for qid in ids:
        key = question_content_key(by_id[qid])
        if key in seen:
            duplicates.append({'setId': sid, 'keptQuestionId': seen[key], 'removedQuestionId': qid})
        else:
            seen[key] = qid
            unique_ids.append(qid)
    ids = unique_ids
    chunks = [ids[i:i + 100] for i in range(0, len(ids), 100)]
    for index, chunk in enumerate(chunks, 1):
        suffix = f' · Phần {index}/{len(chunks)}' if len(chunks) > 1 else ''
        sets.append({'id': sid + (f'-part-{index:02d}' if len(chunks) > 1 else ''),
                     'title': title + suffix, 'description': f'{len(chunk)} câu · Địa lí lớp 10 · Theo tài liệu chủ sở hữu cung cấp. Tự luận có đáp án tham khảo để tự so sánh.',
                     'subject': 'Địa lí', 'grade': '10', 'chapter': chapter, 'topic': topic,
                     'kind': kind, 'questionIds': chunk})


def source_dependency(raw):
    lesson, code, number = raw['lesson'], raw['code'], raw['number']
    if lesson == 27:
        return 'Tra cứu SGK: Bảng 27, trang 78. Tài liệu cung cấp chưa có bảng sản lượng đầu vào đầy đủ; biểu đồ mẫu chỉ ghi tỉ trọng đã làm tròn. Hãy mở bảng SGK khi làm các yêu cầu tính toán hoặc nhận xét theo bảng.'
    if lesson == 8 and code == 'Câu' and number in (1, 3, 5, 6):
        return 'Tra cứu SGK: Hình 8.1 (trang 27) và Hình 6.2. Các bản đồ này được dẫn chiếu nhưng chưa được nhúng trong tài liệu cung cấp.'
    if lesson == 6 and code == 'TN' and number == 6:
        return 'Tra cứu SGK: sơ đồ tiếp xúc mảng Na-xca và Nam Mỹ trong Bài 6, trang 21–23. Sơ đồ được dẫn chiếu nhưng chưa được nhúng trong tài liệu cung cấp.'
    if lesson == 10 and ((code == 'Câu' and number in (1, 3, 5, 6)) or '10.1' in '\n'.join(raw['prompt'])):
        return 'Tra cứu SGK: Hình 10.1–10.2, trang 35–36. Bản đồ các đới khí hậu và biểu đồ Hà Nội, U-pha, Va-len-ti-a được dẫn chiếu nhưng chưa được nhúng trong tài liệu cung cấp; bảng trạm X là dữ liệu giả định khác.'
    if lesson == 16 and code == 'Câu' and number in (1, 2, 3, 5, 6):
        return 'Tra cứu SGK: Hình 16.1–16.3, trang 49–50. Tài liệu cung cấp chỉ có bảng rút gọn Hình 16.3 tới dưới 2 800 m; không có bản đồ đất, thảm thực vật hoặc sơ đồ đầy đủ tới vùng băng tuyết.'
    return None


if __name__ == '__main__':
    main()
