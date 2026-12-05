"""Create initial content without overwriting existing documents.
Set GOOGLE_OAUTH_ACCESS_TOKEN from an authorized local credential provider.
Never commit credentials. Run from repository root.
"""
import json, os, urllib.request
from pathlib import Path
PROJECT = 'plays-d9e4f'
ROOT = f'projects/{PROJECT}/databases/(default)/documents'
def value(v):
    if isinstance(v, bool): return {'booleanValue': v}
    if isinstance(v, int): return {'integerValue': str(v)}
    return {'stringValue': v}
def seed(token):
    documents = json.loads(Path('firestore.seed.json').read_text())
    writes = [{'update': {'name': f"{ROOT}/{d['collection']}/{d['id']}",
               'fields': {k: value(v) for k,v in d['data'].items()}},
               'currentDocument': {'exists': False}} for d in documents]
    req = urllib.request.Request('https://firestore.googleapis.com/v1/'+ROOT+':commit',
       data=json.dumps({'writes':writes}).encode(),
       headers={'Authorization':'Bearer '+token, 'Content-Type':'application/json'})
    with urllib.request.urlopen(req) as r:
        result=json.load(r)
    print('Created',len(result['writeResults']),'documents')
if __name__ == '__main__': seed(os.environ['GOOGLE_OAUTH_ACCESS_TOKEN'])
