"""Update the verified WACV entry, preserving the last snapshot on failure."""
from datetime import datetime
from pathlib import Path
from urllib.parse import parse_qs, urlsplit
from urllib.request import urlopen
from zoneinfo import ZoneInfo
import re
from bs4 import BeautifulSoup

PROFILE = 'https://scholar.google.com/citations?user=VYQzVrIAAAAJ&hl=ko'
PAPER = 'VYQzVrIAAAAJ:u5HHmVD_uO8C'
TITLE = 'enhancing visual classification using comparative descriptors'
INDEX = Path(__file__).resolve().parents[1] / 'index.html'

def extract(data):
    for row in BeautifulSoup(data, 'html.parser').select('tr.gsc_a_tr'):
        link = row.select_one('a.gsc_a_at')
        if not link or parse_qs(urlsplit(link['href']).query).get('citation_for_view') != [PAPER]:
            continue
        count = row.select_one('a.gsc_a_ac')
        if (link.get_text(strip=True).casefold() == TITLE and count
                and 'gsc_a_acm' not in count.get('class', [])
                and re.fullmatch('[0-9]+', count.get_text(strip=True))):
            return int(count.get_text(strip=True))
    raise ValueError('No verified citation count. Keeping existing data.')

def refresh(data):
    count = extract(data)
    today = datetime.now(ZoneInfo('Asia/Seoul')).date().isoformat()
    source = INDEX.read_text()
    updated, matches = re.subn(r'<!--citation-->.*?<!--/citation-->',
        f'<!--citation--><a class="cited" href="https://scholar.google.com/citations?view_op=view_citation&amp;user=VYQzVrIAAAAJ&amp;citation_for_view={PAPER}"'+
        ('' if count else ' hidden')+f'>Cited by {count}</a><!--/citation-->',source)
    updated, dates = re.subn(r'<time id="checked" hidden>.*?</time>',f'<time id="checked" hidden>{today}</time>',updated)
    if matches != 1 or dates != 1:
        raise ValueError('Unexpected markup')
    tmp = INDEX.with_suffix('.tmp')
    tmp.write_text(updated)
    tmp.replace(INDEX)

if __name__ == '__main__':
    with urlopen(PROFILE, timeout=20) as response:
        refresh(response.read())
