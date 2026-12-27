"""Recover the FOR02 path accepted by the challenge platform.
The accepted flag uses Windows separators and omits both the drive letter and
the leading root separator. Acceptance was reported by the user.
Requires: pip install dissect.evidence dissect.ntfs

Usage: python solve_for2.py "F:\\CSCV\\CHUNG KHẢO\\for2\\raw.E01"
The evidence is opened read-only. No deleted executable is executed.
"""
import argparse
import csv
import json
import pathlib
import struct
import sys

from dissect.evidence.ewf.ewf import EWF
from dissect.ntfs import NTFS
from dissect.ntfs.util import segment_reference


def solve(image):
    ewf = EWF(pathlib.Path(image))
    ntfs = NTFS(ewf.open())
    records = []
    for rec in ntfs.usnjrnl.records():
        ref, parent = rec.FileReferenceNumber, rec.ParentFileReferenceNumber
        records.append({
            'offset': rec.offset,
            'file_id': segment_reference(ref),
            'seq': ref.SequenceNumber,
            'parent_id': segment_reference(parent),
            'parent_seq': parent.SequenceNumber,
            'time_utc': str(rec.timestamp),
            'reason': hex(int(rec.Reason)),
            'name': rec.filename,
        })

    # Select the historical creation, before MFT record 130 was reused.
    target = next(r for r in records
                  if r['name'] == 'playlist_balladsong.txt'
                  and int(r['reason'], 16) & 0x100)
    historical = {(r['file_id'], r['seq']): r for r in records
                  if r['offset'] <= target['offset']}
    root = ntfs.mft.get(5)
    root_ref = (5, root.header.SequenceNumber)
    chain, ref, seen = [], (target['file_id'], target['seq']), set()
    while ref != root_ref:
        if ref in seen:
            raise ValueError('Cyclic historical directory references')
        seen.add(ref)
        rec = historical[ref]
        chain.append(rec)
        ref = rec['parent_id'], rec['parent_seq']
    chain.reverse()

    # Two surviving $I recycle-bin entries preserve their original E: paths.
    origins = []
    for record_number in (117, 124):
        raw = ntfs.mft.get(record_number).open().read()
        assert struct.unpack_from('<Q', raw)[0] == 2
        chars = struct.unpack_from('<I', raw, 24)[0]
        origins.append(raw[28:28 + chars * 2].decode('utf-16-le').rstrip('\0'))
    drives = {p[:2] for p in origins}
    assert len(drives) == 1 and all(p[1:3] == ':\\' for p in origins), origins
    observed_drive = drives.pop()
    flag_path = '\\'.join(r['name'] for r in chain)
    result = {'status': 'accepted_by_challenge_platform_as_reported_by_user',
              'flag': 'CSCV2026{' + flag_path + '}', 'path': flag_path,
              'observed_drive_letter': observed_drive,
              'journal_record_count': len(records), 'chain': chain,
              'recycle_original_paths': origins}
    return result, records


if __name__ == '__main__':
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8')
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('image')
    parser.add_argument('--evidence-dir', type=pathlib.Path)
    args = parser.parse_args()
    result, records = solve(args.image)
    print(json.dumps(result, ensure_ascii=False, indent=2))
    if args.evidence_dir:
        args.evidence_dir.mkdir(parents=True, exist_ok=True)
        (args.evidence_dir / 'result.json').write_text(
            json.dumps(result, ensure_ascii=False, indent=2), encoding='utf-8')
        for filename, rows in (
            ('usn-journal.csv', records),
            ('target-usn-evidence.csv', [r for r in records if 125 <= r['file_id'] <= 130]),
        ):
            with (args.evidence_dir / filename).open('w', encoding='utf-8-sig', newline='') as fh:
                writer = csv.DictWriter(fh, fieldnames=list(rows[0]))
                writer.writeheader()
                writer.writerows(rows)
