"""Build editable Word Highlights (paper/highlights.docx) from paper/highlights.md.

Stdlib-only generator producing a minimal, validated OOXML .docx containing only
the 3-5 bullet paragraphs (<= 85 characters each) for Elsevier Editorial Manager.

Usage (from the repository root): python paper/reference_update/build_highlights_docx.py
"""
from pathlib import Path
import re
import xml.etree.ElementTree as ET
from xml.sax.saxutils import escape
import zipfile

PAPER_DIR = Path(__file__).resolve().parents[1]
MD_PATH = PAPER_DIR / 'highlights.md'
DOCX_PATH = PAPER_DIR / 'highlights.docx'
ZIP_TIME = (2026, 12, 8, 0, 0, 0)

CONTENT_TYPES_XML = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/>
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
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/>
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

NUMBERING_XML = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:numbering xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:abstractNum w:abstractNumId="0">
    <w:lvl w:ilvl="0">
      <w:start w:val="1"/>
      <w:numFmt w:val="bullet"/>
      <w:lvlText w:val="\u2022"/>
      <w:lvlJc w:val="left"/>
      <w:pPr>
        <w:ind w:left="360" w:hanging="360"/>
      </w:pPr>
      <w:rPr>
        <w:rFonts w:ascii="Symbol" w:hAnsi="Symbol" w:hint="default"/>
      </w:rPr>
    </w:lvl>
  </w:abstractNum>
  <w:num w:numId="1">
    <w:abstractNumId w:val="0"/>
  </w:num>
</w:numbering>
'''


def read_bullets(md_path: Path) -> list[str]:
    """Extract and validate Elsevier Highlight bullets from highlights.md."""
    text = md_path.read_text(encoding='utf-8')
    bullets = [m.group(1).strip() for m in re.finditer(r'^- (.+)$', text, flags=re.M)]
    if not (3 <= len(bullets) <= 5):
        raise ValueError(f'Elsevier requires 3-5 highlights; found {len(bullets)} in {md_path}')
    for idx, bullet in enumerate(bullets, start=1):
        if len(bullet) > 85:
            raise ValueError(f'Highlight {idx} exceeds 85 characters ({len(bullet)}): {bullet}')
    return bullets


def build_document_xml(bullets: list[str]) -> str:
    """Render clean bulleted OOXML paragraphs containing only the highlights."""
    paragraphs = '\n'.join(
        f'    <w:p>\n'
        f'      <w:pPr><w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr></w:pPr>\n'
        f'      <w:r><w:t xml:space="preserve">{escape(b)}</w:t></w:r>\n'
        f'    </w:p>'
        for b in bullets
    )
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
        '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">\n'
        '  <w:body>\n'
        f'{paragraphs}\n'
        '    <w:sectPr>\n'
        '      <w:pgSz w:w="11906" w:h="16838"/>\n'
        '      <w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="708" w:footer="708" w:gutter="0"/>\n'
        '    </w:sectPr>\n'
        '  </w:body>\n'
        '</w:document>\n'
    )


def write_and_validate(docx_path: Path, bullets: list[str]) -> None:
    """Write deterministic .docx archive and validate ZIP + XML integrity."""
    parts = {
        '[Content_Types].xml': CONTENT_TYPES_XML,
        '_rels/.rels': ROOT_RELS_XML,
        'word/_rels/document.xml.rels': DOC_RELS_XML,
        'word/styles.xml': STYLES_XML,
        'word/numbering.xml': NUMBERING_XML,
        'word/document.xml': build_document_xml(bullets),
    }
    with zipfile.ZipFile(docx_path, 'w', zipfile.ZIP_DEFLATED) as zf:
        for name, content in parts.items():
            info = zipfile.ZipInfo(name, date_time=ZIP_TIME)
            info.compress_type = zipfile.ZIP_DEFLATED
            zf.writestr(info, content.encode('utf-8'))

    with zipfile.ZipFile(docx_path, 'r') as zf:
        bad = zf.testzip()
        if bad is not None:
            raise ValueError(f'Corrupt zip entry in {docx_path}: {bad}')
        for name in zf.namelist():
            if name.endswith(('.xml', '.rels')):
                ET.fromstring(zf.read(name))
        doc_root = ET.fromstring(zf.read('word/document.xml'))
        ns = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
        extracted = [''.join(t.text or '' for t in p.findall('.//w:t', ns)) for p in doc_root.findall('.//w:body/w:p', ns)]
        if extracted != bullets:
            raise ValueError(f'Extracted bullets mismatch: {extracted!r} != {bullets!r}')


def main() -> None:
    bullets = read_bullets(MD_PATH)
    write_and_validate(DOCX_PATH, bullets)
    print(f'Generated {DOCX_PATH.name}: {DOCX_PATH.stat().st_size} bytes, {len(bullets)} bullets (max {max(len(b) for b in bullets)}/85 chars), XML validated.')


if __name__ == '__main__':
    main()
