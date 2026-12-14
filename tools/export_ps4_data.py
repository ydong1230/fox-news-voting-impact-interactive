"""Build the website data from the checked PS3 result files."""
from pathlib import Path
import csv
import json
import shutil

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'results'
OUT = ROOT / 'docs'
OUT.mkdir(exist_ok=True)
(OUT / 'data').mkdir(exist_ok=True)

def source_path(name):
    part = 'c' if name == 'table_iv_comparison.csv' else 'e'
    return SOURCE / part / name

def read_rows(name):
    with source_path(name).open(encoding='utf-8-sig', newline='') as stream:
        return list(csv.DictReader(stream))

def numeric(row):
    return {key: (float(value) if key not in ['omitted_state', 'model'] else value)
            for key, value in row.items()}

models = [numeric(row) for row in read_rows('table_iv_comparison.csv')]
states = [numeric(row) for row in read_rows('leave_one_state_out.csv')]
weights = [numeric(row) for row in read_rows('weighting_sensitivity.csv')]
names = [
    ('No controls', 'Compare the change in vote share without adjusting for town characteristics.', False, False, 'None'),
    ('Population controls', 'Adjust for Census characteristics in 2000 and their changes since 1990.', True, False, 'None'),
    ('Cable controls', 'Also account for cable-system size and the number of channels.', True, True, 'None'),
    ('Within districts', 'Compare towns within the same congressional district, with Census and cable controls.', True, True, 'Congressional district'),
    ('Within counties', 'Compare towns within the same county, with Census and cable controls.', True, True, 'County'),
]
for model, (name, description, census, cable, geography) in zip(models, names):
    model.update(label=name, description=description, census=census, cable=cable, geography=geography)
assert len(models) == 5 and len(states) == 28 and len(weights) == 2
assert all(row['n'] == 9256 for row in models)
assert len({row['omitted_state'] for row in states}) == 28
assert all(row['ci_low'] < row['estimate'] < row['ci_high'] for row in models + states + weights)
assert sum(row['ci_low'] > 0 for row in states) == 27
payload = {
    'models': models, 'states': states, 'weights': weights,
    'meta': {'paper': 'DellaVigna and Kaplan (2007)', 'sample': 9256,
             'clusters': 2992, 'states': 28, 'baselineColumn': 4,
             'units': 'vote share', 'ci': .95,
             'repository': 'https://github.com/ydong1230/fox-news-and-the-vote-replication'}
}
encoded = json.dumps(payload, ensure_ascii=False, indent=2)
(OUT / 'data/results.json').write_text(encoded + '\n', encoding='utf-8')
(OUT / 'data.js').write_text('window.FOX_DATA = ' + encoded + ';\n', encoding='utf-8')
for name in ['table_iv_comparison.csv', 'leave_one_state_out.csv', 'weighting_sensitivity.csv']:
    shutil.copyfile(source_path(name), OUT / 'data' / name)
print('Exported five main models, 28 state omissions and two weighting specifications.')
