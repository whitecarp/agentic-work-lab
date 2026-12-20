"""Build editable Word Title Page (paper/title_page_EAAI.docx) from paper/title_page_EAAI.md.

Stdlib-only OOXML .docx generator producing the unblinded separate Title Page required
for double-anonymized peer review at Engineering Applications of Artificial Intelligence.

Usage (from the repository root): python paper/reference_update/build_title_page_docx.py
"""
from pathlib import Path
import re
import xml.etree.ElementTree as ET
from xml.sax.saxutils import escape
import zipfile

PAPER_DIR = Path(__file__).resolve().parents[1]
MD_PATH = PAPER_DIR / 'title_page_EAAI.md'
DOCX_PATH = PAPER_DIR / 'title_page_EAAI.docx'
ZIP_TIME = (2026, 12, 20, 0, 0, 0)

CONTENT_TYPES_XML = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-officedocument.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
</Types>
'''

ROOT_RELS_XML = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>
'''

DOC_RELS_XML = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>
'''

STYLES_XML = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault>
      <w:rPr>
        <w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>
        <w:sz w:val="22"/>
        <w:szCs w:val="22"/>
      </w:rPr>
    </w:rPrDefault>
    <w:pPrDefault>
      <w:pPr>
        <w:spacing w:after="120" w:line="276" w:lineRule="auto"/>
      </w:pPr>
    </w:pPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal">
    <w:name w:val="Normal"/>
    <w:qFormat/>
  </w:style>
</w:styles>
'''


def clean_md_line(line: str) -> str:
    s = line.strip()
    if s.startswith('- '):
        s = '• ' + s[2:].strip()
    s = re.sub(r'\*\*([^*]+)\*\*', r'\1', s)
    s = re.sub(r'\*([^*]+)\*', r'\1', s)
    s = re.sub(r'`([^`]+)`', r'\1', s)
    return s


def build_document_xml(md_text: str) -> str:
    paras = []
    for raw_line in md_text.replace('\r\n', '\n').split('\n'):
        line = raw_line.strip()
        if not line:
            continue
        if line.startswith('# '):
            title_txt = escape(clean_md_line(line[2:]))
            paras.append(
                '    <w:p><w:pPr><w:spacing w:before="0" w:after="160"/></w:pPr>'
                f'<w:r><w:rPr><w:b/><w:sz w:val="28"/><w:szCs w:val="28"/></w:rPr><w:t xml:space="preserve">{title_txt}</w:t></w:r></w:p>'
            )
        elif line.startswith('## '):
            h_txt = escape(clean_md_line(line[3:]))
            paras.append(
                '    <w:p><w:pPr><w:spacing w:before="160" w:after="80"/></w:pPr>'
                f'<w:r><w:rPr><w:b/><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr><w:t xml:space="preserve">{h_txt}</w:t></w:r></w:p>'
            )
        else:
            p_txt = escape(clean_md_line(line))
            paras.append(
                f'    <w:p><w:r><w:t xml:space="preserve">{p_txt}</w:t></w:r></w:p>'
            )
    body_xml = '\n'.join(paras)
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
        '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">\n'
        '  <w:body>\n'
        f'{body_xml}\n'
        '    <w:sectPr>\n'
        '      <w:pgSz w:w="11906" w:h="16838"/>\n'
        '      <w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/>\n'
        '    </w:sectPr>\n'
        '  </w:body>\n'
        '</w:document>\n'
    )


def main() -> None:
    if not MD_PATH.exists():
        raise FileNotFoundError(f'Missing {MD_PATH}; run node paper/build_extra_sci_deliverables.mjs first.')
    md_text = MD_PATH.read_text(encoding='utf-8')
    parts = {
        '[Content_Types].xml': CONTENT_TYPES_XML,
        '_rels/.rels': ROOT_RELS_XML,
        'word/_rels/document.xml.rels': DOC_RELS_XML,
        'word/styles.xml': STYLES_XML,
        'word/document.xml': build_document_xml(md_text),
    }
    with zipfile.ZipFile(DOCX_PATH, 'w', zipfile.ZIP_DEFLATED) as zf:
        for name, content in parts.items():
            info = zipfile.ZipInfo(name, date_time=ZIP_TIME)
            info.compress_type = zipfile.ZIP_DEFLATED
            zf.writestr(info, content.encode('utf-8'))
    with zipfile.ZipFile(DOCX_PATH, 'r') as zf:
        bad = zf.testzip()
        if bad is not None:
            raise ValueError(f'Corrupt zip entry in {DOCX_PATH}: {bad}')
        for name in zf.namelist():
            if name.endswith(('.xml', '.rels')):
                ET.fromstring(zf.read(name))
    print(f'Wrote and validated {DOCX_PATH.name} ({DOCX_PATH.stat().st_size} bytes)')


if __name__ == '__main__':
    main()
