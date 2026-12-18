"""Optional regeneration with network access. From the repository root run python docs/phase5/map.py.
Requires curl on PATH. TIGERweb returns current features, which may change.
"""
import json
import subprocess
import urllib.parse
from pathlib import Path

def project(point):
    lon, lat = point
    return (round((lon + 119.68) * 900 / 1.45), round((46.46 - lat) * 890))

def path(line):
    pts = [project(p) for p in line]
    return "M"+" ".join(f"{x},{y}" for i,(x,y) in enumerate(pts) if i==0 or (x,y)!=pts[i-1])

svg = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 580">',
       '<title>Selected Columbia basin waterways · US Census Bureau TIGERweb Hydro</title>',
       '<g stroke="#387685" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">']
for layer in [0,1]:
    params=dict(geometry='-119.68,45.78,-118.27,46.47',geometryType='esriGeometryEnvelope',inSR=4326,outSR=4326,spatialRel='esriSpatialRelIntersects',outFields='NAME',where="BASENAME IN ('Columbia','Snake','Walla Walla','Yakima','McNary','Umatilla','Touchet','Mill','Wallula','Lake Wallula','Sacajawea','Sacagawea','Ice Harbor')",maxAllowableOffset='0.0007',geometryPrecision=4,f='geojson')
    endpoint=f'https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/Hydro/MapServer/{layer}/query?'
    data=json.loads(subprocess.check_output(['curl','-fsSL',endpoint+urllib.parse.urlencode(params)]))
    assert not data.get("exceededTransferLimit")
    for feature in data['features']:
        if feature['properties']['NAME'] in ('Columbia Cnl','Umatilla Drn'):
            continue
        g=feature['geometry']
        if layer:
            assert g['type']=='Polygon'
            svg.append('<path fill="#5895a1" fill-rule="evenodd" d="' + ''.join(path(r)+'Z' for r in g['coordinates'])+'"/>')
        else:
            assert g['type']=='LineString'
            svg.append('<path fill="none" d="'+path(g['coordinates'])+'"/>')
svg.append('</g></svg>')
Path('assets/basin.svg').write_text('\n'.join(svg)+'\n', encoding='utf8')
