"""Build both submission ZIP packages from the files in paper/ and list their hashes.

Usage (from the repository root):
    python paper/reference_update/build_zips.py           builds both archives and the hash list
    python paper/reference_update/build_zips.py --check   compares what is on disk, writes nothing

A build first holds every member against its entry in SUBMISSION_AUDIT_RECEIPT.json and writes
nothing if an entry is missing or differs. It then writes both archives, reads them back and writes
SUBMISSION_PACKAGE_HASHES.json: the size and SHA-256 of each archive, and the size, CRC-32 and
SHA-256 of each member as the archive stores it. With --check, the archives on disk are held
against the sources, the receipt and that hash list, and every difference is printed. The exit
status is 0 if all is well, 1 if not and 2 after a wrong argument.

Member names use forward slashes. Text members (.tex, .bib, .md, .svg) are stored with LF line
endings, all other members byte for byte. Every member gets the same fixed time, file mode and
compression level, so the same sources give the same archive wherever the same zlib packs them.
Another zlib may pack the same members into different bytes. The member hashes are therefore the
stable part.
"""
import hashlib
import io
import json
import sys
import zipfile
from pathlib import Path

PAPER = Path(__file__).resolve().parents[1]
RECEIPT = 'SUBMISSION_AUDIT_RECEIPT.json'
HASH_LIST = 'SUBMISSION_PACKAGE_HASHES.json'
VERIFIER = 'node paper/verify_all_submission_artifacts.mjs'
TEXT = ('.tex', '.bib', '.md', '.svg')
OVERLEAF = ['main.tex', 'references.bib', 'figures/fig1.pdf', 'figures/fig2.pdf']
COMPLETE = OVERLEAF + [
    'manuscript.pdf', 'supplementary_material.pdf',
    'graphical_abstract.pdf', 'graphical_abstract.svg',
    'highlights.pdf', 'highlights.md', 'highlights.docx',
    'vitae.docx', 'vitae.md',
    'declarations_and_credit.pdf', 'declarations_and_credit.md',
    'title_page_EAAI.pdf', 'title_page_EAAI.md', 'title_page_EAAI.docx',
    'cover_letter_EAAI.pdf', 'cover_letter_EAAI.md',
    'cover_letter_JSS.pdf', 'cover_letter_JSS.md',
]
PACKAGES = [('SCI_Submission_Overleaf_Package.zip', OVERLEAF),
            ('SCI_Submission_Complete_Package.zip', COMPLETE)]
NOTE = ('Written by paper/reference_update/build_zips.py. The SHA-256 of a member is that of the '
        'file as stored in the archive, text members with LF line endings, and equals the entry of '
        f'the same file in {RECEIPT}. The SHA-256 of an archive is that of the ZIP file as built, '
        'and another build of zlib may pack the same members into different bytes.')
# Each of these errors means that a JSON file is missing, is not JSON or has an unexpected shape.
UNREADABLE = (OSError, ValueError, LookupError, TypeError)


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def source(member):
    """Returns a member as the archives store it: text with LF line endings, the rest unchanged."""
    data = (PAPER / member).read_bytes()
    return data.replace(b'\r\n', b'\n') if member.endswith(TEXT) else data


def read_receipt():
    """Returns the receipt as {file: (bytes, SHA-256)}, or stops if it cannot be read."""
    try:
        deliverables = json.loads((PAPER / RECEIPT).read_text(encoding='utf-8'))['deliverables']
        return {entry['file']: (entry['bytes'], entry['sha256']) for entry in deliverables}
    except UNREADABLE as error:
        sys.exit(f'paper/{RECEIPT}: cannot be read ({error!r}). Run `{VERIFIER}` first.')


def write_archive(name, members, sources):
    """Writes one archive; every member gets the same time, system, file mode and level."""
    with zipfile.ZipFile(PAPER / name, 'w') as archive:
        for member in members:
            info = zipfile.ZipInfo(member, date_time=(1980, 1, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            info.create_system = 3  # This means Unix; the default differs between platforms.
            info.external_attr = 0o100644 << 16  # This is a regular file with mode rw-r--r--.
            archive.writestr(info, sources[member], compresslevel=6)


def read_back(name, members, sources, receipt, problems):
    """Reads one archive back and returns its hash list entry; what is wrong goes to problems."""
    try:
        packed = (PAPER / name).read_bytes()
        with zipfile.ZipFile(io.BytesIO(packed)) as archive:
            damaged = archive.testzip()
            if damaged:
                raise zipfile.BadZipFile(f'{damaged} fails the CRC-32 test')
            # The name exactly as stored is orig_filename; filename may have other separators.
            stored = [(info.orig_filename, info.CRC, archive.read(info))
                      for info in archive.infolist()]
    except Exception as error:  # A damaged archive fails in many ways, and each one is a finding.
        problems.append(f'{name}: is missing or damaged ({error!r})')
        return None
    names = [member for member, crc, data in stored]
    if names != members:
        problems.append(f'{name}: holds the members {names}, expected {members}')
    entry = {'file': name, 'bytes': len(packed), 'sha256': sha256(packed), 'members': []}
    for member, crc, data in stored:
        if data != sources.get(member):
            problems.append(f'{name}: {member}: differs from paper/{member}')
        if (len(data), sha256(data)) != receipt.get(member):
            problems.append(f'{name}: {member}: has no entry in {RECEIPT} or differs from it')
        entry['members'].append({'name': member, 'bytes': len(data), 'crc32': f'{crc:08x}',
                                 'sha256': sha256(data)})
    return entry


def rows(packages):
    """Flattens the packages of a hash list into {label: value}, one row for each recorded value."""
    table = {}
    for package in packages:
        name = package['file']
        table[f'{name}: bytes'], table[f'{name}: sha256'] = package['bytes'], package['sha256']
        for member in package['members']:
            for field in ('bytes', 'crc32', 'sha256'):
                table[f"{name}: {member['name']}: {field}"] = member[field]
    return table


def against_hash_list(packages):
    """Lists every value computed from the archives that the hash list on disk gives otherwise."""
    try:
        listed = json.loads((PAPER / HASH_LIST).read_text(encoding='utf-8'))['packages']
        recorded = rows(listed)
    except UNREADABLE as error:
        return [f'paper/{HASH_LIST}: cannot be read ({error!r})']
    problems = [f'{row}: the archive gives {value}, {HASH_LIST} says {recorded.get(row, "nothing")}'
                for row, value in rows(packages).items() if value != recorded.get(row)]
    # Once every archive is read and no row differs, anything more in the list is still a finding.
    if not problems and len(packages) == len(PACKAGES) and listed != packages:
        problems.append(f'paper/{HASH_LIST}: is not the list that a build would write')
    return problems


def main(arguments):
    if arguments not in ([], ['--check']):
        print('usage: python paper/reference_update/build_zips.py [--check]', file=sys.stderr)
        return 2
    building = not arguments
    receipt = read_receipt()
    sources = {member: source(member) for member in COMPLETE}
    problems = []
    if building:
        # Nothing is written unless every source is the file that the receipt records.
        problems += [f'paper/{member}: has no entry in {RECEIPT} or differs from it'
                     for member, data in sources.items()
                     if (len(data), sha256(data)) != receipt.get(member)]
        if problems:
            sys.exit('\n'.join(problems + [f'Nothing was written. Run `{VERIFIER}` first.']))
        for name, members in PACKAGES:
            write_archive(name, members, sources)
    packages = [read_back(name, members, sources, receipt, problems) for name, members in PACKAGES]
    if not building:
        problems += against_hash_list([entry for entry in packages if entry])
    if problems:
        sys.exit('\n'.join(problems))
    ending = '' if building else f'; agrees with the sources, {RECEIPT} and {HASH_LIST}'
    for entry in packages:
        print(f"{entry['file']}: {len(entry['members'])} entries, {entry['bytes']} bytes,",
              f"SHA-256 {entry['sha256']}{ending}")
    if building:
        text = json.dumps({'note': NOTE, 'packages': packages}, indent=2) + '\n'
        (PAPER / HASH_LIST).write_bytes(text.encode('utf-8'))
        print(f'Wrote paper/{HASH_LIST}: the hashes of both archives and of every member.')
    return 0


if __name__ == '__main__':
    try:
        sys.exit(main(sys.argv[1:]))
    except OSError as error:
        sys.exit(f'A file cannot be read or written: {error}')
