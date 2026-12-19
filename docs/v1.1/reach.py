"""Optional base geography refresh. Run at repository root with Python 3 and curl."""
import json
import subprocess
import urllib.parse
from pathlib import Path

query = dict(geometry="-120.06,46.30,-119.16,46.84",
             geometryType="esriGeometryEnvelope", inSR=4326, outSR=4326,
             spatialRel="esriSpatialRelIntersects", outFields="NAME",
             where="BASENAME IN ('Columbia','Priest Rapids','Wanapum')",
             maxAllowableOffset="0.00045", geometryPrecision=5, f="geojson")
url = "https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/Hydro/MapServer/1/query?"
data = json.loads(subprocess.check_output(["curl","-fsSL",url+urllib.parse.urlencode(query)]))
assert data["features"] and not data.get("exceededTransferLimit")

def path(ring):
    pts = [(round((lon+120.06)*1000),round((46.84-lat)*1450)) for lon,lat in ring]
    return "M"+" ".join(f"{x},{y}" for i,(x,y) in enumerate(pts) if not i or (x,y)!=pts[i-1])+"Z"

svg = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 783">',
       '<title>Columbia River · U.S. Census Bureau TIGERweb Hydro</title>',
       '<g fill="#508996" stroke="#356a76" stroke-width="2.5" stroke-linejoin="round" fill-rule="evenodd">']
for f in data["features"]:
    g = f["geometry"]
    assert g["type"] == "Polygon"
    svg.append('<path d="'+''.join(path(ring) for ring in g["coordinates"])+'"/>')
svg.append('</g></svg>')
Path("assets/reach.svg").write_text("\n".join(svg)+"\n", encoding="utf8")
