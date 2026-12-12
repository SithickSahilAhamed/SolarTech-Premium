import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

const X = (a, b, z = 0) => [442 + a * .91 - b * .84, 205 + a * .38 + b * .43 - z];
const poly = (points, fill, stroke = 'none', width = 1) => '<polygon points="' + points.map((p) => p.join(',')).join(' ') + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + width + '" stroke-linejoin="round"/>';
const line = (a,b,stroke,width=1) => '<path d="M' + a.join(' ') + 'L' + b.join(' ') + '" fill="none" stroke="' + stroke + '" stroke-width="' + width +'"/>';
const plane = (a,b,w,d,z,fall=0) => [X(a,b,z),X(a+w,b,z),X(a+w,b+d,z+d*fall),X(a,b+d,z+d*fall)];
const wire = '#95afc1';
let art = '';
art += '<ellipse cx="440" cy="485" rx="340" ry="125" fill="#06101e" opacity=".64" filter="url(#blur)"/>';
art += '<circle cx="763" cy="173" r="145" fill="url(#sunHalo)"/><circle cx="763" cy="173" r="87" fill="none" stroke="#955e2b" stroke-opacity=".65" stroke-dasharray="2 7"/><circle cx="763" cy="173" r="71" fill="none" stroke="#d7984a" stroke-opacity=".4"/><circle cx="763" cy="173" r="62" fill="url(#sun)"/>';
for (let a = -160; a <= 520; a += 48) art += line(X(a,-120,-153),X(a,560,-153),'#254258');
for (let b = -120; b <= 560; b += 48) art += line(X(-160,b,-153),X(520,b,-153),'#254258');
art += poly(plane(-73,-36,484,420,-148),'#254356','#537588',1.15);
art += poly([X(-73,384,-148),X(411,384,-148),X(411,384,-166),X(-73,384,-166)],'#112335','#47667c');
art += poly([X(411,-36,-148),X(411,384,-148),X(411,384,-166),X(411,-36,-166)],'#0c1d2d','#46677d');
art += poly(plane(-54,-17,446,379,-146),'#1c3649','#3e6179');
art += poly(plane(-42,286,445,75,-143),'#203e50','#507385');
for(let a=-40;a<402;a+=26) art += line(X(a,291,-142),X(a,357,-142),'#2d4f63');

const A=28, B=22, W=316, D=239, ridge=143;
art += poly([X(A,B+D,-143),X(A+W,B+D,-143),X(A+W,B+D,0),X(A,B+D,0)],'url(#front)','#698da6',1.2);
art += poly([X(A+W,B,-143),X(A+W,B+D,-143),X(A+W,B+D,0),X(A+W,B+D/2,ridge*.49),X(A+W,B,0)],'url(#side)','#58768d',1.2);
for(let z=-130; z<0; z+=16) {
  art += line(X(A,B+D,z),X(A+W,B+D,z),'#3d596b');
  art += line(X(A+W,B,z),X(A+W,B+D,z),'#223b50');
}
for(let a=60;a<=260;a+=62) {
  art += poly([X(a,B+D+.4,-127),X(a+43,B+D+.4,-127),X(a+43,B+D+.4,-37),X(a,B+D+.4,-37)],'url(#window)','#7693a6',1.2);
  art += line(X(a+22,B+D+.8,-127),X(a+22,B+D+.8,-37),'#748e9f');
  art += line(X(a,B+D+.8,-75),X(a+43,B+D+.8,-75),'#748e9f');
}
for(let b=50;b<=200;b+=68) {
  art += poly([X(A+W+.3,b,-111),X(A+W+.3,b+34,-111),X(A+W+.3,b+34,-47),X(A+W+.3,b,-47)],'url(#window)','#577488',1);
  art += line(X(A+W+.7,b+17,-111),X(A+W+.7,b+17,-47),'#557487');
}
const roofStart=7, roofEnd=279, mid=141, roofW=353, roofSlope=.52;
art += poly(plane(10,roofStart,roofW,mid-roofStart,2,roofSlope),'url(#farRoof)','#85a6b9',1.8);
art += poly(plane(10,mid,roofW,roofEnd-mid,2+(mid-roofStart)*roofSlope,-roofSlope),'url(#nearRoof)','#91adbe',1.8);
for(let b=mid+8;b<roofEnd;b+=11) art += line(X(10,b,72-(b-mid)*roofSlope),X(363,b,72-(b-mid)*roofSlope),'#618099',.8);
for(let b=roofStart+8;b<mid;b+=11) art += line(X(10,b,2+(b-roofStart)*roofSlope),X(363,b,2+(b-roofStart)*roofSlope),'#425d78',.8);
const tiles = (start, end, slope, z, w = 45) => {
  for(let row=0;row<2;row++) for(let col=0;col<6;col++) {
    const a=33+col*(w+4), b=start+row*(end-start)/2, d=(end-start)/2-5, h=z+(b-start)*slope;
    art += poly(plane(a,b,w,d,h,slope),'url(#panel)','#c2d0db',1.15);
    for(let i=1;i<4;i++) art += line(X(a+w*i/4,b+2,h+2*slope),X(a+w*i/4,b+d-2,h+(d-2)*slope),'#608eab',.65);
    for(let j=1;j<5;j++) art += line(X(a+2,b+d*j/5,h+(d*j/5)*slope),X(a+w-2,b+d*j/5,h+(d*j/5)*slope),'#4d789a',.65);
    art += line(X(a+1,b+1,h+slope),X(a+w-1,b+1,h+slope),'#cce4ec',1);
  }
};
tiles(36,120,roofSlope,23);
tiles(157,249,-roofSlope,68);
art += line(X(10,mid,73),X(363,mid,73),'#c2d4de',2.5);
art += line(X(10,roofEnd,2),X(363,roofEnd,2),'#bfd3df',2);
art += '<path d="M181 377h-48l-21 20H66M553 271h55l24-24h53M614 489h50l24-24h65" fill="none" stroke="#a4c0cb" stroke-width="1.3" stroke-dasharray="3 5"/>';
art += '<g fill="#facc15"><circle cx="181" cy="377" r="3"/><circle cx="553" cy="271" r="3"/><circle cx="614" cy="489" r="3"/></g>';
art += '<g fill="#95adc3" font-family="monospace" font-size="11" letter-spacing="1.4"><text x="35" y="417">ROOFTOP</text><text x="685" y="252">PV ARRAY</text><text x="713" y="455">POWER</text></g>';

const drawing = '<svg xmlns="http://www.w3.org/2000/svg" width="940" height="650" viewBox="0 0 940 650"><defs>' +
  '<radialGradient id="field"><stop stop-color="#234057"/><stop offset="1" stop-color="#0b172a"/></radialGradient>' +
  '<radialGradient id="sunHalo"><stop stop-color="#e08837" stop-opacity=".44"/><stop offset="1" stop-color="#e08837" stop-opacity="0"/></radialGradient>' +
  '<linearGradient id="sun" x2=".3" y2="1"><stop stop-color="#ffeb9b"/><stop offset="1" stop-color="#e79b3c"/></linearGradient>' +
  '<linearGradient id="front" x2=".3" y2="1"><stop stop-color="#5d7887"/><stop offset="1" stop-color="#2b4758"/></linearGradient>' +
  '<linearGradient id="side" x2=".9" y2="1"><stop stop-color="#385368"/><stop offset="1" stop-color="#182b3d"/></linearGradient>' +
  '<linearGradient id="farRoof" x2="1" y2="1"><stop stop-color="#5e7889"/><stop offset="1" stop-color="#3e5570"/></linearGradient>' +
  '<linearGradient id="nearRoof" x2=".5" y2="1"><stop stop-color="#668799"/><stop offset="1" stop-color="#2d4d64"/></linearGradient>' +
  '<linearGradient id="panel" x2="1" y2="1"><stop stop-color="#265b80"/><stop offset=".62" stop-color="#173c62"/><stop offset="1" stop-color="#102947"/></linearGradient>' +
  '<linearGradient id="window" x2=".35" y2="1"><stop stop-color="#223e56"/><stop offset=".63" stop-color="#4e4950"/><stop offset="1" stop-color="#b07944"/></linearGradient>' +
  '<filter id="blur"><feGaussianBlur stdDeviation="28"/></filter>' +
  '<pattern id="dot" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#7e9db1" opacity=".21"/></pattern>' +
  '<linearGradient id="fade"><stop stop-color="#0b172a"/><stop offset=".15" stop-color="#0b172a" stop-opacity="0"/><stop offset=".86" stop-color="#0b172a" stop-opacity="0"/><stop offset="1" stop-color="#0b172a"/></linearGradient>' +
  '</defs><rect width="940" height="650" fill="url(#field)"/><rect width="940" height="650" fill="url(#dot)"/>' + art +
  '<rect width="940" height="650" fill="url(#fade)"/></svg>';
const folder = 'public/assets/images/hero';
await mkdir(folder, { recursive: true });
await sharp(Buffer.from(drawing)).webp({ quality: 92 }).toFile(folder + '/rooftop-diagram.webp');
