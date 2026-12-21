# CC0 varlıkları indirir (Poly Haven, ambientCG). Kullanım: python3 tools/indir.py <klasör>   sonra: node tools/paketle.mjs <klasör>
import json,os,sys,subprocess,urllib.request,concurrent.futures as cf
os.makedirs(sys.argv[1],exist_ok=True); os.chdir(sys.argv[1]); UA={'User-Agent':'asset-fetch/1.0'}
def get(u,p):
    if os.path.exists(p) and os.path.getsize(p)>0: return
    os.makedirs(os.path.dirname(p),exist_ok=True); subprocess.run(['curl','-sfL','-m','240','-A','asset-fetch/1.0',u,'-o',p],check=True)
def api(s): return json.load(urllib.request.urlopen(urllib.request.Request('https://api.polyhaven.com/files/'+s,headers=UA),timeout=40))
def tex(s):
    d=api(s)
    for m in ('Diffuse','nor_gl'):
        if m in d: get(d[m]['1k']['jpg']['url'],f'ph/{s}/{m}.jpg')
def model(s):
    d=api(s); g=d['gltf']['1k']['gltf']; get(g['url'],f'm/{s}/{s}.gltf')
    for k,v in g['include'].items(): get(v['url'],f'm/{s}/{k}')
    for k in d:
        if 'alpha' in k.lower(): f=d[k]['1k']; e='png' if 'png' in f else 'jpg'; get(f[e]['url'],f'm/{s}/alpha_{k}.{e}')
def acg(s):
    z=f'acg/{s}/{s}.zip'; get(f"https://ambientcg.com/get?file={s}_{'1K-PNG' if s.startswith(('LeafSet','Foliage')) else '1K-JPG'}.zip",z); subprocess.run(['unzip','-qo',f'{s}.zip'],cwd=f'acg/{s}',check=True)
jobs=[(tex,s) for s in 'oak_veneer_02 european_walnut_veneer_04 teak_veneer white_stucco beige_wall_001 curly_teddy_natural rough_linen fabric_leather_02 stone_wall clean_asphalt bark_willow'.split()]
jobs+=[(model,s) for s in 'modern_arm_chair_01 mid_century_lounge_chair modern_wooden_cabinet potted_plant_02 potted_plant_04 pachira_aquatica_01 calathea_orbifolia_01 anthurium_botany_01 ceramic_vase_01 ceramic_vase_02 ceramic_vase_04 brass_vase_02 throw_pillows_01 wicker_basket_01 wooden_bowl_02 wooden_cutting_board food_pears_asian_01 fern_02 shrub_04 desk_lamp_arm_01 standing_picture_frame_01 rubber_duck_toy'.split()]
jobs+=[(acg,s) for s in 'Travertine009 Marble014 Marble024 RoofingTiles013A Fabric061 Carpet014 Fabric045 Grass004 Ground037 Gravel041 Concrete031 LeafSet009 Foliage001'.split()]
with cf.ThreadPoolExecutor(6) as ex: list(ex.map(lambda j:j[0](j[1]),jobs))
