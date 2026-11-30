from playwright.sync_api import sync_playwright
from pathlib import Path
import os
import sys
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),headless=True,args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 page=b.new_page(viewport={'width':1440,'height':900},device_scale_factor=1)
 errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
 source=sys.argv[1] if len(sys.argv)>1 else 'dist/preview.html'
 if source.startswith(('https://','http://')): page.goto(source,wait_until='load',timeout=30000)
 else: page.set_content(Path(source).read_text())
 page.wait_for_function('window.AIRPORT_APP !== undefined',timeout=15000);page.wait_for_timeout(450)
 assert page.locator('#standCount').inner_text()=='120';assert page.locator('#error').is_hidden();assert page.locator('#time').inner_text()!='--:--:--'
 assert page.locator('#cityMap').is_visible()
 assert page.evaluate('AIRPORT_APP.quality')=='ultra'
 assert page.locator('#quality-ultra').get_attribute('aria-pressed')=='true'
 dimensions=page.evaluate("()=>[document.getElementById('scene').width,document.getElementById('overlay').width,AIRPORT_APP.camera.x,AIRPORT_APP.camera.scale,AIRPORT_OPS.flights.length]")
 for mode,ratio in [('balanced',.85),('performance',.65)]:
  page.locator('#quality-'+mode).click()
  assert page.evaluate('AIRPORT_APP.quality')==mode
  assert page.locator('#quality-'+mode).get_attribute('aria-pressed')=='true'
  assert page.evaluate('AIRPORT_APP.renderRatio')==ratio
  new=page.evaluate("()=>[document.getElementById('scene').width,document.getElementById('overlay').width,AIRPORT_APP.camera.x,AIRPORT_APP.camera.scale,AIRPORT_OPS.flights.length]")
  assert abs(new[0]-dimensions[0]*ratio)<=1
  assert new[1:]==dimensions[1:]
  page.wait_for_timeout(200)
 page.locator('#quality-ultra').click()
 assert page.evaluate('AIRPORT_APP.quality')=='ultra'
 assert page.evaluate("document.getElementById('scene').width")==dimensions[0]
 assert not errors,errors
 assert page.evaluate("""()=>{const a=AIRPORT_APP,c=document.getElementById('scene'),p=a.project(3900,0),q=a.project(-3100,0);return p[0]>0&&p[0]<c.clientWidth&&q[0]>0&&q[0]<c.clientWidth}""")
 if os.environ.get('SCREENSHOT_DIR'): page.screenshot(path=str(Path(os.environ['SCREENSHOT_DIR'])/'airport-overview.png'))
 before=page.evaluate('AIRPORT_APP.camera.scale');page.locator('#plus').click();page.wait_for_timeout(200);assert page.evaluate('AIRPORT_APP.camera.scale')>before
 page.locator('#tilt').click();assert page.evaluate('AIRPORT_APP.camera.angle')>0
 page.locator('#top').click();assert page.evaluate('AIRPORT_APP.camera.angle')==0
 page.locator('[data-target=T1]').click();page.wait_for_timeout(150)
 xy=page.evaluate('AIRPORT_APP.project(AIRPORT_APP.world.stands[6].x,AIRPORT_APP.world.stands[6].z)'); rect=page.locator('#scene').bounding_box();page.evaluate('([x,y])=>AIRPORT_APP.select(x,y,false)',xy);assert page.locator('#detailTitle').inner_text()=='Stand A07'
 page.locator('#tilt').click();page.wait_for_timeout(200);
 if os.environ.get('SCREENSHOT_DIR'): page.screenshot(path=str(Path(os.environ['SCREENSHOT_DIR'])/'airport-detail.png'))
 page.locator('#reset').click();assert page.evaluate('AIRPORT_APP.camera.x')==790
 clock=page.locator('#time').inner_text();page.wait_for_timeout(1100);assert page.locator('#time').inner_text()!=clock
 assert not errors,errors
 assert int(page.locator('#dailyCount').inner_text())>=750
 assert page.locator('#flightBoard .board-row').count()==14
 page.locator('#departures').click();assert 'TO' in page.locator('.board-header').inner_text()
 page.locator('#arrivals').click();assert 'FROM' in page.locator('.board-header').inner_text()
 page.locator('#flightBoard .board-row').first.click();assert page.locator('#flightDetails').is_visible()
 assert 'Ground speed' in page.locator('#flightDetails').inner_text()
 page.evaluate("()=>{const a=AIRPORT_APP.operations;const p=a.active(a.localSeconds()).find(p=>p.state==='At gate')||a.active(a.localSeconds())[0];if(p)AIRPORT_APP.selectFlight(p.f,'arr',true)}")
 assert page.locator('#flightDetails').is_visible()
 assert page.locator('#followFlight').inner_text()=='Stop following'
 page.evaluate("window.__followControl=document.getElementById('followFlight')")
 page.wait_for_timeout(1200)
 assert page.evaluate("window.__followControl===document.getElementById('followFlight')")
 page.locator('#followFlight').click();assert page.locator('#followFlight').inner_text()=='Follow aircraft'
 page.locator('#reset').click();assert page.locator('#flightDetails').is_hidden()
 assert not errors,errors
 assert int(page.locator('#vehicleCount').inner_text())>=0
 assert int(page.locator('#serviceCount').inner_text())>=0
 assert page.evaluate('AIRPORT_APP.ground.shuttles.length')==220
 assert page.evaluate('AIRPORT_APP.ground.jobs.length')>4000
 assert int(page.locator('#busCount').inner_text())>=0
 page.locator('#groundToggle').click()
 assert page.locator('#groundToggle').get_attribute('aria-pressed')=='false'
 page.locator('#groundToggle').click()
 assert page.locator('#groundToggle').get_attribute('aria-pressed')=='true'
 page.evaluate("()=>{const a=AIRPORT_APP.operations,g=AIRPORT_APP.ground,t=a.localSeconds();const s=g.activeStands(t);if(s.length)AIRPORT_APP.selectFlight(s[0].p.f,'arr',true)}")
 if page.locator('#flightDetails').is_visible():
  assert page.locator('.turnaround').is_visible()
  assert page.locator('.ground-task').count()>0
  if os.environ.get('SCREENSHOT_DIR'): page.screenshot(path=str(Path(os.environ['SCREENSHOT_DIR'])/'airport-turnaround.png'))
 assert page.evaluate("()=>{const a=AIRPORT_APP.operations,g=AIRPORT_APP.ground;const f=a.flights.find(x=>x.stand.kind==='contact');return AIRPORT_GROUND_VIEW.taskHtml(f,f.on+120).includes('LIVE TURNAROUND')}")
 page.evaluate("()=>{const a=AIRPORT_APP.operations,g=AIRPORT_APP.ground,t=a.localSeconds(),v=g.vehicles(t)[0]||g.parking.values().next().value;AIRPORT_FLIGHT_VIEW.clear();AIRPORT_GROUND_VIEW.select(v,t)}")
 assert page.locator('#groundVehicleDetails').is_visible()
 assert 'Assigned stand' in page.locator('#groundVehicleDetails').inner_text()
 page.locator('#reset').click()
 assert page.locator('#groundVehicleDetails').is_hidden()
 assert not errors,errors
 assert page.locator('#cameraMode option').count()==10
 page.locator('#cameraMode').select_option('north')
 assert page.evaluate('AIRPORT_APP.camera.z')==-1200
 page.locator('#lightMode').select_option('night')
 assert page.evaluate('AIRPORT_APP.observatory.light.dark')==1
 assert 'Night preview' in page.locator('#lightStatus').inner_text()
 assert page.locator('#scene').evaluate('(e)=>getComputedStyle(e).filter')=='none'
 page.locator('#lightMode').select_option('day')
 assert page.evaluate('AIRPORT_APP.observatory.light.daylight')==1
 page.locator('#cameraMode').select_option('west')
 page.wait_for_timeout(800)
 luminance="()=>{const c=document.getElementById('scene'),gl=c.getContext('webgl'),p=new Uint8Array(4);let sum=0;for(let i=1;i<=5;i++)for(let j=1;j<=5;j++){gl.readPixels(Math.floor(c.width*i/6),Math.floor(c.height*j/6),1,1,gl.RGBA,gl.UNSIGNED_BYTE,p);sum+=(p[0]+p[1]+p[2])/3}return sum/25}"
 day_luma=page.evaluate(luminance)
 if os.environ.get('SCREENSHOT_DIR'): page.screenshot(path=str(Path(os.environ['SCREENSHOT_DIR'])/'airport-day.png'))
 page.locator('#lightMode').select_option('night')
 page.wait_for_timeout(800)
 assert 0<page.evaluate(luminance)<day_luma*.95,(day_luma,page.evaluate(luminance))
 if os.environ.get('SCREENSHOT_DIR'): page.screenshot(path=str(Path(os.environ['SCREENSHOT_DIR'])/'airport-night.png'))
 page.locator('#lightMode').select_option('auto')
 page.locator('#flightSearch').fill('A380')
 assert page.locator('#searchResults .search-result').count()>0
 page.locator('#searchResults .search-result').first.click()
 assert page.locator('#flightDetails').is_visible()
 assert 'A380' in page.locator('#detailText').inner_text()
 assert page.locator('#todayRoutes').inner_text()=='171'
 assert page.locator('#todayAirlines').inner_text()=='47'
 assert page.evaluate("""()=>{const O=AIRPORT_OPS,A=AIRPORT_AIRFRAMES,V=AIRPORT_VISUAL,c=document.createElement('canvas');c.width=260;c.height=260;const ctx=c.getContext('2d');for(const type of Object.keys(O.types)){const mesh=A.mesh(type,'LH','#263d79');if(mesh.faces.length<90||mesh.faces.some(f=>f.p.some(p=>p.some(v=>!Number.isFinite(v)))))return false;ctx.clearRect(0,0,260,260);A.render(ctx,(x,z,y)=>[130+x*2,130+z*2-y*.55],{angle:.28,scale:2},{x:0,z:0,y:0,heading:0,state:'Landing',speed:120,f:{type,code:'LH'}},'#263d79',V.lighting('day'),.1);const data=ctx.getImageData(0,0,260,260).data;let pixels=0;for(let i=3;i<data.length;i+=4)if(data[i]>0)pixels++;if(pixels<150)return false}return true}""")
 page.locator('#cinema').click();assert page.evaluate('AIRPORT_APP.observatory.cinema')
 page.locator('#cinema').click();assert not page.evaluate('AIRPORT_APP.observatory.cinema')
 page.locator('#ambient').click();assert page.locator('aside').is_hidden()
 page.locator('#ambientExit').click();assert page.locator('aside').is_visible()
 page.locator('#reset').click()
 assert not errors,errors
 page.set_viewport_size({'width':390,'height':844})
 page.wait_for_function('AIRPORT_APP.mobile && AIRPORT_APP.quality==="performance"',timeout=20000)
 page.locator('#mobileMap').wait_for(state='visible')
 assert not page.locator('aside').is_visible()
 page.locator('#mobileFlights').click()
 page.locator('#flightBoard').wait_for(state='visible')
 page.locator('#mobileDetails').click()
 page.locator('#detail').wait_for(state='visible')
 page.locator('#mobileClose').click()
 page.locator('aside').wait_for(state='hidden')
 page.locator('#mobileSettings').click()
 page.locator('#quality-ultra').wait_for(state='visible')
 page.locator('#mobileMap').click()
 page.locator('#reset').click()
 assert page.locator('#scene').is_visible()
 assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
 assert not errors,errors
 for width,height in [(320,700),(768,1024),(1920,1080)]:
  page.set_viewport_size({'width':width,'height':height});page.wait_for_timeout(200)
  assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
  assert page.locator('#scene').is_visible()
  assert page.evaluate("()=>Number.isFinite(AIRPORT_APP.frameTime)")
 page.set_viewport_size({'width':1440,'height':900})
 page.wait_for_function('!AIRPORT_APP.mobile && AIRPORT_APP.quality==="ultra"')
 page.locator('#reset').click()
 page.locator('#flightBoard .board-row').first.focus()
 page.wait_for_timeout(1500)
 assert page.evaluate("document.activeElement.matches('.board-row')")
 page.locator('#ambient').click()
 page.keyboard.press('Escape')
 assert page.locator('aside').is_visible()
 page.locator('#reset').click()
 assert not errors,errors
 # Orbit controls and exact ground picking after rotation.
 page.locator('#pitch').fill('67')
 page.locator('#yaw').fill('115')
 page.wait_for_timeout(300)
 assert page.evaluate('Math.abs(AIRPORT_APP.camera.angle*180/Math.PI-67)<.1')
 assert page.evaluate('Math.abs(AIRPORT_APP.camera.yaw*180/Math.PI-115)<.1')
 assert page.evaluate("()=>{const a=AIRPORT_APP,c=a.camera,p=a.project(c.x+12,c.z+20),q=a.inverse(...p);return Math.hypot(q[0]-c.x-12,q[1]-c.z-20)<.001}")
 page.locator('#reset').click()
 assert page.evaluate('AIRPORT_APP.camera.angle===0&&AIRPORT_APP.camera.yaw===0')
 page.locator('#orbitMode').click()
 assert page.locator('#orbitMode').get_attribute('aria-pressed')=='true'
 rect=page.locator('#scene').bounding_box()
 x=rect['x']+rect['width']*.45;y=rect['y']+rect['height']*.43
 page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+90,y+45,steps=6);page.mouse.up()
 assert page.evaluate('Math.abs(AIRPORT_APP.camera.yaw)>.2')
 page.locator('#reset').click()
 page.evaluate("""()=>{const a=AIRPORT_APP,O=AIRPORT_OPS,f=O.flights.find(f=>f.stand.kind==='contact'&&f.type==='A320');window.__testClock=O.localSeconds;O.localSeconds=()=>f.on+300;const p=O.state(f,f.on+300);a.selectFlight(f,'arr',true);a.camera.scale=5;a.orbit(.8,1.05);a.camera.x=p.x;a.camera.z=p.z}""")
 page.locator('#lightMode').select_option('day')
 page.wait_for_function("AIRPORT_APP.rendererMode.includes('WebGL')&&AIRPORT_APP.drawnModels.aircraft>0",timeout=30000)
 page.evaluate("()=>{AIRPORT_OPS.localSeconds=window.__testClock}")
 if os.environ.get('SCREENSHOT_DIR'): page.screenshot(path=str(Path(os.environ['SCREENSHOT_DIR'])/'airport-true-3d.png'))
 page.locator('#pitch').fill('0');page.locator('#yaw').fill('0');page.wait_for_timeout(300)
 if os.environ.get('SCREENSHOT_DIR'): page.screenshot(path=str(Path(os.environ['SCREENSHOT_DIR'])/'airport-aircraft-top.png'))
 assert not errors,errors
 # All actual models and airline textures must be available and decode on the deployed site.
 if source.startswith(('https://','http://')):
  coverage=page.evaluate("async()=>{const m=await AIRPORT_AUTHENTIC.ready;return m&&m.coverage}")
  assert coverage and coverage['types']==18 and coverage['authenticRotations']>=280,coverage
  assert page.evaluate("""async()=>{const m=await AIRPORT_AUTHENTIC.ready;for(const p of Object.values(m.pairs)){const a=await AIRPORT_AUTHENTIC.load(p.type,p.code);if(!a||!a.parts.length)return false;if(p.authentic&&!a.parts.some(g=>g.texture))return false}return true}"""),page.evaluate('AIRPORT_AUTHENTIC.failures')
  page.locator('#lightMode').select_option('day')
  page.evaluate("""()=>{const a=AIRPORT_APP,O=AIRPORT_OPS,f=O.flights.find(f=>f.stand.kind==='contact'&&AIRPORT_AUTHENTIC.status(f.type,f.code).authentic);if(!f)throw Error('Missing authentic contact aircraft');window.__testClock=O.localSeconds;O.localSeconds=()=>f.on+300;const p=O.state(f,f.on+300);a.selectFlight(f,'arr',true);a.camera.scale=7;a.orbit(.8,.85);a.camera.x=p.x;a.camera.z=p.z}""")
  page.wait_for_function('AIRPORT_APP.drawnModels?.imported>0',timeout=20000)
  page.evaluate("()=>{AIRPORT_OPS.localSeconds=window.__testClock}")
  if os.environ.get('SCREENSHOT_DIR'): page.screenshot(path=str(Path(os.environ['SCREENSHOT_DIR'])/'airport-authentic-oblique.png'))
  page.locator('#pitch').fill('0');page.locator('#yaw').fill('0')
  page.wait_for_timeout(500)
  if os.environ.get('SCREENSHOT_DIR'): page.screenshot(path=str(Path(os.environ['SCREENSHOT_DIR'])/'airport-authentic-top.png'))
  assert page.evaluate('AIRPORT_APP.drawnModels.imported>0')
  assert not errors,errors
  # Deterministic close-up checks, independent of the wall-clock phase.
  page.evaluate("""async()=>{const m=await AIRPORT_AUTHENTIC.ready;for(const type of Object.keys(m.types)){const p=Object.values(m.pairs).find(x=>x.type===type),a=await AIRPORT_AUTHENTIC.load(p.type,p.code),d=AIRPORT_DOCKING.profile(type,a,AIRPORT_OPS.types[type][0]);if(!(d.left.x<0&&d.right.x>0&&d.cargo.x>0&&Number.isFinite(d.left.y)))throw Error('Invalid imported docking profile '+type)}}""")
  page.evaluate("""()=>{const a=AIRPORT_APP,O=AIRPORT_OPS,G=AIRPORT_GROUND;window.__airportWallClock=O.localSeconds;window.__groundScene=(kind)=>{const f=O.flights.find(f=>kind==='stairs'?f.stand.kind==='remote':f.stand.kind==='contact'&&f.type==='A319'&&AIRPORT_AUTHENTIC.status(f.type,f.code).authentic)||O.flights.find(f=>kind==='stairs'?f.stand.kind==='remote':f.stand.kind==='contact');const p=G.plans.get(f.id),job=p.jobs.find(j=>j.role===(kind==='stairs'?'stairs':kind==='fuel'?'fuel':'belt'));const t=job.workStart+Math.min(90,(job.workEnd-job.workStart)/2);O.localSeconds=()=>t;a.selectFlight(f,'arr',true);a.camera.scale=6.5;a.orbit(kind==='stairs'?-.9:kind==='fuel'?1.1:-1.1,.95);a.camera.x=f.stand.x;a.camera.z=f.stand.z;return f.id};return window.__groundScene('belt')}""")
  page.wait_for_function('AIRPORT_APP.drawnModels?.docked>0 && AIRPORT_APP.drawnModels?.openHatches>0 && AIRPORT_APP.drawnModels?.connectedBelts>0',timeout=20000)
  page.evaluate("""()=>{const A=AIRPORT_APP,O=AIRPORT_OPS,G=AIRPORT_GROUND,f=O.flights.find(f=>!f.freight&&f.stand.bridges===2),j=G.plans.get(f.id).jobs.find(j=>j.role==='catering');O.localSeconds=()=>j.workStart+90;A.selectFlight(f,'arr',true);A.camera.scale=6;A.orbit(.8,.85);A.camera.x=f.stand.x;A.camera.z=f.stand.z}""")
  page.wait_for_function('AIRPORT_APP.drawnModels?.dualDocked>0 && AIRPORT_APP.drawnModels?.connectedCatering>0',timeout=20000)
  if os.environ.get('SCREENSHOT_DIR'): page.screenshot(path=str(Path(os.environ['SCREENSHOT_DIR'])/'airport-widebody-catering.png'))
  page.evaluate("""()=>{const A=AIRPORT_APP,O=AIRPORT_OPS,G=AIRPORT_GROUND,f=O.flights.find(f=>f.freight&&f.type==='B777F')||O.flights.find(f=>f.freight),j=G.plans.get(f.id).jobs.find(j=>j.port==='main'&&j.action==='Cargo loading');O.localSeconds=()=>j.workStart+120;A.selectFlight(f,'arr',true);A.camera.scale=6;A.orbit(.8,.85);A.camera.x=f.stand.x;A.camera.z=f.stand.z}""")
  page.wait_for_function('AIRPORT_APP.drawnModels?.mainDeckHatches>0 && AIRPORT_APP.drawnModels?.uldTransfers>0',timeout=20000)
  if os.environ.get('SCREENSHOT_DIR'): page.screenshot(path=str(Path(os.environ['SCREENSHOT_DIR'])/'airport-main-deck-freight.png'))
  page.evaluate("()=>window.__groundScene('belt')")
  page.wait_for_function('AIRPORT_APP.drawnModels?.docked>0 && AIRPORT_APP.drawnModels?.openHatches>0 && AIRPORT_APP.drawnModels?.connectedBelts>0',timeout=20000)
  if os.environ.get('SCREENSHOT_DIR'): page.screenshot(path=str(Path(os.environ['SCREENSHOT_DIR'])/'airport-cargo-hatch.png'))
  page.evaluate("()=>{AIRPORT_APP.orbit(1.15,.85)}")
  page.wait_for_timeout(500)
  if os.environ.get('SCREENSHOT_DIR'): page.screenshot(path=str(Path(os.environ['SCREENSHOT_DIR'])/'airport-docked-bridge.png'))
  page.evaluate("()=>window.__groundScene('stairs')")
  page.wait_for_function('AIRPORT_APP.drawnModels?.connectedStairs>0',timeout=20000)
  if os.environ.get('SCREENSHOT_DIR'): page.screenshot(path=str(Path(os.environ['SCREENSHOT_DIR'])/'airport-remote-stairs.png'))
  page.evaluate("()=>window.__groundScene('fuel')")
  page.wait_for_function('AIRPORT_APP.drawnModels?.fuelHoses>0',timeout=20000)
  if os.environ.get('SCREENSHOT_DIR'): page.screenshot(path=str(Path(os.environ['SCREENSHOT_DIR'])/'airport-refuelling.png'))
  page.evaluate("()=>{AIRPORT_OPS.localSeconds=window.__airportWallClock;AIRPORT_APP.reset()}")
  assert not errors,errors
  # Check the imported mesh ports, connector rendering and complete live on-ground list.
  assert page.evaluate("""async()=>{const m=await AIRPORT_AUTHENTIC.ready;for(const type of Object.keys(m.types)){const p=Object.values(m.pairs).find(x=>x.type===type),a=await AIRPORT_AUTHENTIC.load(p.type,p.code),d=AIRPORT_DOCKING.profile(type,a,...AIRPORT_OPS.types[type]);if(!(d.cargo.x>0&&d.cargo.y>=.85&&d.gpu.x<0&&d.fuel.x<0&&d.gpu.y>.65&&d.fuel.y>=1))return false}return true}""")
  page.evaluate("""()=>{const a=AIRPORT_APP,O=AIRPORT_OPS,G=AIRPORT_GROUND,f=O.flights.find(f=>f.stand.kind==='contact'&&f.type==='A319'),j=G.plans.get(f.id).jobs.find(j=>j.role==='gpu');O.localSeconds=()=>j.workStart+120;a.selectFlight(f,'arr',true);a.camera.scale=8;a.orbit(1.0,.95)}""")
  page.wait_for_function('AIRPORT_APP.drawnModels?.gpuCables>0 && AIRPORT_APP.drawnModels?.groundActors>0',timeout=20000)
  if os.environ.get('SCREENSHOT_DIR'): page.screenshot(path=str(Path(os.environ['SCREENSHOT_DIR'])/'airport-ground-power.png'))
  page.locator('#onGround').click()
  assert page.locator('#onGround').get_attribute('aria-pressed')=='true'
  assert page.locator('#flightBoard .board-row').count()==page.evaluate('AIRPORT_FLIGHT_VIEW.onGround(AIRPORT_OPS.localSeconds()).length')
  assert page.locator('#flightBoard .board-row').count()>0
  first=page.locator('#flightBoard .board-row').first
  key=first.get_attribute('data-flight-key')
  first.click()
  assert page.evaluate('AIRPORT_FLIGHT_VIEW.selection.id')==key
  if os.environ.get('SCREENSHOT_DIR'): page.screenshot(path=str(Path(os.environ['SCREENSHOT_DIR'])/'airport-on-ground.png'))
  page.locator('#arrivals').click()
  assert page.locator('#flightBoard .board-row').count()==14
  page.evaluate("()=>{AIRPORT_OPS.localSeconds=window.__airportWallClock;AIRPORT_APP.reset()}")
  assert not errors,errors
  page.locator('#lightMode').select_option('night')
  page.evaluate("""()=>{const O=AIRPORT_OPS,a=AIRPORT_APP,f=O.flights.find(f=>f.stand.kind==='contact'&&f.type==='A319'&&AIRPORT_AUTHENTIC.status(f.type,f.code).authentic);O.localSeconds=()=>f.on+300;a.selectFlight(f,'arr',true);a.camera.scale=6;a.orbit(.15,.55)}""")
  page.wait_for_timeout(700)
  assert page.evaluate("getComputedStyle(document.getElementById('scene')).filter")== 'none'
  assert page.evaluate("()=>{const f=AIRPORT_FLIGHT_VIEW.selection,p=AIRPORT_OPS.state(f,AIRPORT_OPS.localSeconds());return p.state==='At gate'&&!AIRPORT_GROUND.status(f,AIRPORT_OPS.localSeconds()).chocks}")
  if os.environ.get('SCREENSHOT_DIR'): page.screenshot(path=str(Path(os.environ['SCREENSHOT_DIR'])/'airport-night-apron.png'))
  page.evaluate("()=>{AIRPORT_OPS.localSeconds=window.__airportWallClock;AIRPORT_APP.reset()}")
  page.locator('#lightMode').select_option('day')
  assert not errors,errors
  page.locator('#landsideJump').click()
  page.wait_for_timeout(500)
  assert 3700<page.evaluate('AIRPORT_APP.camera.x')<4200
  assert page.evaluate('AIRPORT_LANDSIDE.rail.every(r=>r[1][0]>AIRPORT_LANDSIDE.network.cameraEast+20000)')
  assert page.evaluate('AIRPORT_LANDSIDE.network.railPortal===3210')
  assert page.evaluate('AIRPORT_LANDSIDE.trees.length')>600
  assert page.locator('#nextRail').inner_text().endswith('min')
  assert page.locator('#nextPublicBus').inner_text().endswith('min')
  for name,expected in [('Airport Central','Train arrivals / departures'),('Bus terminal','Bus arrivals / departures')]:
   page.evaluate("""name=>{const b=AIRPORT_LANDSIDE.buildings.find(b=>b.name===name);AIRPORT_APP.select(...AIRPORT_APP.project(b.x,b.z,b.h),false)}""",name)
   assert page.locator('#detailTitle').inner_text()==name
   assert expected in page.locator('#detailText').inner_text()
   assert 'Dep ' in page.locator('#detailText').inner_text()
  page.evaluate("()=>{AIRPORT_OPS.localSeconds=()=>260;AIRPORT_APP.camera.x=3900;AIRPORT_APP.camera.z=250;AIRPORT_APP.camera.scale=1.1}")
  page.wait_for_function('AIRPORT_APP.drawnModels.landsideVehicles>0&&AIRPORT_APP.drawnModels.landsideBuses>0',timeout=15000)
  if os.environ.get('SCREENSHOT_DIR'): page.screenshot(path=str(Path(os.environ['SCREENSHOT_DIR'])/'airport-city-bus.png'))
  page.evaluate("()=>{AIRPORT_OPS.localSeconds=()=>110;AIRPORT_APP.camera.x=3900;AIRPORT_APP.camera.z=470;AIRPORT_APP.camera.scale=1.8}")
  page.wait_for_function('AIRPORT_APP.drawnModels.landsideTrains>=4',timeout=15000)
  if os.environ.get('SCREENSHOT_DIR'): page.screenshot(path=str(Path(os.environ['SCREENSHOT_DIR'])/'airport-city-rail.png'))
  page.evaluate("()=>{AIRPORT_OPS.localSeconds=window.__airportWallClock;document.getElementById('cityMap').click()}")
  page.wait_for_timeout(500)
  if os.environ.get('SCREENSHOT_DIR'): page.screenshot(path=str(Path(os.environ['SCREENSHOT_DIR'])/'airport-city.png'))
  page.evaluate('AIRPORT_APP.reset()')
  assert not errors,errors
  print('FlightGear import coverage:',coverage)
 # Explicit fallback renderer smoke test, with a second independent browser page.
 fallback=b.new_page(viewport={'width':1024,'height':768})
 fallback_errors=[];fallback.on('pageerror',lambda e:fallback_errors.append(str(e)))
 if source.startswith(('https://','http://')): fallback.goto(source+('&' if '?' in source else '?')+'canvas=1',wait_until='load')
 else:
  fallback.evaluate("""()=>{const old=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){if(type==='webgl'||type==='webgl2')return null;return old.call(this,type,...args)}}""")
  fallback.set_content(Path(source).read_text())
 fallback.wait_for_function('window.AIRPORT_APP !== undefined',timeout=15000)
 assert 'Canvas' in fallback.evaluate('AIRPORT_APP.rendererMode')
 fallback.locator('#lightMode').select_option('night')
 fallback.locator('#cameraMode').select_option('west')
 fallback.locator('#pitch').fill('55')
 fallback.locator('#yaw').fill('90')
 fallback.wait_for_timeout(500)
 assert fallback.locator('#error').is_hidden()
 fallback.wait_for_function("document.getElementById('dailyCount').textContent==='804'",timeout=20000)
 assert not fallback_errors,fallback_errors
 fallback.close()
 print('Browser checks passed: renderer, stats, zoom, views, stand selection, reset, real-time clock, responsive layout, no page errors.')
 b.close()
