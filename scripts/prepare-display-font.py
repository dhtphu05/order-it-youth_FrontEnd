"""Optional authoring step; requires fonttools==4.68.0 and brotli==1.2.1.

Usage: python scripts/prepare-display-font.py /path/to/Lora-Italic[wght].ttf
The primary source and license are documented in docs/showcase.md.
"""
import sys
from hashlib import sha256
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont

source = Path(sys.argv[1])
assert sha256(source.read_bytes()).hexdigest() == '22d8d8854b53807aa664ca34f2031a9ed57a1d0dea296b8b96cdd3aad937a2b3', 'Unexpected upstream source; review changes before updating the pinned font.'
font = TTFont(source)
original = set(font.getBestCmap())
# Keep every original character except Cyrillic; Latin, Vietnamese, combining
# marks, currencies, fractions and punctuation remain intact.
cyrillic_ranges = [(0x0400, 0x052F), (0x1C80, 0x1C8F), (0x2DE0, 0x2DFF), (0xA640, 0xA69F)]
cyrillic = set().union(*(range(first, last + 1) for first, last in cyrillic_ranges))
options = subset.Options()
options.flavor = 'woff2'
options.layout_features = ['*']
options.name_IDs = ['*']
options.name_languages = ['*']
options.name_legacy = True
subsetter = subset.Subsetter(options=options)
subsetter.populate(unicodes=original - cyrillic)
subsetter.subset(font)
# Lora is a Reserved Font Name. Name this modified derivative Recap Display;
# preserve the original authors, trademark, copyright and OFL records.
renamed = {1: 'Recap Display', 3: '3.008;RECAP;RecapDisplay-Italic', 4: 'Recap Display Italic', 6: 'RecapDisplay-Italic', 16: 'Recap Display', 21: 'Recap Display', 25: 'RecapDisplayItalic'}
for record in font['name'].names:
    if record.nameID in renamed:
        record.string = renamed[record.nameID].encode(record.getEncoding())
font.flavor = 'woff2'
output = Path(__file__).resolve().parent.parent / 'public/fonts/lora-italic.woff2'
font.save(output)
assert set(font.getBestCmap()) == original - cyrillic
print(f'{output.name}: {output.stat().st_size} bytes, {len(font.getBestCmap())} characters; Recap Display italic 400–700')
