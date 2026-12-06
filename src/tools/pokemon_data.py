"""Penyimpanan CSV bertahap; tanpa dependensi dan tanpa aturan pertarungan.
Periksa: python3 src/tools/pokemon_data.py
Tambah: python3 src/tools/pokemon_data.py --import-csv src/data/kiriman.csv
"""
import argparse
import csv
import io
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'data' / 'pokemon.csv'
FIELDS = ['#', 'Name', 'Type 1', 'Type 2', 'Total', 'HP', 'Attack', 'Defense', 'Sp. Atk', 'Sp. Def', 'Speed', 'Generation', 'Legendary']
TYPES = set('Normal Fire Water Electric Grass Ice Fighting Poison Ground Flying Psychic Bug Rock Ghost Dragon Dark Steel Fairy'.split())
STATS = FIELDS[5:11]

def read_csv(path):
    with path.open(encoding='utf-8-sig', newline='') as stream:
        reader = csv.DictReader(stream)
        if reader.fieldnames != FIELDS:
            raise ValueError('Header CSV harus sama dengan 13 kolom data awal.')
        rows = list(reader)
    validate(rows)
    return rows

def key(row):
    # Nomor saja tidak unik: semua bentuk dipertahankan dengan nama asli.
    return (int(row['#']), row['Name'])

def validate(rows):
    seen = set()
    for line, row in enumerate(rows, 2):
        if set(row) != set(FIELDS) or any(v is None for v in row.values()):
            raise ValueError(f'Baris {line}: jumlah kolom tidak tepat.')
        for field in ['#', 'Total', *STATS, 'Generation']:
            if not row[field].isascii() or not row[field].isdigit():
                raise ValueError(f'Baris {line}: {field} harus bilangan bulat nonnegatif.')
        if not 1 <= int(row['#']) <= 1025 or int(row['Generation']) < 1:
            raise ValueError(f'Baris {line}: nomor/generasi di luar rentang.')
        if not row['Name'].strip() or row['Name'] != row['Name'].strip():
            raise ValueError(f'Baris {line}: nama kosong atau memiliki spasi tepi.')
        if row['Type 1'] not in TYPES or row['Type 2'] not in TYPES | {''}:
            raise ValueError(f'Baris {line}: tipe tidak dikenal.')
        if row['Legendary'] not in ('True', 'False'):
            raise ValueError(f'Baris {line}: Legendary harus True/False.')
        if int(row['Total']) != sum(int(row[s]) for s in STATS):
            raise ValueError(f'Baris {line}: Total berbeda dari jumlah enam statistik.')
        if key(row) in seen:
            raise ValueError(f'Baris {line}: entri nomor+nama duplikat.')
        seen.add(key(row))

def merge(existing, incoming):
    indexed = {key(row): row for row in existing}
    merged = list(existing)
    for row in incoming:
        previous = indexed.get(key(row))
        if previous is not None:
            if previous != row:
                raise ValueError(f'Konflik data {row["#"]} {row["Name"]}; data lama tidak ditimpa.')
            continue
        indexed[key(row)] = row
        merged.append(row)
    validate(merged)
    return merged

def save(rows):
    buffer = io.StringIO(newline='')
    writer = csv.DictWriter(buffer, fieldnames=FIELDS)
    writer.writeheader()
    writer.writerows(rows)
    temp = DATA.with_suffix('.csv.tmp')
    temp.write_text(buffer.getvalue(), encoding='utf-8', newline='')
    temp.replace(DATA)

def summary(rows):
    numbers = {int(r['#']) for r in rows}
    last_contiguous = 0
    while last_contiguous + 1 in numbers:
        last_contiguous += 1
    return {'entri': len(rows), 'nomor_unik': len(numbers), 'rentang': [min(numbers), max(numbers)] if numbers else [], 'lengkap_berurutan_sampai': last_contiguous, 'sisa_nomor_target': 1025-len(numbers), 'target': 1025}

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--import-csv', type=Path)
    args = parser.parse_args()
    rows = read_csv(DATA)
    if args.import_csv:
        source = args.import_csv.resolve()
        if not source.is_relative_to(ROOT):
            parser.error('Simpan kiriman di bawah src/ terlebih dahulu.')
        rows = merge(rows, read_csv(source))
        save(rows)
    print(json.dumps(summary(rows), ensure_ascii=False, indent=2))

if __name__ == '__main__':
    try:
        main()
    except (ValueError, OSError) as error:
        raise SystemExit(str(error))
