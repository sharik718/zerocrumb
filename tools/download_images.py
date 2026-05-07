import urllib.request
import os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
ASSETS = os.path.join(ROOT, 'assets')
os.makedirs(ASSETS, exist_ok=True)

urls = [
    'https://source.unsplash.com/1200x800/?community,food,donation',
    'https://source.unsplash.com/1200x800/?restaurant,food,waste',
    'https://source.unsplash.com/1200x800/?volunteer,community',
    'https://source.unsplash.com/1200x800/?marketplace,food',
]

for i, url in enumerate(urls, start=1):
    out = os.path.join(ASSETS, f'img{i}.jpg')
    try:
        print(f'Downloading {url} -> {out}')
        urllib.request.urlretrieve(url, out)
    except Exception as e:
        print(f'Failed to download {url}: {e}')
print('Done')
