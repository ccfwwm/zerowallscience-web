"""Reproduce both plots from the independent GEO expression matrix in the research film."""
from pathlib import Path
import json, hashlib
import numpy as np
import pandas as pd

root = Path('artifacts/research8')
(root / 'assets').mkdir(parents=True, exist_ok=True)
source = root / 'work/GSE125184.csv.gz'
assert hashlib.sha256(source.read_bytes()).hexdigest() == "8cc0d7d32860c72d59dc8f0af919cb5a557dec21846d37038f81a2f8db3bb43d"
matrix = pd.read_csv(source, index_col=0).T
assert matrix.shape == (29, 12003)
assert matrix.index.is_unique
assert np.isfinite(matrix.values).all()
samples = [dict(id=s, group=s[3:].rsplit('_R',1)[0], repeat=int(s[-1])) for s in matrix.index]
meta = pd.DataFrame(samples)
meta.to_csv(root/'work/样本分组.csv',index=False)
assert meta['group'].nunique()==9 and len(samples)==29
runs = []
for scale in [False, True]:
    # Both runs use the same rows, source values and centering.
    x = matrix.to_numpy()
    x = x - x.mean(axis=0)
    std = x.std(axis=0)
    x = x[:,std > 1e-10]
    if scale:
        x /= std[std>1e-10]
    u, s, _ = np.linalg.svd(x, full_matrices=False)
    score = u[:,:2] * s[:2]
    # Fix the sign of each axis so re-rendering doesn't mirror it.
    score *= np.sign(score[np.abs(score).argmax(axis=0),range(2)])
    var = np.round(100 * s[:2]**2 / (s**2).sum(),1)
    name = 'pca_' + ('scaled' if scale else 'centered') + '.csv'
    meta.assign(PC1=score[:,0],PC2=score[:,1]).to_csv(root/'work'/name,index=False)
    runs.append(dict(file=name,scale=scale,variance=var.tolist(),points=score.round(6).tolist()))
    print(name, var, x.shape)
data=dict(accession='GSE125184',size=list(matrix.shape),sha256=hashlib.sha256(source.read_bytes()).hexdigest(),samples=samples,runs=runs)
(root/'assets/study.json').write_text(json.dumps(data,indent=2))
print(meta.groupby('group').size().to_dict())
# Cross-check the two plots against the underlying input. No synthetic points.
spread = matrix.std(axis=0, ddof=0)
assert (spread>1e-10).all()
assert not matrix.isna().any().any()
assert [r['variance'] for r in runs]==[[32.0,19.3],[28.6,18.4]]
print(spread.quantile([.25,.50,.75]))
(root/'assets/spread.json').write_text(json.dumps(spread.quantile([.25,.5,.75]).tolist()))
pd.DataFrame([{'scale':r['scale'],'PC1_pct':r['variance'][0],'PC2_pct':r['variance'][1]} for r in runs]).to_csv(root/'work/variance.csv',index=False)
