/* Component library: catalog data, 3D models, library UI, info panel. Loaded by app.js */
import * as THREE from 'three';
export const CATS=[['all','All'],['mcu','Microcontrollers'],['bjt','BJT'],['mos','MOSFET'],['sen','Sensors'],['out','Output'],['basic','Basic'],['pwr','Power']];
export const ST={sim:'Simulated',part:'Partial',vis:'Visual only'};
export const ITEMS=[],byKey={};
const GEN={
mcu:{pr:'A programmable board: firmware sets each GPIO pin HIGH or LOW (or reads it) to drive loads and read sensors.',ap:'IoT, robotics, data logging, home automation',cn:'Plug the module so each pin sits in its own numbered row, power it from a supply (or USB), then wire a GPIO pin through a resistor to an LED and back to GND.',ex:'GPIO → 220 Ω → LED anode, LED cathode → GND.'},
bjt:{pr:'A current-controlled switch/amplifier: a small base current lets a much larger current flow from collector to emitter.',ap:'Switching relays, LEDs and motors; amplifiers; logic',cn:'Put the three legs in three adjacent rows. Load goes between supply and Collector, Emitter to GND, and a 1 kΩ resistor feeds the Base.',ex:'9 V + → 220 Ω → LED → Collector; Emitter → GND; Base → 1 kΩ → 9 V + (LED lights).'},
mos:{pr:'A voltage-controlled switch: when Gate-Source voltage exceeds the threshold, current flows from Drain to Source. The gate draws almost no current.',ap:'Motor and LED drivers, power switching, PWM control',cn:'Legs in three adjacent rows. Load between supply and Drain, Source to GND, Gate to the control signal (add a 10 kΩ pull-down to GND).',ex:'Supply + → LED + resistor → Drain; Source → GND; Gate → supply + (LED lights).'},
sen:{pr:'Converts a physical quantity (distance, light, motion, humidity…) into an electrical signal a microcontroller can read.',ap:'Robotics, weather stations, security, smart gardens',cn:'Power the VCC and GND pins from a matching supply and wire the signal pin to a microcontroller input.',ex:'VCC → 5 V, GND → GND, OUT → microcontroller input pin.'},
out:{pr:'Turns an electrical signal into light, sound, motion or text.',ap:'Indicators, alarms, user interfaces, displays',cn:'Match the supply voltage, observe polarity and, for LEDs, always add a series resistor.',ex:'5 V → 150 Ω → LED → GND.'},
basic:{pr:'A fundamental building block used to shape, store or control current and voltage.',ap:'Almost every circuit',cn:'Place the legs in two different rows (not the same row) and join them with wires to the rest of the circuit.',ex:'9 V + → 220 Ω → LED → GND.'},
pwr:{pr:'Provides the voltage and current that every other component needs.',ap:'Powering any circuit',cn:'Place the + and − terminals in two rows and wire them to the circuit. Never connect + directly to − without a load.',ex:'Supply + → resistor → LED → supply −.'}};
function I(k,cat,n,m,d,o={}){const e={k,cat,n,m,d,t:o.t||k,st:'vis',...o};ITEMS.push(e);byKey[k]=e}
const S1=['A','B'];
I('ESP32','mcu','ESP32 DevKit V1','ESP32-WROOM-32','Dual-core Wi-Fi + Bluetooth microcontroller board.',{st:'sim',note:'GPIO2 blinks at about 1 Hz while the simulation runs (demo behaviour, no real firmware). 3V3 and GND power the circuit.',pins:['3V3','GND','GPIO2','VIN','GPIO4','GPIO5','TX','RX'],span:1,sim:'ARD',vcc:3.3,blink:1,g:{k:'box',h:.5,d:2.6,col:0x16191d,f:['ant','usb']},r:'Logic 3.3 V · GPIO ≤ 12 mA typical (40 mA abs. max) · VIN 5 V'});
I('ARD','mcu','Arduino Uno R3','ATmega328P','Classic 5 V microcontroller board.',{st:'sim',note:'5V and GND power the circuit; D13 outputs a steady HIGH (5 V) in this demo.',g:{k:'box',col:0x0b7c86,h:.35,d:3,f:['usb','chip']},r:'Logic 5 V · I/O pin ≤ 20 mA (40 mA abs. max)'});
I('PICO','mcu','Raspberry Pi Pico','RP2040','Dual-core Arm Cortex-M0+ board with 26 GPIO.',{st:'sim',note:'GP25 blinks at about 1 Hz in the simulation (demo behaviour). 3V3 and GND power the circuit.',pins:['3V3','GND','GP25','VBUS','GP16','GP17','TX','RX'],span:1,sim:'ARD',vcc:3.3,blink:1,g:{k:'box',h:.4,d:2,col:0x1f7a3a,f:['chip','usb']},r:'Logic 3.3 V · GPIO 4–12 mA · VSYS 1.8–5.5 V'});
const bj=['Collector','Base','Emitter'],mo=['Drain','Gate','Source'];
I('NPN','bjt','NPN Transistor (generic)','NPN','General-purpose NPN switch.',{st:'sim',g:{k:'to92',col:0x151515},r:'VCE ≈ 40 V · IC ≈ 100 mA'});
I('BC547','bjt','BC547 NPN','BC547','Small-signal NPN transistor, TO-92.',{st:'sim',pins:bj,span:1,sim:'NPN',vth:.7,g:{k:'to92',col:0x151515},r:'VCE 45 V · IC 100 mA · hFE 110–800'});
I('BC557','bjt','BC557 PNP','BC557','Small-signal PNP transistor, TO-92.',{note:'Shown with labelled pins; the simulator does not model PNP conduction yet.',pins:bj,span:1,g:{k:'to92',col:0x1d2a44},r:'VCE −45 V · IC −100 mA · hFE 110–800'});
I('T2N2222','bjt','2N2222 NPN','2N2222','Popular 800 mA NPN switching transistor.',{st:'sim',pins:bj,span:1,sim:'NPN',vth:.7,g:{k:'to92',col:0x2a2a2a},r:'VCE 40 V · IC 800 mA · hFE 100–300'});
I('TIP122','bjt','TIP122 Darlington','TIP122','NPN Darlington power transistor, TO-220.',{st:'sim',pins:bj,span:1,sim:'NPN',vth:1.4,g:{k:'to220',col:0x151515},r:'VCE 100 V · IC 5 A · hFE ≥ 1000 · VBE(on) ≈ 1.4–2 V'});
const mn='Simplified: acts as an ideal switch (~1 Ω) that closes when VGS passes the threshold.';
I('IRFZ44N','mos','IRFZ44N','IRFZ44N','N-channel power MOSFET, TO-220.',{st:'sim',note:mn,pins:mo,span:1,sim:'NPN',mos:1,vth:3,g:{k:'to220',col:0x151515},r:'VDS 55 V · ID 49 A · RDS(on) 17.5 mΩ · VGS(th) 2–4 V'});
I('IRLZ44N','mos','IRLZ44N','IRLZ44N','Logic-level N-channel MOSFET (5 V gate).',{st:'sim',note:mn,pins:mo,span:1,sim:'NPN',mos:1,vth:1.7,g:{k:'to220',col:0x222a3a},r:'VDS 55 V · ID 47 A · RDS(on) 22 mΩ · VGS(th) 1–2 V'});
I('IRF540N','mos','IRF540N','IRF540N','N-channel power MOSFET, 100 V.',{st:'sim',note:mn,pins:mo,span:1,sim:'NPN',mos:1,vth:3,g:{k:'to220',col:0x151515},r:'VDS 100 V · ID 33 A · RDS(on) 44 mΩ · VGS(th) 2–4 V'});
I('N2N7000','mos','2N7000','2N7000','Small N-channel MOSFET, TO-92.',{st:'sim',note:mn,pins:mo,span:1,sim:'NPN',mos:1,vth:2.1,g:{k:'to92',col:0x151515},r:'VDS 60 V · ID 200 mA · RDS(on) ≈ 5 Ω · VGS(th) 0.8–3 V'});
I('HCSR04','sen','HC-SR04 Ultrasonic','HC-SR04','Measures distance of 2–400 cm using sound.',{st:'part',note:'Distance is a simulated slider reading; the Echo pin is not driven in the circuit solver.',pins:['VCC','Trig','Echo','GND'],span:1,g:{k:'box',w:4.4,h:.35,d:2.2,col:0x1a6fd0,f:['eyes']},r:'5 V · 15 mA · range 2–400 cm · 40 kHz',pr:'Trig pulse (10 µs) makes it emit 40 kHz bursts; Echo stays HIGH for the round-trip time. Distance = time × 0.0343 ÷ 2 cm.',ap:'Obstacle avoidance, level sensing, parking aids',ex:'VCC → 5 V, GND → GND, Trig/Echo → two microcontroller pins.'});
I('DHT11','sen','DHT11 Temp & Humidity','DHT11','Digital temperature and humidity sensor.',{pins:['VCC','DATA','GND'],span:1,g:{k:'box',w:1.8,h:1.6,d:1.1,col:0x3a9fe0,f:['grill']},r:'3.3–5 V · 2.5 mA · 0–50 °C ±2 · 20–80 %RH ±5',pr:'A humidity-sensitive element and thermistor are read by a tiny chip that sends a 40-bit digital value on DATA.',ex:'VCC → 5 V, GND → GND, DATA → GPIO (with 10 kΩ pull-up to VCC).'});
I('LDR','sen','LDR','GL5528','Light-dependent resistor: resistance falls in light.',{st:'sim',note:'Use the light slider in the info panel to change its resistance (≈500 Ω bright to 200 kΩ dark).',pins:S1,span:2,sim:'R',v:5000,u:'Ω',light:50,g:{k:'disc',r:.45,col:0xc47a2a,f:['ring']},r:'Dark ≈ 1 MΩ · 10 lux ≈ 10–20 kΩ · 100 lux ≈ 1 kΩ · 150 mW',pr:'A photoconductive track: photons free charge carriers, so more light means lower resistance.',ap:'Auto night-lights, light meters, alarms',ex:'5 V → LDR → node → 10 kΩ → GND; read the node voltage (voltage divider).',p:{v:5000,light:50}});
I('PIR','sen','PIR Motion Sensor','HC-SR501','Detects moving warm bodies (infrared).',{pins:['VCC','OUT','GND'],span:1,g:{k:'box',w:2.2,h:.3,d:2.2,col:0x0e7c3a,f:['dome']},r:'5–20 V · 65 µA idle · range ≈ 7 m · 120° cone',pr:'A pyroelectric sensor sees changes in infrared radiation when a warm body moves; OUT goes HIGH for a few seconds.',ex:'VCC → 5 V, GND → GND, OUT → microcontroller input or LED.'});
I('IRS','sen','IR Sensor','IR obstacle module','Infrared obstacle / line detection module.',{pins:['VCC','OUT','GND'],span:1,g:{k:'box',w:2,h:.3,d:1.7,col:0x2a2a8a,f:['led2']},r:'3.3–5 V · 20 mA · range 2–30 cm',pr:'An IR LED emits light; a photodiode detects the reflection from nearby objects and the comparator drives OUT.',ex:'VCC → 5 V, GND → GND, OUT → input pin.'});
I('SOIL','sen','Soil Moisture Sensor','YL-69 / FC-28','Resistive probe measuring soil water content.',{pins:['VCC','AO','GND'],span:1,g:{k:'box',w:1.6,h:.15,d:3.4,col:0x222222,f:['prong']},r:'3.3–5 V · 35 mA · analog output',pr:'Wet soil conducts better between two probes, lowering resistance and changing the analog output voltage.',ex:'VCC → 3.3 V, GND → GND, AO → analog input.'});
I('LED','out','Red LED','5 mm LED','Lights when current flows anode → cathode.',{st:'sim',g:{k:'led',col:0xff2a2a},r:'Vf ≈ 1.9 V · 20 mA typical',p:{color:'red'},pr:'A diode that emits light when forward-biased (long leg = anode +). Always use a series resistor.',ex:'9 V + → 330 Ω → LED → GND.'});
I('LEDG','out','Green LED','5 mm LED','Green indicator LED.',{t:'LED',st:'sim',g:{k:'led',col:0x2aff5a},p:{color:'green'},r:'Vf ≈ 2.1 V · 20 mA typical'});
I('LEDB','out','Blue LED','5 mm LED','Blue indicator LED (higher forward voltage).',{t:'LED',st:'sim',g:{k:'led',col:0x3a6bff},p:{color:'blue'},r:'Vf ≈ 3.0 V · 20 mA typical'});
I('RGB','out','RGB LED','5 mm common-cathode','Red, green and blue LEDs in one package.',{pins:['Red','GND','Green','Blue'],span:1,g:{k:'led',col:0xffffff},r:'Each channel ≈ 20 mA · Vf R 2.0 V, G/B 3.0 V'});
I('BUZA','out','Active Buzzer','5 V active','Beeps when powered (built-in oscillator).',{pins:['+','−'],span:2,g:{k:'cyl',r:.6,h:.8,col:0x111111,f:['hole']},r:'3–5 V · 30 mA · ≈ 2.3 kHz'});
I('BUZP','out','Passive Buzzer','5 V passive','Needs a tone signal (PWM) to sound.',{pins:['+','−'],span:2,g:{k:'cyl',r:.6,h:.5,col:0x222222,f:['hole']},r:'3–5 V · drive with 1–5 kHz square wave'});
I('RELAY','out','Relay Module','SRD-05VDC','5 V relay that switches larger loads.',{pins:['VCC','GND','IN'],span:1,g:{k:'box',w:3,h:1.2,d:2.2,col:0x2a5fbf,f:['cube']},r:'Coil 5 V · 70 mA · contacts 10 A / 250 V AC',pr:'A coil electromagnet pulls a switch; the low-voltage input is electrically isolated from the load.'});
I('SEG7','out','7-Segment Display','5161AS','Single digit made of seven LED segments.',{pins:['a','b','c','d','e','f','g','COM'],span:1,g:{k:'box',w:2.6,h:.8,d:2.6,col:0x111111,f:['seg']},r:'Each segment ≈ 20 mA · Vf ≈ 2 V'});
I('LCD','out','16x2 LCD','HD44780','Character display, 2 rows × 16 characters.',{pins:['VSS','VDD','V0','RS','RW','E','D0','D1','D2','D3','D4','D5','D6','D7','A','K'],span:1,g:{k:'box',w:9,h:.5,d:3.4,col:0x0b6b3b,f:['lcd']},r:'5 V · 1–2 mA (+ backlight 20 mA)'});
I('OLED','out','OLED Display','SSD1306 0.96"','128×64 monochrome I²C display.',{pins:['GND','VCC','SCL','SDA'],span:1,g:{k:'box',w:4.2,h:.25,d:2.6,col:0x111827,f:['oled']},r:'3.3–5 V · 20 mA · I²C 0x3C'});
I('R','basic','Resistors','220 Ω – 1 MΩ','Limits current. Double-click to change the value.',{st:'sim',g:{k:'axial',col:0xd9b77a},r:'¼ W · ±5 %',pr:'Ohm’s law: V = I × R. A resistor drops voltage in proportion to the current through it.'});
I('C','basic','Capacitors','100 µF','Stores charge; blocks steady DC.',{st:'part',note:'DC is blocked; the RC charge/discharge curve is an illustration, not a transient simulation.',g:{k:'cyl',r:.32,h:.9,col:0x2a4fbf,f:['stripe']},r:'Up to 16 V (typical)'});
I('ELEC','basic','Electrolytic Capacitors','100 µF / 16 V','Polarised, large-value capacitor.',{st:'part',note:'DC is blocked; the RC curve is an illustration. Observe polarity (stripe = −).',pins:['+','−'],span:2,sim:'C',v:100,u:'µF',g:{k:'cyl',r:.36,h:.9,col:0x1b1b1b,f:['stripe']},r:'6.3–50 V · polarised'});
I('CERC','basic','Ceramic Capacitors','100 nF','Small non-polarised capacitor for decoupling.',{st:'part',note:'DC is blocked; the RC curve is an illustration.',pins:S1,span:2,sim:'C',v:.1,u:'µF',g:{k:'disc',r:.28,col:0xd08a2a},r:'50 V · non-polarised'});
I('IND','basic','Inductors','100 µH','Stores energy in a magnetic field.',{pins:S1,span:3,g:{k:'cyl',r:.4,h:.6,col:0x7a4a2a,f:['coil']},r:'Typical 100 µH · 1 A',pr:'Resists changes in current (V = L·di/dt); passes DC, opposes AC.'});
I('DIODE','basic','Diodes','1N4007','Conducts in one direction only.',{pins:['Anode','Cathode'],span:2,g:{k:'axial',col:0x151515,band:0xcccccc},r:'1000 V · 1 A · Vf ≈ 0.7 V'});
I('ZENER','basic','Zener Diodes','1N4733A 5.1 V','Regulates voltage via reverse breakdown.',{pins:['Anode','Cathode'],span:2,g:{k:'axial',col:0xc9772a,band:0x111111},r:'Vz 5.1 V · 1 W'});
I('BTN','basic','Push Buttons','6 mm tactile','Closes while pressed. Click it in 3D to toggle.',{st:'sim',g:{k:'box',w:1.3,h:.5,d:1.3,col:0x222428,f:['knob']},r:'12 V · 50 mA'});
I('SW','basic','Switches','SPST slide','Latching on/off switch. Click it in 3D to toggle.',{pins:S1,span:3,sim:'BTN',st:'sim',g:{k:'box',w:1.6,h:.8,d:1.1,col:0x333333,f:['slide']},r:'12 V · 0.5 A'});
I('POT','basic','Potentiometers','10 kΩ','Adjustable resistor with three terminals.',{st:'part',note:'Simulated as a fixed resistor between the outer pins; the wiper is not modelled.',pins:['1','Wiper','3'],span:2,sim:'R',rb:2,v:10000,u:'Ω',g:{k:'box',w:1.5,h:.9,d:1.5,col:0x2a5fbf,f:['knob']},r:'0.1 W · linear taper'});
I('PS33','pwr','3.3V Power Supply','3.3 V regulator','Regulated 3.3 V source.',{st:'sim',pins:['+','−'],span:4,sim:'BAT',v:3.3,u:'V',g:{k:'box',w:2.4,h:1,d:1.6,col:0x1f6fb0,f:['term']},p:{v:3.3},r:'3.3 V · up to 1 A'});
I('PS5','pwr','5V Power Supply','5 V USB/regulator','Regulated 5 V source.',{st:'sim',pins:['+','−'],span:4,sim:'BAT',v:5,u:'V',g:{k:'box',w:2.4,h:1,d:1.6,col:0xc23a3a,f:['term']},p:{v:5},r:'5 V · up to 1 A'});
I('BAT','pwr','9V Battery','PP3','Supplies 9 V.',{st:'sim',g:{k:'box',w:2,h:1.2,d:1.4,col:0x1b1b1f,f:['term']},p:{v:9},r:'9 V · ≈ 500 mAh'});
I('PS12','pwr','12V DC Supply','12 V adapter','Regulated 12 V source.',{st:'sim',pins:['+','−'],span:4,sim:'BAT',v:12,u:'V',g:{k:'box',w:2.4,h:1,d:1.6,col:0xd6a21f,f:['term']},p:{v:12},r:'12 V · up to 2 A'});
I('GND','pwr','Ground Terminal','GND','0 V reference point.',{pins:['GND'],span:1,g:{k:'box',w:.9,h:.4,d:.9,col:0x222222},note:'Marker only: the solver already treats the source − as 0 V; wire a part here for clarity.'});
/* ---- register new part types into the app's DEF table ---- */
export function install(DEF){ITEMS.forEach(e=>{if(e.t!==e.k||DEF[e.k])return;DEF[e.k]={n:e.n,span:e.span||1,pins:e.pins,i:'▣',fn:e.d,g:e.g,sim:e.sim,vth:e.vth,mos:e.mos,vcc:e.vcc,blink:e.blink,rb:e.rb,v:e.v,u:e.u,vis:e.st==='vis'?1:0,s:e.n.split(' ')[0]}})}
/* ---- 3D models ---- */
const tc={};
function pl(t){if(!tc[t]){const c=document.createElement('canvas');c.width=192;c.height=56;const x=c.getContext('2d');x.fillStyle='rgba(255,255,255,.93)';x.strokeStyle='#8c7b33';x.lineWidth=3;x.beginPath();x.roundRect(4,4,184,48,14);x.fill();x.stroke();x.font='700 28px Inter Tight,sans-serif';x.fillStyle='#10292d';x.textAlign='center';x.fillText(t,96,38);tc[t]=new THREE.CanvasTexture(c)}
const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tc[t],depthTest:false}));s.scale.set(1.45,.43,1);s.renderOrder=5;return s}
export function pinLabels(X,G,c,P){const D=X.DEF[c.t];if(P.length>8&&X.sel()!==c.id)return;const sg=c.rot?-1:1;P.forEach((p,i)=>{const s=pl(D.pins[i]);if(c.t==='LED')s.position.set(p.x+(p.x<(P[0].x+P[1].x)/2?-.45:.45),.3,p.z+1.9);else s.position.set(p.x,.95+(i%3)*.45,p.z-sg*1.1);G.add(s)})}
/* enlarge body meshes around the part centre; legs stay in their holes. Returns the new top height. */
export function enlarge(meshes,mid,k,kx=k,base){if(!meshes.length)return 0;base??=new THREE.Box3().setFromObject(meshes[0]).min.y;let top=0;
meshes.forEach(o=>{o.position.set(mid.x+(o.position.x-mid.x)*kx,base+(o.position.y-base)*k,mid.z+(o.position.z-mid.z)*k);o.scale.set(kx,k,k);o.updateMatrixWorld(true);top=Math.max(top,new THREE.Box3().setFromObject(o).max.y)});return top}
export function buildGen(X,c,ok,lit){const {mat,leg,label,pinsOf,hp}=X,D=X.DEF[c.t],g=D.g,P=pinsOf(c).map(hp),n=P.length,G=new THREE.Group();G.userData.id=c.id;
const mid=P.reduce((a,b)=>a.add(b),new THREE.Vector3()).multiplyScalar(1/n),sx=Math.abs(P[n-1].x-P[0].x),sg=c.rot?-1:1;
P.forEach(p=>G.add(leg(p,.9)));
const add=(geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(mid.x+x,y,mid.z+z);G.add(o);return o},B=THREE.BoxGeometry,Cy=THREE.CylinderGeometry;
const W=g.w||sx+1.2,h=g.h||.5,d=g.d||1,col=g.col,f=g.f||[],dz=sg*(d/2-.3),y0=.6;
if(g.k==='box'){add(new B(W,h,d),mat(col),0,y0+h/2,dz);const T=y0+h;
 if(f.includes('usb'))add(new B(.8,.4,.7),mat(0xcfd3d6,{metalness:.8}),-W/2+.5,T+.2,dz+sg*(d/2-.3));
 if(f.includes('ant'))add(new B(W*.3,.05,d*.35),mat(0xd6c27a),W/2-W*.17,T+.03,dz-sg*(d*.3)).userData.a=1;
 if(f.includes('chip'))add(new B(.9,.12,.9),mat(0x0a0a0a),0,T+.06,dz);
 if(f.includes('eyes'))[-1,1].forEach(s=>add(new Cy(.8,.8,.6,24),mat(0xcfd3d6,{metalness:.7}),s*W*.27,T+.3,dz));
 if(f.includes('grill'))add(new B(W*.8,.05,d*.8),mat(0x2a7fc0),0,T+.03,dz);
 if(f.includes('dome'))add(new THREE.SphereGeometry(.85,20,12,0,Math.PI*2,0,Math.PI/2),mat(0xf2f2ee,{roughness:.8}),0,T,dz);
 if(f.includes('led2'))[-1,1].forEach(s=>add(new THREE.SphereGeometry(.25,12,8,0,Math.PI*2,0,Math.PI/2),mat(s>0?0xeeeeee:0x552222,{transparent:true,opacity:.9}),s*W*.25,T,dz));
 if(f.includes('prong'))[-.4,.4].forEach(s=>add(new B(.5,.04,d*.9),mat(0xd6c27a,{metalness:.5}),s,T+.04,dz));
 if(f.includes('cube'))add(new B(W*.6,.9,d*.5),mat(0x1f4fa0),0,T+.45,dz);
 if(f.includes('seg')){add(new B(W*.8,.04,d*.8),mat(0x050505),0,T+.03,dz);[-.55,0,.55].forEach(z=>add(new B(.9,.03,.12),mat(0xff3030,{emissive:0xff0000,emissiveIntensity:.6}),0,T+.06,dz+z))}
 if(f.includes('lcd')){add(new B(W*.85,.06,d*.6),mat(0x6ab04c),0,T+.03,dz+sg*.1);add(new B(W*.7,.03,d*.3),mat(0x2a5a2a),0,T+.07,dz+sg*.1)}
 if(f.includes('oled')){add(new B(W*.85,.05,d*.7),mat(0x000008),0,T+.03,dz);add(new B(W*.5,.02,d*.25),mat(0x40e0ff,{emissive:0x2090ff,emissiveIntensity:.8}),0,T+.06,dz)}
 if(f.includes('knob')){add(new Cy(.35,.35,.35,20),mat(0xcccccc,{metalness:.6}),0,T+.17,dz)}
 if(f.includes('slide'))add(new B(.5,.3,.4),mat(0xd0d0d0),0,T+.15,dz);
 if(f.includes('term')){[-1,1].forEach(s=>add(new B(.35,.2,.35),mat(s>0?0xb3412e:0x111111),s*(W/2-.4),T+.1,dz))}}
else if(g.k==='to92'){add(new Cy(.4,.4,.9,3).rotateY(Math.PI/6),mat(col),0,y0+.45+.1,0)}
else if(g.k==='to220'){add(new B(1.5,1.1,.45),mat(col),0,y0+.6,0);add(new B(1.5,.6,.1),mat(0xbfc3c8,{metalness:.8}),0,y0+1.4,-.28*sg);add(new Cy(.14,.14,.14,12).rotateX(Math.PI/2),mat(0x111111),0,y0+1.45,-.28*sg)}
else if(g.k==='cyl'){const r=g.r,hh=g.h;add(new Cy(r,r,hh,24),mat(col),0,.4+hh/2,0);
 if(f.includes('stripe'))add(new B(.08,hh*.9,.04),mat(0xe8e8e8),-r*.95,.4+hh/2,0);
 if(f.includes('hole'))add(new Cy(.1,.1,.05,10),mat(0x000000),0,.41+hh,0);
 if(f.includes('coil'))add(new THREE.TorusGeometry(r*.8,.12,8,24).rotateX(Math.PI/2),mat(0xb87333,{metalness:.7}),0,.4+hh/2,0)}
else if(g.k==='disc'){add(new Cy(g.r,g.r,.12,24),mat(col),0,.6,0);if(f.includes('ring'))add(new THREE.TorusGeometry(g.r*.55,.03,6,24).rotateX(Math.PI/2),mat(0x4a2a0a),0,.67,0)}
else if(g.k==='axial'){const L=sx*.6;add(new Cy(.2,.2,L,16).rotateZ(Math.PI/2),mat(col),0,.75,0);if(g.band)add(new Cy(.21,.21,.12,16).rotateZ(Math.PI/2),mat(g.band),L/2-.15,.75,0);else[-.3,0,.3].forEach((dx,i)=>add(new Cy(.215,.215,.06,16).rotateZ(Math.PI/2),mat([0xaa2222,0x222222,0x9a5a1a][i]),dx,.75,0))}
else if(g.k==='led'){const m=mat(g.col,{transparent:true,opacity:.85});add(new THREE.SphereGeometry(.34,20,14,0,Math.PI*2,0,Math.PI/2),m,0,.95,0)}
const K={led:3.2,axial:2.1,disc:1.9,cyl:1.6,to92:1.8,to220:1.5}[g.k]||(W<3.5?1.25:1.05);
const top=enlarge(G.children.slice(n),mid,K,g.k==='axial'?1:K,g.k==='axial'?.75:undefined);
const lb=label(D.s||D.n);lb.position.set(mid.x,Math.max(2.7,top+.8),mid.z);G.add(lb);pinLabels(X,G,c,P);
if(c.id===X.sel()){const o=new THREE.Mesh(new THREE.TorusGeometry(.9,.03,6,24).rotateX(Math.PI/2),mat(0x6ee7a8));o.position.set(mid.x,.1,mid.z);G.add(o)}
if(!ok)G.traverse(o=>{if(o.material&&!o.isSprite){o.material=o.material.clone();o.material.color.set(0xff4040)}});return G}
/* ---- illustrations ---- */
const hx=c=>'#'+(c||0x333333).toString(16).padStart(6,'0');
export function thumb(e){const g=e.g||{k:'box'},c=hx(g.col);let b;
if(g.k==='to92')b=`<path d="M19 22a9 9 0 0 1 18 0v8H19z" fill="${c}"/><path d="M22 30v9M28 30v9M34 30v9" stroke="#999" stroke-width="2"/>`;
else if(g.k==='to220')b=`<rect x="17" y="17" width="22" height="16" rx="2" fill="${c}"/><rect x="17" y="7" width="22" height="10" fill="#bbb"/><circle cx="28" cy="12" r="2" fill="#fff"/><path d="M22 33v7M28 33v7M34 33v7" stroke="#999" stroke-width="2"/>`;
else if(g.k==='led')b=`<path d="M20 26V15a8 8 0 0 1 16 0v11z" fill="${c}" fill-opacity=".85"/><rect x="18" y="26" width="20" height="3" fill="${c}"/><path d="M24 29v10M32 29v8" stroke="#999" stroke-width="2"/>`;
else if(g.k==='axial')b=`<path d="M4 22h10M42 22h10" stroke="#999" stroke-width="2"/><rect x="14" y="15" width="28" height="14" rx="6" fill="${c}"/>${g.band?`<rect x="34" y="15" width="4" height="14" fill="${hx(g.band)}"/>`:'<rect x="21" y="15" width="3" height="14" fill="#a22"/><rect x="27" y="15" width="3" height="14" fill="#222"/><rect x="33" y="15" width="3" height="14" fill="#9a5a1a"/>'}`;
else if(g.k==='cyl')b=`<rect x="19" y="10" width="18" height="24" rx="3" fill="${c}"/><rect x="21" y="12" width="3" height="20" fill="#fff" fill-opacity=".6"/><path d="M24 34v7M32 34v7" stroke="#999" stroke-width="2"/>`;
else if(g.k==='disc')b=`<circle cx="28" cy="20" r="12" fill="${c}"/><circle cx="28" cy="20" r="6" fill="none" stroke="#4a2a0a" stroke-width="1.5"/><path d="M24 31v9M32 31v9" stroke="#999" stroke-width="2"/>`;
else{const w=Math.min(46,22+(g.w||4)*3),x=28-w/2;b=`<rect x="${x}" y="9" width="${w}" height="24" rx="3" fill="${c}"/><rect x="${x+4}" y="13" width="${w-8}" height="10" rx="2" fill="#fff" fill-opacity=".18"/>`+Array.from({length:5},(_,i)=>`<circle cx="${x+5+i*(w-10)/4}" cy="37" r="1.8" fill="#999"/>`).join('')}
return`<svg viewBox="0 0 56 44" width="56" height="44">${b}</svg>`}
/* ---- library UI (top bar) ---- */
let cat='all',q='',onFilter=()=>{},wireOn=()=>false;const LS='bbRecent';
const rec=()=>{try{return JSON.parse(localStorage.getItem(LS))||[]}catch(e){return[]}};
const card=(e,mini)=>`<div class="item${mini?' mini':''}" data-k="${e.k}" title="${e.n} — ${e.d}"><div class="th">${thumb(e)}</div><div class="meta"><b>${e.n}</b><em>${e.m}</em>${mini?'':`<small>${e.d}</small>`}<span class="tag t-${e.st}">${ST[e.st]}</span></div></div>`;
export function recent(k){const r=[k,...rec().filter(x=>x!==k)].slice(0,6);try{localStorage.setItem(LS,JSON.stringify(r))}catch(e){}renderRecent()}
function renderRecent(){const el=document.querySelector('#recent'),r=rec().map(k=>byKey[k]).filter(Boolean);el.innerHTML=r.length?'<span class="lab">Recently used</span>'+r.map(e=>card(e,1)).join(''):'<span class="lab">Recently used — nothing yet, drag a part onto the board</span>'}
function renderCards(){const pal=document.querySelector('#palette'),s=q.trim().toLowerCase(),L=ITEMS.filter(e=>(cat==='all'||e.cat===cat)&&(!s||(e.n+' '+e.m+' '+e.d+' '+e.k).toLowerCase().includes(s)));
pal.innerHTML=`<div class="item${wireOn()?' on':''}" id="wirebtn"><div class="th"><svg viewBox="0 0 56 44" width="56" height="44"><path d="M6 32C18 6 38 40 50 12" stroke="#e03a3a" stroke-width="4" fill="none" stroke-linecap="round"/></svg></div><div class="meta"><b>Connecting wire</b><em>jumper</em><small>Click two holes to join them</small></div></div>`+L.map(e=>card(e)).join('')+(L.length?'':'<div class="sub" style="padding:10px">No components match your search.</div>');document.querySelector('#count').textContent=L.length+' parts'}
export function libUI(isWire){wireOn=isWire;const cs=document.querySelector('#cats');cs.innerHTML=CATS.map(([k,n])=>`<button data-c="${k}" class="${k===cat?'on':''}">${n}</button>`).join('');
cs.onclick=e=>{const b=e.target.closest('button');if(!b)return;cat=b.dataset.c;cs.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));renderCards()};
document.querySelector('#q').oninput=e=>{q=e.target.value;renderCards()};renderCards();renderRecent()}
/* ---- info panel ---- */
const f2=(x,d=2)=>x==null||isNaN(x)?'—':x.toFixed(d);
export function infoHTML(c,X){const E=byKey[c.t==='LED'?({red:'LED',green:'LEDG',blue:'LEDB'}[c.color]||'LED'):(c.k&&byKey[c.k]?c.k:c.t)]||byKey[c.t],T=GEN[E.cat],D=X.DEF[c.t],P=X.pinsOf(c),r=X.r,vn=r&&r.vn?r.vn:()=>NaN;
let extra='';
if(c.t==='LDR')extra=`<h4>Try it: light level</h4><input type="range" id="lt" min="0" max="100" value="${c.light??50}"><div class="kv"><span>Light</span><b><span id="ltv">${c.light??50}</span> %</b></div><div class="kv"><span>Resistance</span><b id="ltr">${f2(c.v/1000,2)} kΩ</b></div>`;
if(c.t==='HCSR04'){const d=c.dist??40;extra=`<h4>Simulated reading</h4><input type="range" id="ds" min="2" max="400" value="${d}"><div class="kv"><span>Object distance</span><b><span id="dsv">${d}</span> cm</b></div><div class="kv"><span>Echo pulse</span><b id="dse">${Math.round(d*2/.0343)} µs</b></div>`}
if(X.st(c)==='C'){const Rt=Math.max(X.Rsum||1000,1),Cf=c.v*1e-6*(c.u==='µF'||!c.u?1:1),tau=Rt*Cf,pts=Array.from({length:41},(_,i)=>`${i*3+4},${46-40*(1-Math.exp(-i/8))}`).join(' '),pd=Array.from({length:41},(_,i)=>`${124+i*3},${6+40*(1-Math.exp(-i/8))}`).join(' ');
extra=`<h4>Charging / discharging (illustration)</h4><svg viewBox="0 0 250 54" width="100%"><polyline points="${pts}" fill="none" stroke="#2f9e6a" stroke-width="2"/><polyline points="${pd}" fill="none" stroke="#b3412e" stroke-width="2"/><text x="6" y="10" font-size="8" fill="#10292d">charge →  V = Vs(1−e^(−t/RC))</text><text x="126" y="52" font-size="8" fill="#10292d">discharge</text></svg><div class="kv"><span>τ = R × C</span><b>${f2(tau*1000,2)} ms (R = ${Rt>=1000?Rt/1000+' kΩ':Rt+' Ω'}${X.Rsum?'':', assumed'})</b></div>`}
const vs=P.map((p,i)=>`<div class="kv"><span>${D.pins[i]}</span><b>${X.hname(p).replace(/ \(.*/,'')} · ${isNaN(vn(p))?'—':f2(vn(p))+' V'}</b></div>`).join('');
return`<button class="x" title="Clear selection">✕</button><div class="ih"><div class="th big">${thumb(E)}</div><div><b>${E.n}</b><br><em>${E.m}</em><br><span class="tag t-${E.st}">${ST[E.st]}</span></div></div><p>${E.d}</p>${E.note?`<p class="note">${E.note}</p>`:''}${extra}
<h4>Pin configuration</h4>${vs}<h4>Ratings</h4><p>${E.r||'—'}</p><h4>Working principle</h4><p>${E.pr||T.pr}</p><h4>Applications</h4><p>${E.ap||T.ap}</p><h4>How to connect</h4><p>${E.cn||T.cn}</p><h4>Example circuit</h4><p>${E.ex||T.ex}</p>`}
export function bindInfo(el,c,lite,done,close){el.querySelector('.x').onclick=close;const L=el.querySelector('#lt'),Ds=el.querySelector('#ds');
if(L){L.oninput=()=>{c.light=+L.value;c.v=Math.round(500*Math.pow(400,1-c.light/100));el.querySelector('#ltv').textContent=c.light;el.querySelector('#ltr').textContent=f2(c.v/1000,2)+' kΩ';lite()};L.onchange=done}
if(Ds){Ds.oninput=()=>{c.dist=+Ds.value;el.querySelector('#dsv').textContent=c.dist;el.querySelector('#dse').textContent=Math.round(c.dist*2/.0343)+' µs'};Ds.onchange=done}}
/* ---- Circuit Analysis extras ---- */
export function analysisExtra(S,X){const r=X.r,cs=S.comps;if(!cs.length)return'';const vn=r&&r.vn?r.vn:()=>NaN;
const sup=`<div class="card"><h3>Simulation support</h3><ul>${cs.map(c=>{const E=byKey[c.k&&byKey[c.k]?c.k:c.t]||byKey[c.t];return`<li><b>${X.DEF[c.t].n} ${c.id}</b> — <span class="tag t-${E.st}">${ST[E.st]}</span>${E.note?` <span class="sub">${E.note}</span>`:''}</li>`}).join('')}</ul></div>`;
const pv=`<div class="card"><h3>Input / output voltages at each pin</h3><ul>${cs.map(c=>`<li><b>${X.DEF[c.t].n} ${c.id}</b>: ${X.pinsOf(c).map((p,i)=>`${X.DEF[c.t].pins[i]} = ${isNaN(vn(p))?'—':f2(vn(p))+' V'}`).join(', ')}</li>`).join('')}</ul></div>`;
return sup+pv}
