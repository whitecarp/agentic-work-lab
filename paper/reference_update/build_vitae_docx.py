"""Build editable Word Author Biography (paper/vitae.docx) from paper/vitae.md.

Stdlib-only generator producing a minimal, validated OOXML .docx containing only
the <= 100-word author biography paragraph for The Journal of Systems and Software.

Usage (from the repository root): python paper/reference_update/build_vitae_docx.py
"""
from pathlib import Path
import re
import xml.etree.ElementTree as ET
from xml.sax.saxutils import escape
import zipfile

PAPER_DIR = Path(__file__).resolve().parents[1]
MD_PATH = PAPER_DIR / 'vitae.md'
DOCX_PATH = PAPER_DIR / 'vitae.docx'
ZIP_TIME = (2026, 12, 12, 0, 0, 0)
VITAE_WORD_LIMIT = 100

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


def read_bio_paragraph(md_path: Path) -> str:
    """Extract plain biography text from vitae.md and check the 100-word limit."""
    raw = md_path.read_text(encoding='utf-8').replace('\r\n', '\n')
    lines = [line.strip() for line in raw.split('\n') if line.strip() and not line.lstrip().startswith('#')]
    if len(lines) != 1:
        raise ValueError(f'Expected 1 bio paragraph in {md_path}; found {len(lines)}')
    plain = re.sub(r'\*\*([^*]+)\*\*', r'\1', lines[0])
    plain = re.sub(r'\*([^*]+)\*', r'\1', plain)
    words = len(plain.split())
    if words > VITAE_WORD_LIMIT:
        raise ValueError(f'Vitae exceeds {VITAE_WORD_LIMIT} words ({words}): {plain}')
    return plain


def build_document_xml(bio_text: str) -> str:
    """Render clean OOXML document containing only the biography paragraph."""
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
        '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">\n'
        '  <w:body>\n'
        '    <w:p>\n'
        f'      <w:r><w:t xml:space="preserve">{escape(bio_text)}</w:t></w:r>\n'
        '    </w:p>\n'
        '    <w:sectPr>\n'
        '      <w:pgSz w:w="11906" w:h="16838"/>\n'
        '      <w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="708" w:footer="708" w:gutter="0"/>\n'
        '    </w:sectPr>\n'
        '  </w:body>\n'
        '</w:document>\n'
    )


def write_and_validate(docx_path: Path, bio_text: str) -> None:
    """Write deterministic .docx archive and validate ZIP + XML integrity."""
    parts = {
        '[Content_Types].xml': CONTENT_TYPES_XML,
        '_rels/.rels': ROOT_RELS_XML,
        'word/_rels/document.xml.rels': DOC_RELS_XML,
        'word/styles.xml': STYLES_XML,
        'word/document.xml': build_document_xml(bio_text),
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
        if extracted != [bio_text]:
            raise ValueError(f'Extracted vitae mismatch: {extracted!r} != {[bio_text]!r}')


def main() -> None:
    bio_text = read_bio_paragraph(MD_PATH)
    write_and_validate(DOCX_PATH, bio_text)
    print(f'Generated {DOCX_PATH.name}: {DOCX_PATH.stat().st_size} bytes, {len(bio_text.split())} words (limit {VITAE_WORD_LIMIT}), XML validated.')


if __name__ == '__main__':
    main()
