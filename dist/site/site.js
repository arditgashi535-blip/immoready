
(function(){
"use strict";
document.documentElement.classList.add('js');document.documentElement.lang='de';
document.body.classList.add('review','has-mbar');
var LOGO_SRC='assets/logo_orig.png';
document.querySelectorAll('img[data-logo]').forEach(function(i){i.src=LOGO_SRC;i.decoding='sync';});
document.querySelectorAll('img[data-partner-logo]').forEach(function(i){i.src='assets/partner/readystudio-white.svg';});
var ICONS={
 house:'<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5.5h4V20"/>',
 drop:'<path d="M12 3.5c3.2 4.1 5.2 6.8 5.2 9.7a5.2 5.2 0 0 1-10.4 0c0-2.9 2-5.6 5.2-9.7z"/><path d="M9.6 14.2a2.6 2.6 0 0 0 2.4 2.4"/>',
 leaf:'<path d="M5 19c0-8.2 5.2-13.2 14-14 0 9-5.2 14-14 14z"/><path d="M5 19l7.5-7.5"/>',
 clean:'<path d="M5.5 9h13l-1.6 11H7.1z"/><path d="M8.5 9a3.5 3.5 0 0 1 7 0"/><path d="M18 4.5l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6z"/>',
 box:'<path d="M3.5 7.5 12 3.5l8.5 4v9L12 20.5l-8.5-4z"/><path d="M3.5 7.5 12 11.5l8.5-4"/><path d="M12 11.5v9"/>',
 key:'<circle cx="8" cy="15" r="4"/><path d="M11 12l8.5-8.5"/><path d="M16.5 6.5l2.5 2.5"/><path d="M14.5 8.5l2 2"/>',
 tag:'<path d="M3.5 12.5V4h8.5l8.5 8.5-8.5 8.5z"/><circle cx="8" cy="8.5" r="1.3"/>',
 camera:'<rect x="3" y="7" width="18" height="12.5" rx="2"/><circle cx="12" cy="13.2" r="3.4"/><path d="M8.5 7l1.4-2.5h4.2L15.5 7"/>',
 phone:'<path d="M6.6 3.5h3l1.5 4-2 1.3a11 11 0 0 0 6 6l1.3-2 4 1.5v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z"/>',
 mail:'<rect x="3" y="5.5" width="18" height="13" rx="1.5"/><path d="M3.5 6.5 12 13l8.5-6.5"/>',
 check:'<path d="M4.5 12.5l4.5 4.5L19.5 6.5"/>'
};
function paintIcons(root){(root||document).querySelectorAll('i[data-icon]').forEach(function(i){var p=ICONS[i.getAttribute('data-icon')];if(p&&!i.firstChild)i.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';});}
paintIcons();


/* ---------------- Zeichnungen als Bildplatzhalter ---------------- */
var IV='rgba(244,242,235,.55)', IV2='rgba(244,242,235,.22)', LM='#DCC5A8';
function svg(vb,inner,label){return '<svg viewBox="'+vb+'" preserveAspectRatio="xMidYMid slice" role="img" aria-label="'+label+'" style="width:100%;height:100%">'+inner+'</svg>';}
function L(x1,y1,x2,y2,c,w){return '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+(c||IV)+'" stroke-width="'+(w||1.4)+'"/>';}
function R(x,y,w,h,s,f,sw){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+(f||'none')+'" stroke="'+(s||IV)+'" stroke-width="'+(sw||1.4)+'"/>';}
function C(cx,cy,r,s,f,sw){return '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+(f||'none')+'" stroke="'+(s||IV)+'" stroke-width="'+(sw||1.4)+'"/>';}
function T(x,y,t,c,sz,anchor){return '<text x="'+x+'" y="'+y+'" fill="'+(c||IV)+'" font-family="IBM Plex Mono, monospace" font-size="'+(sz||14)+'" letter-spacing="1" text-anchor="'+(anchor||'start')+'">'+t+'</text>';}
function dim(x1,x2,y,label){return L(x1,y,x2,y,IV,1)+L(x1,y-8,x1,y+8,IV,1)+L(x2,y-8,x2,y+8,IV,1)+T((x1+x2)/2,y-12,label,IV,15,'middle');}
function building(x,y,w,h,cols,rows,lit,balc){
  var s=R(x,y,w,h,IV,'rgba(244,242,235,.03)',1.6)+L(x-14,y,x+w+14,y,IV,3);
  var gx=w/cols, gy=(h-70)/rows, ww=gx*.46, wh=gy*.52;
  for(var r=0;r<rows;r++)for(var c=0;c<cols;c++){
    var wx=x+c*gx+(gx-ww)/2, wy=y+28+r*gy+(gy-wh)/2, isLit=lit.indexOf(r*cols+c)>-1;
    s+=R(wx,wy,ww,wh,IV,isLit?'rgba(220,197,168,.85)':'rgba(244,242,235,.04)',1.1);
    if(balc&&c>=cols-balc)s+=L(x+c*gx+4,wy+wh+8,x+(c+1)*gx-4,wy+wh+8,IV,2.2);
  }
  return s;
}
function trees(xs,base){var s='';xs.forEach(function(t){s+=L(t[0],base,t[0],base-t[1]*.45,IV,1.4)+C(t[0],base-t[1]*.7,t[1]*.38,IV,'rgba(244,242,235,.05)');});return s;}
function lawn(x1,x2,y){var s=L(x1,y,x2,y,IV,1.6);for(var i=x1;i<x2;i+=14)s+=L(i,y+10,i+7,y+18,IV2,1);return s;}
var ILLU={
 house:function(){
   var d='<defs><linearGradient id="hsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E6E1DA"/><stop offset="1" stop-color="#F7F3EE"/></linearGradient><radialGradient id="hsun" cx=".85" cy=".1" r=".6"><stop offset="0" stop-color="#FFF4E2" stop-opacity=".9"/><stop offset="1" stop-color="#FFF4E2" stop-opacity="0"/></radialGradient><linearGradient id="hgl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7C8386"/><stop offset=".55" stop-color="#5E6468"/><stop offset="1" stop-color="#8E959A"/></linearGradient><linearGradient id="hlawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A7B096"/><stop offset="1" stop-color="#8C977C"/></linearGradient><linearGradient id="hfac" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#EFE9E0"/><stop offset="1" stop-color="#E6DED3"/></linearGradient></defs>';
   var s=d+'<rect width="1000" height="800" fill="url(#hsky)"/><rect width="1000" height="800" fill="url(#hsun)"/>';
   s+='<path d="M0 560 Q220 470 470 520 T1000 500 V800 H0z" fill="#DAD3C8"/>';
   s+='<polygon points="760,214 880,250 880,650 760,650" fill="#D6CCBF"/>';
   s+='<rect x="170" y="214" width="590" height="436" fill="url(#hfac)"/>';
   s+='<rect x="156" y="198" width="618" height="18" fill="#CEC4B7"/><polygon points="774,198 892,236 880,250 760,214" fill="#C3B8AA"/>';
   var lit=[2,9,15,20];
   for(var r=0;r<4;r++)for(var c=0;c<6;c++){var x=200+c*92,y=244+r*96,i=r*6+c;
     s+='<rect x="'+(x-4)+'" y="'+(y-4)+'" width="62" height="70" fill="#F9F6F1"/>';
     s+='<rect x="'+x+'" y="'+y+'" width="54" height="62" fill="'+(lit.indexOf(i)>-1?'#EBD3AC':'url(#hgl)')+'"/>';
     s+='<line x1="'+(x+27)+'" y1="'+y+'" x2="'+(x+27)+'" y2="'+(y+62)+'" stroke="#F9F6F1" stroke-width="3"/>';
     if(c>=4){s+='<rect x="'+(x-10)+'" y="'+(y+66)+'" width="86" height="8" fill="#FBF9F5"/><rect x="'+(x-10)+'" y="'+(y+40)+'" width="86" height="26" fill="rgba(255,255,255,.28)" stroke="rgba(255,255,255,.7)" stroke-width="1.5"/>';}
   }
   for(r=0;r<4;r++){s+='<rect x="'+(790)+'" y="'+(262+r*96)+'" width="34" height="56" fill="#7A8084" opacity=".8"/>';}
   s+='<rect x="410" y="586" width="110" height="10" fill="#BDB2A4"/><rect x="430" y="596" width="70" height="54" fill="#55504A"/><rect x="460" y="600" width="10" height="46" fill="#E8CFA3" opacity=".9"/><rect x="408" y="596" width="114" height="6" fill="rgba(0,0,0,.08)"/>';
   s+='<polygon points="0,650 1000,650 1000,800 0,800" fill="url(#hlawn)"/><polygon points="430,650 500,650 640,800 300,800" fill="#E4DCD0"/>';
   s+='<rect x="0" y="646" width="1000" height="6" fill="rgba(60,55,50,.12)"/>';
   function tree(x,y,r,c1,c2){return '<rect x="'+(x-4)+'" y="'+(y)+'" width="8" height="'+(r*1.1)+'" fill="#6B6156"/><circle cx="'+x+'" cy="'+(y-r*.2)+'" r="'+r+'" fill="'+c1+'"/><circle cx="'+(x+r*.45)+'" cy="'+(y+r*.15)+'" r="'+(r*.72)+'" fill="'+c2+'"/><circle cx="'+(x-r*.5)+'" cy="'+(y+r*.2)+'" r="'+(r*.6)+'" fill="'+c2+'"/>';}
   s+=tree(90,520,80,'#8F9B83','#7D8A71')+tree(930,540,70,'#8F9B83','#7A876E')+tree(120,610,40,'#7F8B73','#93A086');
   s+='<rect x="190" y="628" width="200" height="26" rx="13" fill="#7F8B72"/><rect x="560" y="628" width="190" height="26" rx="13" fill="#7F8B72"/>';
   return svg('0 0 1000 800',s,'Illustration einer gepflegten Wohnliegenschaft – Platzhalter für ein echtes Foto');},
 facade:function(){var s=building(820,250,520,530,6,6,[3,14,22,31],3)+building(1360,390,240,390,3,4,[7],0);
   s+=R(1030,700,90,80,IV,'rgba(244,242,235,.06)')+L(1010,690,1140,690,LM,3);
   s+=trees([[700,230],[760,170],[1640,220]],780)+lawn(560,1700,780)+dim(820,1340,214,'24.60');
   return svg('0 0 1600 900',s,'Zeichnung eines gepflegten Mehrfamilienhauses mit Aussenanlage – Platzhalter für ein echtes Foto');},
 facade2:function(){var s=building(90,140,420,380,5,5,[2,13,19],2)+building(540,240,220,280,3,3,[4],0)+trees([[60,140],[790,160]],520)+lawn(0,800,520)+dim(90,510,110,'18.20');
   return svg('0 0 800 600',s,'Zeichnung einer Wohnüberbauung – Platzhalter für ein echtes Foto');},
 stair:function(){var s='',x=60,y=700;for(var i=0;i<11;i++){s+=L(x,y,x+46,y)+L(x+46,y,x+46,y-34);x+=46;y-=34;}
   s+=L(60,640,566,266,IV,2.4)+L(60,640,60,700)+L(566,266,566,330);
   for(i=0;i<11;i++)s+=L(84+i*46,700-i*34-10,84+i*46,640-i*34+18-34*.0,IV2,1);
   s+=R(430,60,120,170,IV,'rgba(220,197,168,.18)')+L(490,60,490,230)+L(430,145,550,145)+C(150,120,18,LM,'rgba(220,197,168,.85)')+L(150,40,150,102,IV,1.2);
   s+=T(40,40,'TREPPENHAUS · 3. OG',IV,14);
   return svg('0 0 600 760',s,'Zeichnung eines sauberen Treppenhauses – Platzhalter für ein echtes Foto');},
 faucet:function(){var s=R(80,420,440,30,IV,'rgba(244,242,235,.05)')+'<path d="M120 450 Q300 560 480 450" fill="none" stroke="'+IV+'" stroke-width="1.6"/>';
   s+='<path d="M300 420 V250 Q300 200 350 200 H410 Q440 200 440 230 V262" fill="none" stroke="'+IV+'" stroke-width="16" stroke-linecap="round"/>';
   s+=R(268,300,64,26,IV,'rgba(244,242,235,.08)')+L(300,300,300,260)+L(250,268,350,268,IV,10);
   s+='<path d="M440 300 q-10 18 0 26 q10 -8 0 -26z" fill="'+LM+'"/>'+'<path d="M440 352 q-7 12 0 18 q7 -6 0 -18z" fill="'+LM+'" opacity=".6"/>';
   s+=T(80,120,'ARMATUR · BAD',IV,14)+dim(80,520,560,'60 cm');
   return svg('0 0 600 600',s,'Detailzeichnung einer Armatur – Platzhalter für ein echtes Foto');},
 plan:function(){var s=R(70,70,660,460,IV,'rgba(244,242,235,.03)',3)+L(330,70,330,330,IV,2)+L(70,330,520,330,IV,2)+L(520,330,520,530,IV,2)+L(330,200,730,200,IV,2);
   s+='<path d="M330 260 A60 60 0 0 1 390 200" fill="none" stroke="'+IV2+'" stroke-width="1.2"/>'+'<path d="M200 330 A60 60 0 0 0 140 270" fill="none" stroke="'+IV2+'" stroke-width="1.2"/>';
   for(var i=0;i<14;i++)s+=L(530+i*14,210,530+i*14-60,330>270?270:330,'rgba(220,197,168,.45)',1);
   s+=R(530,210,190,110,LM,'none',1.6)+T(200,200,'ZIMMER',IV,14,'middle')+T(530,120,'KÜCHE',IV,14,'middle')+T(295,440,'WOHNEN',IV,14,'middle')+T(625,440,'BAD',IV,14,'middle')+T(625,268,'GERÄUMT',LM,13,'middle')+dim(70,730,40,'3½ ZIMMER');
   return svg('0 0 800 600',s,'Grundriss einer leeren Wohnung – Platzhalter für ein echtes Foto');},
 drone:function(){var s='';for(var i=0;i<16;i++)s+=L(0,i*40,1000,i*40,'rgba(244,242,235,.05)',1);
   s+=R(300,170,360,240,IV,'rgba(244,242,235,.05)',2)+L(300,290,660,290,IV,1.4)+L(300,170,400,290,IV2)+L(660,170,560,290,IV2)+L(300,410,400,290,IV2)+L(660,410,560,290,IV2);
   s+='<circle cx="480" cy="290" r="250" fill="none" stroke="'+IV+'" stroke-width="1.2" stroke-dasharray="4 8"/>'+T(735,140,'360°',LM,18);
   var dx=760,dy=470;s+=L(dx-40,dy-40,dx+40,dy+40,LM,3)+L(dx-40,dy+40,dx+40,dy-40,LM,3)+C(dx-40,dy-40,18,LM)+C(dx+40,dy+40,18,LM)+C(dx-40,dy+40,18,LM)+C(dx+40,dy-40,18,LM)+R(dx-12,dy-12,24,24,LM,LM);
   s+=trees([[200,120],[820,110]],560)+T(60,580,'ANSICHT VON OBEN',IV,14);
   return svg('0 0 1000 620',s,'Draufsicht einer Liegenschaft mit Drohne – Platzhalter für ein echtes Foto');},
 entrance:function(){var s=R(120,140,360,520,IV,'rgba(244,242,235,.03)',2)+R(220,330,160,330,IV,'rgba(244,242,235,.06)')+L(300,330,300,660)+L(190,320,410,320,LM,4)+R(400,400,46,30,IV)+T(423,421,'12',IV,14,'middle');
   s+=R(150,520,50,140,IV)+R(400,520,50,140,IV)+trees([[175,90],[425,90]],520)+lawn(0,600,660)+R(160,180,120,90,IV,'rgba(220,197,168,.75)',1)+R(320,180,120,90,IV);
   return svg('0 0 600 760',s,'Zeichnung eines gepflegten Hauseingangs – Platzhalter für ein echtes Foto');},
 garden:function(){var s='';for(var i=0;i<9;i++)s+=R(i*90,380,90,220,'none',i%2?'rgba(244,242,235,.05)':'rgba(220,197,168,.10)',0);
   s+='<path d="M40 380 q20 -60 50 -40 q20 -50 60 -20 q30 -50 70 -10 q30 -40 60 0 q30 -40 70 -5 q30 -40 60 5 q20 -30 60 10 V380z" fill="rgba(244,242,235,.06)" stroke="'+IV+'" stroke-width="1.6"/>';
   s+=L(0,380,800,380,IV,1.6)+trees([[690,330]],380)+L(470,300,470,380,LM,2)+L(440,300,500,300,LM,2)+T(470,290,'HECKE 1.80 M',LM,13,'middle')+T(40,560,'RASEN · KANTEN · HECKE',IV,14);
   return svg('0 0 800 600',s,'Zeichnung einer gepflegten Grünfläche mit Hecke – Platzhalter für ein echtes Foto');},
 clean:function(){var s='';for(var r=0;r<6;r++)for(var c=0;c<8;c++){var on=(c+r)<6;s+=R(60+c*86,60+r*86,80,80,on?'rgba(220,197,168,.6)':IV2,on?'rgba(220,197,168,.06)':'none',1);}
   s+=L(60,560,700,40,IV,1.2)+T(60,600,'FLÄCHE · GRUNDREINIGUNG',IV,14);
   return svg('0 0 760 620',s,'Zeichnung einer frisch gereinigten Bodenfläche – Platzhalter für ein echtes Foto');},
 before:function(){var s=R(70,70,660,460,IV,'rgba(244,242,235,.03)',3)+L(330,70,330,330,IV,2)+L(70,330,520,330,IV,2)+L(520,330,520,530,IV,2)+L(330,200,730,200,IV,2);
   var bx=[[100,100,80,60],[200,120,90,90],[120,230,140,60],[380,100,120,70],[560,90,70,80],[400,240,90,60],[110,380,120,90],[260,420,70,70],[380,370,110,120],[560,360,120,60],[600,440,90,70]];
   bx.forEach(function(b,i){s+=R(b[0],b[1],b[2],b[3],IV,'rgba(244,242,235,'+(0.05+0.04*(i%3))+')',1.2)+L(b[0],b[1],b[0]+b[2],b[1]+b[3],IV2,1);});
   s+=T(400,570,'VORHER · VOLLGESTELLT',IV,14,'middle');
   return svg('0 0 800 600',s,'Grundriss – Platzhalter');},
 keys:function(){var s=R(80,80,260,480,IV,'rgba(244,242,235,.04)',2)+C(300,330,8,IV)+L(80,560,340,560,IV,2);
   s+=C(470,200,40,LM,'none',3)+L(510,200,640,200,LM,3)+L(600,200,600,226,LM,3)+L(624,200,624,218,LM,3);
   var items=['RUNDGANG','LÜFTEN','POST','ZUSTAND'];items.forEach(function(t,i){var y=330+i*56;s+=R(420,y-18,22,22,IV)+(i<3?'<path d="M424 '+(y-6)+' l6 7 l11 -14" fill="none" stroke="'+LM+'" stroke-width="2.4"/>':'')+T(460,y,t,IV,15);});
   return svg('0 0 760 620',s,'Zeichnung einer Wohnungstür mit Kontrollliste – Platzhalter für ein echtes Foto');}
};
function paintIllus(root){(root||document).querySelectorAll('[data-illu]').forEach(function(el){var f=ILLU[el.getAttribute('data-illu')];if(f&&!el.firstChild)el.innerHTML=f();});}
var ARR='<svg class="arr" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13M11 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>';
function paintArrows(root){(root||document).querySelectorAll('i.a').forEach(function(i){i.outerHTML=ARR;});}

/* ---------------- Leistungen ---------------- */
var BOOK='https://www.immoready.ch/booking-calendar/';
var S={
 hauswartung:{nr:'01',area:'Betreuen',name:'Hauswartung',illu:'stair',
  h1:'Hauswartung mit festem Ansprechpartner.',
  intro:'Wir betreuen kleine und mittlere Wohnliegenschaften in Zürich, Aargau und Zug nach einem Leistungsumfang, den wir gemeinsam festlegen. Vom Kontrollrundgang über die Pflege der Aussenanlagen bis zur Meldung festgestellter Mängel.',
  scope:[['Kontrollrundgänge','In vereinbarten Abständen prüfen wir Treppenhaus, Keller, Waschküche, Technikräume und Umgebung auf Auffälligkeiten.'],
   ['Treppenhaus und Gemeinschaftsflächen','Eingang, Treppenhaus, Lift, Kellergänge und Waschküche gepflegt halten – nach vereinbartem Plan.'],
   ['Aussenpflege','Rasen, Hecken, Rabatten, Wege und Plätze – nach Pflegeplan über das Jahr.'],
   ['Abfallcontainer','Container an den Abfuhrtagen bereitstellen und zurückstellen, sofern vereinbart.'],
   ['Kleinere Unterhaltsarbeiten','Leuchtmittel ersetzen, Türschliesser nachstellen, kleine Reparaturen ausführen. Grössere Arbeiten nach Rücksprache.'],
   ['Abgestimmt mit dem technischen Unterhalt','Haustechnik, Servicetermine und Fachfirmen koordinieren wir auf Wunsch gleich mit – siehe Technischer Gebäudeunterhalt.'],    ['Mängelmeldungen','Was wir feststellen, melden wir nachvollziehbar an Verwaltung oder Eigentümerschaft, bei Bedarf mit Foto.']],
  aud:['Immobilienverwaltungen','Eigentümer von Mehrfamilienhäusern','Stockwerkeigentümergemeinschaften'],
  steps:[['Objekt schildern','Adresse, Anzahl Wohnungen und was heute gut oder weniger gut läuft.'],['Besichtigen','Wir sehen uns die Liegenschaft an und klären die Anforderungen.'],['Offerte erhalten','Mit Leistungsumfang und Intervallen für Ihr Objekt.'],['Betreuung starten','Mit festem Ansprechpartner und klaren Abläufen.']],
  faq:[['Wie oft kommen Sie vorbei?','Das legen wir gemeinsam fest – abhängig von Grösse, Nutzung und Anforderungen der Liegenschaft. Die vereinbarten Einsätze stehen in der Offerte.'],
   ['Können einzelne Leistungen später angepasst werden?','Ja. Der Leistungsumfang wird für jedes Objekt individuell vereinbart und kann bei Bedarf angepasst werden.'],
   ['Wer ist mein Ansprechpartner?','Sie haben bei ImmoReady einen festen Ansprechpartner für Ihre Liegenschaft – telefonisch und per E-Mail erreichbar.']],
  cta:'Hauswartung besprechen',mode:'laufend',book:['Offertbesprechung Hauswartung buchen','kostenlose-offerte-hauswartung'],
  seo:['Hauswartung Zürich, Aargau & Zug | ImmoReady','Hauswartung für Mehrfamilienhäuser und STWEG in Zürich, Aargau und Zug: Kontrollrundgänge, Treppenhaus, Aussenpflege, kleiner Unterhalt. Jetzt Offerte anfragen.'],
  rel:['technik','gartenunterhalt','renovation']},
 technik:{nr:'02',area:'Technik',name:'Technischer Gebäudeunterhalt',illu:'tech',
  h1:'Technischer Gebäudeunterhalt und Facility Management.',
  intro:'Heizung, Lüftung, Pumpen, Beleuchtung und Türen müssen zuverlässig funktionieren. Wir behalten die Haustechnik Ihrer Liegenschaft im Blick, erledigen kleinere Arbeiten selbst und koordinieren Servicefirmen – damit die Verwaltung weniger Aufwand hat.',
  scope:[['Technische Kontrollgänge','Heizungs- und Technikraum, Keller, Lüftung, Beleuchtung und Türanlagen in vereinbarten Abständen kontrollieren.'],
   ['Störungen erkennen und melden','Auffälligkeiten früh feststellen, dokumentieren und mit Foto an Verwaltung oder Eigentümerschaft melden.'],
   ['Kleinere technische Arbeiten','Leuchtmittel, Filter, Türschliesser und weitere kleinere Arbeiten, soweit fachlich und rechtlich zulässig.'],
   ['Servicefirmen koordinieren','Wartungstermine von Heizung, Lift oder Lüftung abstimmen, Zugang organisieren und die Ausführung begleiten.'],
   ['Zustand dokumentieren','Nachvollziehbare Protokolle zum Zustand der Anlagen als Grundlage für Unterhalt und Budget.'],
   ['Facility Management','Hauswartung, Technik und Aussenraum als abgestimmtes Paket aus einer Hand.']],
  aud:['Immobilienverwaltungen','Stockwerkeigentümergemeinschaften','Eigentümer von Mehrfamilienhäusern','Gewerbeliegenschaften'],
  steps:[['Objekt schildern','Anlagen, Baujahr der Technik und bestehende Serviceverträge.'],['Besichtigen','Wir sehen uns Technikraum und Anlagen an.'],['Pauschalofferte','Kontrollintervalle und Leistungen als Monatspauschale.'],['Betreuung starten','Mit festen Abläufen und Dokumentation.']],
  faq:[['Ersetzen Sie die Servicefirmen der Anlagen?','Nein. Wartungen, die eine Fachfirma erfordern, bleiben bei ihr. Wir koordinieren Termine, Zugang und Rückmeldungen.'],
   ['Führen Sie Elektroarbeiten aus?','Bewilligungspflichtige Arbeiten wie Elektroinstallationen übernehmen konzessionierte Fachbetriebe. Wir organisieren sie bei Bedarf.']],
  cta:'Technischen Unterhalt anfragen',mode:'laufend',
  seo:['Technischer Gebäudeunterhalt & Facility Management | ImmoReady','Technischer Gebäudeunterhalt für Verwaltungen in Zürich, Aargau und Zug: Kontrollgänge, Störungsmeldungen, kleinere Arbeiten und Koordination von Servicefirmen.'],
  rel:['hauswartung','sanitaer','renovation']},
 sanitaer:{nr:'03',area:'Technik',name:'Sanitärarbeiten',illu:'drip',
  h1:'Sanitärarbeiten und Unterhalt in Bad und Küche.',
  intro:'Ein tropfender Wasserhahn, eine defekte Armatur oder ein Problem am Spülkasten? Beschreiben Sie uns Ihr Anliegen. Wir klären den Umfang und die passende Ausführung.',
  scope:[['Armaturen ersetzen','Austausch von Wasch- und Küchenarmaturen.'],
   ['Dichtungen und Siphons austauschen','Ersatz verschlissener Dichtungen und Siphons.'],
   ['Reparaturen an WC-Spülkästen','Kleinere Reparaturen, wenn der Spülkasten nachläuft oder nicht mehr richtig spült.'],
   ['Kleinere Undichtigkeiten','Behebung kleinerer Undichtigkeiten an zugänglichen Bauteilen.'],
   ['Unterhalt in Bad und Küche','Laufende kleine Unterhaltsarbeiten rund um Bad und Küche.'],
    ['Koordination weitergehender Facharbeiten','Arbeiten, die eine spezialisierte Fachfirma erfordern, koordinieren wir nach Absprache.']],
  aud:['Private Haus- und Wohnungseigentümer','Verwaltungen und Eigentümerschaften','Mieterinnen und Mieter (in Absprache mit der Verwaltung)'],
  steps:[['Anliegen beschreiben','Was ist defekt, wo befindet es sich? Ein Foto hilft.'],['Einschätzen','Wir melden uns mit Rückfragen oder vereinbaren eine Besichtigung.'],['Offerte oder Termin','Sie erhalten eine Offerte bzw. einen Terminvorschlag.'],['Ausführen','Wir erledigen die Arbeit und hinterlassen den Ort sauber.']],
  faq:[['Kann ich ein Foto mitsenden?','Ja. Im Formular können Sie bis zu fünf Fotos hochladen. Ein Foto der Armatur oder des Spülkastens hilft uns bei der Einschätzung.'],
   ['Was kostet eine Reparatur?','Das hängt vom Problem ab. Nach Ihrer Beschreibung melden wir uns mit einer Einschätzung oder einer Offerte.'],
   ['Übernehmen Sie auch grössere Installationen?','Arbeiten, die über kleinere Sanitärarbeiten hinausgehen, koordinieren wir nach Absprache mit einer Fachfirma.']],
  note:'Das Anfrageformular ist nicht für Notfälle gedacht. Bei einem akuten Wasserschaden wenden Sie sich bitte direkt an einen Sanitär-Notdienst oder an Ihre Verwaltung.',
  cta:'Sanitäranfrage stellen',mode:'einzel',
  seo:['Sanitärarbeiten Zürich, Aargau & Zug | ImmoReady','Tropfende Armatur, Spülkasten, Siphon: Beschreiben Sie Ihr Sanitäranliegen und senden Sie ein Foto mit. ImmoReady klärt Umfang und Ausführung.'],
  rel:['renovation','technik','hauswartung']},
 renovation:{nr:'04',area:'Instandhalten',name:'Kleinreparaturen & Renovationen',illu:'renov',
  h1:'Kleinreparaturen und Renovationen.',
  intro:'Vom klemmenden Beschlag bis zur Auffrischung eines Raums: Kleinere Reparaturen und Renovationsarbeiten führen wir selbst aus. Grössere Arbeiten koordinieren wir nach Absprache mit geeigneten Fachbetrieben.',
  scope:[['Kleinreparaturen','Türen, Beschläge, Silikonfugen, Leuchten, Briefkästen und weitere kleinere Instandsetzungen.'],
   ['Malerarbeiten in kleinem Umfang','Ausbessern und Auffrischen von Wänden und Decken nach Absprache.'],
   ['Schäden beheben','Kleinere Schäden an Oberflächen und Bauteilen fachgerecht instand stellen.'],
   ['Renovationen koordinieren','Grössere Renovationen mit geeigneten Fachbetrieben planen und koordinieren.'],
   ['Abschluss und Dokumentation','Saubere Übergabe, auf Wunsch mit Fotos vor und nach der Arbeit.']],
  aud:['Immobilienverwaltungen','Eigentümer von Wohnungen und Mehrfamilienhäusern','Stockwerkeigentümergemeinschaften'],
  steps:[['Schaden beschreiben','Was, wo und seit wann – ein Foto hilft.'],['Einschätzen','Rückfragen oder kurze Besichtigung.'],['Pauschalofferte','Fester Preis für den vereinbarten Umfang.'],['Ausführen','Instand stellen, aufräumen, übergeben.']],
  faq:[['Lohnt sich eine Anfrage für eine kleine Reparatur?','Ja. Kleinere Arbeiten lassen sich oft mit anderen Einsätzen in Ihrer Liegenschaft verbinden.'],
   ['Übernehmen Sie ganze Umbauten?','Grössere Renovationen koordinieren wir mit Fachbetrieben. Den Umfang klären wir bei der Besichtigung.']],
  cta:'Reparatur anfragen',mode:'einzel',
  seo:['Kleinreparaturen & Renovationen Zürich, Aargau, Zug | ImmoReady','Kleinreparaturen und Renovationen in Zürich, Aargau und Zug: Türen, Beschläge, Fugen, Malerarbeiten in kleinem Umfang und Koordination grösserer Arbeiten.'],
  rel:['sanitaer','aufbereitung','technik']},
 gartenunterhalt:{nr:'05',area:'Aussenraum',name:'Gartenunterhalt',illu:'wind',
  h1:'Gartenunterhalt – einmalig oder das ganze Jahr.',
  intro:'Ob ein einzelner Heckenschnitt oder die regelmässige Pflege der Umgebung: Wir halten Rasen, Hecken und Rabatten in Form und nehmen den Grünabfall mit.',
  scope:[['Rasenmähen und Rasenkanten','Regelmässiger Schnitt und saubere Kanten entlang von Wegen und Beeten.'],
   ['Hecken- und Strauchschnitt','Form- und Rückschnitt von Hecken und Sträuchern.'],
   ['Rabatten und Unkraut','Pflege von Beeten und Rabatten, Entfernen von Unkraut auf Flächen und Wegen.'],
   ['Laub','Laub auf Rasen, Wegen und Plätzen entfernen.'],
   ['Grünabfall','Schnittgut und Grünabfall abführen und fachgerecht entsorgen.']],
  aud:['Eigentümer von Mehrfamilienhäusern','Stockwerkeigentümergemeinschaften','Private Hauseigentümer','Verwaltungen'],
  extra:['Einzelauftrag oder regelmässige Pflege','Einen Einzelauftrag bieten wir an, wenn eine bestimmte Arbeit ansteht, etwa ein Heckenschnitt oder ein Rückschnitt nach längerer Zeit. Bei der regelmässigen Pflege legen wir einen Pflegeplan mit Intervallen über die Saison fest.'],
  steps:[['Fläche beschreiben','Welche Arbeiten, ungefähre Fläche oder Heckenlänge, Fotos.'],['Besichtigen','Bei Bedarf sehen wir uns die Aussenanlage an.'],['Offerte erhalten','Für den Einzelauftrag oder den Pflegeplan.'],['Ausführen','Inklusive Abtransport des Grünabfalls.']],
  faq:[['Nehmen Sie den Grünabfall mit?','Ja, Schnittgut und Grünabfall führen wir ab und entsorgen ihn. Den Umfang halten wir in der Offerte fest.'],
   ['Was brauchen Sie für eine Offerte?','Die gewünschten Arbeiten, die ungefähre Rasenfläche in m² oder die Heckenlänge in Metern und wenn möglich ein paar Fotos.']],
  cta:'Gartenarbeiten anfragen',mode:'',
  seo:['Gartenunterhalt Zürich, Aargau & Zug | ImmoReady','Rasenmähen, Heckenschnitt, Rabatten, Laub und Grünabfuhr – als Einzelauftrag oder regelmässige Gartenpflege in Zürich, Aargau und Zug.'],
  rel:['hauswartung','technik','aufbereitung']},
 aufbereitung:{nr:'06',area:'Aufbereiten',name:'Immobilienaufbereitung',illu:'ba',
  h1:'Immobilienaufbereitung für den nächsten Schritt.',
  intro:'Eine Wohnung oder ein Haus wird frei, soll verkauft oder neu vermietet werden: Wir bereiten das Objekt nach vereinbartem Umfang auf, damit es bei Besichtigungen und auf Fotos überzeugt.',
  scope:[['Zustand aufnehmen','Gemeinsame Begehung: Was ist nötig, damit das Objekt bereit ist?'],
   ['Instandsetzen','Kleinere Reparaturen und Auffrischungen an Oberflächen, Türen und Einbauten.'],
   ['Gründliche Aufbereitung','Räume, Küche und Bad werden für die Übergabe bereit gemacht.'],
   ['Koordination','Fachbetriebe für grössere Arbeiten nach Absprache organisieren.'],
   ['Bereit für Fotos und Besichtigung','Auf Wunsch anschliessend Fotografie, Drohnenaufnahmen oder ein 360°-Rundgang.']],
  aud:['Eigentümer vor Verkauf oder Neuvermietung','Immobilienverwaltungen bei Mieterwechsel','Erbengemeinschaften'],
  steps:[['Objekt beschreiben','Grösse, Zustand und gewünschter Termin.'],['Besichtigen','Wir legen den Umfang gemeinsam fest.'],['Pauschalofferte','Alle Arbeiten mit einem festen Preis.'],['Bereit machen','Aufbereiten und übergeben.']],
  faq:[['Können Sie nach der Aufbereitung auch Fotos machen?','Ja. Fotografie, Drohnenaufnahmen und 360°-Rundgänge lassen sich direkt anschliessen.'],
   ['Wie schnell ist ein Objekt bereit?','Das hängt vom Umfang ab. Den Termin legen wir in der Offerte fest.']],
  cta:'Aufbereitung anfragen',mode:'einzel',book:['Offertbesprechung Aufbereitung buchen','kostenlose-offerte-aufbereitung'],
  seo:['Immobilienaufbereitung Zürich, Aargau & Zug | ImmoReady','Immobilienaufbereitung vor Verkauf oder Neuvermietung in Zürich, Aargau und Zug: Instandsetzen, Aufbereiten, Koordinieren – mit Pauschalofferte.'],
  rel:['renovation','fotografie','verkauf']},
 fotografie:{nr:'07',area:'Vermarkten',name:'Immobilienpräsentation',illu:'aerial',
  h1:'Ihre Immobilie wirkungsvoll präsentieren.',
  intro:'Gutes Bildmaterial zeigt Lage, Räume und Zustand verständlich. Wir erstellen Immobilienfotos, Drohnenaufnahmen und 360°-Rundgänge – für Inserat, Verkauf oder Dokumentation.',
  scope:[['Immobilienfotografie','Innen- und Aussenaufnahmen bei Tageslicht, für Inserat und Dokumentation.'],
   ['Drohnenaufnahmen','Luftaufnahmen, die Lage, Grundstück und Umgebung zeigen.'],
   ['360°-Rundgänge','Virtuelle Rundgänge, mit denen Interessenten das Objekt vorab erkunden.'],
   ['Vorbereitung','Auf Wunsch räumen und reinigen wir vorher, damit das Objekt im besten Zustand gezeigt wird.']],
  aud:['Eigentümer vor Verkauf oder Vermietung','Verwaltungen bei Neuvermietung','Makler und Vermittler'],
  steps:[['Objekt beschreiben','Art, Lage und gewünschte Aufnahmen.'],['Termin planen','Bei passendem Wetter und Licht.'],['Offerte erhalten','Für Fotos, Drohne oder Rundgang.'],['Aufnahmen erhalten','Bearbeitet und bereit für das Inserat.']],
  faq:[['Können Fotos, Drohnenaufnahmen und Rundgang einzeln angefragt werden?','Ja, diese Leistungen können Sie einzeln oder kombiniert anfragen.'],
   ['Wo finde ich die Termine für eine Offertbesprechung?','Für Drohnenfotografie und 360°-Rundgang können Sie direkt online einen Termin buchen.']],
  cta:'Aufnahmen anfragen',mode:'einzel',book:['Termin Drohnenfotografie buchen','kostenlose-offerte-drohnenfotografie'],
  books:[['Termin 360°-Rundgang','kostenlose-offerte-360-rundgang']],
  seo:['Immobilienfotografie, Drohne & 360°-Rundgang | ImmoReady','Immobilienfotos, Drohnenaufnahmen und 360°-Rundgänge für Liegenschaften in Zürich, Aargau und Zug.'],
  rel:['verkauf','aufbereitung','hauswartung']},
 verkauf:{nr:'08',area:'Vermarkten',name:'Bewertung & Vermittlung',illu:'facade2',
  h1:'Verkauf, Vermittlung und Bewertung.',
  intro:'Wenn Sie Ihre Immobilie verkaufen oder vermitteln möchten, begleiten wir Sie persönlich – von der ersten Einschätzung des Werts bis zur Vermittlung.',
  scope:[['Verkauf und Vermittlung','Begleitung beim Verkauf oder der Vermittlung Ihrer Immobilie.'],
   ['Immobilienbewertung','Einschätzung des Werts im persönlichen Gespräch, nachdem wir das Objekt kennen.'],
   ['Vorbereitung des Objekts','Aufbereitung und kleinere Instandsetzungen vor Besichtigungen – aus einer Hand.'],
   ['Präsentation','Fotos, Drohnenaufnahmen und 360°-Rundgänge für das Inserat.']],
  aud:['Eigentümer, die verkaufen möchten','Eigentümer, die vermieten möchten','Erbengemeinschaften'],
  extra:['Aufbereiten, dann präsentieren','Ein aufbereitetes, gepflegtes Objekt wirkt auf Fotos und bei Besichtigungen besser. Aufbereitung, Präsentation und Vermittlung lassen sich bei uns verbinden.'],
  steps:[['Ziel klären','Verkaufen, vermitteln oder zuerst den Wert einschätzen?'],['Objekt ansehen','Besichtigung und Besprechung des Vorgehens.'],['Offerte erhalten','Für die gewünschte Unterstützung.'],['Umsetzen','Objekt vorbereiten, präsentieren, vermitteln.']],
  faq:[['Erhalte ich online eine automatische Bewertung?','Nein. Eine Bewertung besprechen wir persönlich, nachdem wir das Objekt kennen.'],
   ['Muss ich zuerst aufbereiten lassen?','Nein. Wenn es sinnvoll ist, schlagen wir es vor – die Entscheidung liegt bei Ihnen.']],
  cta:'Verkauf besprechen',mode:'',book:['Erstgespräch Verkauf & Vermittlung buchen','kostenlose-offerte-verkauf-vermittlung'],
  books:[['Termin Immobilienbewertung','kostenlose-immobilienbewertung-1']],
  seo:['Immobilie verkaufen & bewerten Zürich, Aargau, Zug | ImmoReady','Verkauf, Vermittlung und Immobilienbewertung mit persönlicher Begleitung in Zürich, Aargau und Zug – auf Wunsch mit Aufbereitung und Präsentation.'],
  rel:['aufbereitung','fotografie','renovation']}
};
var ORDER=['hauswartung','technik','sanitaer','renovation','gartenunterhalt','aufbereitung','fotografie','verkauf'];
/* Frühere Adressen gestrichener bzw. umbenannter Leistungen (Lesezeichen, Suchmaschinen) */
var ALIAS={raeumung:'aufbereitung',reinigung:'leistungen',leerstand:'leistungen'};

/* ---- V5: ruhige, fotografisch anmutende Platzhalter (keine echten Fotos) ---- */
function G(id,stops,vert){return '<linearGradient id="'+id+'" x1="0" y1="0" x2="'+(vert?0:1)+'" y2="'+(vert?1:0)+'">'+stops.map(function(s){return '<stop offset="'+s[0]+'" stop-color="'+s[1]+'"/>';}).join('')+'</linearGradient>';}
function P(vb,defs,body,label){return '<svg viewBox="'+vb+'" preserveAspectRatio="xMidYMid slice" role="img" aria-label="'+label+'" style="width:100%;height:100%;display:block"><defs>'+defs+'</defs>'+body+'</svg>';}
var uid=0;function U(n){return n+'_'+(++uid);}
ILLU.stair2=function(){var w=U('w'),f=U('f'),l=U('l');
  var d=G(w,[[0,'#F3EEE7'],[1,'#E3DACE']],true)+G(f,[[0,'#D9CFC2'],[1,'#C9BDAE']],true)+'<radialGradient id="'+l+'" cx=".78" cy=".12" r=".7"><stop offset="0" stop-color="#FFF6E6" stop-opacity=".95"/><stop offset="1" stop-color="#FFF6E6" stop-opacity="0"/></radialGradient>';
  var s='<rect width="800" height="1000" fill="url(#'+w+')"/>';
  s+='<rect x="520" y="60" width="200" height="300" fill="#F9F5EE"/><rect x="530" y="70" width="180" height="280" fill="#E9EEF0"/><line x1="620" y1="70" x2="620" y2="350" stroke="#F9F5EE" stroke-width="6"/>';
  s+='<rect width="800" height="1000" fill="url(#'+l+')"/>';
  var x=0,y=980;for(var i=0;i<12;i++){s+='<rect x="'+x+'" y="'+(y-60)+'" width="'+(800-x)+'" height="60" fill="url(#'+f+')"/><rect x="'+x+'" y="'+(y-60)+'" width="'+(800-x)+'" height="8" fill="#EDE6DC"/>';x+=52;y-=58;}
  s+='<path d="M40 860 L700 220" stroke="#8D8579" stroke-width="7" stroke-linecap="round"/>';
  for(i=0;i<12;i++){var bx=60+i*52,by=840-i*58;s+='<line x1="'+bx+'" y1="'+by+'" x2="'+bx+'" y2="'+(by+90)+'" stroke="#A89F93" stroke-width="3"/>';}
  s+='<rect x="0" y="0" width="800" height="1000" fill="rgba(60,50,40,.04)"/>';
  return P('0 0 800 1000',d,s,'Helles, sauberes Treppenhaus – Platzhalter für Stockfoto');};
ILLU.faucet2=function(){var t=U('t'),c=U('c'),b=U('b');
  var d=G(t,[[0,'#EEE8E0'],[1,'#DCD3C7']],true)+G(c,[[0,'#E9ECEE'],[.45,'#A9AFB3'],[.55,'#F4F6F7'],[1,'#8B9195']])+G(b,[[0,'#FBF9F6'],[1,'#E7E1D8']],true);
  var s='<rect width="900" height="900" fill="url(#'+t+')"/>';
  for(var i=0;i<6;i++)s+='<line x1="0" y1="'+(110+i*90)+'" x2="900" y2="'+(110+i*90)+'" stroke="rgba(255,255,255,.55)" stroke-width="2"/>';
  s+='<rect x="0" y="640" width="900" height="260" fill="#CFC5B8"/><rect x="0" y="640" width="900" height="14" fill="#E6DED3"/>';
  s+='<ellipse cx="450" cy="700" rx="300" ry="70" fill="url(#'+b+')"/><ellipse cx="450" cy="700" rx="250" ry="48" fill="#E4DED5"/><ellipse cx="450" cy="712" rx="22" ry="7" fill="#9AA0A4"/>';
  s+='<rect x="420" y="430" width="60" height="230" rx="10" fill="url(#'+c+')"/><path d="M450 440 V360 Q450 300 510 300 H600 Q640 300 640 340 V372" fill="none" stroke="url(#'+c+')" stroke-width="44" stroke-linecap="round"/>';
  s+='<rect x="372" y="470" width="156" height="22" rx="11" fill="url(#'+c+')"/>';
  s+='<path d="M640 410 q-12 22 0 32 q12 -10 0 -32z" fill="#BFD3DC" opacity=".9"/>';
  s+='<rect width="900" height="900" fill="rgba(255,244,226,.12)"/>';
  return P('0 0 900 900',d,s,'Armatur im Bad, Detail – Platzhalter für Stockfoto');};
ILLU.garden2=function(){var sk=U('s'),la=U('l'),he=U('h');
  var d=G(sk,[[0,'#E7E6DE'],[1,'#F4F1E9']],true)+G(la,[[0,'#A3AE8F'],[1,'#85916F']],true)+G(he,[[0,'#7E8C6C'],[1,'#64724F']],true);
  var s='<rect width="1000" height="700" fill="url(#'+sk+')"/>';
  s+='<rect x="560" y="120" width="380" height="330" fill="#EAE3D8"/><rect x="560" y="110" width="390" height="14" fill="#CFC5B8"/>';
  for(var i=0;i<3;i++)s+='<rect x="'+(590+i*115)+'" y="170" width="80" height="100" fill="#717A7E"/>';
  s+='<rect x="0" y="330" width="1000" height="140" rx="0" fill="url(#'+he+')"/><rect x="0" y="322" width="1000" height="14" rx="7" fill="#8C9A79"/>';
  for(i=0;i<40;i++)s+='<circle cx="'+(i*26+8)+'" cy="'+(352+(i%3)*30)+'" r="9" fill="rgba(255,255,255,.07)"/>';
  s+='<rect x="0" y="470" width="1000" height="230" fill="url(#'+la+')"/>';
  for(i=0;i<10;i++)s+='<rect x="0" y="'+(480+i*24)+'" width="1000" height="12" fill="rgba(255,255,255,'+(i%2?0.04:0.09)+')"/>';
  s+='<path d="M0 470 H1000" stroke="#C9C1B3" stroke-width="10"/>';
  s+='<circle cx="140" cy="230" r="120" fill="#8E9A80"/><circle cx="210" cy="280" r="90" fill="#7C896E"/><rect x="150" y="300" width="14" height="40" fill="#6B6156"/>';
  return P('0 0 1000 700',d,s,'Gepflegte Hecke und Rasen – Platzhalter für Stockfoto');};
ILLU.room=function(){var wl=U('w'),fl=U('f'),lt=U('l');
  var d=G(wl,[[0,'#F6F2EC'],[1,'#ECE6DD']],true)+G(fl,[[0,'#D8C6AE'],[1,'#C7B194']],true)+'<linearGradient id="'+lt+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF7E8" stop-opacity=".9"/><stop offset="1" stop-color="#FFF7E8" stop-opacity="0"/></linearGradient>';
  var s='<rect width="1000" height="700" fill="url(#'+wl+')"/><polygon points="0,700 1000,700 860,520 140,520" fill="url(#'+fl+')"/>';
  for(var i=0;i<9;i++)s+='<line x1="'+(140+i*90)+'" y1="520" x2="'+(i*125)+'" y2="700" stroke="rgba(120,95,65,.18)" stroke-width="2"/>';
  s+='<polygon points="0,0 140,90 140,520 0,700" fill="#E7E0D6"/><polygon points="1000,0 860,90 860,520 1000,700" fill="#E3DBD0"/>';
  s+='<rect x="380" y="140" width="300" height="330" fill="#FBF9F5"/><rect x="392" y="152" width="276" height="306" fill="#DCE5E9"/><line x1="530" y1="152" x2="530" y2="458" stroke="#FBF9F5" stroke-width="8"/>';
  s+='<polygon points="392,458 668,458 760,700 300,700" fill="url(#'+lt+')" opacity=".55"/>';
  s+='<rect x="140" y="505" width="720" height="15" fill="#F8F5F0"/>';
  return P('0 0 1000 700',d,s,'Helle, leere und gereinigte Wohnung – Platzhalter für Stockfoto');};
ILLU.aerial=function(){var g=U('g');
  var d=G(g,[[0,'#A2AC8F'],[1,'#8E9A7C']],true);
  var s='<rect width="1000" height="700" fill="url(#'+g+')"/>';
  s+='<path d="M0 560 C300 520 600 600 1000 540 V600 C600 660 300 580 0 620z" fill="#D9D2C6"/>';
  s+='<rect x="250" y="160" width="420" height="250" fill="#E2DCD3"/><polygon points="250,160 670,160 600,285 320,285" fill="#D3CCC1"/><polygon points="250,410 670,410 600,285 320,285" fill="#CBC3B7"/><line x1="320" y1="285" x2="600" y2="285" stroke="#B9B0A3" stroke-width="4"/>';
  s+='<rect x="250" y="410" width="420" height="22" fill="rgba(40,40,30,.18)"/><rect x="670" y="160" width="20" height="272" fill="rgba(40,40,30,.14)"/>';
  s+='<rect x="380" y="432" width="60" height="140" fill="#E4DCD0"/>';
  function t(x,y,r){return '<circle cx="'+(x+8)+'" cy="'+(y+8)+'" r="'+r+'" fill="rgba(30,35,20,.22)"/><circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#76835F"/><circle cx="'+(x-r*.3)+'" cy="'+(y-r*.3)+'" r="'+(r*.55)+'" fill="#8A976F"/>';}
  s+=t(150,140,52)+t(140,330,40)+t(800,220,60)+t(780,420,44)+t(880,120,34);
  s+='<rect x="0" y="0" width="1000" height="700" fill="rgba(255,244,226,.08)"/>';
  return P('0 0 1000 700',d,s,'Luftaufnahme einer Wohnliegenschaft – Platzhalter für Stockfoto');};
ILLU.entrance2=function(){var w=U('w');
  var d=G(w,[[0,'#EEE7DD'],[1,'#E2D8CB']],true);
  var s='<rect width="800" height="1000" fill="url(#'+w+')"/>';
  s+='<rect x="0" y="0" width="800" height="1000" fill="url(#'+w+')"/>';
  s+='<rect x="180" y="280" width="440" height="40" fill="#CFC4B6"/><rect x="180" y="320" width="440" height="10" fill="rgba(0,0,0,.08)"/>';
  s+='<rect x="250" y="350" width="300" height="520" fill="#5B5650"/><rect x="262" y="362" width="132" height="496" fill="#6A655E"/><rect x="406" y="362" width="132" height="496" fill="#6A655E"/>';
  s+='<rect x="280" y="380" width="96" height="300" fill="#8F999E" opacity=".55"/><rect x="424" y="380" width="96" height="300" fill="#8F999E" opacity=".55"/>';
  s+='<rect x="388" y="580" width="6" height="90" fill="#D9DCDE"/><rect x="406" y="580" width="6" height="90" fill="#D9DCDE"/>';
  s+='<rect x="580" y="420" width="34" height="56" fill="#F6F2EB"/><text x="597" y="456" font-family="Archivo, Arial" font-size="22" text-anchor="middle" fill="#5E5E5E">12</text>';
  s+='<rect x="0" y="870" width="800" height="130" fill="#D8CFC2"/><rect x="200" y="870" width="400" height="30" fill="#E6DED3"/>';
  s+='<rect x="90" y="760" width="90" height="110" fill="#CBC1B4"/><circle cx="135" cy="720" r="62" fill="#7F8C70"/><circle cx="160" cy="745" r="44" fill="#8E9B7F"/>';
  s+='<rect x="620" y="760" width="90" height="110" fill="#CBC1B4"/><circle cx="665" cy="720" r="62" fill="#7F8C70"/><circle cx="640" cy="745" r="44" fill="#8E9B7F"/>';
  s+='<rect x="220" y="292" width="360" height="6" fill="#F3E3C6"/>';
  return P('0 0 800 1000',d,s,'Gepflegter Hauseingang – Platzhalter für Stockfoto');};
ILLU.clean2=function(){var w=U('w'),f=U('f');
  var d=G(w,[[0,'#F4F0EA'],[1,'#E8E1D7']],true)+G(f,[[0,'#E0D8CC'],[1,'#CDC2B4']],true);
  var s='<rect width="1000" height="700" fill="url(#'+w+')"/><polygon points="0,700 1000,700 1000,430 0,430" fill="url(#'+f+')"/>';
  for(var i=0;i<12;i++)s+='<line x1="'+(i*90)+'" y1="430" x2="'+(i*90-60)+'" y2="700" stroke="rgba(255,255,255,.4)" stroke-width="2"/>';
  s+='<polygon points="520,430 1000,430 1000,700 380,700" fill="rgba(255,255,255,.22)"/>';
  s+='<rect x="140" y="80" width="260" height="300" fill="#FBF9F5"/><rect x="152" y="92" width="236" height="276" fill="#DDE6EA"/>';
  s+='<path d="M640 470 h120 l-14 120 h-92z" fill="#9AA3A7"/><rect x="636" y="460" width="128" height="14" rx="7" fill="#B6BDC0"/><path d="M660 460 q40 -60 80 0" fill="none" stroke="#8C9397" stroke-width="5"/>';
  s+='<rect x="800" y="250" width="8" height="350" fill="#B8AFA3"/><rect x="760" y="590" width="90" height="16" rx="8" fill="#DCC5A8"/>';
  return P('0 0 1000 700',d,s,'Frisch gereinigter heller Boden – Platzhalter für Stockfoto');};
ILLU.keys2=function(){var w=U('w');
  var d=G(w,[[0,'#EDE6DC'],[1,'#DED4C7']],true);
  var s='<rect width="1000" height="700" fill="url(#'+w+')"/>';
  s+='<rect x="160" y="80" width="300" height="620" fill="#F7F3ED"/><rect x="180" y="100" width="260" height="600" fill="#E9E2D8"/><circle cx="410" cy="420" r="12" fill="#A8ADB0"/><rect x="398" y="430" width="24" height="70" rx="4" fill="#B7BCBF"/>';
  s+='<rect x="0" y="690" width="1000" height="10" fill="#C9BEB0"/>';
  s+='<circle cx="700" cy="330" r="46" fill="none" stroke="#9AA0A4" stroke-width="14"/><rect x="742" y="322" width="170" height="18" rx="6" fill="#9AA0A4"/><rect x="860" y="338" width="14" height="34" fill="#9AA0A4"/><rect x="888" y="338" width="14" height="24" fill="#9AA0A4"/>';
  s+='<rect x="600" y="460" width="300" height="160" fill="#FBF9F5" transform="rotate(-4 750 540)"/>';
  for(var i=0;i<4;i++)s+='<rect x="630" y="'+(492+i*30)+'" width="'+(200-i*20)+'" height="8" fill="#D9D1C5" transform="rotate(-4 750 540)"/>';
  return P('0 0 1000 700',d,s,'Wohnungstür und Schlüssel – Platzhalter für Stockfoto');};
ILLU.sale=function(){var s=ILLU.house();return s.replace('Illustration einer gepflegten Wohnliegenschaft','Wohnliegenschaft für Verkauf und Vermittlung');};

/* ---- V6: Bildserie, mit Canva KI generiert (Symbolbilder) ---- */
var PH={"hero": "assets/img/hero.jpg", "hauswartung": "assets/img/hauswartung.jpg", "sanitaer": "assets/img/sanitaer.jpg", "garten": "assets/img/garten.jpg", "reinigung": "assets/img/reinigung.jpg", "eingang": "assets/img/eingang.jpg", "luft": "assets/img/luft.jpg", "karriere": "assets/img/karriere.jpg", "renovation": "assets/img/renovation.jpg", "technik": "assets/img/technik.jpg", "vorher": "assets/img/vorher.jpg"};var PHSLOT={"alt": {"hero": "Sandfarbenes Mehrfamilienhaus mit Balkonen und gepflegter Umgebung", "hauswartung": "Helle Eingangshalle mit Lift, Briefkastenanlage und Treppe", "sanitaer": "Waschtischarmatur aus gebürstetem Stahl", "garten": "Gartenweg, Rasen und Beete vor einem Mehrfamilienhaus", "reinigung": "Aufbereitete, helle Wohnung mit Küche und Parkett", "eingang": "Hauseingang mit Vordach und Briefkastenanlage", "luft": "Luftaufnahme einer Wohnüberbauung mit Mehrfamilienhaus", "karriere": "Heckenschere, Arbeitshandschuhe und Korb auf einer Natursteinmauer neben einer geschnittenen Hecke", "renovation": "Hände ziehen mit einem Schraubenzieher das Band einer Zimmertür nach", "technik": "Technikraum mit Wärmeerzeuger, Heizungsverteiler und gedämmten Leitungen", "vorher": "Wohnung vor der Aufbereitung mit Gebrauchsspuren"}, "pos": {"hero": "72% 50%", "hauswartung": "45% 50%", "sanitaer": "42% 45%", "garten": "40% 60%", "reinigung": "45% 55%", "eingang": "50% 45%", "luft": "55% 55%", "karriere": "65% 60%", "renovation": "65% 55%", "technik": "62% 45%", "vorher": "45% 55%"}, "tag": {"hero": "", "hauswartung": "", "sanitaer": "", "garten": "", "reinigung": "", "eingang": "", "luft": "", "karriere": "", "renovation": "", "technik": "", "vorher": ""}, "src": {}};
var PHALT={};
var PHPOS={};
/* Bildflächen aus rise.json → assets.photos (build.py setzt PHSLOT): echtes Foto oder gekennzeichnetes Übergangsbild */
var PHS=(typeof PHSLOT!=='undefined')?PHSLOT:{alt:{},pos:{},tag:{},src:{}};
function photo(k){var o=PHS.src[k]||k,t=(k in PHS.tag)?PHS.tag[k]:'',a=PHS.alt[k]||PHALT[o];return '<img class="ph" src="'+PH[k]+'" alt="'+a+(t?' ('+t+')':'')+'" loading="lazy" decoding="async" style="object-position:'+(PHS.pos[k]||PHPOS[o])+'" data-slot="'+k+'">'+(t?'<span class="ph-tag">'+t+'</span>':'');}
var MAP={house:'hero',facade:'hero',facade2:'hero',sale:'hero',stair:'hauswartung',stair2:'hauswartung',faucet:'sanitaer',faucet2:'sanitaer',garden:'garten',garden2:'garten',clean:'reinigung',clean2:'reinigung',room:'reinigung',entrance:'eingang',entrance2:'eingang',keys:'technik',keys2:'technik',tech:'technik',renov:'renovation',drone:'luft',aerial:'luft',career:'karriere'};
Object.keys(MAP).forEach(function(k){ILLU[k]=function(){return photo(MAP[k]);};});
/* ---- Cinematic (27.11.2026): lebendige Medien. Programmierte, dezente Bewegung auf vorhandenen Symbolbildern bzw. als
   gekennzeichnete Illustration. Liegt später ein freigegebenes Video vor (assets/videos/<slot>.mp4, rise.json → assets.videos),
   ersetzt es die Animation. Läuft nur, solange sichtbar; bei «Bewegung reduzieren» ruhig (Zustände bleiben bedienbar). ---- */
var RM=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
/* Higgsfield-Videos der Leistungen (build.py → assets/media/): sanitaer.mp4|webm + sanitaer-repariert.jpg, technik.mp4|webm + technik.jpg.
   Liegt ein Video vor, ersetzt es Foto und programmierte Animation (kein doppelter Tropfen). */
var LIVEV={"sanitaer": {"src": [["assets/media/sanitaer.mp4", "video/mp4"]], "poster": "assets/media/sanitaer.jpg", "fixed": "assets/media/sanitaer-repariert.jpg"}, "technik": {"src": [["assets/media/technik.mp4", "video/mp4"]], "poster": "assets/media/technik.jpg"}};
function liveVideo(v,alt){return '<video muted loop playsinline preload="none"'+(v.poster?' data-poster="'+v.poster+'"':'')+' aria-label="'+alt+'">'+v.src.map(function(x){return '<source data-src="'+x[0]+'" type="'+x[1]+'">';}).join('')+'</video>';}
function liveBox(kind,inner,extra){return '<div class="live live-'+kind+'" data-live="'+kind+'">'+inner+(extra||'')+'</div>';}
ILLU.drip=function(){var V=LIVEV.sanitaer;
  if(V)return liveBox('dripv',liveVideo(V,'Wassertropfen fällt von einer Armatur ins Waschbecken')+(V.fixed?'<img class="phx dv-fixed" src="'+V.fixed+'" alt="Armatur nach der Reparatur, ohne Tropfen" loading="lazy" hidden>':''),
    '<span class="live-state" aria-live="polite">Armatur tropft</span>'+(V.fixed?'<button type="button" class="live-btn" aria-pressed="false">Nach der Reparatur</button>':''));
  return liveBox('drip',photo('sanitaer'),'<canvas aria-hidden="true"></canvas><span class="live-state" aria-live="polite">Armatur tropft</span><button type="button" class="live-btn" aria-pressed="false">Nach der Reparatur</button>');};
ILLU.drip2=ILLU.drip;ILLU.faucet=ILLU.drip;ILLU.faucet2=ILLU.drip;
ILLU.wind=function(){var p=photo('garten');return liveBox('wind',p,'<div class="wl-wrap" aria-hidden="true">'+p.replace(/<img class="ph"([^>]*?) alt="[^"]*"/,'<img class="wl"$1 alt=""').replace(/ data-slot="[^"]*"/,'').replace(/<span class="ph-tag">[^<]*<\/span>/,'')+'</div>');};
ILLU.garden=ILLU.wind;ILLU.garden2=ILLU.wind;
ILLU.aerial=function(){return liveBox('aerial',photo('luft'));};ILLU.drone=ILLU.aerial;
ILLU.renov=function(){return liveBox('renov',photo('renovation'));};
ILLU.ba=function(){var strip=function(p){return p.replace(/<img class="ph"([^>]*?) alt="[^"]*"/,'<img class="phx"$1 alt=""').replace(/ data-slot="[^"]*"/,'').replace(/<span class="ph-tag">[^<]*<\/span>/,'');};
  return liveBox('ba','<div class="lay before">'+strip(photo('vorher'))+'</div><div class="lay after">'+photo('reinigung')+'</div>',
    '<input type="range" min="0" max="100" value="50" aria-label="Vergleich vorher und nachher: Wohnung vor und nach der Aufbereitung"><span class="ba-line" aria-hidden="true"></span><span class="lab l">Vorher</span><span class="lab r">Nachher</span>');};
ILLU.room=ILLU.ba;
ILLU.tech=function(){
  if(LIVEV.technik)return liveBox('techv',liveVideo(LIVEV.technik,'Technikraum mit Wärmepumpe, Speicher und Umwälzpumpen'));
  return liveBox('techp',photo('technik'));};
ILLU.keys=ILLU.tech;ILLU.keys2=ILLU.tech;

var LIVE=[];
function liveInit(root){(root||document).querySelectorAll('.live[data-live]:not([data-on])').forEach(function(el){el.setAttribute('data-on','1');
  var k=el.getAttribute('data-live'),c={el:el,k:k,vis:false,t0:0};
  if(k==='dripv'||k==='techv')videoSetup(c);else if(k==='drip')dripSetup(c);else if(k==='wind')windSetup(c);else if(k==='ba')baSetup(c);
  if(c.frame){LIVE.push(c);if(liveIO)liveIO.observe(el);else c.vis=true;}});
  liveKick();}
var liveIO=window.IntersectionObserver?new IntersectionObserver(function(es){es.forEach(function(e){LIVE.forEach(function(c){if(c.el===e.target)c.vis=e.isIntersecting;});});liveKick();},{rootMargin:'80px'}):null;
var liveRaf=0,liveLast=0;
/* Datensparmodus oder sehr langsame Verbindung: Schleifenvideos werden nicht geladen, das Standbild bleibt stehen */
var LSAVE=(function(){var cn=navigator.connection||{};return !!cn.saveData||/2g/.test(cn.effectiveType||'');})();
/* Standbilder der Schleifenvideos erst holen, wenn die Fläche näher kommt (anderthalb Bildschirmhöhen): Beim Seitenstart luden
   sonst zwei Bilder (359 kB) mit, die weit unterhalb des ersten Bildschirms stehen. Ohne IntersectionObserver sofort. */
var posterIO=window.IntersectionObserver?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){setPoster(e.target);posterIO.unobserve(e.target);}});},{rootMargin:'150% 0px'}):null;
function setPoster(v){var p=v.getAttribute('data-poster');if(p&&!v.getAttribute('poster'))v.setAttribute('poster',p);}
function liveShown(c){if(!c.vis)return false;var ly=c.el.closest('.sx-layer');if(ly&&!ly.classList.contains('on'))return false;return !document.hidden&&c.el.offsetParent!==null;}
/* Video-Schleife: lädt und spielt nur im Sichtbereich; «Nach der Reparatur» zeigt das zweite Bild und hält das Video an */
function videoSetup(c){var el=c.el,v=el.querySelector('video'),btn=el.querySelector('.live-btn'),fx=el.querySelector('.dv-fixed'),st=el.querySelector('.live-state'),fixed=false,loaded=false;
  if(posterIO)posterIO.observe(v);else setPoster(v);
  function sync(){var on=liveShown(c)&&!fixed&&!RM&&!LSAVE;if(on){setPoster(v);if(!loaded){loaded=true;[].forEach.call(v.querySelectorAll('source[data-src]'),function(s){s.src=s.getAttribute('data-src');});v.load();}var p=v.play();if(p&&p.catch)p.catch(function(){});}else{try{v.pause();}catch(e){}}}
  c.frame=function(){sync();};c.idle=sync;
  if(btn)btn.addEventListener('click',function(){fixed=!fixed;fx.hidden=!fixed;btn.setAttribute('aria-pressed',String(fixed));btn.textContent=fixed?'Vor der Reparatur':'Nach der Reparatur';if(st)st.textContent=fixed?'Dicht – nach der Reparatur':'Armatur tropft';sync();});}
function liveKick(){if(!liveRaf&&!RM)liveRaf=requestAnimationFrame(liveTick);}
function liveTick(t){liveRaf=0;var any=false;var dt=Math.min(.05,(t-(liveLast||t))/1000);liveLast=t;
  LIVE.forEach(function(c){if(liveShown(c)){any=true;c.frame(t/1000,dt);}else c.idle&&c.idle();});
  if(any)liveRaf=requestAnimationFrame(liveTick);else liveLast=0;}
document.addEventListener('visibilitychange',liveKick);

/* Abbildung Bildkoordinaten → Element (object-fit: cover mit object-position) */
function coverMap(img,W,H){var iw=img.naturalWidth||1920,ih=img.naturalHeight||1080,s=Math.max(W/iw,H/ih),pos=(img.style.objectPosition||'50% 50%').split(' '),
  px=parseFloat(pos[0])/100,py=parseFloat(pos[1]||'50')/100;var ox=(W-iw*s)*(isNaN(px)?.5:px),oy=(H-ih*s)*(isNaN(py)?.5:py);return {s:s,x:function(v){return ox+v*s;},y:function(v){return oy+v*s;}};}

/* Tropfender Wasserhahn: Tropfenbildung am Strahlregler, Ablösen, freier Fall (g = 9,81 m/s², Bildmassstab ≈ 5000 px/m),
   Aufprall mit Krone und Ring. Gemessen im Bild sanitaer (1920×1080, Canva-KI 28.11.2026; Higgsfield-Fassung vom 21.12.2026 deckungsgleich nachgemessen): Strahlregler x 1217 / y 548, Beckenfläche y 1040.
   K = Grössenfaktor der Tropfen gegenüber dem früheren Bild. Das Foto enthält keinen stehenden Tropfen (kein Überdecken nötig). */
function dripSetup(c){var el=c.el,cv=el.querySelector('canvas'),img=el.querySelector('img.ph'),btn=el.querySelector('.live-btn'),st=el.querySelector('.live-state'),ctx=cv.getContext('2d');
  var SP={x:1217,y:548},FL=1040,G=9.81*5000,K=2,fixed=false,drop={phase:0,r:0,y:0,v:0,t:0},spl=[],ring=null,dpr=Math.min(2,window.devicePixelRatio||1),M=null,W=0,H=0;
  var grow=1.6+Math.random();
  function size(){var r=el.getBoundingClientRect();W=r.width;H=r.height;if(!W||!H)return false;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);M=coverMap(img,W,H);return true;}
  function drawDrop(x,y,r,stretch){/* Wassertropfen: lichtbrechender Rand, Glanzlicht, Unterkante dunkler */
    var rx=r,ry=r*stretch;ctx.save();ctx.translate(x,y);
    var g=ctx.createRadialGradient(-rx*.25,-ry*.2,r*.1,0,0,Math.max(rx,ry));g.addColorStop(0,'rgba(255,255,255,.28)');g.addColorStop(.55,'rgba(200,210,215,.16)');g.addColorStop(.86,'rgba(70,78,84,.42)');g.addColorStop(1,'rgba(40,44,48,.55)');
    ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='rgba(255,255,255,.85)';ctx.beginPath();ctx.ellipse(-rx*.32,-ry*.36,rx*.18,ry*.14,-.5,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=Math.max(.6,r*.12);ctx.beginPath();ctx.ellipse(0,0,rx*.78,ry*.82,0,.3*Math.PI,.8*Math.PI);ctx.stroke();ctx.restore();}
  function draw(){ctx.clearRect(0,0,W,H);if(fixed)return;var s=M.s,x=M.x(SP.x);
    if(drop.phase===0){var r=drop.r*s,y=M.y(SP.y)+r*1.05;/* hängend: Hals zum Strahlregler */
      ctx.fillStyle='rgba(120,128,132,.25)';ctx.beginPath();ctx.moveTo(x-r*.45,M.y(SP.y));ctx.quadraticCurveTo(x-r*.5,y-r*.6,x-r,y);ctx.lineTo(x+r,y);ctx.quadraticCurveTo(x+r*.5,y-r*.6,x+r*.45,M.y(SP.y));ctx.fill();
      drawDrop(x,y,r,1.08+drop.r/(40*K));}
    else if(drop.phase===1){var r1=drop.r*s;drawDrop(x,M.y(drop.y),r1*.9,1+Math.min(.5,drop.v/(2600*K)));}
    spl.forEach(function(p){ctx.fillStyle='rgba(235,240,242,'+(.75*p.a).toFixed(3)+')';ctx.beginPath();ctx.arc(M.x(p.x),M.y(p.y),Math.max(.6,p.r*s),0,Math.PI*2);ctx.fill();});
    if(ring){ctx.strokeStyle='rgba(255,255,255,'+(.45*(1-ring.k)).toFixed(3)+')';ctx.lineWidth=1.2;ctx.beginPath();ctx.ellipse(x,M.y(FL),K*(4+30*ring.k)*s,K*(1.2+7*ring.k)*s,0,0,Math.PI*2);ctx.stroke();}}
  c.frame=function(t,dt){if(!M||cv.width!==Math.round(el.getBoundingClientRect().width*dpr)){if(!size())return;}
    if(!fixed){if(drop.phase===0){drop.t+=dt;drop.r=K*(3+11*Math.min(1,Math.pow(drop.t/grow,1.6)));if(drop.t>grow){drop.phase=1;drop.y=SP.y+drop.r;drop.v=0;}}
      else if(drop.phase===1){drop.v+=G*dt;drop.y+=drop.v*dt;if(drop.y>=FL){drop.phase=0;drop.t=0;drop.r=3*K;grow=1.5+Math.random()*1.2;ring={k:0};
        for(var i=0;i<6;i++){var a=-Math.PI*(.15+.7*Math.random());spl.push({x:SP.x,y:FL,vx:Math.cos(a)*K*(90+Math.random()*120),vy:Math.sin(a)*K*(260+Math.random()*200),r:K*(1+Math.random()*1.6),a:1});}}}}
    spl.forEach(function(p){p.vy+=G*.35*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a-=dt*2.4;});spl=spl.filter(function(p){return p.a>0&&p.y<=FL+4;});
    if(ring){ring.k+=dt*2.2;if(ring.k>=1)ring=null;}
    draw();};
  function setFixed(v){fixed=v;btn.setAttribute('aria-pressed',String(v));btn.textContent=v?'Vor der Reparatur':'Nach der Reparatur';st.textContent=v?'Dicht – nach der Reparatur':'Armatur tropft';spl=[];ring=null;drop={phase:0,r:3*K,y:0,v:0,t:0};
    if(RM&&size())draw();liveKick();}
  btn.addEventListener('click',function(){setFixed(!fixed);});
  /* ruhige Darstellung: Foto mit stehendem Tropfen; «Nach der Reparatur» überdeckt ihn */
  if(RM){img.addEventListener('load',function(){if(fixed&&size())draw();});}
  c.idle=function(){};}

/* Wind im Garten: Verschiebung nur in Baumkrone und Gräsern (Maske), Amplitude wenige Pixel, Wellen wandern mit dem Wind */
var windN=0;
function windSetup(c){var el=c.el,lay=el.querySelector('.wl-wrap');if(!lay)return;var id='wf'+(++windN);
  lay.insertAdjacentHTML('afterbegin','<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="'+id+'" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.008 0.03" numOctaves="2" seed="3" result="n"/><feOffset in="n" dx="0" dy="0" result="o"/><feDisplacementMap in="SourceGraphic" in2="o" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter></svg>');
  lay.style.cssText='position:absolute;inset:0;-webkit-mask-image:radial-gradient(ellipse 26% 30% at 27% 16%,#000 55%,transparent 100%),radial-gradient(ellipse 22% 18% at 85% 60%,#000 50%,transparent 100%);mask-image:radial-gradient(ellipse 26% 30% at 27% 16%,#000 55%,transparent 100%),radial-gradient(ellipse 22% 18% at 85% 60%,#000 50%,transparent 100%)';
  var wl=lay.querySelector('img.wl');wl.style.filter='url(#'+id+')';var off=lay.querySelector('feOffset'),dm=lay.querySelector('feDisplacementMap'),last=0;
  if(RM||(window.matchMedia&&matchMedia('(max-width:640px)').matches)){lay.style.display='none';return;}
  c.frame=function(t){if(t-last<1/24)return;last=t;var g=.6+.4*Math.sin(t*.7)*Math.sin(t*.23+1);off.setAttribute('dx',(t*38%2000).toFixed(1));off.setAttribute('dy',(Math.sin(t*.9)*6).toFixed(1));dm.setAttribute('scale',(4+4*g).toFixed(2));};}

/* Technikraum: Laufrad dreht, Medium fliesst in den Leitungen, Werte schwanken minimal, Betriebslampe atmet */
/* Vorher-Nachher: Regler (Tastatur, Touch); zwei deckungsgleiche KI-Symbolbilder derselben Wohnung (assets/photos/vorher|reinigung) */
function baSetup(c){var el=c.el,r=el.querySelector('input[type=range]');
  el.querySelectorAll('.lay').forEach(function(l){l.style.cssText+=';position:absolute;inset:0';});
  function set(){el.style.setProperty('--pos',r.value+'%');}r.addEventListener('input',set);set();
  /* Zeiger (Finger, Maus, Stift): Die Trennlinie folgt überall auf dem Bild. Der Schieberegler darunter bleibt für Tastatur und
     Vorleseprogramme, nimmt aber keine Zeiger mehr an – Safari auf dem iPhone bewegt einen Schieberegler nur, wenn der Finger genau
     auf dem (hier unsichtbaren, kleinen) Griff beginnt; ein Wisch daneben tat dort nichts. Mit dem Finger beginnt das Ziehen erst bei
     einer waagrechten Bewegung (ein Tippen setzt die Linie an die Stelle); senkrecht scrollt die Seite wie überall (touch-action). */
  if(!window.PointerEvent||el.closest('.sx-cimg'))return;el.classList.add('ba-ptr');
  var pid=null,x0=0,y0=0,drag=false;
  function put(e){var b=el.getBoundingClientRect();if(!(b.width>0))return;var v=Math.max(0,Math.min(100,Math.round((e.clientX-b.left)/b.width*100)));if(String(v)!==r.value){r.value=v;set();}}
  function cap(){try{el.setPointerCapture(pid);}catch(x){}}
  el.addEventListener('pointerdown',function(e){if(pid!==null||(e.pointerType==='mouse'&&e.button!==0)||!r.getClientRects().length)return;
    pid=e.pointerId;x0=e.clientX;y0=e.clientY;drag=e.pointerType==='mouse';
    if(drag){put(e);cap();e.preventDefault();try{r.focus({preventScroll:true});}catch(x){}}});
  el.addEventListener('pointermove',function(e){if(e.pointerId!==pid)return;
    if(!drag){var dx=Math.abs(e.clientX-x0),dy=Math.abs(e.clientY-y0);if(dx<6||dx<dy)return;drag=true;cap();}
    put(e);});
  function fin(e){if(e.pointerId!==pid)return;if(e.type==='pointerup'&&!drag&&Math.abs(e.clientX-x0)<10&&Math.abs(e.clientY-y0)<10)put(e);pid=null;drag=false;}
  el.addEventListener('pointerup',fin);el.addEventListener('pointercancel',fin);}

var _paintIllus=paintIllus;paintIllus=function(root){_paintIllus(root);liveInit(root);};


function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
/* V17.1 mobil: weiche Trennstellen für lange Komposita. Ohne sie bricht der Browser auf schmalen Bildschirmen mitten im Wort
   ohne Trennstrich («Leerstandsmanageme|nt»); hyphens:auto ist nicht in jedem Browser für Deutsch verfügbar.
   Nur sichtbarer Text (keine Attribute, Titel, Formularwerte); dynamisch erzeugte Inhalte über MutationObserver. */
var HY=(function(){var W={'Leerstandsmanagement':'Leer-stands-manage-ment','Immobilienpräsentation':'Immobilien-präsen-tation','Immobilienfotografie':'Immobilien-foto-grafie',
 'Immobilienbewertung':'Immobilien-bewertung','Immobilienverwaltungen':'Immobilien-verwaltungen','Immobilienverwaltung':'Immobilien-verwaltung','Immobilienservice':'Immobilien-service',
 'Liegenschaftsbetreuung':'Liegenschafts-betreuung','Wohnliegenschaften':'Wohn-liegen-schaften','Liegenschaften':'Liegen-schaften','Liegenschaft':'Liegen-schaft',
 'Datenschutzerklärung':'Datenschutz-erklärung','Datenschutzseite':'Datenschutz-seite','Ansprechpartner':'Ansprech-partner','Unternehmensangaben':'Unternehmens-angaben',
 'Stockwerkeigentümergemeinschaften':'Stockwerk-eigentümer-gemein-schaften','Stockwerkeigentümer':'Stockwerk-eigentümer','Eigentümerschaften':'Eigentümer-schaften',
 'Gartenunterhalt':'Garten-unterhalt','Objektbetreuung':'Objekt-betreuung','Objektbesichtigung':'Objekt-besichtigung','Mängelmeldungen':'Mängel-meldungen','Monatspauschale':'Monats-pauschale','Fotodokumentation':'Foto-dokumentation','Betriebsunterhalt':'Betriebs-unterhalt','Beratungsgespräch':'Beratungs-gespräch','Offertbesprechung':'Offert-besprechung',
 'Einsatzgebiet':'Einsatz-gebiet','Leistungsumfang':'Leistungs-umfang','Drohnenaufnahmen':'Drohnen-aufnahmen','Drohnenfotografie':'Drohnen-fotografie',
 'Gemeinschaftsflächen':'Gemeinschafts-flächen','Verantwortliche':'Verant-wortliche','Verantwortlich':'Verant-wortlich','Aufbewahrungspflichten':'Aufbewahrungs-pflichten',
 'Aufbewahrung':'Auf-bewahrung','Öffentlichkeitsbeauftragten':'Öffentlichkeits-beauftragten','Browserinformationen':'Browser-informationen','Anfragebearbeitung':'Anfrage-bearbeitung',
 'Benachrichtigungen':'Benach-richtigungen','Terminbuchungen':'Termin-buchungen','Terminbuchung':'Termin-buchung','Anfrageformular':'Anfrage-formular','Veröffentlichung':'Veröffent-lichung',
 'mehrwertsteuerpflichtig':'mehrwertsteuer-pflichtig','Grundreinigung':'Grund-reinigung','Hauswartung':'Haus-wartung','Vermarktung':'Ver-marktung','Vermittlung':'Ver-mittlung',
 'Koordinationsaufwand':'Koordinations-aufwand','Wohnungsabnahme':'Wohnungs-abnahme','Unterhaltsarbeiten':'Unterhalts-arbeiten','Gesamtansicht':'Gesamt-ansicht',
 'Unterhaltsreinigung':'Unterhalts-reinigung','Treppenhausreinigung':'Treppen-haus-reinigung','Treppenhaus':'Treppen-haus','Treppenhäuser':'Treppen-häuser','Kompletträumung':'Komplett-räumung','Mehrfamilienhäuser':'Mehrfamilien-häuser',
 'Umzugsreinigung':'Umzugs-reinigung','Kontrollrundgänge':'Kontroll-rundgänge','Gemeinschaftliche':'Gemeinschaft-liche','Zusammenarbeit':'Zusammen-arbeit','Aufbereitung':'Auf-bereitung','Immobilienaufbereitung':'Immobilien-auf-bereitung','Sanitärarbeiten':'Sanitär-arbeiten','Renovationen':'Reno-vationen','Koordination':'Koordi-nation','Immobilienkompetenz':'Immobilien-kompetenz','Immobiliendienstleistungen':'Immobilien-dienst-leistungen','Immobilienvisualisierung':'Immobilien-visualisierung','Immobilienpräsentationen':'Immobilien-präsen-tationen','Gebäudeunterhalt':'Gebäude-unterhalt','Technologiepartner':'Technologie-partner','Komplettbetreuung':'Komplett-betreuung','Rahmenverträge':'Rahmen-verträge','Kleinreparaturen':'Klein-reparaturen','Familienbetrieb':'Familien-betrieb','Initiativbewerbung':'Initiativ-bewerbung','Leistungsübersicht':'Leistungs-übersicht','Kontaktdaten':'Kontakt-daten','Offertanfrage':'Offert-anfrage','Management':'Manage-ment','funktionieren':'funktio-nieren',
 'Regelmässig':'Regel-mässig','Gewerbeliegenschaften':'Gewerbe-liegen-schaften','Angebotskonzepte':'Angebots-konzepte'};
 var re=new RegExp(Object.keys(W).sort(function(a,b){return b.length-a.length;}).join('|'),'g'),SK=/^(SCRIPT|STYLE|TEXTAREA|INPUT|SELECT|OPTION|TITLE|CODE|PRE)$/;
 function txt(n){var t=n.data;if(t.length<11||n.__hy0!=null)return;var u=t.replace(re,function(w){return W[w].replace(/-/g,'­');});if(u!==t)n.data=u;}
 function run(root){if(!root)return;if(root.nodeType===3){if(!SK.test(root.parentNode&&root.parentNode.nodeName||''))txt(root);return;}if(root.nodeType!==1||SK.test(root.nodeName))return;
  var tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:function(n){var p=n.parentNode;return p&&SK.test(p.nodeName)?2:1;}}),n;while((n=tw.nextNode()))txt(n);}
 run(document.body);
 if(window.MutationObserver)new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(function(n){run(n);if(hyFit)hyFit(n);});});}).observe(document.body,{childList:true,subtree:true});
 return run;})();
/* Notfall-Trennung: Überschriften trennen nur an den weichen Trennstellen aus HY (CSS hyphens:manual). Passt ein Wortteil trotzdem
   nicht in die Zeile – stark vergrösserte Schrift, sehr schmale Spalte –, bricht der Browser ohne Trennstrich irgendwo im Wort
   («Leistunge|n», «Zusamme|n-arbeit»). Nur dann, und nur für diese Überschrift, darf er selbst trennen: Klasse .hy-a (hyphens:auto
   in p1), und ihre weichen Trennstellen werden so lange herausgenommen – ein Wort mit weicher Trennstelle trennt der Browser sonst
   nur dort.
   Hinein: beobachtet, nicht gerechnet – ein Wortteil (zwischen Leerzeichen, Binde- und weichen Trennstrichen) steht auf zwei Zeilen.
   Zurück: erst wenn jeder Wortteil samt Trennstrich mit Reserve in seine Zeile passt (gemessen an den Zeichen selbst, unabhängig
   davon, wie gerade getrennt ist). Bei derselben Breite, Schriftgrösse und Textlänge wie beim Hineingehen wird nicht erneut
   gerechnet: Der Zustand kann so nie hin- und herkippen. Ausgelöst von ResizeObserver (Breite, Schriftgrösse, Seite wird sichtbar)
   und von neu eingefügten Überschriften; geändert wird im nächsten Bild, nie im Beobachter selbst. */
var hyFit=(function(){var SEL='h1,h2,h3,h4',rg=document.createRange?document.createRange():null,ro=null,Q=[],raf=0,SH=/\u00AD/g;
 if(!rg||!document.createTreeWalker||!window.getComputedStyle)return function(){};
 function px(v){return parseFloat(v)||0;}
 function soft(n){var o=n.__hy0;return o!=null&&o.replace(SH,'')===n.data?o:n.data;}     /* Text mit seinen weichen Trennstellen, auch wenn sie gerade herausgenommen sind */
 function glyph(n,i){rg.setStart(n,i);rg.setEnd(n,i+1);var q=rg.getClientRects(),g=null,j;    /* Kasten des Zeichens selbst: an einer Trennung meldet der Browser zusätzlich den Kasten des Trennstrichs (beim Zeichen danach auf der alten Zeile, beim Zeichen davor auf derselben) */
  for(j=0;j<q.length;j++)if(q[j].width>0&&(!g||q[j].top-g.top>g.height*.5))g=q[j];return g;}
 function sig(h,cs){return h.getBoundingClientRect().width.toFixed(1)+'|'+cs.fontSize+'|'+h.textContent.length;}
 function avail(c,k){var cs=getComputedStyle(c),r=c.getBoundingClientRect(),pr=px(cs.paddingRight)+px(cs.borderRightWidth),av=r.width/k-px(cs.paddingLeft)-px(cs.borderLeftWidth)-pr,x,q,i,L=1e9;
  if(/flex|grid/.test(cs.display)&&c.firstElementChild){            /* Symbol oder Nummer neben dem Text: ihm bleibt der Rest der Zeile */
   for(x=c.firstChild;x;x=x.nextSibling)if(x.nodeType===3&&/\S/.test(x.data)){rg.selectNodeContents(x);q=rg.getClientRects();for(i=0;i<q.length;i++)if(q[i].width>0&&q[i].left<L)L=q[i].left;}
   if(L<1e9){x=(r.right-L)/k-pr;if(x<av)av=x;}}
  return av;}
 function need(h){var cs=getComputedStyle(h);
  if(!(h.clientWidth>=8))return null;                         /* unsichtbar oder nur für Vorleseprogramme: nichts ändern */
  if((cs.overflowWrap||cs.wordWrap||'normal')==='normal')return false;   /* Titel, die nie umbrechen sollen (.display ab 761 px): ein Wort ragt dort höchstens über, es wird nicht zerteilt */
  var B=h.classList.contains('hy-a');
  if(B&&h.__hyx===sig(h,cs))return true;                       /* unverändert seit dem Hineingehen */
  var bw=h.getBoundingClientRect().width,k=h.offsetWidth>0&&bw>0?bw/h.offsetWidth:1,tw=document.createTreeWalker(h,4,null,false),BX=[],BA=[],n,m,q,i,re,u,raw,a,e,c,j,f,t0,g,w,p,ps,av,hw;
  while((n=tw.nextNode())){u=soft(n);raw=u!==n.data;re=/[^\s\u00AD\-\u2013\/]{5,}/g;c=0;j=0;av=-1;
   while((m=re.exec(u))){a=m.index;if(raw){for(;j<a;j++)if(u.charCodeAt(j)===173)c++;a-=c;}e=a+m[0].length;      /* Stelle im Knoten ohne die weichen Trennstellen */
    rg.setStart(n,a);rg.setEnd(n,e);q=rg.getClientRects();
    if(!B){if(q.length<2)continue;t0=null;                     /* hinein: steht der Wortteil auf zwei Zeilen? */
     for(i=a;i<e;i++){g=glyph(n,i);if(!g)continue;if(t0===null)t0=g.top;else if(Math.abs(g.top-t0)>g.height*.5)return true;}
     continue;}
    if(av<0){p=n.parentNode;while(p!==h&&/^(inline|contents)$/.test(getComputedStyle(p).display))p=p.parentNode;      /* zurück: Platz in der Zeile des Textes */
     i=BX.indexOf(p);if(i<0){BX.push(p);BA.push(avail(p,k));i=BX.length-1;}av=BA[i];
     ps=getComputedStyle(n.parentNode);hw=.45*px(ps.fontSize)*Math.max(1,(px(ps.fontStretch)||125)/100);}             /* Trennstrich, grosszügig geschätzt */
    f=u.charCodeAt(m.index+m[0].length);f=f===173||f===45||f===47?hw:f===8211?hw*1.6:0;                              /* was folgt, muss mit auf die Zeile */
    w=0;for(i=0;i<q.length;i++)w+=q[i].width;                    /* höchstens zu gross: enthält allfällige Trennstrich-Kästen */
    if(w/k+f<=av-.5)continue;
    if(q.length>1){w=0;for(i=a;i<e;i++){g=glyph(n,i);if(g)w+=g.width;}}
    if(w/k+f>av-.5)return true;}}
  return false;}
 function strip(h){var tw=document.createTreeWalker(h,4,null,false),n;while((n=tw.nextNode()))if(n.data.indexOf('\u00AD')>=0){n.__hy0=n.data;n.data=n.data.replace(SH,'');}}
 function back(h){var tw=document.createTreeWalker(h,4,null,false),n,o;while((n=tw.nextNode())){o=n.__hy0;if(o!=null){n.__hy0=null;if(o.replace(SH,'')===n.data)n.data=o;}}h.__hyx=null;HY(h);}
 function flush(){raf=0;var L=Q,R=[],i,v,h;Q=[];for(i=0;i<L.length;i++){h=L[i];h.__hyq=0;v=need(h);if(v!==null)R.push([h,v,0]);}
  for(i=0;i<R.length;i++){h=R[i][0];v=h.classList.contains('hy-a');if(R[i][1]){if(!v){h.classList.add('hy-a');R[i][2]=1;}strip(h);}else if(v){h.classList.remove('hy-a');back(h);}}
  for(i=0;i<R.length;i++)if(R[i][2]){h=R[i][0];h.__hyx=sig(h,getComputedStyle(h));}}
 function put(h){if(h.__hyq)return;h.__hyq=1;Q.push(h);if(!raf)raf=requestAnimationFrame(flush);}
 if(window.ResizeObserver)ro=new ResizeObserver(function(es){for(var i=0;i<es.length;i++)put(es[i].target);});
 function watch(h){if(h.__hyw)return;h.__hyw=1;if(ro)ro.observe(h);put(h);}
 function scan(root){if(!root)return;if(root.nodeType===3){var p=root.parentNode;p=p&&p.closest?p.closest(SEL):null;if(p){watch(p);put(p);}return;}
  if(root.nodeType!==1)return;if(root.matches&&root.matches(SEL))watch(root);else if(root.closest){var c=root.closest(SEL);if(c)put(c);}
  var l=root.querySelectorAll?root.querySelectorAll(SEL):[];for(var i=0;i<l.length;i++)watch(l[i]);}
 function all(){var l=document.querySelectorAll(SEL);for(var i=0;i<l.length;i++){l[i].__hyx=null;watch(l[i]);put(l[i]);}}      /* Schrift geladen, Seite fertig: auch Überschriften im Notfall-Zustand neu beurteilen */
 all();
 if(!ro){window.addEventListener('resize',all);window.addEventListener('hashchange',function(){setTimeout(all,60);});}
 window.addEventListener('load',all);if(document.fonts&&document.fonts.ready&&document.fonts.ready.then)document.fonts.ready.then(all);
 return scan;})();

/* ---------------- Leistungsseite rendern ---------------- */
/* Welche Angaben helfen bei einer Anfrage (je Leistung) – nur Angaben, keine Versprechen */
var INFO={
 hauswartung:['Ort und Adresse der Liegenschaft','Anzahl Wohnungen und Hauseingänge','Welche Arbeiten regelmässig anfallen (z. B. Treppenhaus, Umgebung, Kontrollgänge)','Gewünschter Rhythmus und Starttermin'],
 technik:['Ort und Art der Liegenschaft','Vorhandene Anlagen (Heizung, Lüftung, Lift) und bestehende Serviceverträge','Gewünschte Kontrollintervalle','Ansprechperson und Zugang zum Technikraum'],
 sanitaer:['Was defekt ist und wo (Bad, Küche, WC)','Ein oder zwei Fotos der Armatur, des Siphons oder des Spülkastens','Marke oder Typ, falls bekannt','Bei Mietwohnungen: ob die Verwaltung informiert ist'],
 renovation:['Was beschädigt ist und wo','Ein oder zwei Fotos','Ungefähre Fläche bei Malerarbeiten','Gewünschter Termin'],
 gartenunterhalt:['Ort und ungefähre Grösse der Fläche','Was zu tun ist: Rasen, Hecken, Rabatten, Laub','Einmalig oder regelmässig über das Jahr','Fotos des heutigen Zustands'],
 aufbereitung:['Objektart, Grösse und Ort','Heutiger Zustand, am besten mit Fotos','Ziel: Verkauf, Neuvermietung oder Fotos','Gewünschter Übergabetermin'],
 verkauf:['Objektart, Ort und ungefähre Grösse','Ob Sie verkaufen oder vermitteln möchten','Gewünschter Zeitpunkt','Vorhandene Unterlagen wie Grundriss oder Fotos'],
 fotografie:['Objektart und Ort','Gewünschte Aufnahmen: Fotos, Drohne oder 360°-Rundgang','Verwendungszweck, z. B. Inserat oder Dokumentation','Gewünschter Termin'] };
var SICON={hauswartung:'house',technik:'key',sanitaer:'drop',renovation:'box',gartenunterhalt:'leaf',aufbereitung:'clean',verkauf:'tag',fotografie:'camera'};
function renderService(key){
  var d=S[key], h='';
  h+='<section class="phead"><div class="wrap"><div>';
  h+='<p class="crumbs mono"><a href="#start">Start</a><span>/</span><a href="#leistungen">Leistungen</a><span>/</span><span>'+esc(d.name)+'</span></p>';
  h+='<p class="k" style="margin-top:22px"><i class="ico" data-icon="'+(SICON[key]||'house')+'"></i><span class="mono">'+esc(d.name)+' · Zürich, Aargau &amp; Zug</span></p>';
  h+='<h1>'+esc(d.h1).replace(/(\S+\s\S+)$/,'<b>$1</b>')+'</h1><p class="lead" style="color:#DAD8D0;max-width:46ch">'+esc(d.intro)+'</p>';
  h+='<div style="margin-top:30px;display:flex;flex-wrap:wrap;gap:12px"><a class="btn" href="#offerte" data-pre="'+key+'" data-mode="'+(d.mode||'')+'">'+esc(d.cta)+' <i class="a" aria-hidden="true"></i></a>';
  var refT=document.querySelector('template[data-ref="'+key+'"]');   /* echter, freigegebener Referenzbericht (rise.json → references.items) */
  h+='<a class="btn ghost on-dark" href="#umfang-'+key+'">Leistungsumfang <i class="a" aria-hidden="true"></i></a>'+(refT?'<a class="btn ghost on-dark" href="#referenz-'+key+'">Ausgeführtes Projekt ansehen <i class="a" aria-hidden="true"></i></a>':'')+'</div></div>';
  h+='<figure class="fig"><div class="illu" data-illu="'+d.illu+'"></div><figcaption class="review-only">Bildplatzhalter · echtes Foto '+esc(d.name)+'</figcaption></figure></div></section>';
  // Umfang
  h+='<section class="sec" id="umfang-'+key+'"><div class="wrap side-l"><div><p class="mono eyebrow">Leistungsumfang</p><h2 class="h2" style="font-size:clamp(1.8rem,3.4vw,2.8rem)">Was wir übernehmen.</h2>';
  if(d.scope.some(function(s){return s[2];}))h+='<p class="review-only placeholder-box" style="margin-top:22px;font-size:.92rem">Gelb markierte Punkte sind noch zu bestätigen (zulässige Arbeiten, Qualifikation, Bewilligungen). In der öffentlichen Ansicht sind sie ausgeblendet.</p>';
  h+='</div><div class="scope" style="margin-top:0">';
  d.scope.forEach(function(s){h+='<div'+(s[2]?' class="unconfirmed"':'')+'><b>'+esc(s[0])+(s[2]?'<span class="tbc">zu bestätigen</span>':'')+'</b><p>'+esc(s[1])+'</p></div>';});
  h+='</div></div>';
  if(d.note)h+='<div class="wrap" style="margin-top:40px"><p class="note">'+esc(d.note)+'</p></div>';
  h+='</section>';
  if(refT)h+=refT.innerHTML;
  if(d.extra)h+='<section class="sec paper" style="padding-block:clamp(56px,7vw,96px)"><div class="wrap side-l"><div><p class="mono eyebrow">Gut zu wissen</p></div><div><h2 class="h3" style="font-size:clamp(1.5rem,2.4vw,2rem);margin-bottom:14px">'+esc(d.extra[0])+'</h2><p class="prose">'+esc(d.extra[1])+'</p></div></div></section>';
  // Zielgruppen + Ablauf
  h+='<section class="sec dark"><div class="wrap"><div class="side-l"><div><p class="mono eyebrow" style="color:var(--lime)">Geeignet für</p></div><ul class="aud">';
  d.aud.forEach(function(a){h+='<li>'+esc(a)+'</li>';});
  h+='</ul></div>';
  if(INFO[key]){h+='<hr class="rule" style="margin:clamp(48px,6vw,80px) 0 0"><div class="side-l" style="margin-top:40px"><div><p class="mono eyebrow" style="color:var(--lime)">Das hilft bei Ihrer Anfrage</p></div><ul class="info-list">';
    INFO[key].forEach(function(x){h+='<li>'+esc(x)+'</li>';});h+='</ul></div>';}
  h+='<hr class="rule" style="margin:clamp(48px,6vw,80px) 0 0"><p class="mono eyebrow" style="margin-top:40px">So geht es weiter</p><ol class="steps" style="border-color:var(--line-d);margin-top:20px">';
  d.steps.forEach(function(s,i){h+='<li style="border-color:var(--line-d)"><span class="n" style="color:var(--stone-d)">'+(i+1)+'</span><b>'+esc(s[0])+'</b><span class="muted">'+esc(s[1])+'</span></li>';});
  h+='</ol></div></section>';
  // FAQ
  h+='<section class="sec"><div class="wrap faqwrap"><div><p class="mono eyebrow">Häufige Fragen</p><h2 class="h2" style="font-size:clamp(1.8rem,3.4vw,2.8rem)">'+esc(d.name)+'</h2></div><div class="faq">';
  d.faq.forEach(function(f){h+='<details><summary>'+esc(f[0])+' <span class="pm"></span></summary><p>'+esc(f[1])+'</p></details>';});
  h+='</div></div></section>';
  // CTA
  h+='<section class="sec paper" style="padding-block:clamp(56px,7vw,96px)"><div class="wrap cta-band"><h2>Anfrage für '+esc(d.name)+' stellen.</h2><div class="acts"><a class="btn inkb" href="#offerte" data-pre="'+key+'" data-mode="'+(d.mode||'')+'">'+esc(d.cta)+' <i class="a" aria-hidden="true"></i></a>';
  if(d.book)h+='<a class="btn ghost" href="'+BOOK+d.book[1]+'" target="_blank" rel="noopener">'+esc(d.book[0])+' ↗</a>';
  h+='</div></div>';
  if(d.books){h+='<div class="wrap" style="margin-top:28px;display:flex;flex-wrap:wrap;gap:10px 22px"><span class="mono muted">Weitere Termine:</span>';d.books.forEach(function(b){h+='<a class="lnk" href="'+BOOK+b[1]+'" target="_blank" rel="noopener">'+esc(b[0])+' ↗</a>';});h+='</div>';}
  h+='</section>';
  // Verwandte
  h+='<section class="sec" style="padding-block:clamp(48px,6vw,80px)"><div class="wrap"><p class="mono eyebrow">Passt dazu</p><div class="related">';
  d.rel.forEach(function(r){var x=S[r];h+='<a href="#'+r+'"><span class="mono muted">'+x.nr+' · '+esc(x.area)+'</span><b style="font-size:1.2rem">'+esc(x.name)+' →</b></a>';});
  h+='</div></div></section>';
  var el=document.getElementById('leistungPage');el.innerHTML=h;paintIllus(el);paintArrows(el);paintIcons(el);
}
function renderOverview(){
  var h='<div class="related" style="grid-template-columns:1fr">';
  ORDER.forEach(function(k){var d=S[k];h+='<a href="#'+k+'" style="grid-template-columns:5rem minmax(0,1fr) minmax(0,1.4fr);display:grid;gap:8px 24px;align-items:baseline;padding:26px 0;border-left:0"><span class="mono muted">'+d.nr+'</span><b style="font-size:clamp(1.3rem,2.4vw,1.9rem);font-stretch:108%;font-family:var(--f-display)">'+esc(d.name)+'</b><span class="muted">'+esc(d.intro.split('. ')[0].replace(/\.+$/,''))+'.</span></a>';});
  h+='</div>';
  var el=document.getElementById('overviewList');el.innerHTML=h;
}
var mq=window.matchMedia('(max-width:700px)');
/* V17.1: schmal einspaltig – Nummer, Titel, Beschreibung untereinander in voller Breite (vorher rutschte die Beschreibung in die 3-rem-Nummernspalte) */
function fixOverview(){document.querySelectorAll('#overviewList a').forEach(function(a){a.style.gridTemplateColumns=mq.matches?'minmax(0,1fr)':'5rem minmax(0,1fr) minmax(0,1.4fr)';a.style.rowGap=mq.matches?'6px':'';});}

/* ---------------- Seitentitel ---------------- */
var META={
 start:['ImmoReady – Hauswartung & Liegenschaftsbetreuung | Zürich, Aargau, Zug','Hauswartung, technischer Gebäudeunterhalt, Gartenunterhalt, Sanitärarbeiten, Kleinreparaturen und Immobilienaufbereitung für Verwaltungen und Eigentümer in Zürich, Aargau und Zug.'],
 leistungen:['Leistungen rund um Ihre Liegenschaft | ImmoReady','Hauswartung, technischer Gebäudeunterhalt, Sanitärarbeiten, Kleinreparaturen, Gartenunterhalt, Immobilienaufbereitung, Präsentation und Vermittlung in Zürich, Aargau und Zug.'],
 verwaltungen:['Liegenschaftsbetreuung für Immobilienverwaltungen | ImmoReady','Objektbetreuung, technischer Unterhalt und Komplettbetreuung für Immobilienverwaltungen in Zürich, Aargau und Zug – ein zentraler Ansprechpartner, Pauschalangebote, Rahmenverträge.'],
 ueber:['Über ImmoReady | Liegenschaftsbetreuung Zürich, Aargau, Zug','ImmoReady betreut Liegenschaften für Verwaltungen und Eigentümer: zuverlässig, dokumentiert und mit modernen digitalen Abläufen.'],
 offerte:['Offerte anfragen | ImmoReady','Unverbindliche Offerte für Hauswartung, technischen Unterhalt, Sanitär, Reparaturen, Garten oder Aufbereitung anfragen – kurzes Formular, kostenlos.'],
 kontakt:['Kontakt | ImmoReady','ImmoReady erreichen: Telefon 078 630 93 33, E-Mail info@immoready.ch. Einsatzgebiet Zürich, Aargau und Zug.'],
 impressum:['Impressum | ImmoReady','Impressum von ImmoReady.'],
 datenschutz:['Datenschutz | ImmoReady','Datenschutzerklärung von ImmoReady.'],
 umsetzung:['Umsetzungsmappe | ImmoReady Relaunch','Interne Übergabe zum Relaunch.']
};
ORDER.forEach(function(k){META[k]=S[k].seo;});

/* ---------------- Router ---------------- */
var PAGES=['start','leistungen','verwaltungen','ueber','offerte','kontakt','impressum','datenschutz','umsetzung'];
var current=null;
function show(page){
  document.querySelectorAll('[data-page]').forEach(function(p){p.hidden=p.getAttribute('data-page')!==page;});
}
/* Seitenwechsel und Sprungziele: sofort ans Ziel. html scrollt weich (scroll-behavior) – ohne 'instant' führe ein Seitenwechsel
   sichtbar durch die ganze vorherige Scrollstrecke (bis über eine Sekunde, auf dem Handy mitten durch den Rundgang). */
function toTop(){try{window.scrollTo({top:0,left:0,behavior:'instant'});}catch(e){window.scrollTo(0,0);}}
function jumpTo(el,inst){try{el.scrollIntoView(inst?{behavior:'instant',block:'start'}:{block:'start'});}catch(e){el.scrollIntoView();}}
var pageWas=null;
/* Zurück/Vor im Verlauf (Browser-Zurück, Wischgeste am Handy): wieder an die Stelle, an der die Seite verlassen wurde, und der
   Fokus auf den Link, über den sie verlassen wurde. Ohne das hing es von der Höhe der verlassenen Seite ab: Passte die gemerkte
   Lage in die verlassene Seite, stellte der Browser sie VOR dem Seitenwechsel her und toTop() verwarf sie (Seitenanfang); passte
   sie nicht, kam sie verspätet und bis rund 50 px daneben. Jeder Verlaufseintrag bekommt eine Nummer (history.state.irH); dazu
   merkt sich die Seite die letzte Scrolllage und den zuletzt benutzten Link. Die Startseite mit dem Rundgang stellt ihre Lage
   selbst her (tour-media.js) und bleibt hier aussen vor. Nichts wird abgefangen – es wird nur gescrollt und fokussiert. */
var HIS={},hN=0,hCur=0,hHash=null,hIn=0;
function hSeen(){try{var st=history.state;if(st&&st.irH!==undefined){hN=Math.max(hN,st.irH);hCur=st.irH;return true;}
  var o={},k;if(st&&typeof st==='object')for(k in st)o[k]=st[k];o.irH=hCur=++hN;history.replaceState(o,'');}catch(e){hCur=0;}return false;}
function hRec(){return HIS[hCur]||(HIS[hCur]={});}
window.addEventListener('scroll',function(){if(hCur&&pageWas!=='start'&&(location.hash||'')===hHash)hRec().y=window.pageYOffset||document.documentElement.scrollTop||0;},{passive:true});   /* nur solange die Adresse noch zum Eintrag gehört: Scroll-Ereignisse des Seitenwechsels selbst zählen nicht */
function hLinks(pg,hr){var o=[],all=pg.getElementsByTagName('a');for(var i=0;i<all.length;i++)if(all[i].getAttribute('href')===hr)o.push(all[i]);return o;}   /* alle Links einer Seite mit derselben Adresse (ohne Selektor aus fremdem Text) */
document.addEventListener('click',function(e){var a=e.target&&e.target.closest?e.target.closest('a[href^="#"]'):null;if(!a||!hCur)return;
  var pg=a.closest('[data-page]'),hr=a.getAttribute('href');hRec().a=pg?[hr,Math.max(0,hLinks(pg,hr).indexOf(a))]:a;},true);
['wheel','touchstart','keydown','pointerdown'].forEach(function(t){window.addEventListener(t,function(){hIn=Date.now();},{passive:true,capture:true});});
function hLink(rec,page){var a=rec&&rec.a,pg;if(!a)return null;
  try{if(!a.nodeType){pg=document.querySelector('[data-page="'+page+'"]');a=pg?hLinks(pg,a[0])[a[1]]:null;}   /* Leistungsseiten werden neu aufgebaut: derselbe Link an derselben Stelle */
    return a&&document.contains(a)&&a.offsetParent&&!(a.closest&&a.closest('[inert],[hidden]'))&&a.tabIndex>=0?a:null;}catch(e){return null;}}
function hPut(y){var id=hCur,t0=Date.now(),n=0;
  var put=function(){var cy=window.pageYOffset||document.documentElement.scrollTop||0;if(Math.abs(cy-y)>1){try{window.scrollTo({top:y,left:0,behavior:'instant'});}catch(e){window.scrollTo(0,y);}}};
  put();(function again(){if(hCur!==id||hIn>t0||++n>24)return;put();requestAnimationFrame(again);})();}   /* der Browser stellt seine eigene, oft falsche Lage teils erst nach dem nächsten Layout her – bis dahin nachstellen, ausser es kommt eine Eingabe */
function route(){
  var h=(location.hash||'').replace('#','')||'start', page, target=null;
  if(ALIAS[h]){try{history.replaceState(null,'','#'+ALIAS[h]);}catch(e){}h=ALIAS[h];}
  if(S[h]){page='leistung';renderService(h);}
  else if(PAGES.indexOf(h)>-1){page=h;}
  else {var el=document.getElementById(h);
    if(el&&el.closest('[data-page]')){page=el.closest('[data-page]').getAttribute('data-page');target=el;}
    else if(h.indexOf('umfang-')===0&&S[h.slice(7)]){page='leistung';renderService(h.slice(7));target=document.getElementById(h);}
    else page='start';}
  var key=S[h]?h:page;
  if(page==='leistung'&&!S[h]&&target){/* Anker innerhalb Leistungsseite */}
  show(page);
  var fr=document.getElementById('formRoot'),slot=document.getElementById(page==='offerte'?'formSlotPage':'formSlotHome');if(fr&&slot&&fr.parentNode!==slot)slot.appendChild(fr);
  document.body.className=document.body.className.replace(/\broute-\S+/g,'').trim()+' route-'+page;
  var m=META[S[h]?h:page]||META.start; document.title=m[0];
  var md=document.querySelector('meta[name=description]'); if(md)md.setAttribute('content',m[1]);
  if(page==='offerte')applyPreset();
  if(page==='verwaltungen')buildVw();
  if(page==='umsetzung')renderUmsetzung();
  document.querySelectorAll('.nav a, .mnav a').forEach(function(a){var t=a.getAttribute('href').slice(1);if(t===key||(page==='leistung'&&t==='leistungen'))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  closeMenus();
  var trav=hSeen(),rec=(trav&&page!=='start'&&HIS[hCur])||null,fa=rec&&current!==null?hLink(rec,page):null;   /* trav: dieser Eintrag wurde schon besucht (Zurück/Vor) */
  if(rec&&rec.y>4&&current!==h){hPut(rec.y);if(current!==null){try{(fa||document.getElementById('main')).focus({preventScroll:true});}catch(e){}}}
  else if(target){
    /* erster Aufruf mit Sprungziel (z. B. «Tour überspringen» noch während des Ladens getippt): Der Browser ist der Sprungmarke
       schon gefolgt. Steht das Ziel bereits oben im Bild, bleibt die Seite stehen – sonst ruckte der Inhalt beim Start des
       Skripts um die Differenz zur gemessenen Kopfhöhe (in der Vorschau mit Hinweisband über 100 px). */
    var tr=pageWas===null?target.getBoundingClientRect():null;
    if(!(tr&&tr.top>-8&&tr.top<window.innerHeight*.4&&(window.pageYOffset||document.documentElement.scrollTop)>2))jumpTo(target,pageWas!==page);}   /* anderer Bereich der Website oder erster Aufruf: sofort; innerhalb derselben Seite weich */
  else if(current!==h){toTop();/* V17.1: beim ersten Laden Fokus nicht verschieben – der Skip-Link bleibt erster Tabstopp */if(current!==null){var mn=fa||document.getElementById('main');mn.focus({preventScroll:true});}}
  current=h; pageWas=page; hHash=location.hash||''; lazyIllus(); observeReveal(); collectPlx(); onFrame();
}
window.addEventListener('hashchange',route);
/* Klick auf ein Sprungziel, das schon in der Adresse steht (z. B. zum zweiten Mal «Tour überspringen»): Es gibt kein hashchange –
   trotzdem sofort hinführen und den Tastaturfokus dorthin legen (der nächste Tab geht im Zielabschnitt weiter). */
document.addEventListener('click',function(e){var a=e.target.closest?e.target.closest('a[href^="#"]'):null;if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;
  var h=a.getAttribute('href');if(h.length<2||h!==location.hash)return;var el=document.getElementById(h.slice(1));if(!el||!el.offsetParent)return;
  e.preventDefault();jumpTo(el,true);if(!el.hasAttribute('tabindex'))el.setAttribute('tabindex','-1');try{el.focus({preventScroll:true});}catch(x){}});
/* V17.1: Skip-Link springt zum Inhalt der aktuellen Seite, ohne den Hash zu ändern (vorher führte #main über den Router zur Startseite) */
(function(){var sk=document.querySelector('.skip');if(sk)sk.addEventListener('click',function(e){e.preventDefault();var mn=document.getElementById('main');mn.focus({preventScroll:true});mn.scrollIntoView({block:'start'});});})();

/* ---------------- Navigation ---------------- */
var ddBtn=document.getElementById('ddBtn'), ddP=document.getElementById('ddLeistungen');
var burger=document.getElementById('burger'), mnav=document.getElementById('mnav');
function setDd(o){ddBtn.setAttribute('aria-expanded',String(o));ddP.classList.toggle('open',o);ddP.inert=!o;}
ddP.hidden=false;ddP.inert=true;
function closeMenus(){setDd(false);if(mnav.dataset.open==='true'){mnav.dataset.open='false';burger.setAttribute('aria-expanded','false');document.body.style.overflow='';}}
var ddHoverAt=0;
ddBtn.addEventListener('click',function(e){e.stopPropagation();var o=ddBtn.getAttribute('aria-expanded')==='true';if(o&&Date.now()-ddHoverAt<600)return;setDd(!o);if(!o&&e.detail===0)ddP.querySelector('a').focus();});
/* Desktop: Menü öffnet bei Maus mit kurzer Absicht, schliesst mit etwas Toleranz */
(function(){var dd=ddBtn.closest('.dd'),t=null;dd.addEventListener('pointerenter',function(e){if(e.pointerType!=='mouse')return;clearTimeout(t);t=setTimeout(function(){if(ddBtn.getAttribute('aria-expanded')!=='true')ddHoverAt=Date.now();setDd(true);},80);});dd.addEventListener('pointerleave',function(e){if(e.pointerType!=='mouse')return;clearTimeout(t);t=setTimeout(function(){setDd(false);},220);});})();
document.addEventListener('click',function(e){if(!e.target.closest('.dd'))setDd(false);});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){var wasDd=ddP.classList.contains('open'), wasM=mnav.dataset.open==='true';closeMenus();if(wasDd)ddBtn.focus();if(wasM)burger.focus();}});
burger.addEventListener('click',function(){mnav.dataset.open='true';burger.setAttribute('aria-expanded','true');document.body.style.overflow='hidden';document.getElementById('mclose').focus();});
document.getElementById('mclose').addEventListener('click',function(){closeMenus();burger.focus();});
/* V17.1: wird das Fenster bei offenem Menü so breit, dass der Menüknopf verschwindet (Drehen, Fenstergrösse), Menü schliessen –
   sonst blieb die Seite gesperrt */
window.addEventListener('resize',function(){if(mnav.dataset.open==='true'&&!burger.getClientRects().length)closeMenus();});
mnav.addEventListener('click',function(e){if(e.target.closest('a'))closeMenus();});

/* Vorauswahl aus Links */
var preset=null;
document.addEventListener('click',function(e){var a=e.target.closest('a[href="#offerte"]');if(!a)return;
  preset={leistung:a.dataset.pre||'',mode:a.dataset.mode||'',kunde:a.dataset.kunde||'',anliegen:a.dataset.anliegen||''};
  if(location.hash==='#offerte'){applyPreset();window.scrollTo(0,0);}
});

/* Kopieren */
document.addEventListener('click',function(e){var b=e.target.closest('[data-copy]');if(!b)return;var t=b.dataset.copy;
  function done(){var o=b.textContent;b.textContent='Kopiert';setTimeout(function(){b.textContent=o;},1600);}
  try{navigator.clipboard.writeText(t).then(done,function(){sel(b);});}catch(err){sel(b);}
  function sel(btn){var a=btn.previousElementSibling;var r=document.createRange();r.selectNodeContents(a);var s=window.getSelection();s.removeAllRanges();s.addRange(r);}
});

/* Prüfhinweise */
var rt=document.getElementById('reviewToggle');
try{var saved=localStorage.getItem('ir-review');if(saved==='0'){rt.checked=false;}}catch(e){}
function applyReview(){document.body.classList.toggle('review',rt.checked);try{localStorage.setItem('ir-review',rt.checked?'1':'0');}catch(e){}}
rt.addEventListener('change',applyReview);applyReview();

/* Tastatur offen (mobile) */
/* Bildschirmtastatur: Kontaktleiste ausblenden (Texteingabe fokussiert oder sichtbarer Bereich deutlich kleiner) */
var KBSEL='input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=submit]):not([type=range]),textarea,select';   /* Schieberegler (Vorher-Nachher) öffnet keine Tastatur */
function kbSync(){var vv=window.visualViewport,small=!!vv&&vv.height<window.innerHeight-120,f=document.activeElement&&document.activeElement.matches&&document.activeElement.matches(KBSEL);document.body.classList.toggle('kb-open',!!(f||small));}
document.addEventListener('focusin',kbSync);document.addEventListener('focusout',function(){setTimeout(kbSync,0);});
if(window.visualViewport)window.visualViewport.addEventListener('resize',kbSync);

/* Scroll-Einblendung: nur Elemente unterhalb des ersten Bildschirms */
var RMQ=window.matchMedia('(prefers-reduced-motion: reduce)'),RM=RMQ.matches;
/* Live-Reaktion, wenn «Bewegung reduzieren» während der Nutzung umgestellt wird */
function onRM(){RM=RMQ.matches;if(RM){pending.forEach(function(el){el.classList.add('in');el.classList.remove('pre');el.style.transitionDelay='';});pending=[];if(revIO)revIO.disconnect();plx.forEach(function(el){el.style.transform='';});}}
if(RMQ.addEventListener)RMQ.addEventListener('change',onRM);else if(RMQ.addListener)RMQ.addListener(onRM);
var pending=[],revIO=null,revT=0;
function revealEl(t,i){t.style.transitionDelay=Math.min(i,4)*60+'ms';t.classList.remove('pre');t.classList.add('in');setTimeout(function(){t.style.transitionDelay='';},1000);}
/* Was ins Bild kommt, meldet ein IntersectionObserver – beim Scrollen wird nichts mehr je Bild ausgemessen (die Fahrt durchs
   Gebäude lief sonst mit rund 30 Layoutmessungen je Bild). Was bei einem Sprung übersprungen wurde, findet ein Durchlauf, der
   höchstens alle 300 ms läuft. Ohne IntersectionObserver wie bisher je Bild. */
function scanReveal(){revT=0;if(!pending.length)return;var vh=innerHeight,n=0;pending=pending.filter(function(el){var r=el.getBoundingClientRect();if(r.top<vh*.92&&r.bottom>0){if(revIO)revIO.unobserve(el);revealEl(el,n++);return false;}if(r.bottom<=0){if(revIO)revIO.unobserve(el);revealEl(el,0);return false;}return true;});}
function checkReveal(){if(!pending.length)return;if(!revIO){scanReveal();return;}if(!revT)revT=setTimeout(scanReveal,300);}
function observeReveal(){if(revIO)revIO.disconnect();pending=[];document.querySelectorAll('[data-page]:not([hidden]) .reveal:not(.in), [data-page]:not([hidden]) .mask:not(.in), [data-page]:not([hidden]) .finale-title:not(.in)').forEach(function(el){var r=el.getBoundingClientRect();if(RM||r.top<innerHeight*.95){el.classList.add('in');el.classList.remove('pre');}else{el.classList.add('pre');pending.push(el);}});
  if(!pending.length||!('IntersectionObserver' in window))return;
  revIO=revIO||new IntersectionObserver(function(es){var n=0;es.forEach(function(e){if(!e.isIntersecting)return;var k=pending.indexOf(e.target);if(k<0)return;pending.splice(k,1);revIO.unobserve(e.target);revealEl(e.target,n++);});},{rootMargin:'0px 0px -8% 0px'});
  pending.forEach(function(el){revIO.observe(el);});}
/* Header kompakt, Parallax */
var plx=[];function collectPlx(){plx=Array.prototype.slice.call(document.querySelectorAll('[data-page]:not([hidden]) [data-parallax]'));}
var ticking=false;
function onFrame(){ticking=false;var y=window.scrollY;checkReveal();checkLazy();document.body.classList.toggle('hdr-compact',y>24);document.body.classList.toggle('scrolled',y>420);
  if(RM||innerWidth<901){plx.forEach(function(el){el.style.transform='';});return;}
  var vh=innerHeight;plx.forEach(function(el){var r=el.parentElement.getBoundingClientRect();if(r.bottom<0||r.top>vh)return;var f=parseFloat(el.dataset.parallax)||.05;var d=(r.top+r.height/2-vh/2)*-f;
    if(el.classList.contains('hero-logo'))el.style.transform='translateY(calc(-50% + '+d.toFixed(1)+'px))';else el.style.transform='translateY('+d.toFixed(1)+'px) scale(1.08)';});}
window.addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(onFrame);}},{passive:true});
window.addEventListener('resize',function(){requestAnimationFrame(onFrame);});
/* V17.1: Kopfhöhe für scroll-padding-top messen (wächst mit grösserer Schrift) */
(function(){var hd=document.querySelector('.hdr');if(!hd)return;function m(){document.documentElement.style.setProperty('--hdrh',Math.ceil(hd.getBoundingClientRect().height)+'px');}m();if(window.ResizeObserver)new ResizeObserver(m).observe(hd);else window.addEventListener('resize',m);})();

/* Vorher-nachher */
document.addEventListener('input',function(e){if(e.target.matches('.ba input[type=range]'))e.target.closest('.ba').style.setProperty('--pos',e.target.value+'%');});

/* V7: Staffelung der Menüeinträge */
document.querySelectorAll('#mnav li').forEach(function(li,i){li.style.setProperty('--i',Math.min(i,8));});

/* V8: FAQ-Akkordeon mit sauberer Höhenanimation (unterbrechbar, über Web Animations API) */
(function(){var RM=window.matchMedia('(prefers-reduced-motion: reduce)');
document.querySelectorAll('.faq details').forEach(function(d){var sm=d.querySelector('summary'),body=d.querySelector('summary~*');if(!body)return;
  var wrap=document.createElement('div');wrap.className='faq-body';d.insertBefore(wrap,body);while(wrap.nextSibling)wrap.appendChild(wrap.nextSibling);
  var anim=null;
  sm.addEventListener('click',function(e){if(RM.matches)return;e.preventDefault();
    var opening=!d.open||d.classList.contains('closing');var from=wrap.getBoundingClientRect().height;
    if(anim){anim.cancel();}
    if(opening){d.classList.remove('closing');d.open=true;}
    var to=opening?wrap.scrollHeight:0;
    if(!opening)d.classList.add('closing');
    d.classList.toggle('is-open',opening);
    anim=wrap.animate([{height:from+'px'},{height:to+'px'}],{duration:opening?320:240,easing:'cubic-bezier(.23,1,.32,1)'});
    anim.onfinish=function(){anim=null;if(!opening){d.open=false;d.classList.remove('closing');}};
  });
  d.addEventListener('toggle',function(){if(!anim)d.classList.toggle('is-open',d.open);});
  if(d.open)d.classList.add('is-open');
});})();

/* V8: Mobile Kontaktleiste blendet sich im Abschluss mit Formular aus (keine Doppelung) – über IntersectionObserver statt
   einer Layoutmessung bei jedem Scroll-Ereignis */
(function(){var fin=document.querySelector('.finale');if(!fin)return;
  if('IntersectionObserver' in window){new IntersectionObserver(function(es){document.body.classList.toggle('in-finale',es[es.length-1].isIntersecting);},{rootMargin:'0px 0px -40% 0px'}).observe(fin);return;}
  function chk(){var r=fin.getBoundingClientRect();document.body.classList.toggle('in-finale',r.top<innerHeight*.6&&r.bottom>0);}
  window.addEventListener('scroll',chk,{passive:true});window.addEventListener('hashchange',function(){setTimeout(chk,50);});})();

/* V8: Leistungs-Chips im Abschluss wählen die Leistung im Formular vor */
document.addEventListener('click',function(e){var c=e.target.closest('.fchip,[data-toform]');if(!c||!document.querySelector('#formSlotHome #qf'))return;e.preventDefault();preset=null;
  if(c.classList.contains('fchip'))document.querySelectorAll('.fchip').forEach(function(x){if(x===c)x.setAttribute('aria-current','true');else x.removeAttribute('aria-current');});
  var r=c.dataset.pre&&document.querySelector('#qf input[name="leistung"][value="'+c.dataset.pre+'"]');
  if(r){r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}));var lab=r.closest('label');if(lab){lab.classList.remove('pulse');void lab.offsetWidth;lab.classList.add('pulse');}}
  var form=document.getElementById('qf');if(form){var rm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;form.scrollIntoView({behavior:rm?'auto':'smooth',block:'start'});setTimeout(function(){var o=document.getElementById('ort');if(o)o.focus({preventScroll:true});},rm?0:450);}
});

/* Premium: Videos «Im Alltag» (rise.json → assets.videos) – laden und spielen erst im Sichtbereich, stumm, mit Pause-Taste.
   Kein automatisches Abspielen (und damit kein Laden) bei «Bewegung reduzieren», im Datensparmodus, bei 2G und solange die
   Bühne des Rundgangs noch gross im Bild steht – Rundgang und Einblicke laufen nie gleichzeitig. Lehnt der Browser das
   automatische Abspielen ab, bleibt das Standbild mit der Abspieltaste. «Im Rundgang ansehen» springt zur Station. */
(function(){var cl=[].slice.call(document.querySelectorAll('.vclip'));if(!cl.length)return;var RM=window.matchMedia('(prefers-reduced-motion: reduce)');
  var cn=navigator.connection||{},SAVE=!!cn.saveData||/2g/.test(cn.effectiveType||''),tourOn=false;
  function set(f,on,user){var v=f.querySelector('video'),b=f.querySelector('.vclip-play');
    if(on){if(!v.src)v.src=v.dataset.src;var pr=v.play();if(pr&&pr.catch)pr.catch(function(){if(!user)f.__denied=true;set(f,false);});}else v.pause();
    b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',on?'Video anhalten':'Video abspielen');f.classList.toggle('playing',on);}
  /* Auf dem Handy stehen die Clips untereinander: Es spielt immer nur einer – der, den die Besucherin selbst gestartet hat,
     sonst der am vollständigsten sichtbare. Vorher liefen bis zu drei Videos gleichzeitig (Rechenzeit, Daten). */
  var ONE=window.matchMedia('(max-width:700px)'),pick=null;
  function sync(){var one=null;if(pick&&!pick.__vis)pick=null;
    if(ONE.matches){one=pick;if(!one)cl.forEach(function(f){if(f.__vis&&!f.dataset.user&&!f.__denied&&(!one||(f.__r||0)>(one.__r||0)+.01))one=f;});}
    cl.forEach(function(f){var on=f.classList.contains('playing');
    if(!f.__vis||tourOn||document.hidden||(ONE.matches&&f!==one)){if(on)set(f,false);}             /* unsichtbar, Rundgang im Bild oder (Handy) ein anderer Clip ist dran: Pause */
    else if(!on&&!RM.matches&&!SAVE&&!f.dataset.user&&!f.__denied)set(f,true);});}
  var io='IntersectionObserver' in window?new IntersectionObserver(function(es){es.forEach(function(e){e.target.__vis=e.isIntersecting;e.target.__r=e.intersectionRatio;});sync();},{threshold:[.35,.6,.85,1]}):null;
  /* Standbilder der Clips erst holen, wenn der Abschnitt näher kommt (anderthalb Bildschirmhöhen): Beim Seitenstart gehören
     Leitung und Rechenzeit dem ersten Bild des Rundgangs und den Stilen – vorher luden vier Standbilder (161 kB) vor dem ersten Bild mit. */
  function poster(f){var v=f.querySelector('video');if(v&&v.dataset.poster&&!v.getAttribute('poster'))v.setAttribute('poster',v.dataset.poster);}
  var pio='IntersectionObserver' in window?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){poster(e.target);pio.unobserve(e.target);}});},{rootMargin:'150% 0px'}):null;
  cl.forEach(function(f){f.querySelector('.vclip-play').addEventListener('click',function(){var v=f.querySelector('video'),on=v.paused&&!f.classList.contains('playing');f.dataset.user=on?'':'paused';f.__denied=false;poster(f);pick=on?f:(pick===f?null:pick);set(f,on,true);if(ONE.matches)sync();});if(io)io.observe(f);else f.__vis=false;if(pio)pio.observe(f);else poster(f);});
  var pin=document.querySelector('#reise .mt-pin');
  if(pin&&io)new IntersectionObserver(function(es){var r=es[es.length-1];tourOn=r.isIntersecting&&r.intersectionRatio>=.5;sync();},{threshold:[0,.25,.5,.75,1]}).observe(pin);
  document.addEventListener('visibilitychange',sync);
  if(ONE.addEventListener)ONE.addEventListener('change',sync);
})();
/* «Im Rundgang ansehen»: Scrollfahrt (data-mt-go = Szene) direkt an die Station; 3D-Rundgang (data-jr-go = Station) wie bisher */
document.addEventListener('click',function(e){var a=e.target.closest('a[data-mt-go]');if(!a||!window.__MT)return;e.preventDefault();window.__MT.show(+a.dataset.mtGo);});
document.addEventListener('click',function(e){var a=e.target.closest('a[data-jr-go]');if(!a)return;e.preventDefault();var i=+a.dataset.jrGo,r=document.getElementById('reise');if(!r)return;
  var rm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;r.scrollIntoView({behavior:rm?'auto':'smooth',block:'start'});
  var t0=Date.now();(function go(){/* erst wenn der Rundgang bereit ist (3D oder Bildmodus), sonst setzt der Scrollstand den Fortschritt wieder auf den Anfang */if(window.__JR&&(window.__jr===true||r.classList.contains('jr-static'))){window.__JR.goStation(i);return;}if(Date.now()-t0<60000)setTimeout(go,200);})();});

/* ---------------- Offertanfrage (einfach, eine Seite) ---------------- */
var LEIST=[['hauswartung','Hauswartung'],['technik','Technischer Gebäudeunterhalt'],['sanitaer','Sanitärarbeiten'],['renovation','Kleinreparaturen & Renovationen'],['gartenunterhalt','Gartenunterhalt'],['aufbereitung','Immobilien\u00adaufbereitung'],['fotografie','Fotografie, Drohne & 360°'],['verkauf','Bewertung & Vermittlung'],['mehrere','Mehrere / noch unklar']];
function radios(name,list,type,cls){return '<div class="opts'+(cls?' '+cls:'')+'">'+list.map(function(o){var id=name+'_'+o[0];return '<label class="opt" for="'+id+'"><input type="'+(type||'radio')+'" id="'+id+'" name="'+name+'" value="'+o[0]+'"><span>'+esc(o[1])+'</span></label>';}).join('')+'</div>';}
function fld(id,label,input,cls,hint){return '<div class="f '+(cls||'')+'"><label for="'+id+'">'+label+'</label>'+(hint?'<span class="hint" id="'+id+'_h" style="margin:0">'+hint+'</span>':'')+input+'<span class="err" id="'+id+'_e" aria-live="polite"></span></div>';}
function txt(id,type,attrs){return '<input type="'+(type||'text')+'" id="'+id+'" name="'+id+'" '+(attrs||'')+'>';}
var OPT=' <small>(optional)</small>';
/* Projektkonfigurator: optionale Angaben zum Objekt. Sie werden der Beschreibung vorangestellt (Wix-Formular unverändert). */
var OBJ=[['','Bitte wählen'],['wohnung','Wohnung'],['efh','Einfamilienhaus'],['mfh','Mehrfamilienhaus'],['gewerbe','Gewerbe oder Büro'],['aussen','Garten oder Aussenanlage'],['andere','Anderes']];
var INTV=[['','Bitte wählen'],['woechentlich','Wöchentlich'],['zweiwoechentlich','Alle zwei Wochen'],['monatlich','Monatlich'],['saisonal','Saisonal / nach Absprache']];
function sel(id,list){return '<select id="'+id+'" name="'+id+'">'+list.map(function(o){return '<option value="'+o[0]+'">'+esc(o[1])+'</option>';}).join('')+'</select>';}
function lbl(list,v){var o=list.filter(function(x){return x[0]===v&&v;})[0];return o?o[1]:'';}
/* Das Wix-Formular «Offertanfragen» kennt nur die bisherigen Leistungsschlüssel (feste Auswahl). Neue Leistungen werden kompatibel
   übermittelt; der genaue Leistungsname steht in der ersten Zeile der Beschreibung. Nach Freigabe: Auswahl in Wix erweitern, Zuordnung entfernen. */
var WIXKEY={aufbereitung:'raeumung',technik:'mehrere',renovation:'mehrere'};
function objLines(){var L=[],lk=val('leistung'),o=lbl(OBJ,val('objektart')),an=val('anliegen'),g=val('groesse'),i=val('auftrag')==='laufend'?lbl(INTV,val('intervall')):'',t=val('termin');
  if(WIXKEY[lk])L.push('Leistung: '+lbl(LEIST,lk).replace(/\u00ad/g,''));if(an)L.push('Anliegen: '+an);if(o)L.push('Objektart: '+o);if(g)L.push('Grösse: '+g);if(i)L.push('Intervall: '+i);if(t)L.push('Wunschtermin: '+t);return L;}
function fullText(){var L=objLines();return (L.length?'['+L.join(' · ')+']\n':'')+val('beschreibung');}
function buildForm(){
  var h='<form id="qf" class="form" novalidate aria-labelledby="qfTitle"><h2 class="sr" id="qfTitle">Offertanfrage</h2>';
  if(!FORM_EP()&&!WIXF())h+='<div class="demo-flag" role="note" style="margin-bottom:18px"><b>Vorschau – Formular nicht verbunden</b><span>Eingaben werden geprüft, aber nicht gesendet und nicht gespeichert.</span></div>';
  h+='<div class="failbox" id="failbox" role="alert" hidden><b>Ihre Anfrage konnte nicht gesendet werden.</b><br><span id="failWhy"></span>Ihre Eingaben sind erhalten. Bitte versuchen Sie es erneut oder rufen Sie uns an: 078 630 93 33.</div>';
  h+='<div class="errsum" id="errsum" tabindex="-1" hidden><b>Bitte prüfen Sie folgende Angaben:</b><ul></ul></div>';
  h+='<div class="fgroup"><h3><span>01</span>Ihr Anliegen</h3>';
  h+='<input type="hidden" id="anliegen" name="anliegen"><p class="anl" id="anlNote" hidden><span id="anlText"></span><button type="button" id="anlX" aria-label="Anliegen entfernen">×</button></p>';
  h+='<fieldset id="fs_leistung" aria-describedby="leistung_e" style="margin:0"><legend class="lbl" style="font-size:.95rem">Welche Leistung benötigen Sie?</legend>'+radios('leistung',LEIST)+'<span class="err" id="leistung_e" aria-live="polite"></span></fieldset>';
  h+='<fieldset style="margin:0"><legend class="lbl" style="font-size:.95rem">Einmaliger Auftrag oder regelmässige Betreuung?'+OPT+'</legend>'+radios('auftrag',[['einzel','Einmalig'],['laufend','Regelmässig']],'radio','seg')+'</fieldset></div>';
  h+='<div class="fgroup"><h3><span>02</span>Ihr Objekt</h3><div class="fields">';
  h+=fld('ort','Ort oder Postleitzahl',txt('ort','text','autocomplete="address-level2" placeholder="z. B. Baden oder 5400"'),'');
  h+=fld('objektart','Objektart'+OPT,sel('objektart',OBJ),'s3');
  h+=fld('groesse','Grösse'+OPT,txt('groesse','text','placeholder="z. B. 4,5 Zimmer oder 400 m²"'),'s3');
  h+='<div class="f s3" id="f_intervall" hidden><label for="intervall">Intervall'+OPT+'</label>'+sel('intervall',INTV)+'</div>';
  h+=fld('termin','Wunschtermin'+OPT,txt('termin','text','placeholder="z. B. ab März oder Ende Monat"'),'s3');
  h+=fld('beschreibung','Beschreibung','<textarea id="beschreibung" name="beschreibung" aria-describedby="beschreibung_h beschreibung_e"></textarea>','','Worum geht es? Bei Sanitär: Was ist defekt und wo? Verwaltungen können mehrere Objekte auflisten.');
  if(WIXF())h+='<div class="f"><span class="lbl">Fotos'+OPT+'</span><p class="hint" style="margin:0">Fotos können Sie nach unserer Antwort per E-Mail an info@immoready.ch senden.</p></div>';
  else h+='<div class="f"><span class="lbl" id="fotoLbl">Fotos'+OPT+'</span><div class="upload" id="drop"><span class="muted" style="font-size:.92rem">Bis zu 5 Bilder (JPG, PNG, HEIC), je max. 10 MB.</span><input type="file" id="fotos" name="fotos" accept="image/jpeg,image/png,image/heic,image/heif,.jpg,.jpeg,.png,.heic,.heif" multiple class="sr" aria-labelledby="fotoLbl"><label class="btn ghost sm" for="fotos" style="cursor:pointer">Fotos auswählen</label><ul class="files" id="fileList"></ul></div><span class="err" id="fotos_e" aria-live="polite"></span></div>';
  h+='</div></div>';
  h+='<div class="fgroup" style="border-bottom:0;margin-bottom:0"><h3><span>03</span>Ihre Kontaktdaten</h3><div class="fields">';
  h+=fld('name','Name',txt('name','text','autocomplete="name"'),'');
    h+=fld('email','E-Mail',txt('email','email','autocomplete="email" placeholder="name@beispiel.ch"'),'s3');
  h+=fld('tel','Telefon <small id="telReq">(optional)</small>',txt('tel','tel','autocomplete="tel" placeholder="079 123 45 67"'),'s3');
    h+='<div class="f" aria-hidden="true" style="position:absolute;left:-9999px"><label for="website">Website</label><input id="website" name="website" tabindex="-1" autocomplete="off"></div>';
  h+='<p class="privacy">Wir verwenden Ihre Angaben'+(WIXF()?'':' und Fotos')+' nur, um Ihre Anfrage zu bearbeiten und mit Ihnen Kontakt aufzunehmen. Keine Weitergabe zu Werbezwecken, keine Newsletter-Anmeldung. Mehr dazu in der <a href="#datenschutz">Datenschutzerklärung</a>.</p>';
  h+='</div></div>';
  h+='<div class="fnav"><span class="review-only" style="font-size:.85rem"><label style="display:inline-flex;gap:8px;align-items:center;cursor:pointer"><input type="checkbox" id="simFail"> Demo: Übermittlungsfehler testen</label></span><button type="submit" class="btn inkb" id="next" data-primary>Unverbindliche Offerte anfragen <span class="spin" aria-hidden="true"></span><i class="a" aria-hidden="true"></i></button><span class="sr" id="busyMsg" aria-live="polite"></span></div>';
  h+='</form><div id="result" class="result" hidden tabindex="-1"></div>';
  var root=document.getElementById('formRoot');root.innerHTML=h;paintArrows(root);wireForm();
}
var files=[];
/* V17.1: Übermittlung an die Velo-HTTP-Funktionen (wix/backend/http-functions.js). Endpunkt aus rise.json → wix.formEndpoint;
   ohne Endpunkt bleibt der Demo-Modus. Erfolg erst nach bestätigter Annahme (HTTP 200 mit ok und Referenz). */
function FORM_EP(){var c=window.IR_RISE||{};return typeof c.formEndpoint==='string'&&/^https:\/\//.test(c.formEndpoint)?c.formEndpoint.replace(/\/$/,''):'';}
/* Livegang: Offertanfragen über Wix Forms (Headless, anonymer Besucher-Token; Formular und öffentliche OAuth-Client-ID aus
   rise.json → wix.forms). Erfolg erst, wenn Wix die Speicherung mit einer Referenz bestätigt. Keine Fotos (Plan ohne Datei-Upload). */
function WIXF(){var c=(window.IR_RISE||{}).forms;return c&&/^[0-9a-f-]{36}$/.test(c.clientId||'')&&/^[0-9a-f-]{36}$/.test(c.formId||'')?c:null;}
var WIXT=null;
function wixToken(c){if(WIXT&&WIXT.exp>Date.now())return Promise.resolve(WIXT.t);
  return fetchT('https://www.wixapis.com/oauth2/token',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({clientId:c.clientId,grantType:'anonymous'})},15000)
    .then(function(r){if(!r.ok)throw xerr('server');return r.json();}).then(function(j){if(!j||!j.access_token)throw xerr('server');WIXT={t:j.access_token,exp:Date.now()+((j.expires_in||3600)-60)*1000};return WIXT.t;});}
function sendWixForm(c,b){b=b||payload();var sub={leistung:WIXKEY[b.leistung]||b.leistung,ort:b.ort,beschreibung:b.beschreibung,name:b.name,email:b.email};
  if(b.auftrag)sub.auftrag=b.auftrag;if(b.tel)sub.tel=b.tel;
  return wixToken(c).then(function(t){return fetchT('https://www.wixapis.com/form-submission-service/v4/submissions',{method:'POST',headers:{'Content-Type':'application/json',Authorization:t},body:JSON.stringify({submission:{formId:c.formId,submissions:sub}})},20000);})
    .then(function(r){return r.json().catch(function(){return {};}).then(function(j){var s=j&&j.submission;
      if(r.status===400){var f={};((j&&j.details&&j.details.validationError&&j.details.validationError.fieldViolations)||[]).forEach(function(v){var k=String(v.field||'').split('.').pop();if(k)f[k]='Bitte prüfen Sie diese Angabe.';});if(Object.keys(f).length)throw Object.assign(xerr('invalid'),{fields:f});throw xerr('server');}
      if(!r.ok||!s||!s.id)throw xerr('server');return {ok:true,id:s.id};});});}
/* ---------------- Anfrage für Immobilienverwaltungen (kompakt, wenige Pflichtfelder) ----------------
   Pflicht: Standort, Name, E-Mail. Übermittlung über dasselbe Wix-Formular (keine Schemaänderung): leistung «hauswartung» bzw.
   «mehrere», auftrag «laufend», alle Angaben als Kopfzeile der Beschreibung. Kein Datei-Upload (Wix-Plan) – Hinweis auf E-Mail. */
var VWL=[['hauswartung','Hauswartung'],['technik','Technischer Gebäudeunterhalt'],['gartenunterhalt','Gartenunterhalt'],['sanitaer','Sanitärarbeiten'],['renovation','Kleinreparaturen & Renovationen'],['aufbereitung','Immobilienaufbereitung']];
var VWA=[['','Bitte wählen'],['Liegenschaft betreuen lassen','Liegenschaft betreuen lassen'],['Unverbindliche Objektbesichtigung vereinbaren','Objektbesichtigung vereinbaren'],['Individuelles Unterhaltskonzept anfragen','Unterhaltskonzept anfragen'],['Rahmenvertrag anfragen','Rahmenvertrag anfragen'],['Portfolio besprechen','Portfolio besprechen'],['Objektbetreuung anfragen','Objektbetreuung'],['Technische Betreuung anfragen','Technische Betreuung']];
function buildVw(){var root=document.getElementById('vwFormRoot');if(!root||root.firstChild)return;
  function f(id,label,inp,cls){return '<div class="f '+(cls||'')+'"><label for="vw_'+id+'">'+label+'</label>'+inp+'<span class="err" id="vw_'+id+'_e" aria-live="polite"></span></div>';}
  function t(id,type,at){return '<input type="'+(type||'text')+'" id="vw_'+id+'" name="'+id+'" '+(at||'')+'>';}
  function s(id,list){return '<select id="vw_'+id+'" name="'+id+'">'+list.map(function(o){return '<option value="'+esc(o[0])+'">'+esc(o[1])+'</option>';}).join('')+'</select>';}
  var h='<form id="vwf" class="form" novalidate aria-labelledby="h-vwf">';
  if(!FORM_EP()&&!WIXF())h+='<div class="demo-flag" role="note" style="margin-bottom:18px"><b>Vorschau – Formular nicht verbunden</b><span>Eingaben werden geprüft, aber nicht gesendet und nicht gespeichert.</span></div>';
  h+='<div class="failbox" id="vw_fail" role="alert" hidden><b>Ihre Anfrage konnte nicht gesendet werden.</b><br><span id="vw_why"></span>Ihre Eingaben sind erhalten. Bitte versuchen Sie es erneut oder rufen Sie uns an: 078 630 93 33.</div>';
  h+='<div class="fields">';
  h+=f('anliegen','Anliegen'+OPT,s('anliegen',VWA),'s3');
  h+=f('anzahl','Anzahl Liegenschaften'+OPT,t('anzahl','text','inputmode="numeric" placeholder="z. B. 3"'),'s3');
  h+=f('einheiten','Wohneinheiten'+OPT,t('einheiten','text','inputmode="numeric" placeholder="z. B. 24"'),'s3');
  h+=f('ort','Standort',t('ort','text','autocomplete="address-level2" placeholder="z. B. Baden, Zürich-Nord"'),'s3');
  h+='<fieldset class="f" style="margin:0"><legend class="lbl" style="font-size:.95rem">Gewünschte Dienstleistungen'+OPT+'</legend><div class="opts">'+VWL.map(function(o){return '<label class="opt" for="vw_l_'+o[0]+'"><input type="checkbox" id="vw_l_'+o[0]+'" name="leistungen" value="'+o[0]+'"><span>'+esc(o[1])+'</span></label>';}).join('')+'</div></fieldset>';
  h+=f('intervall','Betreuungsintervall'+OPT,s('intervall',INTV.concat([['offen','Noch offen']])),'s3');
  h+=f('beginn','Gewünschter Beginn'+OPT,t('beginn','text','placeholder="z. B. ab 1. März"'),'s3');
  h+=f('nachricht','Nachricht'+OPT,'<textarea id="vw_nachricht" name="nachricht" style="min-height:90px"></textarea>','');
  h+=f('name','Name',t('name','text','autocomplete="name"'),'s3');
  h+=f('firma','Verwaltung / Firma'+OPT,t('firma','text','autocomplete="organization"'),'s3');
  h+=f('email','E-Mail',t('email','email','autocomplete="email" placeholder="name@verwaltung.ch"'),'s3');
  h+=f('tel','Telefon'+OPT,t('tel','tel','autocomplete="tel"'),'s3');
  h+='<div class="f" aria-hidden="true" style="position:absolute;left:-9999px"><label for="vw_website">Website</label><input id="vw_website" name="website" tabindex="-1" autocomplete="off"></div>';
  h+='<p class="privacy">Objektlisten, Pflichtenhefte oder Pläne können Sie nach unserer Antwort per E-Mail an info@immoready.ch senden. Wir verwenden Ihre Angaben nur zur Bearbeitung der Anfrage. Mehr in der <a href="#datenschutz">Datenschutzerklärung</a>.</p>';
  h+='</div><div class="fnav"><span></span><button type="submit" class="btn inkb" id="vw_next">Anfrage senden <span class="spin" aria-hidden="true"></span><i class="a" aria-hidden="true"></i></button><span class="sr" id="vw_busy" aria-live="polite"></span></div></form><div id="vw_result" class="result" hidden tabindex="-1"></div>';
  root.innerHTML=h;paintArrows(root);
  var fm=document.getElementById('vwf'),busy=false;
  function v(n){var e=fm.elements[n];return e?(e.value||'').trim():'';}
  function err(id,msg){var e=document.getElementById('vw_'+id+'_e'),i=document.getElementById('vw_'+id);e.textContent=msg||'';if(msg)i.setAttribute('aria-invalid','true');else i.removeAttribute('aria-invalid');return msg?i:null;}
  function data(){var ls=[].slice.call(fm.querySelectorAll('input[name=leistungen]:checked')).map(function(x){return x.value;}),L=['Verwaltungsanfrage'];
    if(v('anliegen'))L.push('Anliegen: '+v('anliegen'));if(v('firma'))L.push('Firma: '+v('firma'));if(v('anzahl'))L.push('Liegenschaften: '+v('anzahl'));if(v('einheiten'))L.push('Wohneinheiten: '+v('einheiten'));
    if(ls.length)L.push('Leistungen: '+ls.map(function(k){return lbl(VWL,k);}).join(', '));var iv=fm.elements.intervall,ivl=iv.options[iv.selectedIndex];if(iv.value)L.push('Intervall: '+ivl.textContent);if(v('beginn'))L.push('Beginn: '+v('beginn'));
    return {version:1,quelle:'website-verwaltung',leistung:ls.length===1&&ls[0]==='hauswartung'?'hauswartung':'mehrere',auftrag:'laufend',ort:v('ort'),beschreibung:'['+L.join(' · ')+']\n'+(v('nachricht')||'Bitte um Kontaktaufnahme.'),name:v('name'),email:v('email'),tel:v('tel'),
      verwaltung:{anliegen:v('anliegen'),firma:v('firma'),liegenschaften:v('anzahl'),wohneinheiten:v('einheiten'),leistungen:ls,intervall:iv.value,beginn:v('beginn')}};}
  window.__vwData=data;
  fm.addEventListener('input',function(e){var id=(e.target.id||'').replace('vw_','');if(document.getElementById('vw_'+id+'_e'))err(id,'');});
  fm.addEventListener('submit',function(e){e.preventDefault();if(busy)return;document.getElementById('vw_fail').hidden=true;
    var bad=[err('ort',v('ort').length>1?'':'Bitte geben Sie den Standort an.'),err('name',v('name').length>1?'':'Bitte geben Sie Ihren Namen an.'),err('email',/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('email'))?'':'Bitte geben Sie eine gültige E-Mail-Adresse an.')].filter(Boolean);
    if(bad.length){bad[0].focus();return;}
    if(fm.elements.website.value)return;
    var ep=FORM_EP(),wf=WIXF(),b=data(),r=document.getElementById('vw_result'),btn=document.getElementById('vw_next');
    function fin(html){fm.hidden=true;r.innerHTML=html;r.hidden=false;r.focus();}
    if(wf||ep){busy=true;btn.setAttribute('aria-busy','true');document.getElementById('vw_busy').textContent='Anfrage wird übermittelt …';
      (wf?sendWixForm(wf,b):fetchT(ep+'/offerte',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)},20000).then(function(x){return x.json().then(function(j){if(!x.ok||!j||j.ok!==true||!j.id)throw xerr('server');return j;});}))
        .then(function(j){busy=false;btn.removeAttribute('aria-busy');document.getElementById('vw_busy').textContent='';fin('<p class="ok">Vielen Dank für Ihre Anfrage.</p><ul class="rstat"><li data-state="sent">Anfrage übermittelt</li><li data-state="stored">Anfrage gespeichert · Referenz '+esc(String(j.id))+'</li></ul><p>Wir melden uns bei Ihnen, um die Besichtigung zu vereinbaren.</p>');})
        .catch(function(x){busy=false;btn.removeAttribute('aria-busy');document.getElementById('vw_busy').textContent='';var code=x&&x.code||'server';if(code==='invalid'&&x.fields){Object.keys(x.fields).forEach(function(k){if(document.getElementById('vw_'+k+'_e'))err(k,String(x.fields[k]));});}document.getElementById('vw_why').textContent=FAILTXT[code]||FAILTXT.server;document.getElementById('vw_fail').hidden=false;});return;}
    fin('<p class="mono" style="color:var(--stone)">Demo-Modus · keine Übermittlung</p><p class="ok">Es wurde nichts gesendet und nichts gespeichert.</p><p class="muted">Inhalt, der übermittelt würde:</p><pre>'+esc('Leistung: '+b.leistung+' · regelmässig\nStandort: '+b.ort+'\n'+b.beschreibung+'\n—\n'+b.name+' · '+b.email+(b.tel?' · '+b.tel:''))+'</pre><button type="button" class="btn ghost" id="vw_again">Angaben bearbeiten</button>');
    document.getElementById('vw_again').onclick=function(){r.hidden=true;fm.hidden=false;};});}
document.addEventListener('click',function(e){var a=e.target.closest('a[data-vw]');if(!a)return;setTimeout(function(){buildVw();var s=document.getElementById('vw_anliegen');if(s){s.value=a.getAttribute('data-vw');if(!s.value)s.selectedIndex=0;}},60);});
function xerr(code,msg){var e=new Error(msg||code);e.code=code;return e;}
function fetchT(url,opt,ms){return new Promise(function(res,rej){var done=false,t=setTimeout(function(){if(!done){done=true;rej(xerr('timeout'));}},ms);
  fetch(url,opt).then(function(r){if(!done){done=true;clearTimeout(t);res(r);}},function(){if(!done){done=true;clearTimeout(t);rej(xerr('network'));}});});}
function payload(){return {version:1,quelle:'website',leistung:val('leistung'),auftrag:val('auftrag')||'',ort:val('ort'),beschreibung:fullText(),objekt:{art:val('objektart'),groesse:val('groesse'),intervall:val('auftrag')==='laufend'?val('intervall'):'',termin:val('termin')},name:val('name'),email:val('email'),tel:val('tel')};}
function sendQuote(ep){
  /* 1. Fotos einzeln hochladen (Upload-Adresse vom Server, kein Schlüssel im Browser), 2. Anfrage übermitteln */
  var refs=[],chain=Promise.resolve();
  files.forEach(function(f){chain=chain.then(function(){
    return fetchT(ep+'/offerteUpload',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:f.name,mime:f.type||'image/jpeg',size:f.size})},15000)
      .then(function(r){if(!r.ok)throw xerr('upload');return r.json();})
      .then(function(u){if(!u||!u.uploadUrl)throw xerr('upload');return fetchT(u.uploadUrl+(u.uploadUrl.indexOf('?')<0?'?':'&')+'filename='+encodeURIComponent(f.name),{method:'PUT',headers:{'Content-Type':f.type||'image/jpeg'},body:f},60000).then(function(r){if(!r.ok)throw xerr('upload');return r.json().catch(function(){return {};});}).then(function(m){refs.push({name:f.name,ref:(m&&(m.fileUrl||(m.file&&m.file.url)))||u.fileRef||''});});})
      .catch(function(e){throw e.code==='timeout'||e.code==='network'?e:xerr('upload');});});});
  return chain.then(function(){var b=payload();b.fotos=refs;return fetchT(ep+'/offerte',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)},20000);})
    .then(function(r){return r.json().catch(function(){return {};}).then(function(j){if(r.status===400&&j&&j.fields)throw Object.assign(xerr('invalid'),{fields:j.fields});if(!r.ok||!j||j.ok!==true||!j.id)throw xerr('server');return j;});});}
var FAILTXT={network:'Keine Verbindung zum Server – bitte prüfen Sie Ihre Internetverbindung. ',timeout:'Der Server hat nicht rechtzeitig geantwortet. ',upload:'Ein Foto konnte nicht hochgeladen werden. Sie können es entfernen und ohne Foto senden. ',server:'Der Server hat die Anfrage nicht bestätigt. ',invalid:'Der Server hat Angaben beanstandet – bitte prüfen Sie die markierten Felder. '};
function $(id){return document.getElementById(id);}
function val(name){var f=$('qf');var el=f.elements[name];if(!el)return '';if(el instanceof RadioNodeList){var o='';Array.prototype.forEach.call(el,function(x){if(x.checked)o=x.value;});return o;}if(el.type==='checkbox')return el.checked;return (el.value||'').trim();}
function setRadio(name,v){var el=$('qf')&&$('qf').querySelector('input[name="'+name+'"][value="'+v+'"]');if(el)el.checked=true;}
function setAnl(t){var i=$('anliegen');if(!i)return;i.value=t;$('anlText').textContent=t?'Anliegen: '+t:'';$('anlNote').hidden=!t;}
function applyPreset(){if(!$('qf'))buildForm();if(!preset)return;
  if(!$('result').hidden){$('result').hidden=true;$('qf').hidden=false;}
  if(preset.leistung)setRadio('leistung',preset.leistung);
  if(preset.mode)setRadio('auftrag',preset.mode);
  setAnl(preset.anliegen||'');
  
  preset=null;}
function setErr(id,msg,focusEl){var e=$(id+'_e');if(e)e.textContent=msg||'';var inp=$(id)||$('fs_'+id);if(inp){if(msg)inp.setAttribute('aria-invalid','true');else inp.removeAttribute('aria-invalid');}return msg?{id:id,msg:msg}:null;}
function validate(){var errs=[];function add(x){if(x)errs.push(x);}
  add(setErr('leistung',val('leistung')?'':'Bitte wählen Sie die gewünschte Leistung.'));
    add(setErr('ort',val('ort').length>1?'':'Bitte geben Sie den Ort oder die Postleitzahl an.'));
  add(setErr('beschreibung',val('beschreibung').length>=15?'':'Bitte beschreiben Sie Ihr Anliegen in ein paar Worten (mindestens 15 Zeichen).'));
  add(setErr('name',val('name').length>1?'':'Bitte geben Sie Ihren Namen an.'));
  add(setErr('email',/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val('email'))?'':'Bitte prüfen Sie die E-Mail-Adresse, z. B. name@beispiel.ch.'));
  var t=val('tel').replace(/[\s\-\/().]/g,''),tm='';
  if(t&&!/^(\+|00)?\d{9,13}$/.test(t))tm='Bitte prüfen Sie die Telefonnummer, z. B. 079 123 45 67.';
  add(setErr('tel',tm));
  var es=$('errsum');
  errs.forEach(function(x){var el=$(x.id)||$('fs_'+x.id);var box=el&&(el.closest('.f')||el);if(box){box.classList.remove('shake');void box.offsetWidth;box.classList.add('shake');}});
  if(errs.length){es.querySelector('ul').innerHTML=errs.map(function(x){return '<li><a href="#" data-f="'+x.id+'">'+esc(x.msg)+'</a></li>';}).join('');es.hidden=false;/* V17.1: Fokus auf das erste fehlerhafte Feld (Übersicht bleibt sichtbar und verlinkt alle Fehler) */var f0=errs[0],el0=$(f0.id)||document.querySelector('#qf input[name="'+f0.id+'"]');if(el0){el0.focus({preventScroll:true});var bx=el0.closest('.f')||el0.closest('fieldset')||el0;bx.scrollIntoView({block:'center'});}else es.focus();}else es.hidden=true;
  return errs.length===0;}
function renderFiles(){if(!$('fileList'))return;$('fileList').innerHTML=files.map(function(f,i){return '<li><span>'+esc(f.name)+' · '+(f.size/1048576).toFixed(1)+' MB</span><button type="button" data-rm="'+i+'">Entfernen</button></li>';}).join('');}
/* Fotos: höchstens 5, nur JPG, PNG oder HEIC (wie im Hinweis genannt), je höchstens 10 MB. HEIC-Dateien melden ausserhalb von
   Apple-Geräten oft keinen Dateityp – deshalb zählt auch die Endung. Abgelehnte Dateien werden einzeln genannt; schon gewählte
   Fotos und alle übrigen Eingaben bleiben erhalten. Dieselbe Datei wird nicht doppelt aufgenommen. */
function fotoOk(f){return /^image\/(jpeg|png|heic|heif)$/i.test(f.type||'')||(!f.type||/^application\/octet-stream$/i.test(f.type))&&/\.(jpe?g|png|heic|heif)$/i.test(f.name||'');}
function addFiles(list){var msgs=[];Array.prototype.forEach.call(list,function(f){
  if(!fotoOk(f)){msgs.push(f.name+' ist kein JPG-, PNG- oder HEIC-Bild.');return;}
  if(f.size>10*1048576){msgs.push(f.name+' ist grösser als 10 MB.');return;}
  if(files.some(function(x){return x.name===f.name&&x.size===f.size;}))return;
  if(files.length>=5){msgs.push('Maximal 5 Fotos – '+f.name+' wurde nicht hinzugefügt.');return;}
  files.push(f);});$('fotos_e').textContent=msgs.join(' ');renderFiles();}
function summary(){var l=LEIST.filter(function(x){return x[0]===val('leistung');})[0];
  var L=['Leistung: '+(l?l[1]:'–')];if(val('auftrag'))L.push('Art: '+(val('auftrag')==='laufend'?'Regelmässige Betreuung':'Einmaliger Auftrag'));
  L.push('Ort: '+val('ort'));L=L.concat(objLines());L.push('Beschreibung: '+val('beschreibung'),'Fotos: '+(files.length?files.map(function(f){return f.name;}).join(', '):'keine'),'—','Name: '+val('name'));
  L.push('E-Mail: '+val('email'));if(val('tel'))L.push('Telefon: '+val('tel'));
  return L.join('\n');}
function wireForm(){var f=$('qf');
  $('anlX').addEventListener('click',function(){setAnl('');});
  /* Das Dateifeld ist ausgenommen: Seine Meldung (abgelehnte Fotos) setzt addFiles() im selben Ereignis – sie wurde hier sofort
     wieder gelöscht, abgelehnte Dateien verschwanden ohne Erklärung. */
  f.addEventListener('change',function(e){if(e.target.name==='auftrag'){var iv=$('f_intervall');if(iv)iv.hidden=val('auftrag')!=='laufend';}if(e.target.name&&e.target.name!=='fotos'&&$(e.target.name+'_e'))setErr(e.target.name,'');});
  f.addEventListener('input',function(e){var id=e.target.id;if(id!=='fotos'&&$(id+'_e')&&$(id+'_e').textContent)setErr(id,'');});
  $('errsum').addEventListener('click',function(e){var a=e.target.closest('a');if(!a)return;e.preventDefault();var id=a.dataset.f;var el=$(id)||f.querySelector('input[name="'+id+'"]');if(el)el.focus();});
  if($('fotos')){
  $('fotos').addEventListener('change',function(e){addFiles(e.target.files);e.target.value='';});
  $('fileList').addEventListener('click',function(e){var b=e.target.closest('[data-rm]');if(!b)return;files.splice(+b.dataset.rm,1);renderFiles();});
  var drop=$('drop');['dragenter','dragover'].forEach(function(t){drop.addEventListener(t,function(e){e.preventDefault();drop.classList.add('drag');});});
  ['dragleave','drop'].forEach(function(t){drop.addEventListener(t,function(e){e.preventDefault();drop.classList.remove('drag');});});
  drop.addEventListener('drop',function(e){if(e.dataTransfer&&e.dataTransfer.files)addFiles(e.dataTransfer.files);});
  }
  var busy=false;
  function setBusy(on){busy=on;var b=$('next');if(on){b.setAttribute('aria-busy','true');b.setAttribute('aria-disabled','true');$('busyMsg').textContent='Anfrage wird übermittelt …';}else{b.removeAttribute('aria-busy');b.removeAttribute('aria-disabled');$('busyMsg').textContent='';}}
  f.addEventListener('submit',function(e){e.preventDefault();if(busy)return;$('failbox').hidden=true;
    if(!validate())return;
    if($('website').value)return;
    var ep=FORM_EP(),wf=WIXF();
    if(ep||wf){setBusy(true);(wf?sendWixForm(wf):sendQuote(ep)).then(function(j){setBusy(false);var r=$('result');
        /* Drei Stufen getrennt: 1 übermittelt (Antwort erhalten), 2 gespeichert (Dienst bestätigt mit ok und Referenz),
           3 Benachrichtigung – nur als zugestellt melden, wenn der Dienst es ausdrücklich bestätigt (notified === true). */
        r.innerHTML='<p class="ok">Vielen Dank für Ihre Anfrage.</p><ul class="rstat"><li data-state="sent">Anfrage übermittelt</li><li data-state="stored">Anfrage gespeichert · Referenz '+esc(String(j.id))+'</li>'+(j.notified===true?'<li data-state="notified">Benachrichtigung an ImmoReady zugestellt</li>':'')+'</ul><p>Wir melden uns bei Ihnen, um die nächsten Schritte zu besprechen.</p><div style="display:flex;flex-wrap:wrap;gap:12px"><button type="button" class="btn inkb" id="newReq">Neue Anfrage</button></div>';
        f.hidden=true;r.hidden=false;r.focus();$('newReq').onclick=function(){f.reset();files=[];renderFiles();r.hidden=true;f.hidden=false;};})
      .catch(function(e){setBusy(false);var code=e&&e.code||'server';if(code==='invalid'&&e.fields){Object.keys(e.fields).forEach(function(k){setErr(k,String(e.fields[k]));});}
        $('failWhy').textContent=FAILTXT[code]||FAILTXT.server;$('failbox').hidden=false;$('failbox').scrollIntoView({block:'center'});});return;}
    /* Demo: zeigt den Lade- und Fehlerzustand, wie er bei einer echten, fehlgeschlagenen Übermittlung erscheint */
    if($('simFail').checked){setBusy(true);setTimeout(function(){setBusy(false);$('failbox').hidden=false;$('failbox').scrollIntoView({block:'center'});},700);return;}
    var r=$('result');
    r.innerHTML='<p class="mono" style="color:var(--stone)">Demo-Modus · keine Übermittlung</p><p class="ok">Es wurde nichts gesendet und nichts gespeichert.</p><p>In der Wix-Version erscheint erst <b>nach erfolgreicher Speicherung</b> diese Bestätigung:</p><blockquote class="okq"><span>Vielen Dank für Ihre Anfrage. Wir prüfen Ihre Angaben und melden uns bei Ihnen, um die nächsten Schritte zu besprechen.</span></blockquote><p class="muted">Inhalt, der in Wix gespeichert und an info@immoready.ch gemeldet würde:</p><pre>'+esc(summary())+'</pre><div style="display:flex;flex-wrap:wrap;gap:12px"><button type="button" class="btn ghost" id="editAgain">Angaben bearbeiten</button><button type="button" class="btn inkb" id="newReq">Neue Anfrage</button></div>';
    f.hidden=true;r.hidden=false;r.classList.remove('in');void r.offsetWidth;r.classList.add('in');r.focus();
    $('editAgain').onclick=function(){r.hidden=true;f.hidden=false;};
    $('newReq').onclick=function(){f.reset();files=[];renderFiles();r.hidden=true;f.hidden=false;};
  });
}

/* V8: Feldbestätigung beim Verlassen – nur wenn das Feld wirklich gültig ist */
var OKRULE={ort:function(v){return v.length>1;},beschreibung:function(v){return v.length>=15;},name:function(v){return v.length>1;},email:function(v){return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);},tel:function(v){var t=v.replace(/[\s\-\/().]/g,'');return t.length>0&&/^(\+|00)?\d{9,13}$/.test(t);}};
document.addEventListener('focusout',function(e){var el=e.target;if(!el.form||el.form.id!=='qf'||!OKRULE[el.id])return;var box=el.closest('.f');if(box)box.classList.toggle('is-ok',OKRULE[el.id]((el.value||'').trim()));});
document.addEventListener('input',function(e){var el=e.target;if(!el.form||el.form.id!=='qf'||!OKRULE[el.id])return;var box=el.closest('.f');if(box&&box.classList.contains('is-ok')&&!OKRULE[el.id]((el.value||'').trim()))box.classList.remove('is-ok');});
document.addEventListener('animationend',function(e){if(e.animationName==='fShake')e.target.classList.remove('shake');});

/* ---------------- V5: Interaktive Leistungsübersicht ---------------- */
var SX=[
 ['hauswartung','house','Hauswartung','Regelmässige Objektbetreuung: Kontrollrundgänge, Treppenhaus und allgemeine Flächen, Aussenpflege und vereinbarte Unterhaltsarbeiten – mit festem Ansprechpartner.','stair2','Betreuung anfragen','laufend'],
 ['technik','key','Technischer Gebäudeunterhalt','Haustechnik im Blick: technische Kontrollgänge, Störungsmeldungen, kleinere Arbeiten und Koordination der Servicefirmen – Facility Management aus einer Hand.','tech','Technik besprechen','laufend'],
 ['sanitaer','drop','Sanitärarbeiten','Tropfende Armatur, Siphon oder Spülkasten: kleinere Sanitärarbeiten in Bad und Küche. Weitergehende Facharbeiten koordinieren wir.','drip','Sanitäranfrage stellen','einzel'],
 ['renovation','box','Kleinreparaturen & Renovationen','Türen, Beschläge, Fugen, Malerarbeiten in kleinem Umfang – und die Koordination grösserer Renovationen.','renov','Reparatur anfragen','einzel'],
 ['gartenunterhalt','leaf','Gartenunterhalt','Rasen, Hecken und Sträucher, Rabatten und Laub – nach Pflegeplan über das Jahr oder als einzelner Einsatz.','wind','Gartenarbeiten anfragen',''],
 ['aufbereitung','clean','Immobilienaufbereitung','Wohnungen und Häuser bereit machen für Verkauf, Neuvermietung oder Fotos – instand gestellt und aufbereitet.','ba','Aufbereitung anfragen','einzel'],
 ['fotografie','camera','Fotografie, Drohne & 360°','Immobilienfotos, Drohnenaufnahmen und 360°-Rundgänge für Inserat, Verkauf oder Dokumentation.','aerial','Aufnahmen anfragen',''],
 ['verkauf','tag','Bewertung & Vermittlung','Einschätzung des Werts nach Besichtigung und persönliche Begleitung beim Verkauf oder der Vermittlung.','sale','Gespräch anfragen','']
];
function renderSX(){var root=document.getElementById('svcx');if(!root)return;
  var N=SX.length,pad=function(n){return (n<10?'0':'')+n;};
  var l='<ul class="sx-list" role="list">',st='<div class="sx-right"><figure class="sx-stage">',rail='';
  SX.forEach(function(d,i){var id='sx'+i;
    l+='<li class="sx-item'+(i===0?' on':'')+'" data-i="'+i+'"><h3 style="margin:0"><button type="button" class="sx-head" aria-pressed="'+(i===0)+'" aria-controls="sxDetail"><span class="n">'+pad(i+1)+'</span><i class="ico" data-icon="'+d[1]+'"></i><span class="t">'+esc(d[2])+'</span><svg class="chev" viewBox="0 0 20 20" aria-hidden="true"><path d="M7 4l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button></h3></li>';
    st+='<div class="sx-layer'+(i===0?' on':'')+'" data-i="'+i+'"'+(i===0?'':' aria-hidden="true" inert')+'><div class="illu" data-illu="'+d[4]+'"></div></div>';
    rail+='<li class="sx-card" data-i="'+i+'" ><div class="sx-cimg"><div class="illu" data-illu="'+d[4]+'"></div></div><div class="sx-cb"><span class="n">'+pad(i+1)+'</span><h3><i class="ico" data-icon="'+d[1]+'"></i>'+esc(d[2])+'</h3><p>'+esc(d[3])+'</p><div class="acts"><a class="btn sm" href="#offerte" data-pre="'+d[0]+'" data-mode="'+d[6]+'">'+esc(d[5])+' <i class="a" aria-hidden="true"></i></a><a class="tlink" href="#'+d[0]+'">Details <i class="a" aria-hidden="true"></i></a></div></div></li>';
  });
  l+='<li class="sx-ind" aria-hidden="true" role="presentation"></li></ul>';st+='<span class="sx-tag" id="sxTag" aria-hidden="true">'+esc(SX[0][2])+'</span><span class="sx-count" aria-hidden="true"><b id="sxNum">01</b> / '+pad(N)+'</span><figcaption class="review-only">Symbolbilder – keine Kundenobjekte. Eigene Fotos ersetzen sie über rise.json → assets.photos.</figcaption></figure><div class="sx-detail" id="sxDetail" aria-live="polite"></div></div>';
  var mob='<ul class="sx-mob" role="list">'+rail+'</ul>';
  root.innerHTML=l+st+mob;paintArrows(root);paintIcons(root);
  var cur=-1;
  function detail(i){var d=SX[i],el=document.getElementById('sxDetail');el.classList.remove('show');void el.offsetWidth;el.innerHTML='<span class="n">'+pad(i+1)+' · '+esc(d[2])+'</span><p>'+esc(d[3])+'</p><div class="acts"><a class="btn sm" href="#offerte" data-pre="'+d[0]+'" data-mode="'+d[6]+'">'+esc(d[5])+' <i class="a" aria-hidden="true"></i></a><a class="tlink" href="#'+d[0]+'">Details <i class="a" aria-hidden="true"></i></a></div>';paintArrows(el);el.classList.add('show');}
  function act(i){if(i===cur)return;cur=i;
    root.querySelectorAll('.sx-item').forEach(function(it){var on=+it.dataset.i===i;it.classList.toggle('on',on);it.querySelector('.sx-head').setAttribute('aria-pressed',String(on));});
    root.querySelectorAll('.sx-layer').forEach(function(ly){var on=+ly.dataset.i===i;ly.classList.toggle('on',on);/* verdeckte Ebenen: nicht fokussierbar, nicht vorgelesen */if(on){ly.removeAttribute('aria-hidden');ly.removeAttribute('inert');}else{ly.setAttribute('aria-hidden','true');ly.setAttribute('inert','');}});
    var t=document.getElementById('sxTag');if(t)t.textContent=SX[i][2];
    var nm=document.getElementById('sxNum');if(nm)nm.textContent=pad(i+1);detail(i);placeInd();}
  /* Wandernde Markierung: eine Messung, ein Schreibzugriff */
  function placeInd(){var ind=root.querySelector('.sx-ind'),it=root.querySelector('.sx-item[data-i="'+cur+'"]');if(!ind||!it)return;var t=it.offsetTop,h=it.offsetHeight;if(!h)return;ind.style.transform='translateY('+t+'px)';ind.style.height=h+'px';ind.classList.add('ready');}
  if(window.ResizeObserver){new ResizeObserver(function(){placeInd();}).observe(root.querySelector('.sx-list'));}
  act(0);
  /* Hover mit kurzer Absichtsverzögerung: schnelles Überfahren der Liste löst keine Bildwechsel-Kaskade aus */
  var hv=null,list=root.querySelector('.sx-list');
  /* Fertigstellung: Auswahl per Maus nur bei tatsächlicher Bewegung (pointermove mit Versatz) und nicht direkt nach Klick oder
     Tastatur – sonst wählte der ruhende Zeiger nach dem Auf-/Zuklappen (Liste verschiebt sich) ungewollt den Nachbareintrag */
  var lockUntil=0,lx=-1,ly=-1;
  list.addEventListener('pointermove',function(e){if(e.pointerType!=='mouse')return;var mv=Math.abs(e.clientX-lx)+Math.abs(e.clientY-ly);lx=e.clientX;ly=e.clientY;if(mv<2||Date.now()<lockUntil)return;var h=e.target.closest('.sx-head');if(!h)return;var i=+h.closest('.sx-item').dataset.i;clearTimeout(hv);hv=setTimeout(function(){act(i);},55);});
  list.addEventListener('pointerleave',function(){clearTimeout(hv);});
  list.addEventListener('click',function(e){var h=e.target.closest('.sx-head');if(!h)return;clearTimeout(hv);lockUntil=Date.now()+900;act(+h.closest('.sx-item').dataset.i);});
  list.addEventListener('focusin',function(e){var h=e.target.closest('.sx-head');if(h)act(+h.closest('.sx-item').dataset.i);});
  list.addEventListener('keydown',function(e){if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;lockUntil=Date.now()+900;var h=e.target.closest('.sx-head');if(!h)return;e.preventDefault();var i=+h.closest('.sx-item').dataset.i+(e.key==='ArrowDown'?1:-1);i=(i+N)%N;root.querySelector('.sx-item[data-i="'+i+'"] .sx-head').focus();});
  root.querySelectorAll('.sx-layer [data-illu]').forEach(function(e){paintOne(e);});
}

/* ---------------- V5: Bilder bei Bedarf zeichnen ---------------- */
function paintOne(el){if(el.firstChild)return;var f=ILLU[el.getAttribute('data-illu')];if(f){el.innerHTML=f();liveInit(el);}}
/* Bilder kurz vor dem Sichtbereich zeichnen: IntersectionObserver (keine Layoutmessung je Bild beim Scrollen); ohne ihn wie bisher */
var lazyQ=[],lazyIO=null;
function lazyIllus(){if(lazyIO)lazyIO.disconnect();lazyQ=[];document.querySelectorAll('[data-page]:not([hidden]) [data-illu]').forEach(function(el){if(el.firstChild)return;var r=el.getBoundingClientRect();if(el.hasAttribute('data-eager')||r.top<innerHeight*1.6)paintOne(el);else lazyQ.push(el);});
  if(!lazyQ.length||!('IntersectionObserver' in window))return;
  lazyIO=lazyIO||new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;var k=lazyQ.indexOf(e.target);if(k>-1)lazyQ.splice(k,1);lazyIO.unobserve(e.target);paintOne(e.target);});},{rootMargin:'60% 0px 60% 0px'});
  lazyQ.forEach(function(el){lazyIO.observe(el);});}
function checkLazy(){if(lazyIO||!lazyQ.length)return;lazyQ=lazyQ.filter(function(el){if(el.getBoundingClientRect().top<innerHeight*1.6){paintOne(el);return false;}return true;});}

/* ===================== V9 · Räumliche Bildkarten, Fokusführung (Magnet-Label in V13 entfernt) ===================== */
(function(){
  if(window.__irFx)return;window.__irFx={cleanups:[]};
  var FINE=window.matchMedia('(hover:hover) and (pointer:fine)'),RMQ=window.matchMedia('(prefers-reduced-motion: reduce)');
  function allowed(){return FINE.matches&&!RMQ.matches;}
  function listen(el,t,f,o){el.addEventListener(t,f,o);window.__irFx.cleanups.push(function(){el.removeEventListener(t,f,o);});}

  /* Neigung: max. 3°, Lichtreflex folgt dem Zeiger. Eigener Wrapper = das Bildelement selbst,
     Reveal (Maske/.mask-in) und Zoom (.ph) liegen auf anderen Elementen → keine transform-Konflikte. */
  function tilt(el){if(el.__tilt)return;el.__tilt=true;el.classList.add('tilt');
    var g=document.createElement('span');g.className='tilt-glare';g.setAttribute('aria-hidden','true');el.appendChild(g);
    var rect=null,raf=0,px=0,py=0,active=false;
    function frame(){raf=0;if(!active)return;if(!rect)rect=el.getBoundingClientRect();
      var x=Math.max(0,Math.min(1,(px-rect.left)/rect.width)),y=Math.max(0,Math.min(1,(py-rect.top)/rect.height));
      el.style.setProperty('--ry',((x-.5)*6).toFixed(2)+'deg');el.style.setProperty('--rx',((.5-y)*6).toFixed(2)+'deg');
      el.style.setProperty('--mx',(x*100).toFixed(1)+'%');el.style.setProperty('--my',(y*100).toFixed(1)+'%');}
    function reset(){active=false;rect=null;if(raf){cancelAnimationFrame(raf);raf=0;}el.classList.remove('tilting');el.style.setProperty('--rx','0deg');el.style.setProperty('--ry','0deg');}
    listen(el,'pointerenter',function(e){if(e.pointerType!=='mouse'||!allowed())return;active=true;rect=null;el.classList.add('tilting');});
    listen(el,'pointermove',function(e){if(!active)return;px=e.clientX;py=e.clientY;if(!raf)raf=requestAnimationFrame(frame);});
    listen(el,'pointerleave',reset);
    listen(window,'scroll',function(){rect=null;},{passive:true});
    el.__tiltReset=reset;
    window.__irFx.cleanups.push(function(){reset();g.remove();el.classList.remove('tilt');el.__tilt=false;});
  }

  /* V13: Magnet-Effekt entfernt – Schaltflächen bleiben unter dem Mauszeiger ruhig (Bedienbarkeit vor Effekt). */

  function init(){
    document.querySelectorAll('.hw-media, .svc .fig').forEach(tilt);
  }
  setTimeout(init,0); /* nach Render von Leistungsbühne und Übersicht */
  /* Neue Seiten des Routers (z. B. Leistungsübersicht) nachträglich ausstatten – Guards verhindern Doppel-Initialisierung */
  listen(window,'hashchange',function(){setTimeout(init,0);});
  /* Einstellung ändert sich während der Nutzung: laufende Effekte sofort zurücksetzen */
  function onPref(){if(!allowed()){document.querySelectorAll('.tilt').forEach(function(el){el.__tiltReset&&el.__tiltReset();});}}
  [RMQ,FINE].forEach(function(q){if(q.addEventListener)q.addEventListener('change',onPref);else if(q.addListener)q.addListener(onPref);});

  /* Mobiles Menü: Fokus bleibt im geöffneten Menü (Tab/Shift+Tab) */
  var mn=document.getElementById('mnav');
  if(mn)listen(document,'keydown',function(e){if(e.key!=='Tab'||mn.dataset.open!=='true')return;
    var f=Array.prototype.filter.call(mn.querySelectorAll('a[href],button:not([disabled])'),function(x){return x.offsetParent!==null;});if(!f.length)return;
    var first=f[0],last=f[f.length-1];
    if(e.shiftKey&&(document.activeElement===first||!mn.contains(document.activeElement))){e.preventDefault();last.focus();}
    else if(!e.shiftKey&&(document.activeElement===last||!mn.contains(document.activeElement))){e.preventDefault();first.focus();}});

  window.__irFx.destroy=function(){window.__irFx.cleanups.forEach(function(f){try{f();}catch(_){}});window.__irFx=null;};
})();

/* ===================== V14 · Rundgang auf der Seite =====================
   Der Kern (src/tour/tour-core.js) wird vom Build hier eingesetzt. Konfiguration: window.IR_RISE aus rise.json. */
/* ===================== ImmoReady-Rundgang · Kern (V14 · realistische Architekturvisualisierung) =====================
   Eigenes WebGL, keine Bibliothek. Mehrfachinstanzfähig: IRTour.create(root, opts) liefert eine Instanz
   mit destroy(). Kamera, Türen, Hervorhebung und Texte werden aus einer Fortschrittsvariable p (0…1)
   berechnet – vorwärts und rückwärts identisch. Konfiguration kommt aus rise.json (window.IR_RISE).
   Zeitbasiert (nicht vom Fortschritt abhängig) sind nur zwei kurze, einmalige Akzente: die Scan-Kante beim
   Start (≈1,2 s) und die Hervorhebung am Waschtisch (≈2,6 s). Beide entfallen bei «Bewegung reduzieren».

   opts.config        Tour-Konfiguration (aus rise.json, siehe tools/rise.py → tour_config)
   opts.mode          'scroll' (Seitenscroll steuert p) | 'steps' (Stationen, «Weiter»/«Zurück»)
   opts.emit(n, d)    Ereignisse: tour-ready, station-change, request-quote, request-contact, tour-error
   opts.interceptQuote(detail) / opts.interceptContact(detail) → true: Klick nicht intern ausführen
   opts.deferStart    3D erst nach dem Laden starten (Standbild + Text sind sofort da)
   opts.textures      {t1:[4 URLs], t2:[4 URLs], laub:URL} – Graustufen-Materialtexturen (werden zu RGBA gepackt) und Laubatlas
   opts.bake          {hash, data} – vorab gerechnetes Licht (Umgebungsverdeckung, weiche Schatten), base64 + deflate
*/
(function (global) {
  if (global.IRTour) return;

  function create(root, opts) {
    opts = opts || {};
    var C = opts.config;
    if (!C || !root) throw new Error('IRTour: config und root erforderlich');
    var ST = C.stations, K = C.keyframes, HL = C.highlights.sanitaer;
    var D_HT = C.doors.haustuer, D_WT = C.doors.wohnungstuer, D_TT = C.doors.terrassentuer;
    var SERVICES = C.services || [];
    var emit = typeof opts.emit === 'function' ? opts.emit : function () {};
    var win = root.ownerDocument.defaultView || window, doc = root.ownerDocument;
    var RMQ = win.matchMedia('(prefers-reduced-motion: reduce)'), SMALL = win.matchMedia('(max-width:700px), (max-height:540px)'); /* V17.1: auch niedrige Bildschirme (Smartphone quer) – Bildmodus mit normalem Scrollen statt klebender 3D-Bühne */
    var reqMode = opts.mode === 'scroll' ? 'scroll' : 'steps';

    /* ---------- Aufräumen ---------- */
    var disposers = [], destroyed = false;
    function on(t, ev, fn, o) { t.addEventListener(ev, fn, o); disposers.push(function () { t.removeEventListener(ev, fn, o); }); }
    function onMQ(q, fn) { if (q.addEventListener) { q.addEventListener('change', fn); disposers.push(function () { q.removeEventListener('change', fn); }); } }

    /* ---------- Zustand ---------- */
    var stage = root.querySelector('.jr-stage'), canvas = stage && stage.querySelector('canvas');
    var gl = null, PMN, PL, sets = [], w = 0, h = 0, dpr = 1, running = false, raf = 0, visible = true, ready = false;
    var p = 0, ps = 0, sweep = 1e4, lastSt = -1, capEl = null, labels = [], hots = [], lastT = 0, tau = C.smoothing.tauMs;
    /* Leistungspunkte (Markup aus rise.json, data-hot = Weltpunkt): sichtbar, wenn die Kamera an ihrer Station ruht */
    function hotOn(l, q) { return stationOf(q) === l.st && Math.abs(q - ST[l.st].hold) < 0.03; }
    var started = false, mode = 'static', cur = 0, ro = null, io = null, startTimer = 0, idleId = 0, scrollTick = false;
    var WALLS = [], LIT = [], OCC = [], built = false, camOverride = null;
    /* Scan-Kante beim Start: einmal je Instanz, erst nach dem ersten fertigen Bild */
    var SCAN_MS = 1200, SCAN_DELAY = 420, scan = { state: 'idle', start: 0, end: 0, count: 0 };
    /* Hervorhebung am Waschtisch: kurz einblenden, halten, ausblenden */
    var pulse = { armed: true, t0: 0, last: 0 };
    var buildMs = 0, bakeMs = 0;
    /* Aufbau in Etappen (Geometrieteile, dann Licht je Satz) – beim Start auf Leerlauf-Phasen verteilt.
       Vorab gerechnetes Licht (opts.bake) wird parallel entpackt; die Licht-Etappen warten darauf höchstens 2,5 s. */
    var baked = false, partsDone = 0, bakeQ = null, PB = null, pbState = 'none', pbT0 = 0, pbRaw = null, pbHash = '', pbUsed = false, pbK = 0;
    function buildGeo() { var t0 = Date.now(); T = G; SUB = 0; SUBMODE = 'all'; MAT = 0; BUILD_PARTS[partsDone++](); T = G; buildMs += Date.now() - t0; if (partsDone === BUILD_PARTS.length) built = true; }
    /* eine Etappe ausführen; true = alles fertig. noWait: nicht auf das vorab gerechnete Licht warten */
    function buildStep(noWait) {
      if (partsDone < BUILD_PARTS.length) { buildGeo(); return false; }
      if (!bakeQ) {
        if (pbState === 'loading' && !noWait && Date.now() - pbT0 < 2500) return false;
        var t1 = Date.now(); applyBake(); bakeMs += Date.now() - t1;
        bakeQ = [[G], [INT], [ENV], [D, doorM(0), doorM(D_HT.open[1])], [A, aptM(0), aptM(D_WT.open[1])], [TT, terM(0), terM(D_TT.open[1])], [FOL]];
        return false;
      }
      if (bakeQ.length) {
        var t0 = Date.now(), j = bakeQ.shift(), pb = PB && PB[j[0].name];
        /* bewegte Türen: Licht für geschlossen und offen, der Shader mischt nach Öffnungsgrad (keine falschen Schatten) */
        if (j[2]) { bakeSet(j[0], j[2]); var L2 = j[0].L; bakeSet(j[0], j[1]); j[0].L2 = L2; }
        else bakeSet(j[0], j[1], pb && pb.ao, pb && pb.lv, pb && pb.sv, pb && pb.ws);
        bakeMs += Date.now() - t0; if (!bakeQ.length) baked = true; return baked;
      }
      return true;
    }
    function ensureGeo() { while (partsDone < BUILD_PARTS.length) buildGeo(); }
    function ensureBuilt() { while (!buildStep(true)) {} }
    /* Prüfsumme der Geometrie: vorab gerechnetes Licht passt nur zur exakt gleichen Szene */
    function geoHash() {
      ensureGeo(); var hsh = 7;
      [G, INT, ENV].forEach(function (x) { for (var i = 0; i < x.P.length; i += 7) hsh = (hsh * 31 + Math.round(x.P[i] * 1000)) % 2147483647; });
      return 'v14-' + G.P.length / 3 + '-' + INT.P.length / 3 + '-' + ENV.P.length / 3 + '-' + hsh;
    }
    function loadBake() {
      var src = typeof opts.bake === 'function' ? opts.bake() : opts.bake;
      if (!src || !win.DecompressionStream || !win.Response || !win.Blob) { pbState = 'off'; return; }
      pbState = 'loading'; pbT0 = Date.now();
      var j0 = typeof src === 'string' ? win.fetch(src).then(function (r) { if (!r.ok) throw new Error('http'); return r.json(); }) : win.Promise.resolve(src);
      j0.then(function (j) {
        pbHash = j.hash; var bin = win.atob(j.data), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
        return new win.Response(new win.Blob([u]).stream().pipeThrough(new win.DecompressionStream('deflate'))).arrayBuffer();
      }).then(function (buf) { if (destroyed) return; pbRaw = new Uint8Array(buf); pbState = 'ready'; }).catch(function () { pbState = 'off'; });
    }
    function applyBake() {
      PB = null; pbUsed = false; if (pbState !== 'ready' || !pbRaw) return;
      var nG = G.P.length / 3, nI = INT.P.length / 3, nE = ENV.P.length / 3;
      /* Überarbeitung 2: je Eckpunkt vier Bytes – Umgebungsverdeckung, Leuchten, Sonne (Tageslicht), Himmel durch Öffnungen (innen);
         Daten mit zwei Bytes (vor Überarbeitung 2) bleiben lesbar, dann ohne Sonnenschatten */
      var nT = nG + nI + nE, K = pbRaw.length === 4 * nT ? 4 : pbRaw.length === 2 * nT ? 2 : 0;
      if (!K || pbHash !== geoHash()) { if (win.console) win.console.info('ImmoReady-Rundgang: vorab gerechnetes Licht passt nicht zur Geometrie – Licht wird zur Laufzeit gerechnet.'); return; }
      var o = 0; PB = {}; pbK = K;
      [[G, nG], [INT, nI], [ENV, nE]].forEach(function (x) { var n = x[1]; PB[x[0].name] = { ao: pbRaw.subarray(o, o + n), lv: pbRaw.subarray(o + n, o + 2 * n), sv: K > 2 ? pbRaw.subarray(o + 2 * n, o + 3 * n) : null, ws: K > 2 ? pbRaw.subarray(o + 3 * n, o + 4 * n) : null }; o += K * n; });
      pbUsed = true;
    }
    /* ---------- Materialtexturen: 8 Graustufenbilder → 2 RGBA-Texturen (je 4 Kanäle), dazu der Laubatlas ---------- */
    var TX = { state: 'none', t0: 0, imgs: null, t1: null, t2: null, lb: null, n1: null };
    function loadTex() {
      var s0 = typeof opts.textures === 'function' ? opts.textures() : opts.textures;
      if (!s0 || !s0.t1 || !s0.t2 || !s0.laub) { TX.state = 'off'; return; }
      TX.state = 'loading'; TX.t0 = Date.now();
      var list = s0.t1.concat(s0.t2, [s0.laub]), left = list.length, imgs = [];
      list.forEach(function (u, i) {
        var im = new win.Image(); if (!/^data:/.test(u)) im.crossOrigin = 'anonymous';
        im.onload = im.onerror = function (e) { imgs[i] = e.type === 'load' ? im : null; if (--left === 0 && !destroyed) { TX.imgs = imgs; if (gl) uploadTex(); } };
        im.src = u;
      });
    }
    function packTex(imgs, N) {
      var cv = doc.createElement('canvas'); cv.width = cv.height = N; var cx = cv.getContext('2d', { willReadFrequently: true }), out = new Uint8Array(N * N * 4), j, m = N * N;
      for (var k = 0; k < 4; k++) {
        var im = imgs[k]; if (!im) { for (j = 0; j < m; j++) out[j * 4 + k] = 128; continue; }
        cx.clearRect(0, 0, N, N); cx.drawImage(im, 0, 0, N, N); var dd = cx.getImageData(0, 0, N, N).data; for (j = 0; j < m; j++) out[j * 4 + k] = dd[j * 4];
      }
      return out;
    }
    function mkTex(N, data, img) {
      var t = gl.createTexture(); textures.push(t); gl.bindTexture(gl.TEXTURE_2D, t);
      if (img) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      if (N > 1) { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, EXT.sw === true ? gl.LINEAR_MIPMAP_NEAREST : gl.LINEAR_MIPMAP_LINEAR); gl.generateMipmap(gl.TEXTURE_2D); if (EXT.an) gl.texParameterf(gl.TEXTURE_2D, EXT.an.TEXTURE_MAX_ANISOTROPY_EXT, EXT.anMax); }
      else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      return t;
    }
    var EXT = { an: null, anMax: 1, der: false, sw: false };
    function uploadTex() {
      if (!gl || !TX.imgs || TX.t1) return;
      try {
        TX.t1 = mkTex(512, packTex(TX.imgs.slice(0, 4), 512)); TX.t2 = mkTex(1024, packTex(TX.imgs.slice(4, 8), 1024));
        if (TX.imgs[8]) TX.lb = mkTex(1024, null, TX.imgs[8]);
        TX.state = 'ready';
      } catch (e) { TX.state = 'off'; TX.t1 = TX.t2 = TX.lb = null; }
      TX.imgs = null; if (running) request();
    }
    var GR = []; function grp(n, set) { if (set) T = set; GR.push([n, T, T.P.length / 3]); }

    /* ---------- Mathe ---------- */
    function persp(f, a, n, fa) { var t = 1 / Math.tan(f / 2), nf = 1 / (n - fa); return [t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (fa + n) * nf, -1, 0, 0, 2 * fa * n * nf, 0]; }
    function nrm(v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
    function cr(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
    function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
    function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
    function look(e, c, u) { var z = nrm([e[0] - c[0], e[1] - c[1], e[2] - c[2]]), x = nrm(cr(u, z)), y = cr(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]; }
    function mul(a, b) { var o = new Array(16); for (var i = 0; i < 4; i++) for (var j = 0; j < 4; j++) { var s = 0; for (var k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; }
    /* sRGB → linear (Farben werden linear gespeichert und beleuchtet) */
    function lin(v) { v = Math.max(0, Math.min(1, v)); return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
    function lin3(c) { return [lin(c[0]), lin(c[1]), lin(c[2])]; }
    function hex(c) { return [parseInt(c.substr(1, 2), 16) / 255, parseInt(c.substr(3, 2), 16) / 255, parseInt(c.substr(5, 2), 16) / 255]; }
    function sstep(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
    var seed = 20261008; function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

    /* ---------- Geometrie (Grundkörper → Dreiecke + Konturlinien) ----------
       Jede Ecke trägt Position, Normale, Farbe, Leuchtkraft und Material (MAT, siehe Shader). */
    function S(name) { return { name: name, P: [], N: [], C: [], E: [], M: [], L: [], SL: [], SC: [], LP: [], LW: [] }; }
    /* Zeichengruppen: BLD = Gebäudehülle + Garten (G), INT = Innenräume, ENV = Wiese und Ferne, D/A/TT = Türen */
    var G = S('BLD'), INT = S('INT'), ENV = S('ENV'), D = S('D'), A = S('A'), TT = S('TT'), SKY = S('SKY'), T = G, MAT = 0, SUB = 0;
    /* V14 – zusätzliche Ströme neben den Flächen-Sätzen:
       GZ  Glasscheiben mit Raumtiefe (Interior Mapping) für Fenster ohne modellierten Raum dahinter
       TG  echtes Glas (durchsichtig, Fresnel-Spiegelung) für Fenster und Türen der modellierten Räume;
           TGD = Glas im Haustürflügel, TGT = Schiebeflügel der Terrassentür (bewegt)
       FOL Laubkarten (Alpha-Test, leichter Wind)   HAL Lichthöfe an Leuchten (additiv, sehr dezent) */
    var GZ = { P: [], N: [], WC: [], WS: [] }, HAL = { P: [], Q: [], C: [] };
    var FOL = { name: 'FOL', P: [], N: [], U: [], C: [], WV: [], M: [], AO: [], L: [], SL: [], SC: [] };
    function TGS(name) { return { name: name, P: [], N: [] }; }
    var TG = TGS('TG'), TGD = TGS('TGD'), TGT = TGS('TGT');
    /* Glasscheibe mit Raumtiefe: c = Bezugspunkt (Fenstermitte in der Glasebene), n = Normale nach aussen,
       Ausschnitt a0…a1 (quer) und b0…b1 (Höhe) relativ zu c; sd = Raumtyp (Zufallswert), yf = Höhe von c über dem
       Raumboden, hw = halbe Fensterbreite (für Vorhänge), lit = Raumlicht 0…1, cu = Vorhanganteil 0…0,45 */
    function pane(c, n, a0, a1, b0, b1, sd, yf, hw, lit, cu) {
      var r = nrm(cr([0, 1, 0], n));
      [[a0, b0], [a1, b0], [a1, b1], [a0, b0], [a1, b1], [a0, b1]].forEach(function (k) {
        GZ.P.push(c[0] + r[0] * k[0], c[1] + k[1], c[2] + r[2] * k[0]); GZ.N.push(n[0], n[1], n[2]);
        GZ.WC.push(c[0], c[1], c[2], sd); GZ.WS.push(hw, yf, lit, cu || 0);
      });
    }
    /* echtes Glas: Rechteck p0 + s·U + t·V (Satz TG, TGD oder TGT) */
    function tglass(set, p0, U, V) {
      var n = nrm(cr(U, V)), q = [p0, [p0[0] + U[0], p0[1] + U[1], p0[2] + U[2]], [p0[0] + U[0] + V[0], p0[1] + U[1] + V[1], p0[2] + U[2] + V[2]], [p0[0] + V[0], p0[1] + V[1], p0[2] + V[2]]];
      [0, 1, 2, 0, 2, 3].forEach(function (i) { set.P.push(q[i][0], q[i][1], q[i][2]); set.N.push(n[0], n[1], n[2]); });
    }
    /* Laubkarte: Fussmitte (x,y,z), Breite, Höhe, Drehung, Atlasfeld (0 Strauch · 1 Gras · 2 Staude · 3 Baumkrone), Tönung.
       o.tilt Neigung zur Kartennormalen · o.cx/o.cz Pflanzenmitte (Lichtnormale nach aussen gewölbt → Volumen)
       o.ao Helligkeit am Fuss (Eigenverschattung) · o.sw Windgewicht · o.ph Phase · o.top Fuss-Windgewicht */
    function card(x, y, z, wd, ht, yaw, tile, tint, o) {
      o = o || {}; var ca = Math.cos(yaw), sa = Math.sin(yaw), tl = o.tilt || 0, st = Math.sin(tl), ct = Math.cos(tl);
      var A = [ca * wd / 2, 0, sa * wd / 2], Vv = [-sa * st * ht, ct * ht, ca * st * ht];
      var u0 = (tile % 2) * 0.5 + 0.004, u1 = (tile % 2) * 0.5 + 0.496, v0 = (tile >> 1) * 0.5 + 0.004, v1 = (tile >> 1) * 0.5 + 0.496;
      var t3 = lin3(typeof tint === 'string' ? hex(tint) : (tint || [1, 1, 1])), ph = o.ph === undefined ? x * 1.7 + z * 2.3 : o.ph;
      var cx = o.cx === undefined ? x : o.cx, cz = o.cz === undefined ? z : o.cz, ao = o.ao === undefined ? 0.55 : o.ao, sw = o.sw === undefined ? 1 : o.sw, wb = o.wb || 0;
      var Q = [[-1, 0, u0, v1], [1, 0, u1, v1], [1, 1, u1, v0], [-1, 1, u0, v0]];
      [0, 1, 2, 0, 2, 3].forEach(function (k) {
        var q = Q[k], px = x + A[0] * q[0] + Vv[0] * q[1], py = y + Vv[1] * q[1], pz = z + A[2] * q[0] + Vv[2] * q[1];
        var dx = px - cx, dz = pz - cz, dl = Math.hypot(dx, dz), ln = dl > 0.01 ? nrm([dx / dl * 0.62, 0.78, dz / dl * 0.62]) : [0, 1, 0];
        FOL.P.push(px, py, pz); FOL.N.push(ln[0], ln[1], ln[2]); FOL.U.push(q[2], q[3]); FOL.C.push(t3[0], t3[1], t3[2]);
        FOL.WV.push((wb + (1 - wb) * q[1]) * sw, ph); FOL.M.push(4); FOL.AO.push(ao + (1 - ao) * q[1]);
      });
    }
    /* Lichthof (Billboard, additiv): Mitte, Grösse in m, Farbe, Stärke */
    function halo(x, y, z, size, col, k) { var c = hex(col); [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]].forEach(function (q) { HAL.P.push(x, y, z); HAL.Q.push(q[0], q[1], size); HAL.C.push(c[0] * k, c[1] * k, c[2] * k); }); }
    function h2(x, y) { var v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); }
    function n2(x, y) { var ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); var a = h2(ix, iy), b = h2(ix + 1, iy), c = h2(ix, iy + 1), d = h2(ix + 1, iy + 1); return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; }
    function vert(q, n, col, em) {
      /* leichte, glaubwürdige Unregelmässigkeiten je Eckpunkt: Wolken im Putz, Spritzwasserzone am Sockel,
         fleckiger Rasen (trockene Stellen), Farbstreuung bei Stein und Erde */
      var k = 1, c0 = col[0], c1 = col[1], c2 = col[2];
      if (MAT === 4) k = 0.68 + 0.62 * (n2(q[0] * 3.3 + q[1] * 2.1, q[2] * 3.3) * 0.6 + n2(q[0] * 8 + q[2] * 3, q[1] * 8) * 0.4);
      else if (MAT === 0) { k = 0.965 + 0.06 * n2(q[0] * 0.45 + q[2] * 0.45, q[1] * 0.6) + 0.02 * n2(q[0] * 2.1 + q[2] * 2.1, q[1] * 2.3); if (q[1] < 1.3) k *= 1 - 0.075 * Math.pow(1 - q[1] / 1.3, 2); }
      else if (MAT === 5) { var dry = Math.max(0, n2(q[0] * 0.23 + 5.1, q[2] * 0.23) - 0.52) * 1.6; k = 0.86 + 0.26 * n2(q[0] * 0.55, q[2] * 0.55); c0 = c0 + (0.33 - c0) * dry; c1 = c1 + (0.34 - c1) * dry; c2 = c2 + (0.2 - c2) * dry; }
      else if (MAT === 6 || MAT === 17 || MAT === 20) k = 0.93 + 0.12 * n2(q[0] * 1.3 + q[1] * 0.7, q[2] * 1.3 - q[1] * 0.5);
      T.P.push(q[0], q[1], q[2]); T.N.push(n[0], n[1], n[2]); T.C.push(lin(c0 * k), lin(c1 * k), lin(c2 * k)); T.E.push(em); T.M.push(MAT);
    }
    function tri(a, b, c, col, em) { var n = nrm(cr(sub(b, a), sub(c, a))); vert(a, n, col, em); vert(b, n, col, em); vert(c, n, col, em); }
    function triN(a, b, c, na, nb, nc, col, em) { vert(a, na, col, em); vert(b, nb, col, em); vert(c, nc, col, em); }
    function quad(a, b, c, d, col, em) { tri(a, b, c, col, em); tri(a, c, d, col, em); }
    /* Rechteckfläche, bei SUB > 0 in ein Raster zerlegt (für gebackenes Licht: Lichtkegel, Schatten am Boden) */
    function face(a, b, c, d, col, em) {
      if (!SUB) { quad(a, b, c, d, col, em); return; }
      var u = sub(b, a), v = sub(d, a), ny = nrm(cr(u, v))[1];
      if ((SUBMODE === 'v' && Math.abs(ny) > 0.5) || (SUBMODE === 'up' && ny < 0.5) || (SUBMODE === 'down' && ny > -0.5)) { quad(a, b, c, d, col, em); return; }
      var nu = Math.max(1, Math.ceil(Math.hypot(u[0], u[1], u[2]) / SUB)), nv = Math.max(1, Math.ceil(Math.hypot(v[0], v[1], v[2]) / SUB));
      if (nu * nv === 1) { quad(a, b, c, d, col, em); return; }
      /* bilinear über alle vier Ecken (V17.1): Trapeze wie die schräge Treppenbrüstung behalten ihre Form */
      function P(i, j) { var x = i / nu, y = j / nv, k = 0, o = [0, 0, 0]; for (; k < 3; k++) { var ab = a[k] + (b[k] - a[k]) * x, dc = d[k] + (c[k] - d[k]) * x; o[k] = ab + (dc - ab) * y; } return o; }
      for (var i = 0; i < nu; i++) for (var j = 0; j < nv; j++) quad(P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), col, em);
    }
    /* SUBMODE: 'all' | 'v' (nur senkrechte Flächen) | 'up' (nur Oberseiten) | 'down' (nur Unterseiten, z. B. Decken) */
    var SUBMODE = 'all';
    function withSub(sz, fn, mode) { var o = SUB, om = SUBMODE; SUB = sz; SUBMODE = mode || 'all'; fn(); SUB = o; SUBMODE = om; }
    function line(a, b, wt) { T.LP.push(a[0], a[1], a[2], b[0], b[1], b[2]); T.LW.push(wt, wt); }
    function withMat(m, fn) { var o = MAT; MAT = m; fn(); MAT = o; }
    /* box(x-Mitte, y-Unterkante, z-Mitte, Breite, Höhe, Tiefe, Farbe, Leuchtkraft, Konturstärke; negativ = Sanitär-Hervorhebung)
       Mit BEV > 0 (withBev) erhält der Kasten feine Kantenschrägen: eingerückte Hauptflächen, 12 Fasen, 8 Eckdreiecke –
       die Fasen fangen Licht wie echte gebrochene Kanten (Möbel, Stufen, Randsteine, Platten, Abdeckungen). */
    var BEV = 0;
    function withBev(c, fn) { var o = BEV; BEV = c; fn(); BEV = o; }
    function quadO(a, b, c, d, ctr, col, em) { var n = cr(sub(b, a), sub(d, a)), m = [(a[0] + c[0]) / 2 - ctr[0], (a[1] + c[1]) / 2 - ctr[1], (a[2] + c[2]) / 2 - ctr[2]]; if (dot(n, m) < 0) face(a, d, c, b, col, em); else face(a, b, c, d, col, em); }
    function triO(a, b, c, ctr, col, em) { var n = cr(sub(b, a), sub(c, a)), m = [(a[0] + b[0] + c[0]) / 3 - ctr[0], (a[1] + b[1] + c[1]) / 3 - ctr[1], (a[2] + b[2] + c[2]) / 3 - ctr[2]]; if (dot(n, m) < 0) tri(a, c, b, col, em); else tri(a, b, c, col, em); }
    function box(x, y, z, sx, sy, sz, col, em, ew) {
      col = typeof col === 'string' ? hex(col) : col; em = em || 0;
      var x0 = x - sx / 2, x1 = x + sx / 2, y0 = y, y1 = y + sy, z0 = z - sz / 2, z1 = z + sz / 2;
      var v = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]];
      var bc = BEV ? Math.min(BEV, sx * 0.3, sy * 0.3, sz * 0.3) : 0;
      if (bc > 0.0015) {
        var X = sx / 2, Y = sy / 2, Z = sz / 2, ctr = [x, y + Y, z];
        var P = function (i, j, k, ax) { return [x + i * (ax === 0 ? X : X - bc), y + Y + j * (ax === 1 ? Y : Y - bc), z + k * (ax === 2 ? Z : Z - bc)]; };
        [-1, 1].forEach(function (s) {
          quadO(P(s, -1, -1, 0), P(s, 1, -1, 0), P(s, 1, 1, 0), P(s, -1, 1, 0), ctr, col, em);
          quadO(P(-1, s, -1, 1), P(1, s, -1, 1), P(1, s, 1, 1), P(-1, s, 1, 1), ctr, col, em);
          quadO(P(-1, -1, s, 2), P(1, -1, s, 2), P(1, 1, s, 2), P(-1, 1, s, 2), ctr, col, em);
          [-1, 1].forEach(function (t) {
            quadO(P(s, t, -1, 0), P(s, t, 1, 0), P(s, t, 1, 1), P(s, t, -1, 1), ctr, col, em);
            quadO(P(s, -1, t, 0), P(s, 1, t, 0), P(s, 1, t, 2), P(s, -1, t, 2), ctr, col, em);
            quadO(P(-1, s, t, 1), P(1, s, t, 1), P(1, s, t, 2), P(-1, s, t, 2), ctr, col, em);
            [-1, 1].forEach(function (u) { triO(P(s, t, u, 0), P(s, t, u, 1), P(s, t, u, 2), ctr, col, em); });
          });
        });
      } else {
        face(v[4], v[5], v[6], v[7], col, em); face(v[1], v[0], v[3], v[2], col, em); face(v[5], v[1], v[2], v[6], col, em);
        face(v[0], v[4], v[7], v[3], col, em); face(v[7], v[6], v[2], v[3], col, em); face(v[0], v[1], v[5], v[4], col, em);
      }
      if (ew) { [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]].forEach(function (e) { line(v[e[0]], v[e[1]], ew); }); }
    }
    function solid(x0, x1, y0, y1, z0, z1, col, em, ew) { box((x0 + x1) / 2, y0, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, col, em, ew); WALLS.push([x0, x1, y0, y1, z0, z1]); }
    /* Wand entlang einer Achse mit Öffnungen [von,bis,Höhe] */
    function wall(ax, c, from, to, y0, y1, th, ops, col, ew) {
      ops = (ops || []).slice().sort(function (a, b) { return a[0] - b[0]; }); var s = from;
      function seg(a, b, ya, yb) { if (b - a < 0.01) return; if (ax === 'x') solid(c - th / 2, c + th / 2, ya, yb, a, b, col, 0, ew); else solid(a, b, ya, yb, c - th / 2, c + th / 2, col, 0, ew); }
      ops.forEach(function (o) { seg(s, o[0], y0, y1); seg(o[0], o[1], o[2], y1); s = o[1]; }); seg(s, to, y0, y1);
    }
    /* Rohr zwischen zwei beliebigen Punkten (weiche Normalen), r2 = Radius am Ende */
    function tube(a, b, r, seg, col, em, ew, r2, caps) {
      col = typeof col === 'string' ? hex(col) : col; em = em || 0; r2 = r2 === undefined ? r : r2;
      var ax = nrm(sub(b, a)), up = Math.abs(ax[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], u = nrm(cr(ax, up)), v = cr(ax, u), ra = [], rb = [], ns = [];
      for (var i = 0; i <= seg; i++) { var t = i / seg * Math.PI * 2, c = Math.cos(t), s = Math.sin(t); var n = [u[0] * c + v[0] * s, u[1] * c + v[1] * s, u[2] * c + v[2] * s]; ns.push(n); ra.push([a[0] + n[0] * r, a[1] + n[1] * r, a[2] + n[2] * r]); rb.push([b[0] + n[0] * r2, b[1] + n[1] * r2, b[2] + n[2] * r2]); }
      for (i = 0; i < seg; i++) { triN(ra[i], rb[i], rb[i + 1], ns[i], ns[i], ns[i + 1], col, em); triN(ra[i], rb[i + 1], ra[i + 1], ns[i], ns[i + 1], ns[i + 1], col, em); }
      if (caps !== false) for (i = 0; i < seg; i++) { tri(b, rb[i + 1], rb[i], col, em); tri(a, ra[i], ra[i + 1], col, em); }
      if (ew) { for (i = 0; i < seg; i += Math.max(1, seg / 8 | 0)) { line(ra[i], ra[Math.min(seg, i + Math.max(1, seg / 8 | 0))], ew); line(rb[i], rb[Math.min(seg, i + Math.max(1, seg / 8 | 0))], ew); } }
    }
    function cyl(x, y, z, r, hgt, seg, col, em, ew, r2) { tube([x, y, z], [x, y + hgt, z], r, seg, col, em, ew, r2); }
    /* Rohr entlang einer Kurve (Ringe mit Parallelverschiebung, gemeinsame Normalen) – knickfreie Bögen für Armaturen */
    function bogen(pts, r0, r1, seg, col, em) {
      col = typeof col === 'string' ? hex(col) : col; em = em || 0;
      var n = pts.length, rings = [], nrs = [], prevU = null;
      for (var i = 0; i < n; i++) {
        var a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], tg = nrm(sub(b, a));
        var u = prevU ? nrm(sub(prevU, [tg[0] * dot(prevU, tg), tg[1] * dot(prevU, tg), tg[2] * dot(prevU, tg)])) : nrm(cr(tg, Math.abs(tg[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]));
        var v = cr(tg, u), r = r0 + (r1 - r0) * i / (n - 1), ring = [], nr = []; prevU = u;
        for (var k = 0; k <= seg; k++) { var t = k / seg * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), d = [u[0] * c + v[0] * s, u[1] * c + v[1] * s, u[2] * c + v[2] * s]; nr.push(d); ring.push([pts[i][0] + d[0] * r, pts[i][1] + d[1] * r, pts[i][2] + d[2] * r]); }
        rings.push(ring); nrs.push(nr);
      }
      for (i = 0; i < n - 1; i++) for (k = 0; k < seg; k++) {
        triN(rings[i][k], rings[i + 1][k], rings[i + 1][k + 1], nrs[i][k], nrs[i + 1][k], nrs[i + 1][k + 1], col, em);
        triN(rings[i][k], rings[i + 1][k + 1], rings[i][k + 1], nrs[i][k], nrs[i + 1][k + 1], nrs[i][k + 1], col, em);
      }
    }
    /* weiche Kugelform (Ikosaeder, einmal unterteilt) – Laub, Keramik, Leuchtkörper */
    var ICO20 = null;
    var ICO = (function () {
      var t = (1 + Math.sqrt(5)) / 2, V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(nrm);
      var F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]], out = [];
      ICO20 = F.map(function (f) { return [V[f[0]], V[f[1]], V[f[2]]]; });
      F.forEach(function (f) { var a = V[f[0]], b = V[f[1]], c = V[f[2]], ab = nrm([a[0] + b[0], a[1] + b[1], a[2] + b[2]]), bc = nrm([b[0] + c[0], b[1] + c[1], b[2] + c[2]]), ca = nrm([c[0] + a[0], c[1] + a[1], c[2] + a[2]]); out.push([a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca]); });
      return out;
    })();
    function blob(cx, cy, cz, rx, ry, rz, col, em, jit) {
      col = typeof col === 'string' ? hex(col) : col; em = em || 0; jit = jit || 0;
      var cache = {};
      function P(n) { var k = n.map(function (v) { return v.toFixed(4); }).join(); if (!cache[k]) { var j = 1 + (rnd() - 0.5) * jit; cache[k] = [cx + n[0] * rx * j, cy + n[1] * ry * j, cz + n[2] * rz * j]; } return cache[k]; }
      function Nn(n) { return nrm([n[0] / rx, n[1] / ry, n[2] / rz]); }
      (Math.max(rx, ry, rz) < 0.22 ? ICO20 : ICO).forEach(function (f) { triN(P(f[0]), P(f[1]), P(f[2]), Nn(f[0]), Nn(f[1]), Nn(f[2]), col, em); });
    }
    /* ---------- Licht backen (einmalig, CPU): Umgebungslicht, Abendhimmel, Leuchten je Raum, Bodenschatten ----------
       Statisches Licht pro Eckpunkt statt pro Pixel: gleiche Wirkung bei einem Bruchteil der GPU-Last. */
    function roomOf(q) { if (q[0] > -3.0 && q[0] < -1.6 && q[2] > 1.5 && q[2] < 4.35 && q[1] >= 3.0 && q[1] < 4.8) return 1; /* Treppenauge über der Halle */ if (q[1] < 0.45 || q[1] > 3.2 || q[0] < -3.1 || q[0] > 8.7 || q[2] < -1.1 || q[2] > 5.2) return 0; if (q[0] < 3) return 1; if (q[0] < XW) return q[2] > 2.4 ? 2 : 3; return 4; }
    var KEY = nrm([-0.857, 0.302, 0.423]), FILL = nrm([0.553, 0.623, 0.553]), WINF = nrm([0.6, 0.25, 0.55]);
    function mixv(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
    /* Licht je Eckpunkt. ao = Himmels-/Umgebungssichtbarkeit, lv = Sichtbarkeit der Leuchten (beide 0…1, aus dem
       vorab gerechneten Licht – tools/bake-light.js). Ohne vorab gerechnetes Licht: ao = lv = 1 und eine einfache
       Bodenverschattung unter Körpern (OCC). */
    /* Realismus-Auftrag: zweite Lichtfassung «Tageslicht» (weich, bedeckt, neutral) – gleiche Umgebungsverdeckung und Schatten
       aus licht.json, Aussenleuchten aus, Innenleuchten gedämpft, Tageslicht durch die Fenster. BDAY schaltet die Rechnung um. */
    /* WSREF: Anteil der Himmelsstrahlen durch Öffnungen, ab dem ein Innenpunkt als «am Fenster» gilt. Gemessen im Lichtwerkzeug
       (WS_STATS=1): Wohnraum Boden Median 0,8 %, 90 % bei 1,9 %; Wände 0,3 % / 3,8 % – realistische Tageslichtquotienten. Der Anteil
       wird über die Wurzel abgebildet (wahrnehmungsgerechter Abfall vom Fenster in den Raum). */
    var WSREF = 0.02;
    var BDAY = (C.light || 'tag') === 'tag' ? 1 : 0, SUND = (function () { var v = [0.35, 0.85, 0.4], l = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]); return [v[0] / l, v[1] / l, v[2] / l]; })();
    function bakeOne(q, n, m, spec, ao, lv, sv, ws) {
      var pre = ao !== undefined; if (!pre) { ao = 1; lv = 1; }
      var rm = roomOf(q), t = n[1] * 0.5 + 0.5, k, o0, o1, o2, i, l;
      /* Überarbeitung 2 – Tageslicht mit Richtung: Sonne (SUND) mit vorab gerechneter Sichtbarkeit sv (Schlagschatten, Sonnenflecken
         durch die Fenster) und Himmelslicht; innen nimmt das Himmelslicht mit dem Abstand zur Öffnung ab (ws = Anteil der Strahlen, die
         den Raum durch eine Öffnung verlassen). Ohne Vorabdaten: aussen besonnt ohne Schatten, innen ohne Sonnenflecken. */
      if (sv === undefined) sv = rm ? 0 : 1;
      if (ws === undefined) ws = WSREF * 0.5;
      var ks = Math.max(n[0] * SUND[0] + n[1] * SUND[1] + n[2] * SUND[2], 0);
      if (BDAY && rm) {
        k = (0.8 + 0.2 * sstep(0.5, 1.2, q[1]));
        var wfd = Math.max(n[0] * WINF[0] + n[1] * WINF[1] + n[2] * WINF[2], 0), wl = Math.min(1.25, Math.sqrt(ws / WSREF)), bb = (0.1 + 0.04 * t) * k, wn = (0.28 + 0.1 * t + 0.2 * wfd) * wl, sn = 0.9 * ks * sv;
        o0 = (bb * 0.98 + wn * 0.96) * ao + sn * 1.04; o1 = (bb + wn * 0.985) * ao + sn * 0.99; o2 = (bb * 1.02 + wn * 1.04) * ao + sn * 0.92;
      } else if (BDAY) {
        var kd = (pre ? ao * (0.9 + 0.1 * sstep(0, 1.2, q[1])) : (0.62 + 0.38 * sstep(0, 1.7, q[1]))), sky = (0.2 + 0.3 * t) * kd, sn2 = 0.62 * ks * sv;
        o0 = sky * 0.94 + sn2 * 1.04; o1 = sky * 0.975 + sn2 * 0.99; o2 = sky * 1.05 + sn2 * 0.92;
      } else if (rm) {
        k = (0.74 + 0.26 * sstep(0.5, 1.2, q[1])) * (0.86 + 0.14 * sstep(CEIL, CEIL - 0.6, q[1]));
        /* linear: schwache, neutrale Grundaufhellung; die Leuchten (direkt + indirekt) prägen den Raum */
        o0 = (0.13 + 0.07 * t) * k; o1 = (0.125 + 0.07 * t) * k; o2 = (0.125 + 0.075 * t) * k;
        var wf = Math.max(n[0] * WINF[0] + n[1] * WINF[1] + n[2] * WINF[2], 0) * 0.5; o0 += 0.03 * wf; o1 += 0.045 * wf; o2 += 0.07 * wf;
        o0 *= ao; o1 *= ao; o2 *= ao;
      } else {
        var k1 = Math.max(n[0] * KEY[0] + n[1] * KEY[1] + n[2] * KEY[2], 0) * 0.85, k2 = Math.max(n[0] * FILL[0] + n[1] * FILL[1] + n[2] * FILL[2], 0) * 0.5;
        /* blaue Stunde (linear): kühles Himmelslicht, schwacher warmer Rest am Westhorizont */
        o0 = 0.03 + 0.085 * t + 0.26 * k1 + 0.07 * k2; o1 = 0.035 + 0.11 * t + 0.17 * k1 + 0.09 * k2; o2 = 0.05 + 0.19 * t + 0.11 * k1 + 0.14 * k2;
        var sh = 1;
        if (!pre && q[1] < 0.45) for (i = 0; i < OCC.length; i++) { var c = OCC[i], dx = Math.abs(q[0] - c[0]) - c[2], dz = Math.abs(q[2] - c[1]) - c[3], sd = Math.sqrt(Math.max(dx, 0) * Math.max(dx, 0) + Math.max(dz, 0) * Math.max(dz, 0)) + Math.min(Math.max(dx, dz), 0); sh = Math.min(sh, 0.4 + 0.6 * sstep(-0.08, 0.35 + 0.3 * Math.min(c[2], c[3]), sd)); }
        k = (pre ? ao * (0.9 + 0.1 * sstep(0, 1.2, q[1])) : sh * (0.62 + 0.38 * sstep(0, 1.7, q[1]))); o0 *= k; o1 *= k; o2 *= k;
      }
      var best = -1, bv = 0, a0 = 0, a1 = 0, a2 = 0, ib0 = 0, ib1 = 0, ib2 = 0, ldk = BDAY ? (rm ? 0.42 : 0) : 1;
      for (i = 0; i < LIT.length; i++) {
        l = LIT[i]; if (l[7] !== rm || !ldk) continue;
        var ex = l[0] - q[0], ey = l[1] - q[1], ez = l[2] - q[2], ds = Math.sqrt(ex * ex + ey * ey + ez * ez); if (ds >= l[3]) continue;
        var a = 1 - ds / l[3]; a *= a; var nd = (n[0] * ex + n[1] * ey + n[2] * ez) / (ds || 1); if (m === 4) nd = nd * 0.55 + 0.45;
        if (nd > 0) { nd *= a; a0 += l[4] * nd; a1 += l[5] * nd; a2 += l[6] * nd; }
        /* Innenräume: indirektes Licht der Leuchte (Reflexion an Decke, Wänden, Boden) – richtungsunabhängig, nur durch ao gedämpft */
        if (rm) { var v = a * (l[4] + l[5] + l[6]); if (v > bv) { bv = v; best = i; } ib0 += l[4] * a; ib1 += l[5] * a; ib2 += l[6] * a; }
      }
      var dk = rm ? 1.5 : 1.6;
      o0 += (a0 * lv * dk + ib0 * 0.32 * ao) * ldk; o1 += (a1 * lv * dk + ib1 * 0.32 * ao) * ldk; o2 += (a2 * lv * dk + ib2 * 0.32 * ao) * ldk;
      /* aussen ohne Leuchte: Glanzfarbe trägt die Sonnensichtbarkeit (Shader: kein Sonnenglanz im Schatten) */
      if (spec) { if (best >= 0) { l = LIT[best]; var sk = 0.35 + 0.65 * lv; spec[0] = l[0]; spec[1] = l[1]; spec[2] = l[2]; spec[3] = l[3]; spec[4] = l[4] * sk; spec[5] = l[5] * sk; spec[6] = l[6] * sk; } else { spec[0] = spec[1] = spec[2] = 0; spec[3] = 1; spec[4] = spec[5] = spec[6] = rm ? 0 : sv; } }
      return [o0, o1, o2];
    }
    /* Gewichte der Leuchten für einen Eckpunkt (für das Vorabrechnen der weichen Schatten): [[Index, Beitrag], …] */
    function lightW(q, n, m) {
      var rm = roomOf(q), out = [];
      for (var i = 0; i < LIT.length; i++) {
        var l = LIT[i]; if (l[7] !== rm) continue;
        var ex = l[0] - q[0], ey = l[1] - q[1], ez = l[2] - q[2], ds = Math.sqrt(ex * ex + ey * ey + ez * ez); if (ds >= l[3]) continue;
        var a = 1 - ds / l[3]; a *= a; var nd = (n[0] * ex + n[1] * ey + n[2] * ez) / (ds || 1); if (m === 4) nd = nd * 0.55 + 0.45;
        if (nd > 0) out.push([i, nd * a * (l[4] + l[5] + l[6])]);
      }
      return out;
    }
    function bakeSet(Sx, Mx, AOa, LVa, SVa, WSa) {
      if (AOa !== undefined || !('_ao' in Sx)) { Sx._ao = AOa; Sx._lv = LVa; Sx._sv = SVa; Sx._ws = WSa; }
      var nv = Sx.P.length / 3, L = new Float32Array(nv * 3), SL = new Float32Array(nv * 4), SC = new Float32Array(nv * 3), sp = [0, 0, 0, 1, 0, 0, 0], q = [0, 0, 0], n = [0, 0, 0];
      Mx = Mx || null;
      for (var v = 0, i = 0; v < nv; v++, i += 3) {
        q[0] = Sx.P[i]; q[1] = Sx.P[i + 1]; q[2] = Sx.P[i + 2]; n[0] = Sx.N[i]; n[1] = Sx.N[i + 1]; n[2] = Sx.N[i + 2];
        if (Mx) { var x = q[0], y = q[1], z = q[2], a = n[0], b = n[1], c = n[2]; q[0] = Mx[0] * x + Mx[4] * y + Mx[8] * z + Mx[12]; q[1] = Mx[1] * x + Mx[5] * y + Mx[9] * z + Mx[13]; q[2] = Mx[2] * x + Mx[6] * y + Mx[10] * z + Mx[14]; n[0] = Mx[0] * a + Mx[4] * b + Mx[8] * c; n[1] = Mx[1] * a + Mx[5] * b + Mx[9] * c; n[2] = Mx[2] * a + Mx[6] * b + Mx[10] * c; }
        var o = AOa ? bakeOne(q, n, Sx.M[v], sp, AOa[v] / 255, LVa[v] / 255, SVa ? SVa[v] / 255 : undefined, WSa ? WSa[v] / 255 : undefined) : bakeOne(q, n, Sx.M[v], sp);
        if (Sx.AO) { o[0] *= Sx.AO[v]; o[1] *= Sx.AO[v]; o[2] *= Sx.AO[v]; }
        L[i] = o[0]; L[i + 1] = o[1]; L[i + 2] = o[2];
        SL[v * 4] = sp[0]; SL[v * 4 + 1] = sp[1]; SL[v * 4 + 2] = sp[2]; SL[v * 4 + 3] = sp[3]; SC[i] = sp[4]; SC[i + 1] = sp[5]; SC[i + 2] = sp[6];
      }
      Sx.L = L; Sx.SL = SL; Sx.SC = SC;
    }
    function light(x, y, z, r, col, k, room) { var c = lin3(hex(col)), m = Math.max(c[0], c[1], c[2]) || 1; LIT.push([x, y, z, r, c[0] / m * k, c[1] / m * k, c[2] / m * k, room]); }
    function occ(cx, cz, hx, hz) { OCC.push([cx, cz, hx, hz]); }

  /* ===== Szene V14 · realistische Architekturvisualisierung =====
     Illustrative Visualisierung eines Schweizer Mehrfamilienhauses – kein reales Objekt, keine Kundenreferenz.
     Szeneneinheiten = Meter (Planungsmasse, nicht vermessen). 4 Geschosse à 3,00 m, lichte Raumhöhe 2,60 m,
     Aussenwand 38 cm (Mauerwerk + Wärmedämmung + Putz), Fenster mit Laibungen, Rahmen und Fensterbänken.
     Erdgeschoss: Treppenhalle x[-3,3] z[1.5,5.12] · Flur x[3,5.4] z[2.4,4.2] · Bad x[3,5.4] z[-1,2.4]
     Wohnen/Essen/Küche x[5.4,8.62] z[-1,5.12] */
  var W=18,DEP=11,FH=3,FL=4,FLOOR=0.5,CEIL=3.1,ZF=DEP/2,XS=W/2,ETW=0.38,ZI=ZF-ETW,XI=XS-ETW,XW=5.4,TOP=FLOOR+FL*FH,PAR=TOP+0.8;
  /* Scharniere: Haustür (x, z) und Wohnungstür (x, z) – für die bewegten Sätze */
  var DH=[-0.76,ZF-0.16],AH=[3,3.8];
  var PUTZ=0,KER=1,MET=2,GLA=3,LAUB=4,RAS=5,STE=6,HOLZ=7,WPL=8,BPL=9,LEU=10,TEX=12,STO=13,SPI=14,HIM=15,GTU=16,ERD=17,IPU=18,HEC=19,BET=20,PLA=21,CHR=22,ALM=23,EDS=24,BLA=25,ASP=26;
  var FAC='#e3ddd2',IW='#ebe6de',CW='#f2eee8',FRM='#3a3a39',ALU='#9b9995',SOC='#85817a',BB='#e2ddd4';
  var LEAF=['#8fa078','#7f9470','#97a77e','#86996f','#7b8c66'];
  function C3(c){return typeof c==='string'?hex(c):c;}
  function add3(a,b,k){k=k===undefined?1:k;return [a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];}
  /* Rechteck p + U + V mit gewünschter Normalenrichtung (Wicklung wird passend gewählt) */
  function rect(p,U,V,want,col,em){var n=cr(U,V);if(dot(n,want)<0){var t=U;U=V;V=t;}face(p,add3(p,U),add3(add3(p,U),V),add3(p,V),C3(col),em||0);}
  /* ---- Fassadenebene: F={ax:'z'|'x', c: Lage der Aussenfläche, s: ±1 nach aussen}; u = Lage entlang der Wand, d = Tiefe ---- */
  function FP(F,u,y,d){return F.ax==='z'?[u,y,F.c-F.s*d]:[F.c-F.s*d,y,u];}
  function FU(F){return F.ax==='z'?[1,0,0]:[0,0,1];}
  function FN(F){return F.ax==='z'?[0,0,F.s]:[F.s,0,0];}
  function fbox(F,u0,u1,y0,y1,d0,d1,col,em,ew){var a=FP(F,u0,y0,d0),b=FP(F,u1,y1,d1);box((a[0]+b[0])/2,y0,(a[2]+b[2])/2,Math.abs(b[0]-a[0]),y1-y0,Math.abs(b[2]-a[2]),col,em,ew);}
  /* Wandfläche in Tiefe d mit rechteckigen Öffnungen (übereinanderliegende Öffnungen erlaubt) */
  function holed(F,u0,u1,y0,y1,d,holes,want,col,reg){
    var xs=[u0,u1];holes.forEach(function(h){if(h.u1>u0&&h.u0<u1){xs.push(Math.max(u0,h.u0),Math.min(u1,h.u1));}});
    xs.sort(function(a,b){return a-b;});var U=FU(F);
    for(var i=0;i<xs.length-1;i++){var a=xs[i],b=xs[i+1];if(b-a<0.001)continue;var mid=(a+b)/2;
      var hs=holes.filter(function(h){return h.u0<mid&&h.u1>mid&&h.y1>y0&&h.y0<y1;}).sort(function(p,q){return p.y0-q.y0;}),y=y0;
      var seg=function(ya,yb){if(yb-ya<0.001)return;rect(FP(F,a,ya,d),[U[0]*(b-a),0,U[2]*(b-a)],[0,yb-ya,0],want,col);
        if(reg){var p0=FP(F,a,ya,0),p1=FP(F,b,yb,ETW);WALLS.push([Math.min(p0[0],p1[0]),Math.max(p0[0],p1[0]),ya,yb,Math.min(p0[2],p1[2]),Math.max(p0[2],p1[2])]);}};
      hs.forEach(function(h){seg(y,Math.max(y,h.y0));y=Math.max(y,h.y1);});seg(y,y1);}
  }
  /* Laibung einer Öffnung von Tiefe d0 bis d1 (sk: {b,t,l,r} = Seite auslassen) */
  function reveal(F,h,d0,d1,col,sk){sk=sk||{};var U=FU(F),dv=sub(FP(F,0,0,d1),FP(F,0,0,d0)),hh=h.y1-h.y0,ww=h.u1-h.u0;
    if(!sk.l)rect(FP(F,h.u0,h.y0,d0),dv,[0,hh,0],U,col);
    if(!sk.r)rect(FP(F,h.u1,h.y0,d0),dv,[0,hh,0],[-U[0],0,-U[2]],col);
    if(!sk.t)rect(FP(F,h.u0,h.y1,d0),[U[0]*ww,0,U[2]*ww],dv,[0,-1,0],col);
    if(!sk.b)rect(FP(F,h.u0,h.y0,d0),[U[0]*ww,0,U[2]*ww],dv,[0,1,0],col);}
  /* Fenster / Fenstertür: Blendrahmen, Flügel, Glas, Fensterbank aussen (Alu), Storen-Führungsschienen, Storen.
     o.real: echtes Glas (Raum dahinter modelliert) · sonst Glas mit Raumtiefe (o.lit, o.cu Vorhang, o.fy Raumboden)
     o.door: Fenstertür · o.inner: Innenlaibung und Fensterbank innen · o.blind: Anteil heruntergelassener Lamellenstoren */
  function fwin(F,u,yb,wd,ht,o){
    var h={u0:u-wd/2,u1:u+wd/2,y0:yb,y1:yb+ht},U=FU(F),n=FN(F),fd=0.12,fb=0.2,gd=0.165,fw=0.07,sw=0.05;
    withSub(0.35,function(){reveal(F,h,0,fd,FAC,{b:true});},'all');
    MAT=MET;fbox(F,h.u0,h.u1,h.y1-fw,h.y1,fd,fb,FRM,0,0.25);fbox(F,h.u0,h.u1,h.y0,h.y0+(o.door?0.05:fw),fd,fb,FRM,0,0.25);
    fbox(F,h.u0,h.u0+fw,h.y0,h.y1,fd,fb,FRM,0,0.25);fbox(F,h.u1-fw,h.u1,h.y0,h.y1,fd,fb,FRM,0,0.25);
    var two=wd>0.95,iu0=h.u0+fw,iu1=h.u1-fw,iy0=h.y0+(o.door?0.05:fw),iy1=h.y1-fw,ops=two?[[iu0,u-0.003],[u+0.003,iu1]]:[[iu0,iu1]];
    ops.forEach(function(q){var a=q[0],b=q[1],by=o.door?0.11:sw;
      fbox(F,a,b,iy1-sw,iy1,fd-0.012,fd+0.05,FRM,0,0);fbox(F,a,b,iy0,iy0+by,fd-0.012,fd+0.05,FRM,0,0);fbox(F,a,a+sw,iy0,iy1,fd-0.012,fd+0.05,FRM,0,0);fbox(F,b-sw,b,iy0,iy1,fd-0.012,fd+0.05,FRM,0,0);
      var ga=a+sw,gb=b-sw,gy0=iy0+by,gy1=iy1-sw;
      /* Glasdichtungen: schmale dunkle Gummifugen zwischen Flügelrahmen und Glas */
      MAT=TEX;fbox(F,ga,gb,gy1-0.006,gy1,gd-0.012,gd+0.004,'#191919',0,0);fbox(F,ga,gb,gy0,gy0+0.006,gd-0.012,gd+0.004,'#191919',0,0);fbox(F,ga,ga+0.006,gy0,gy1,gd-0.012,gd+0.004,'#191919',0,0);fbox(F,gb-0.006,gb,gy0,gy1,gd-0.012,gd+0.004,'#191919',0,0);MAT=MET;
      if(o.real)tglass(o.set||TG,FP(F,ga,gy0,gd),[U[0]*(gb-ga),0,U[2]*(gb-ga)],[0,gy1-gy0,0]);
      else{var c=FP(F,u,yb+ht/2,gd),R=nrm(cr([0,1,0],n)),sR=dot(U,R);pane(c,n,(ga-u)*sR,(gb-u)*sR,gy0-(yb+ht/2),gy1-(yb+ht/2),o.sd,yb+ht/2-o.fy,wd/2,o.lit,o.cu);}});
    if(!o.door){MAT=ALM;BEV=0.004;fbox(F,h.u0-0.025,h.u1+0.025,yb-0.035,yb,-0.05,fd+0.01,ALU,0,0.2);BEV=0;fbox(F,h.u0-0.025,h.u1+0.025,yb-0.075,yb-0.035,-0.05,-0.04,ALU,0,0);MAT=MET;
      /* V17: Schmutzfahnen unter den Enden der Fensterbank (Verlauf dunkel → Putzton), ruhig und schmal */
      if(o.streak!==false){MAT=PUTZ;var sl=0.28+0.4*hr(o.sd*1.7+u),sk=hr(o.sd+u*3.1);decal(F,h.u0-0.02,h.u0+0.04+0.02*sk,yb-0.075-sl,yb-0.075,0.94);decal(F,h.u1-0.04-0.02*sk,h.u1+0.02,yb-0.075-sl*(0.7+0.5*sk),yb-0.075,0.945);
        if(sk>0.7)decal(F,u-0.04,u+0.03,yb-0.075-sl*0.5,yb-0.075,0.955);MAT=MET;}}
    else fbox(F,h.u0+fw,h.u1-fw,yb,yb+0.012,fd-0.02,fb,ALU,0,0);
    fbox(F,h.u0,h.u0+0.022,yb,h.y1,0.035,0.085,'#56565a',0,0);fbox(F,h.u1-0.022,h.u1,yb,h.y1,0.035,0.085,'#56565a',0,0);
    /* V17: dunkle Anschlussfuge zwischen Laibung und Blendrahmen (seitlich und oben, 9 mm tief) */
    MAT=TEX;quadN(FP(F,h.u0+0.002,h.y0,fd-0.009),FP(F,h.u0+0.002,h.y1,fd-0.009),FP(F,h.u0+0.002,h.y1,fd),FP(F,h.u0+0.002,h.y0,fd),U,'#2a2826');
    quadN(FP(F,h.u1-0.002,h.y0,fd-0.009),FP(F,h.u1-0.002,h.y1,fd-0.009),FP(F,h.u1-0.002,h.y1,fd),FP(F,h.u1-0.002,h.y0,fd),[-U[0],0,-U[2]],'#2a2826');
    quadN(FP(F,h.u0,h.y1-0.002,fd-0.009),FP(F,h.u1,h.y1-0.002,fd-0.009),FP(F,h.u1,h.y1-0.002,fd),FP(F,h.u0,h.y1-0.002,fd),[0,-1,0],'#2a2826');MAT=MET;
    /* Lamellenstoren (Raffstoren): Lamellen 80 mm im Abstand 72 mm zwischen den Führungsschienen, Neigung o.tilt
       (0 = waagrecht offen, 1,3 = fast geschlossen, Aussenkante unten); hochgezogen bleibt nur die Endschiene im Sturz */
    var gu0=h.u0+0.026,gu1=h.u1-0.026;MAT=MET;
    if(o.blind){var bh=Math.max(0.12,ht*o.blind),ns=Math.max(2,Math.round((bh-0.04)/0.072)),ta=o.tilt||0.5,ca=Math.cos(ta),sa=Math.sin(ta),lw=0.04,slc=C3(SLAT);
      for(var si=0;si<ns;si++){var yy=h.y1-0.035-si*0.072,dm=0.062;
        slat(FP(F,gu0,yy-lw*sa,dm-lw*ca),FP(F,gu1,yy-lw*sa,dm-lw*ca),FP(F,gu1,yy+lw*sa,dm+lw*ca),FP(F,gu0,yy+lw*sa,dm+lw*ca),slc);}
      fbox(F,gu0,gu1,h.y1-0.035-ns*0.072,h.y1-0.035-ns*0.072+0.03,0.03,0.095,'#46474a',0,0);}
    else fbox(F,gu0,gu1,h.y1-0.034,h.y1-0.004,0.03,0.095,'#46474a',0,0);
    MAT=PUTZ;
    if(o.inner){T=INT;MAT=IPU;withSub(0.3,function(){reveal(F,h,fb,ETW,IW,{b:!o.door?false:true});},'all');
      if(!o.door){MAT=STE;withBev(0.006,function(){fbox(F,h.u0-0.02,h.u1+0.02,yb-0.03,yb+0.001,fb,ETW+0.035,'#d6d0c6',0,0.2);});}
      MAT=PUTZ;T=G;}
  }
  /* V17: Verlaufsfläche 3 mm vor der Fassade (oben dunkler, unten Putzton) – Schmutzfahnen ohne harte Unterkante */
  function decal(F,u0,u1,y0,y1,k){var n=FN(F),c=C3(FAC),cd=[c[0]*k,c[1]*k*0.995,c[2]*k*0.985],a=FP(F,u0,y0,-0.003),b=FP(F,u1,y0,-0.003),cc=FP(F,u1,y1,-0.003),d=FP(F,u0,y1,-0.003);
    var nn=nrm(cr(sub(b,a),sub(d,a)));if(dot(nn,n)<0){var t=b;b=a;a=t;t=cc;cc=d;d=t;}vert(a,n,c,0);vert(b,n,c,0);vert(cc,n,cd,0);vert(a,n,c,0);vert(cc,n,cd,0);vert(d,n,cd,0);}
  /* Ziffern/Buchstaben als Striche (erhabene Schrift auf Schildern): Polylinien in Einheiten 0…0,6 × 0…1 */
  var GLY=(function(){function ell(a0,a1,n){var o=[];for(var i=0;i<=n;i++){var a=(a0+(a1-a0)*i/n)*Math.PI/180;o.push([0.3+0.27*Math.cos(a),0.5+0.5*Math.sin(a)]);}return o;}
    return {'1':[[[0.15,0.8],[0.35,1.0],[0.35,0.0]]],'2':[[[0.05,0.78],[0.12,0.93],[0.3,1.0],[0.48,0.93],[0.55,0.76],[0.5,0.6],[0.05,0.0],[0.58,0.0]]],
      '0':[ell(0,360,16)],'E':[[[0.55,1.0],[0.05,1.0],[0.05,0.0],[0.55,0.0]],[[0.05,0.5],[0.45,0.5]]],'G':[ell(40,345,14).concat([[0.57,0.42],[0.34,0.42]])],'3':[[[0.06,0.9],[0.2,1.0],[0.42,1.0],[0.54,0.88],[0.54,0.66],[0.4,0.53],[0.22,0.53]],[[0.4,0.53],[0.56,0.4],[0.56,0.14],[0.42,0.0],[0.18,0.0],[0.04,0.12]]],'Z':[[[0.05,1.0],[0.55,1.0],[0.05,0.0],[0.55,0.0]]],'O':[ell(0,360,16)],'N':[[[0.05,0.0],[0.05,1.0],[0.55,0.0],[0.55,1.0]]]};})();
  function glyphs(txt,o,U,V,sz,r,col,em){var cx=0;txt.split('').forEach(function(ch){(GLY[ch]||[]).forEach(function(pl){for(var i=0;i<pl.length-1;i++){var a=pl[i],b=pl[i+1];
      tube([o[0]+U[0]*(cx+a[0])*sz+V[0]*a[1]*sz,o[1]+U[1]*(cx+a[0])*sz+V[1]*a[1]*sz,o[2]+U[2]*(cx+a[0])*sz+V[2]*a[1]*sz],[o[0]+U[0]*(cx+b[0])*sz+V[0]*b[1]*sz,o[1]+U[1]*(cx+b[0])*sz+V[1]*b[1]*sz,o[2]+U[2]*(cx+b[0])*sz+V[2]*b[1]*sz],r,6,col,em||0,0);}});cx+=0.78;});}
  /* Viereck mit Normalenrichtung «want» (für gebackenes Licht muss die Normale in den Raum zeigen) */
  function quadN(a,b,c,d,want,col){var n=nrm(cr(sub(b,a),sub(d,a)));if(dot(n,want)<0){var t=b;b=d;d=t;}face(a,b,c,d,C3(col),0);}
  /* doppelseitige dünne Fläche (Lamelle) */
  var SLAT='#55575b';
  function slat(a,b,c,d,col){var n=nrm(cr(sub(b,a),sub(d,a))),m=[-n[0],-n[1],-n[2]];triN(a,b,c,n,n,n,col,0);triN(a,c,d,n,n,n,col,0);triN(a,c,b,m,m,m,col,0);triN(a,d,c,m,m,m,col,0);}
  /* ---- Pflanzen aus Laubkarten ---- */
  /* Strauch: viele unterschiedlich grosse Karten auf einer Halbkugel, zufällig gedreht und nach aussen geneigt –
     keine erkennbaren Kreuzflächen, keine identischen Pflanzen */
  function shrubC(x,y,z,r,hgt,tint,n){var t=C3(tint);n=n||Math.round(7+r*12);
    for(var k=0;k<n;k++){var a=rnd()*Math.PI*2,u=rnd(),d=r*(0.15+0.5*Math.sqrt(rnd())),s=0.75+rnd()*0.55,sh=0.88+rnd()*0.24,cc=[t[0]*sh,t[1]*(0.92+rnd()*0.16),t[2]*sh];
      card(x+Math.cos(a)*d,y-0.03+u*hgt*0.28,z+Math.sin(a)*d,r*(1.1+rnd()*0.5)*s,hgt*(0.55+0.35*rnd())*s,a+Math.PI/2+(rnd()-0.5)*1.1,0,cc,{cx:x,cz:z,ao:0.42+0.2*u,sw:0.5,tilt:(rnd()-0.35)*0.6});}
    for(k=0;k<2;k++)card(x+(rnd()-0.5)*r*0.4,y+hgt*(0.5+0.1*k),z+(rnd()-0.5)*r*0.4,r*1.3,r*1.2,rnd()*3,0,t,{cx:x,cz:z,ao:0.85,sw:0.45,wb:0.6,tilt:1.1+rnd()*0.3});occ(x,z,r*0.8,r*0.8);}
  /* Gräser: Horst aus 5–7 schmalen Karten mit leichtem Versatz und Neigung; Spitzen bewegen sich am stärksten */
  function grassC(x,y,z,hgt,tint,n){n=n||5+((rnd()*3)|0);var t=C3(tint);for(var k=0;k<n;k++){var a=rnd()*Math.PI,o=0.03+rnd()*0.04,h=hgt*(0.75+rnd()*0.35);
    card(x+Math.cos(a*2)*o,y-0.02,z+Math.sin(a*2)*o,h*0.85,h,a,1,[t[0]*(0.88+rnd()*0.24),t[1]*(0.9+rnd()*0.2),t[2]],{cx:x,cz:z,ao:0.5,sw:1.0,tilt:(rnd()-0.5)*0.45});}}
  function perC(x,y,z,hgt,tint){var t=C3(tint);for(var k=0;k<4;k++){var a=rnd()*Math.PI,o=rnd()*0.05;card(x+Math.cos(a*2)*o,y-0.02,z+Math.sin(a*2)*o,hgt*(0.9+rnd()*0.3),hgt*(0.85+rnd()*0.3),a,2,t,{cx:x,cz:z,ao:0.5,sw:0.8,tilt:(rnd()-0.5)*0.35});}}
  /* Baum (V17): Stamm mit Wurzelanlauf und leichter Krümmung, 4–5 Hauptäste mit je zwei Zweigen; die Krone besteht aus
     mehreren Kronenteilen an den Zweigenden (verschieden gross und dicht, mehrere Grüntöne und Blattgrössen) statt einer Kugel.
     Gleich viele Karten wie bisher. Stamm, Äste und Ansatz bewegen sich nicht, nur die Kartenspitzen (Wind im Shader). */
  var TLOD=0; /* 1 = ferner Baum: Stamm einfach, Äste mit wenigen Segmenten, keine Zweigrohre (Krone unverändert) */
  function treeC(x,z,s,tint,stems){var t=C3(tint),ch=2.2*s,cr2=1.6*s,bark='#72675b',top;MAT=STE;
    var ENDS=null;
    /* V17.1: mehrstämmig – die Äste wachsen aus den Stämmen selbst (vorher aus einem Punkt zwischen den Stämmen: V-Form mit Querast) */
    if(stems){ENDS=[];stems.forEach(function(o){var e0=[x+o[0]*3.4,ch*0.86,z+o[1]*3.4];tube([x+o[0]*0.45,-0.1,z+o[1]*0.45],e0,0.045*s,9,bark,0,0,0.028*s);ENDS.push(e0);});top=[x,ch*0.86,z];}
    else{var mid=[x+(rnd()-0.5)*0.1*s,ch*0.32,z+(rnd()-0.5)*0.1*s];top=[x+(rnd()-0.5)*0.22*s,ch*0.68,z+(rnd()-0.5)*0.22*s];
      if(TLOD)tube([x,-0.06,z],top,0.12*s,7,bark,0,0,0.075*s,false);else{tube([x,-0.06,z],[x,0.16*s,z],0.19*s,12,bark,0,0,0.115*s,false);tube([x,0.16*s,z],mid,0.115*s,12,bark,0,0,0.098*s,false);tube(mid,top,0.098*s,10,bark,0,0,0.075*s,false);}}
    var NB=4+((rnd()*2)|0),CL=[];
    for(var b=0;b<NB;b++){var a=b/NB*Math.PI*2+rnd()*0.7,L=cr2*(0.42+rnd()*0.22),el=0.55+rnd()*0.45,o0=ENDS?ENDS[b%ENDS.length]:top,e=[o0[0]+Math.cos(a)*L*(ENDS?0.7:1),o0[1]+L*el,o0[2]+Math.sin(a)*L*(ENDS?0.7:1)];
      tube(o0,e,(ENDS?0.03:0.055)*s,TLOD?4:7,bark,0,0,(ENDS?0.018:0.03)*s,false);
      for(var k2=0;k2<2;k2++){var a2=a+(k2?0.55:-0.55)+(rnd()-0.5)*0.4,L2=cr2*(0.22+rnd()*0.18),e2=[e[0]+Math.cos(a2)*L2,e[1]+L2*(0.45+rnd()*0.5),e[2]+Math.sin(a2)*L2];
        if(!TLOD)tube(e,e2,0.028*s,5,bark,0,0,0.012*s,false);CL.push([e2,cr2*(0.36+rnd()*0.2),0.85+rnd()*0.3]);}}
    CL.push([[top[0],top[1]+cr2*1.15,top[2]],cr2*0.5,1.0]);
    MAT=PUTZ;var N=Math.round(26*s*s+10),G3=[[1,1,1],[0.86,0.97,0.8],[1.1,1.06,0.92]],y0c=ch*0.68,y1c=ch*0.68+cr2*1.7;
    for(var k=0;k<N;k++){var c=CL[k%CL.length],cc=c[0],r=c[1],u=rnd()*2-1,ph=rnd()*Math.PI*2,rr=Math.sqrt(1-u*u),dx=rr*Math.cos(ph),dz=rr*Math.sin(ph),dy=u*0.72,d=0.5+rnd()*0.5;
      var sz=s*(0.5+rnd()*0.75)*(r/(cr2*0.45)),px=cc[0]+dx*r*d,py=cc[1]+dy*r*d-sz*0.45,pz=cc[2]+dz*r*d,g=G3[(k+((rnd()*3)|0))%3],sh=(0.84+rnd()*0.28)*c[2];
      var hh=Math.max(0,Math.min(1,(py-y0c)/(y1c-y0c)));
      card(px,py,pz,sz,sz*0.92,Math.atan2(pz-z,px-x)+Math.PI/2+(rnd()-0.5)*0.9,3,[t[0]*sh*g[0],t[1]*sh*g[1],t[2]*sh*g[2]],{cx:x,cz:z,ao:0.5+0.42*hh*(0.6+0.4*d),sw:0.5,wb:0.72,ph:x+z+k*0.37,tilt:(rnd()-0.5)*0.9});}
    occ(x,z,cr2*0.7,cr2*0.7);}
  /* ---- Möbelhilfen ---- */
  /* Stuhl (V17): Sitz 45 cm hoch, Sitzplatte 22 mm, schlanke Beine mit Bodenkontakt, hintere Beine als Rückenstützen, Rückenlehne als Brett */
  function chair(x,z,yaw,col,y0){var c=Math.cos(yaw),s=Math.sin(yaw),Y=y0===undefined?FLOOR:y0;function P(a,b){return [x+c*a-s*b,z+s*a+c*b];}
    MAT=HOLZ;withBev(0.006,function(){var q=P(0,0);box(q[0],Y+0.428,q[1],0.42,0.022,0.42,col,0,0);
    [[-0.18,0.18],[0.18,0.18]].forEach(function(l){var p=P(l[0],l[1]);box(p[0],Y,p[1],0.03,0.43,0.03,col,0,0);});
    [[-0.18,-0.185],[0.18,-0.185]].forEach(function(l){var p=P(l[0],l[1]);box(p[0],Y,p[1],0.03,0.86,0.03,col,0,0);});
    var bq=P(0,-0.19);if(Math.abs(s)>0.5)box(bq[0],Y+0.66,bq[1],0.02,0.17,0.38,col,0,0);else box(bq[0],Y+0.66,bq[1],0.38,0.17,0.02,col,0,0);
    var r1=P(0,0.18),r2=P(0,-0.185);if(Math.abs(s)>0.5){box(r1[0],Y+0.36,r1[1],0.02,0.04,0.34,col,0,0);box(r2[0],Y+0.36,r2[1],0.02,0.04,0.34,col,0,0);}else{box(r1[0],Y+0.36,r1[1],0.34,0.04,0.02,col,0,0);box(r2[0],Y+0.36,r2[1],0.34,0.04,0.02,col,0,0);}});MAT=PUTZ;}
  function curtain(F,u0,u1,y0,y1,d,col){var n=Math.max(6,Math.round((u1-u0)/0.07)),top=[],bot=[];
    for(var i=0;i<=n;i++){var u=u0+(u1-u0)*i/n,o=0.035*Math.sin(i*Math.PI*0.9);top.push(FP(F,u,y1,d+o));bot.push(FP(F,u,y0,d+o));}
    MAT=TEX;for(i=0;i<n;i++){var a=bot[i],b=bot[i+1],c=top[i+1],e=top[i],nn=nrm(cr(sub(b,a),sub(e,a)));var w2=FN(F);if(dot(nn,w2)<0)nn=[-nn[0],-nn[1],-nn[2]];
      var cc=C3(col);triN(a,b,c,nn,nn,nn,cc,0);triN(a,c,e,nn,nn,nn,cc,0);triN(a,c,b,[-nn[0],-nn[1],-nn[2]],[-nn[0],-nn[1],-nn[2]],[-nn[0],-nn[1],-nn[2]],cc,0);triN(a,e,c,[-nn[0],-nn[1],-nn[2]],[-nn[0],-nn[1],-nn[2]],[-nn[0],-nn[1],-nn[2]],cc,0);}MAT=PUTZ;}
  /* Fläche aus Ringen (gleich viele Punkte je Ring), weiche Normalen; out(p,n) → true = Normale umdrehen */
  function surf(rows,col,em,out){col=C3(col);em=em||0;var R=rows.length,Nn=rows[0].length,acc=rows.map(function(r){return r.map(function(){return [0,0,0];});});
    function addn(i,j,n){var a=acc[i][j];a[0]+=n[0];a[1]+=n[1];a[2]+=n[2];}
    for(var i=0;i<R-1;i++)for(var j=0;j<Nn;j++){var j2=(j+1)%Nn,a=rows[i][j],b=rows[i][j2],c=rows[i+1][j2],d=rows[i+1][j];var n=cr(sub(b,a),sub(d,a));if(Math.hypot(n[0],n[1],n[2])<1e-9)n=cr(sub(c,b),sub(a,b));addn(i,j,n);addn(i,j2,n);addn(i+1,j2,n);addn(i+1,j,n);}
    var NN=acc.map(function(r,i){return r.map(function(v,j){var n=nrm(v);if(out&&out(rows[i][j],n))n=[-n[0],-n[1],-n[2]];return n;});});
    for(i=0;i<R-1;i++)for(j=0;j<Nn;j++){j2=(j+1)%Nn;triN(rows[i][j],rows[i][j2],rows[i+1][j2],NN[i][j],NN[i][j2],NN[i+1][j2],col,em);triN(rows[i][j],rows[i+1][j2],rows[i+1][j],NN[i][j],NN[i+1][j2],NN[i+1][j],col,em);}}
  /* V17: Körper mit gerundetem Querschnitt zwischen zwei geschlossenen Konturen (lokal u/v). Profil [a 0…1 innen→aussen, w Höhe,
     nx nach aussen, ny nach oben]; Normalen analytisch – glatte Kanten an Brille, Deckel usw. statt Kasten- oder Scheibenkanten */
  function shellR(inn,out,prof,P,Nf,col){col=C3(col);var J=out.length,d=[],j;
    for(j=0;j<J;j++){var a=out[(j+J-1)%J],b=out[(j+1)%J],nn=[b[1]-a[1],-(b[0]-a[0])],l=Math.hypot(nn[0],nn[1])||1;nn=[nn[0]/l,nn[1]/l];
      if(nn[0]*(out[j][0]-inn[j][0])+nn[1]*(out[j][1]-inn[j][1])<0)nn=[-nn[0],-nn[1]];d.push(nn);}
    var R=prof.map(function(q){return out.map(function(o,j){var i=inn[j];return {p:P(i[0]+(o[0]-i[0])*q[0],i[1]+(o[1]-i[1])*q[0],q[1]),n:Nf(d[j][0]*q[2],d[j][1]*q[2],q[3])};});});
    for(var k=0;k<R.length-1;k++)for(j=0;j<J;j++){var j2=(j+1)%J,A=R[k][j],B=R[k][j2],Cc=R[k+1][j2],D=R[k+1][j];triN(A.p,B.p,Cc.p,A.n,B.n,Cc.n,col,0);triN(A.p,Cc.p,D.p,A.n,Cc.n,D.n,col,0);}}
  function sring(cx,y,cz,hx,hz,s,n){var o=[];for(var j=0;j<n;j++){var t=j/n*Math.PI*2,c=Math.cos(t),si=Math.sin(t);o.push([cx+hx*s*Math.sign(c)*Math.pow(Math.abs(c),0.5),y,cz+hz*s*Math.sign(si)*Math.pow(Math.abs(si),0.5)]);}return o;}
  function plane(x0,x1,z0,z1,y,col){face([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],C3(col),0);}
  function houseplant(x,z,hgt){MAT=STE;cyl(x,FLOOR,z,0.21,0.42,20,'#5f5b56',0,0,0.17);MAT=ERD;cyl(x,FLOOR+0.39,z,0.18,0.02,16,'#3b3028',0,0);MAT=PUTZ;
    /* Zimmerpflanze (Gummibaum-Typ) aus modellierten Blättern statt Laubkarten: Stämmchen, wechselständige Blätter mit
       Mittelrippe, nach aussen geneigt und zur Spitze hin hängend – keine Kugelformen, kein Kartenraster */
    var stems=[[0.0,0.0,1.0],[0.05,0.03,0.82],[-0.04,0.05,0.7],[0.03,-0.05,0.9],[-0.05,-0.03,0.6]];
    stems.forEach(function(sm,si){var top=[x+sm[0]*2.2,FLOOR+0.42+(hgt-0.42)*sm[2],z+sm[1]*2.2];MAT=HOLZ;tube([x+sm[0]*0.3,FLOOR+0.4,z+sm[1]*0.3],top,0.011,7,'#6a5a48',0,0,0.006);
      var nl=7+((si*3)%3);for(var k=0;k<nl;k++){var tt=0.35+0.65*k/(nl-1),bp=[x+sm[0]*0.3+(top[0]-x-sm[0]*0.3)*tt,FLOOR+0.4+(top[1]-FLOOR-0.4)*tt,z+sm[1]*0.3+(top[2]-z-sm[1]*0.3)*tt];
        var hs=si*7.1+k*3.3+x,a=si*1.3+k*2.4,len=0.22+0.09*hr(hs)-0.05*(k===nl-1?1:0),wid=0.085+0.03*hr(hs+1),up=k===nl-1?0.9:0.35+0.25*hr(hs+2);
        MAT=BLA;leaf(bp,[Math.cos(a),up,Math.sin(a)],len,wid,0.04+0.05*hr(hs+3),['#3e5a33','#46633a','#527043','#3a5230'][(si+k)%4]);}});
    MAT=PUTZ;WALLS.push([x-0.25,x+0.25,FLOOR,FLOOR+hgt,z-0.25,z+0.25]);}
  function hr(n){var v=Math.sin(n*12.9898+78.233)*43758.5453;return v-Math.floor(v);}
  function leaf(b,dir,len,wid,droop,col){col=typeof col==="string"?hex(col):col;var f=nrm(dir),s=nrm(cr(f,[0,1,0])),n=cr(s,f),R=[],NR=8;
    for(var i=0;i<=NR;i++){var t=i/NR,w=wid*Math.pow(Math.sin(Math.PI*Math.min(1,0.08+t*0.92)),0.75)*0.5,dd=-droop*t*t,fo=0.008*Math.sin(Math.PI*t);
      var c=[b[0]+f[0]*len*t+n[0]*dd,b[1]+f[1]*len*t+n[1]*dd,b[2]+f[2]*len*t+n[2]*dd];
      R.push([[c[0]-s[0]*w-n[0]*fo,c[1]-s[1]*w-n[1]*fo,c[2]-s[2]*w-n[2]*fo],c,[c[0]+s[0]*w-n[0]*fo,c[1]+s[1]*w-n[1]*fo,c[2]+s[2]*w-n[2]*fo]]);}
    for(i=0;i<NR;i++)for(var j=0;j<2;j++){var a=R[i][j],b2=R[i][j+1],c2=R[i+1][j+1],d=R[i+1][j],nn=nrm(cr(sub(b2,a),sub(d,a)));if(nn[1]<0)nn=[-nn[0],-nn[1],-nn[2]];
      triN(a,b2,c2,nn,nn,nn,col,0);triN(a,c2,d,nn,nn,nn,col,0);}}
  var BUILD_PARTS=[buildEnv,buildGarden,buildShell,buildHall,buildFlat,buildMoving];
  /* V17: jeder Bauteil beginnt mit eigenem Zufallsstartwert – Änderungen in einem Teil verschieben die Zufallsfolge der anderen nicht */
  function build(){BUILD_PARTS.forEach(function(f,i){seed=20261008+i*7919;f();});}
  /* ================= Umgebung: Himmel, Wiese, Strasse, Nachbarschaft, Bäume in der Ferne ================= */
  function buildEnv(){
    T=SKY;MAT=HIM;box(0,-450,0,900,900,900,'#000000',0,0);MAT=PUTZ;T=G;
    grp('Umgebung',ENV);
    MAT=RAS;withSub(1.0,function(){plane(-16,16,-9,-5.5,0.02,'#56663f');plane(-16,-9,-5.5,5.5,0.02,'#56663f');plane(9,16,-5.5,5.5,0.02,'#56663f');plane(-16,-1.62,19.25,19.3,0.02,'#4f5f3b');});
    withSub(18,function(){plane(-90,90,-90,-9,0,'#2e3428');plane(-90,-16,-9,19.3,0,'#2e3428');plane(16,90,-9,19.3,0,'#2e3428');plane(-90,90,28.5,90,0,'#2e3428');});
    /* V17.1: ferner Boden mit Bodenmaterial (vorher Fassadenputz: unbeleuchtet → dunkles Band am Horizont) */
    MAT=RAS;withSub(40,function(){[[-440,440,-440,-90],[-440,440,90,440],[-440,-90,-90,90],[90,440,-90,90]].forEach(function(r){plane(r[0],r[1],r[2],r[3],0,'#2e3428');});});MAT=RAS;
    /* Trottoir, Randstein, Strasse */
    /* V17.1: Strasse und Trottoir laufen bis an den Rand des Quartiers (vorher endeten sie bei ±30 m, dahinter war eine Lücke im Boden) */
    MAT=ASP;withSub(1.2,function(){box(0,-0.1,20.3,60,0.16,2.0,'#6f6c67',0,0);box(0,-0.1,24.95,60,0.12,7.1,'#3a3b3d',0,0);},'up');
    withSub(4,function(){[-1,1].forEach(function(sg){box(sg*46,-0.1,20.3,32,0.16,2.0,'#6f6c67',0,0);box(sg*46,-0.1,24.95,32,0.12,7.1,'#3a3b3d',0,0);});},'up');
    MAT=RAS;withSub(14,function(){plane(-90,-62,19.3,28.5,0,'#2e3428');plane(62,90,19.3,28.5,0,'#2e3428');});
    MAT=STE;BEV=0.012;for(var x=-29.5;x<30;x+=1.0)box(x,-0.12,21.37,0.994,0.2,0.14,'#9a958d',0,0);BEV=0;[-1,1].forEach(function(sg){box(sg*46,-0.12,21.37,32,0.2,0.14,'#9a958d',0,0);});
    MAT=PLA;box(0,0.019,25,124,0.003,0.12,'#d6d2c8',0,0);
    /* Strassenleuchten */
    [[-7.5,21.0],[13.5,21.0],[34,21.0]].forEach(function(s){MAT=MET;cyl(s[0],0,s[1],0.07,5.4,10,'#4a4a4a',0,0,0.05);tube([s[0],5.35,s[1]],[s[0],5.55,s[1]+0.5],0.045,8,'#4a4a4a',0,0);box(s[0],5.42,s[1]+0.62,0.26,0.1,0.5,'#4a4a4a',0,0);
      MAT=LEU;box(s[0],5.41,s[1]+0.62,0.2,0.012,0.42,'#ffe1b8',1.25,0);MAT=PUTZ;light(s[0],5.2,s[1]+0.6,10,'#ffd2a0',0.75,0);halo(s[0],5.36,s[1]+0.62,0.7,'#ffd2a0',0.3);});
    /* V17 Quartier: zurückhaltende Schweizer Mehrfamilienhäuser statt grauer Blöcke – Geschosse à 2,9 m, Fensterachsen auf allen
       Seiten mit Fensterbank, teils Storen unten, wenige helle Fenster, Sockel, Flachdach mit Blechabdeckung oder flaches
       Satteldach, Balkone auf einer Seite; Putztöne leicht verschieden und gedämpft, damit das Haupthaus im Fokus bleibt */
    function nhouse(x,z,w,d,fl,o){var H=0.55+fl*2.9,tone=o.tone,roof=o.roof,sides=o.sides||[0,1,2,3];
      MAT=BET;box(x,0,z,w+0.04,0.55,d+0.04,'#8c877f',0,0);MAT=PUTZ;box(x,0.55,z,w,H-0.55,d,tone,0,0);
      if(roof==='flat'){MAT=ALM;box(x,H,z,w+0.12,0.12,d+0.12,'#77736d',0,0);}
      else{MAT=STE;var ax=w>=d,L=ax?w:d,Bd=(ax?d:w)/2+0.45,rh=Math.min(2.2,Bd*0.55),rc='#5d524b',e0=-L/2-0.35,e1=L/2+0.35;
        function P(u,v,y){return ax?[x+u,y,z+v]:[x+v,y,z+u];}
        [-1,1].forEach(function(sg){quadN(P(e0,sg*Bd,H-0.05),P(e1,sg*Bd,H-0.05),P(e1,0,H+rh),P(e0,0,H+rh),ax?[0,0.6,sg]:[sg,0.6,0],rc);});
        MAT=PUTZ;[-1,1].forEach(function(sg){var a1=P(sg*L/2,-Bd+0.45,H),b1=P(sg*L/2,Bd-0.45,H),c1=P(sg*L/2,0,H+rh*((Bd-0.45)/Bd));tri(a1,b1,c1,hex(tone),0);tri(a1,c1,b1,hex(tone),0);});}
      var lit=o.lit||0.12;
      sides.forEach(function(si){var nz=si<2,sg=si%2?1:-1,Ls=nz?w:d,na=Math.max(2,Math.round(Ls/2.75)),sp=Ls/na,n=nz?[0,0,sg]:[sg,0,0],U=nz?[1,0,0]:[0,0,1],off=(nz?d:w)/2+0.012;
        for(var f=0;f<fl;f++)for(var i=0;i<na;i++){var u=-Ls/2+(i+0.5)*sp,yb=0.55+f*2.9+0.92,ww=Math.min(1.25,sp*0.48),hh=1.38,c=nz?[x+u,yb,z+sg*off]:[x+sg*off,yb,z+u];
          var p0=[c[0]-U[0]*ww/2,yb,c[2]-U[2]*ww/2],r=rnd(),on=r<lit,bl=!on&&r>0.78;
          MAT=GLA;rect(p0,[U[0]*ww,0,U[2]*ww],[0,hh,0],n,on?'#efc690':'#283039',on?0.42+0.3*rnd():0);
          if(bl){MAT=MET;rect([p0[0]+n[0]*0.004,yb+hh*(0.25+0.5*rnd()),p0[2]+n[2]*0.004],[U[0]*ww,0,U[2]*ww],[0,hh*0.75,0],n,'#8b8a86');}
          if(!o.far){MAT=ALM;rect([p0[0]-U[0]*0.03,yb-0.02,p0[2]-U[2]*0.03],[U[0]*(ww+0.06),0,U[2]*(ww+0.06)],[n[0]*0.05,0,n[2]*0.05],[0,1,0],'#b9b6b0');}}
        if(o.bal===si){MAT=BET;for(f=1;f<fl;f++)for(i=0;i<na;i+=2){var u2=-Ls/2+(i+0.5)*sp,by=0.55+f*2.9,bc=nz?[x+u2,by-0.18,z+sg*((nz?d:w)/2+0.65)]:[x+sg*((nz?d:w)/2+0.65),by-0.18,z+u2];
          if(nz)box(bc[0],bc[1],bc[2],2.4,0.18,1.3,'#cfcac2',0,0);else box(bc[0],bc[1],bc[2],1.3,0.18,2.4,'#cfcac2',0,0);
          MAT=MET;var rc2=[bc[0]+n[0]*0.62,by,bc[2]+n[2]*0.62];if(nz)box(rc2[0],rc2[1],rc2[2],2.4,0.95,0.04,'#3f4144',0,0);else box(rc2[0],rc2[1],rc2[2],0.04,0.95,2.4,'#3f4144',0,0);MAT=BET;}}});
      MAT=PUTZ;}
    var NT=['#cfc8bc','#c9c2b4','#d4cdc0','#bfbab0','#c8c0ae','#d0cbc3'];
    [[-46,-40,16,11,4,'flat',1],[-14,-58,20,12,5,'gable',1],[24,-50,14,12,3,'gable',1],[58,-18,12,16,4,'flat',2],[-64,6,11,16,3,'gable',3],[64,30,14,11,4,'flat',2],[-42,46,13,10,3,'gable',0],[-30,38,12,10,3,'flat',0],[30,44,14,11,3,'gable',0],
     [-30,-24,14,11,4,'flat',1],[31,-27,15,10,3,'gable',1],[-27,2,10,14,3,'gable',3]].forEach(function(b,k){
      nhouse(b[0],b[1],b[2],b[3],b[4],{roof:b[5],tone:NT[k%NT.length],bal:b[6],lit:0.1+0.08*((k*5)%3)});});
    /* weitere Nachbarschaft auf Ringen (bricht den Horizont): Satteldächer und Fensterreihen zur Mitte, im Dunst */
    for(var nb=0;nb<26;nb++){var an=nb/26*Math.PI*2+rnd()*0.15,rr=75+rnd()*45,bx2=Math.cos(an)*rr,bz2=Math.sin(an)*rr,bw2=10+rnd()*10,bh2=2+((rnd()*3)|0);
      if(bz2>15&&Math.abs(bx2)<60)continue;var sx=Math.abs(bx2)>Math.abs(bz2);
      nhouse(bx2,bz2,bw2,bw2*0.8,bh2,{roof:rnd()<0.55?'gable':'flat',tone:['#b3ada3','#bbb4a8','#aba69e'][(rnd()*3)|0],sides:[sx?(bx2>0?2:3):(bz2>0?0:1)],lit:0.14,far:true});}
    /* Strasse: Parkfelder der blauen Zone am Trottoir, zwei neutral parkierte Autos (ohne Marke, Schild leer), Signal «Zone 30» */
    MAT=PLA;[[-13.6,-8.4],[3.2,8.4]].forEach(function(pb){box((pb[0]+pb[1])/2,0.0195,23.42,pb[1]-pb[0],0.002,0.1,'#2f5f9e',0,0);[pb[0],pb[1]].forEach(function(xx){box(xx,0.0195,22.48,0.1,0.002,1.98,'#2f5f9e',0,0);});});
    function car(cx,cz,col,flip){var sg=flip?-1:1;function P(u,y,v){return [cx+sg*u,y,cz+v];}
      MAT=MET;withBev(0.11,function(){box(cx,0.26,cz,4.3,0.42,1.78,col,0,0);});withBev(0.09,function(){var hc=P(0.05,0,0);box(hc[0],0.6,cz,4.0,0.27,1.72,col,0,0);});
      MAT=TEX;box(cx,0.2,cz,3.7,0.1,1.6,'#1f1f20',0,0);
      var cb=[[-1.3,0.86,0.84],[1.0,0.86,0.84],[0.42,1.38,0.7],[-0.95,1.38,0.7]];
      quadN(P(-0.95,1.38,-0.7),P(0.42,1.38,-0.7),P(0.42,1.38,0.7),P(-0.95,1.38,0.7),[0,1,0],col);
      MAT=GLA;quadN(P(1.0,0.86,-0.8),P(1.0,0.86,0.8),P(0.42,1.38,0.68),P(0.42,1.38,-0.68),[sg,0.7,0],'#1d232b');quadN(P(-1.3,0.86,-0.8),P(-1.3,0.86,0.8),P(-0.95,1.38,0.68),P(-0.95,1.38,-0.68),[-sg,0.8,0],'#1d232b');
      [-1,1].forEach(function(sv){quadN(P(-1.3,0.86,sv*0.84),P(1.0,0.86,sv*0.84),P(0.42,1.38,sv*0.7),P(-0.95,1.38,sv*0.7),[0,0.15,sv],'#232a33');
        MAT=MET;quadN(P(-0.28,0.86,sv*0.845),P(-0.22,0.86,sv*0.845),P(-0.25,1.38,sv*0.705),P(-0.31,1.38,sv*0.705),[0,0.15,sv],col);MAT=GLA;});
      MAT=TEX;[[-1.38,-0.79],[-1.38,0.79],[1.36,-0.79],[1.36,0.79]].forEach(function(wv){var p=P(wv[0],0.32,wv[1]);tube([p[0],0.32,p[2]-0.11],[p[0],0.32,p[2]+0.11],0.32,18,'#1b1b1c',0,0);MAT=ALM;tube([p[0],0.32,p[2]+(wv[1]>0?0.112:-0.112)],[p[0],0.32,p[2]+(wv[1]>0?0.116:-0.116)],0.15,14,'#5f6062',0,0);MAT=TEX;});
      MAT=LEU;[-0.62,0.62].forEach(function(v){var a1=P(2.151,0.66,v);box(a1[0],0.64,a1[2],0.012,0.1,0.32,'#dfe3e6',0,0);var b1=P(-2.151,0.68,v);box(b1[0],0.66,b1[2],0.012,0.12,0.3,'#5b1a17',0,0);});
      MAT=IPU;var pf=P(2.152,0.4,0),pr=P(-2.152,0.42,0);box(pf[0],0.38,pf[2],0.012,0.11,0.5,'#e9e9e6',0,0);box(pr[0],0.4,pr[2],0.012,0.11,0.3,'#e9e9e6',0,0);
      MAT=PUTZ;occ(cx,cz,2.2,0.95);}
    car(-11.0,22.48,'#5c6672',false);car(5.8,22.48,'#b9bbbc',true);
    /* Signal «Zone 30» am Trottoir (rechteckige Tafel, roter Ring, Ziffern) */
    MAT=MET;tube([16.2,0,20.75],[16.2,2.6,20.75],0.03,10,'#8d8f91',0,0);MAT=IPU;withBev(0.006,function(){box(16.2,1.86,20.73,0.62,0.78,0.02,'#f4f4f2',0,0);});
    MAT=KER;var rg=[];for(var ri=0;ri<=24;ri++){var ra=ri/24*Math.PI*2;rg.push([16.2+Math.cos(ra)*0.2,2.33+Math.sin(ra)*0.2,20.743]);}for(ri=0;ri<24;ri++)tube(rg[ri],rg[ri+1],0.032,6,'#c8282d',0,0);
    glyphs('30',[16.2-0.115,2.255,20.749],[1,0,0],[0,1,0],0.15,0.012,'#1d1d1d');glyphs('ZONE',[16.2-0.125,1.99,20.749],[1,0,0],[0,1,0],0.08,0.007,'#1d1d1d');
    MAT=PUTZ;
    /* Bäume in der Ferne */
    [[-32,-20],[-25,-31],[-11,-36],[5,-35],[19,-30],[31,-15],[-36,-4],[-35,14],[36,4],[40,-6],[-18,-26],[-24,26],[24,31],[-52,10],[50,14],[-8,-55],[22,-62],[-40,-48],[58,-40],[-60,-20]].forEach(function(t){var s=1.6+rnd()*0.9;TLOD=1;treeC(t[0],t[1],s,['#6f8160','#7a8a66','#687a5a'][(rnd()*3)|0]);TLOD=0;});
  }
  /* ================= Garten: Rasen, Weg mit Randsteinen, Beete, Bäume, Hecken, Leuchten, Terrasse ================= */
  function buildGarden(){
    grp('Garten',G);
    /* Rasen vor dem Haus und seitlich: fein gerastert für weiches Licht und Schatten */
    MAT=RAS;withSub(0.5,function(){plane(-16,-0.88,5.95,19.25,0.02,'#56663f');plane(0.88,16,8.8,19.25,0.02,'#56663f');plane(0.88,5.75,5.95,8.8,0.02,'#56663f');plane(9.45,16,5.95,8.8,0.02,'#56663f');plane(9.45,16,-5.5,5.95,0.02,'#56663f');},'up');
    /* Kiesstreifen entlang der Fassade mit Stahlkante */
    MAT=ERD;withSub(0.5,function(){box(-5.19,-0.05,ZF+0.225,7.62,0.08,0.45,'#9b968d',0,0);box(3.69,-0.05,ZF+0.225,4.12,0.08,0.45,'#9b968d',0,0);box(XS+0.225,-0.05,0.225,0.45,0.08,DEP+0.45,'#9b968d',0,0);
      box(0,-0.05,-ZF-0.225,W+0.9,0.08,0.45,'#9b968d',0,0);box(-XS-0.225,-0.05,0.0,0.45,0.08,DEP,'#9b968d',0,0);},'up');
    MAT=MET;box(-5.19,-0.05,ZF+0.453,7.62,0.1,0.006,'#4b4845',0,0);box(3.69,-0.05,ZF+0.453,4.12,0.1,0.006,'#4b4845',0,0);box(XS+0.453,-0.05,0.0,0.006,0.1,DEP,'#4b4845',0,0);MAT=PUTZ;
    /* Überarbeitung 2: Plattenbeläge aus einzelnen Platten statt einer durchgehenden Fläche (seit V17 enthält die Plattentextur keine
       eingebrannten Fugen mehr – innen zeichnet der Shader die Fugen). Fugen 8 mm über einem dunklen Sandbett, Fase 4 mm, Ton je
       Platte ±5 %, Höhe je Platte ±1 mm, einzelne Platten verwittert dunkler. Masse illustrativ (Annahme, keine Normangabe). */
    function slabs(x0,x1,z0,z1,ytop,nx,lz,col,th){var J=0.008,w=(x1-x0-(nx+1)*J)/nx,c=hex(col);th=th||0.04;
      MAT=ERD;withSub(0.5,function(){box((x0+x1)/2,ytop-th-0.01,(z0+z1)/2,x1-x0,th+0.004,z1-z0,'#5d584f',0,0);},'up');
      MAT=PLA;BEV=0.004;for(var zz=z0+J;zz<z1-0.05;zz+=lz+J){var l=Math.min(lz,z1-J-zz);for(var i=0;i<nx;i++){var k=0.95+0.1*rnd(),u=rnd()*2-1;if(rnd()<0.12)k*=0.9;
        var cc=[c[0]*k*(1+0.02*u),c[1]*k,c[2]*k*(1-0.02*u)];withSub(0.5,function(){box(x0+J+w/2+i*(w+J),ytop-th+(rnd()-0.5)*0.002,zz+l/2,w,th,l,cc,0,0);},'up');}}BEV=0;}
    /* Gehweg: Betonplatten ≈ 52 × 50 cm, Granit-Randsteine in 1-m-Stücken */
    slabs(-0.8,0.8,7.65,19.25,0.05,3,0.5,'#a8a39b');
    MAT=STE;BEV=0.01;for(var z=7.65;z<19.25;z+=1.0){var l=Math.min(0.994,19.25-z);box(-0.84,-0.1,z+l/2,0.08,0.18,l,'#a29d95',0,0);box(0.84,-0.1,z+l/2,0.08,0.18,l,'#a29d95',0,0);}BEV=0;
    MAT=PUTZ;
    /* Beete: Erde mit Stahlkante, Pflanzen sitzen in der Erde */
    function bed(x0,x1,z0,z1){MAT=ERD;withSub(0.45,function(){box((x0+x1)/2,-0.05,(z0+z1)/2,x1-x0,0.095,z1-z0,'#6b5947',0,0);},'up');MAT=MET;
      box((x0+x1)/2,-0.05,z0,x1-x0+0.006,0.1,0.006,'#3f3c39',0,0);box((x0+x1)/2,-0.05,z1,x1-x0+0.006,0.1,0.006,'#3f3c39',0,0);box(x0,-0.05,(z0+z1)/2,0.006,0.1,z1-z0,'#3f3c39',0,0);box(x1,-0.05,(z0+z1)/2,0.006,0.1,z1-z0,'#3f3c39',0,0);MAT=PUTZ;}
    bed(-6.2,-1.25,8.3,11.9);bed(1.25,4.9,10.3,13.7);bed(-8.6,-1.6,ZF+0.45,ZF+1.25);bed(1.6,5.6,ZF+0.45,ZF+1.25);
    var Y=0.045;
    /* linkes Beet: Felsenbirne (mehrstämmig), Sträucher, Gräser, Stauden in Gruppen */
    treeC(-3.9,10.1,1.15,'#8a9a72',[[-0.12,0],[0.1,0.08],[0.02,-0.12]]);
    /* Überarbeitung 2: Bodenkontakt – dunklere, feuchtere Erde direkt unter jeder Pflanze (weicher Verlauf zum Beet hin; das
       vorab gerechnete Licht verschattet zusätzlich durch das Laub) */
    var SOIL=C3('#6b5947');
    function foot(x,z,r){r*=1.3;var cd=[SOIL[0]*0.48,SOIL[1]*0.46,SOIL[2]*0.44],up=[0,1,0],c=[x,Y+0.0015,z],N=10,a0=rnd()*6.283;MAT=ERD;
      for(var i=0;i<N;i++){var a=a0+i/N*6.283,b=a0+(i+1)/N*6.283,ra=r*(0.85+0.3*h2(i,x)),rb=r*(0.85+0.3*h2((i+1)%N,x));vert(c,up,cd,0);vert([x+Math.cos(b)*rb,Y+0.0015,z+Math.sin(b)*rb],up,SOIL,0);vert([x+Math.cos(a)*ra,Y+0.0015,z+Math.sin(a)*ra],up,SOIL,0);}MAT=PUTZ;}
    /* Pflanzen in Gruppen («Drifts») wie bei einer Beetpflanzung: je Gruppe eine Sorte, Abstand je Pflanze, Grösse gestreut */
    function drift(cx,cz,rx,rz,n,fn){var pts=[],tries=0;while(pts.length<n&&tries<80){tries++;var a=rnd()*6.283,d=Math.sqrt(rnd()),x=cx+Math.cos(a)*rx*d,z=cz+Math.sin(a)*rz*d;
      if(pts.some(function(q){return Math.hypot(q[0]-x,q[1]-z)<0.26;}))continue;pts.push([x,z]);fn(x,z,pts.length-1);}}
    /* Sorten (Tönung der Laubkarten, Höhe in m): Lampenputzergras ocker, Blauschwingel blaugrau und niedrig, Segge grün, Stauden */
    function gOcker(x,z){var h=0.55+rnd()*0.3;foot(x,z,0.17+h*0.12);grassC(x,Y,z,h,['#c9bf8a','#bfb582','#cfc394'][(rnd()*3)|0],5+((rnd()*3)|0));}
    function gBlau(x,z){var h=0.24+rnd()*0.1;foot(x,z,0.13);grassC(x,Y,z,h,['#a3b2a4','#9eae9f'][(rnd()*2)|0],8);}
    function gSegge(x,z){var h=0.36+rnd()*0.14;foot(x,z,0.15);grassC(x,Y,z,h,['#9bad76','#a4b47f'][(rnd()*2)|0],6+((rnd()*2)|0));}
    function pStaude(x,z){var h=0.34+rnd()*0.22;foot(x,z,0.18);perC(x,Y,z,h,['#9cb07f','#a8b98c','#8ea374'][(rnd()*3)|0]);}
    function sh(x,z,r,hg,c){foot(x,z,r*1.15);shrubC(x,Y,z,r,hg,c);}
    sh(-5.4,9.0,0.42,0.75,LEAF[1]);sh(-5.6,11.1,0.36,0.62,LEAF[3]);sh(-2.0,11.2,0.34,0.55,LEAF[0]);sh(-1.85,8.9,0.3,0.5,LEAF[4]);
    foot(-3.9,10.1,0.45);
    drift(-4.55,8.9,0.5,0.28,4,gOcker);drift(-2.9,11.45,0.55,0.2,5,gBlau);drift(-5.05,10.35,0.32,0.45,3,gSegge);
    drift(-2.45,9.95,0.4,0.42,4,pStaude);drift(-3.15,9.0,0.3,0.25,2,pStaude);drift(-1.7,10.15,0.15,0.3,2,gOcker);
    /* rechtes Beet */
    sh(4.3,10.9,0.4,0.7,LEAF[2]);sh(4.35,13.0,0.36,0.6,LEAF[0]);sh(1.9,13.15,0.3,0.48,LEAF[3]);
    drift(2.0,11.0,0.35,0.35,3,gOcker);drift(3.35,12.55,0.4,0.3,3,gSegge);drift(2.6,13.3,0.45,0.18,4,gBlau);
    drift(2.95,11.8,0.55,0.45,5,pStaude);drift(1.75,12.15,0.15,0.3,2,gOcker);
    /* Pflanzstreifen vor den Fenstern: niedrige, geschnittene Sträucher */
    /* Pflanzstreifen vor den Fenstern: lockere Gruppen aus Kugelsträuchern, Stauden und Gräsern – kein Raster */
    function strip(x0,x1){var px=x0;while(px<x1){var z=ZF+0.62+rnd()*0.38,r=rnd();
      if(r<0.55){var rr=0.2+rnd()*0.12;foot(px,z,rr*1.1);shrubC(px,Y,z,rr,rr*1.5,LEAF[(rnd()*5)|0]);px+=rr*1.6+rnd()*0.35;}
      else if(r<0.8){foot(px,z,0.16);perC(px,Y,z,0.32+rnd()*0.2,['#9cb07f','#a8b98c'][(rnd()*2)|0]);px+=0.35+rnd()*0.3;}
      else{foot(px,z,0.14);grassC(px,Y,z,0.4+rnd()*0.2,['#c2bb88','#9bad76'][(rnd()*2)|0]);px+=0.3+rnd()*0.3;}}}
    strip(-8.35,-1.85);strip(1.9,4.9);
    /* Grasbüschel am Beetrand und im Rasen (lockert die Kanten auf) */
    for(var k=0;k<70;k++){var gx=-15+rnd()*30,gz=6.2+rnd()*12.8;if(Math.abs(gx)<1.3)continue;if(gx>-6.4&&gx<-1.05&&gz>8.1&&gz<12.1)continue;if(gx>1.05&&gx<5.1&&gz>10.1&&gz<13.9)continue;if(gx>5.6&&gx<9.2&&gz<8.9)continue;
      card(gx,0.0,gz,0.22,0.12,rnd()*3,1,'#9aa070',{ao:0.6,sw:0.4});}
    /* Veloabstellplatz neben dem Weg: Platten, drei Anlehnbügel (Chromstahl), zwei Velos */
    slabs(1.4,3.7,7.0,8.5,0.05,4,0.5,'#a8a39b');
    MAT=EDS;[1.9,2.6,3.3].forEach(function(bx){var pts=[];for(var i=0;i<=16;i++){var t=i/16,z,y;if(t<0.3){z=7.35;y=t/0.3*0.62;}else if(t>0.7){z=8.15;y=(1-t)/0.3*0.62;}else{var a=(t-0.3)/0.4*Math.PI;z=7.75-0.4*Math.cos(a);y=0.62+0.16*Math.sin(a);}pts.push([bx,y+0.05,z]);}
      bogen(pts,0.02,0.02,10,'#a7a8a6',0);WALLS.push([bx-0.05,bx+0.05,0,0.85,7.3,8.2]);});
    function velo(x,z0,col){var P=function(a,u){return [x,0.05+u,z0-a];};MAT=TEX;[[0,0.34],[1.06,0.34]].forEach(function(w){var ring=[],rim=[];for(var i=0;i<=36;i++){var t=i/36*Math.PI*2;ring.push(P(w[0]+0.34*Math.cos(t),w[1]+0.34*Math.sin(t)));rim.push(P(w[0]+0.3*Math.cos(t),w[1]+0.3*Math.sin(t)));}
        bogen(ring,0.019,0.019,8,'#232323',0);MAT=ALM;bogen(rim,0.008,0.008,6,'#9c9c9a',0);for(var k=0;k<12;k++){var t2=k/12*Math.PI*2;tube(P(w[0],w[1]),P(w[0]+0.29*Math.cos(t2),w[1]+0.29*Math.sin(t2)),0.0015,4,'#b8b8b6',0,0);}MAT=TEX;});
      var R=P(0,0.34),F=P(1.06,0.34),B=P(0.44,0.3),S=P(0.34,0.86),Hh=P(0.93,0.9),HB=P(0.96,0.74);MAT=MET;
      [[B,S,0.016],[S,Hh,0.015],[B,HB,0.019],[R,B,0.011],[R,S,0.01],[HB,F,0.013],[Hh,HB,0.02]].forEach(function(t){tube(t[0],t[1],t[2],10,col,0,0);});
      MAT=TEX;tube(P(0.32,0.9),P(0.31,0.98),0.012,8,'#2a2a2a',0,0);box(x,1.03,z0-0.31,0.13,0.05,0.24,'#1f1f1f',0,0);
      MAT=MET;tube(P(0.93,0.9),P(0.9,1.04),0.012,8,'#2a2a2a',0,0);tube([x-0.27,1.09,z0-0.88],[x+0.27,1.09,z0-0.88],0.011,10,'#2a2a2a',0,0);
      MAT=ALM;tube([x-0.06,0.35,z0-0.44],[x+0.06,0.35,z0-0.44],0.03,14,'#8a8a88',0,0);MAT=PUTZ;WALLS.push([x-0.3,x+0.3,0,1.15,z0-1.42,z0+0.36]);}
    velo(2.25,8.55,'#2f4a3b');velo(3.0,8.6,'#6b2a27');
    /* Wegleuchten (Poller) mit warmem Licht */
    [[-1.18,9.2],[1.18,12.2],[-1.18,15.2],[1.18,18.2]].forEach(function(b){MAT=MET;cyl(b[0],0,b[1],0.065,0.62,16,'#363534',0,0);cyl(b[0],0.62,b[1],0.075,0.03,16,'#363534',0,0);
      MAT=LEU;cyl(b[0],0.5,b[1],0.067,0.08,16,'#ffe2b6',1.15,0);MAT=PUTZ;light(b[0],0.52,b[1],2.8,'#ffc98c',0.75,0);halo(b[0],0.54,b[1],0.28,'#ffcf98',0.3);WALLS.push([b[0]-0.08,b[0]+0.08,0,0.65,b[1]-0.08,b[1]+0.08]);});
    /* Bäume am Grundstücksrand */
    treeC(-11.2,13.4,1.75,'#7d8f68');treeC(13.9,2.2,1.5,'#859470');treeC(-12.5,-1.5,1.9,'#74865f');treeC(13.6,-3.5,1.7,'#7d8f68');
    /* Hecken: geschnittener Körper mit Blatttextur, dazu Karten an der Oberkante (keine harte Kastenform) */
    grp('Hecken',G);
    function hedge(x0,x1,z0,z1,hgt){MAT=HEC;withSub(0.6,function(){box((x0+x1)/2,0,(z0+z1)/2,x1-x0,hgt,z1-z0,'#4e5f40',0,0);},'all');MAT=PUTZ;
      var lx=x1-x0,lz=z1-z0,along=lx>lz,L=Math.max(lx,lz),n=Math.round(L/0.45);
      for(var i=0;i<n;i++){var t=(i+0.5)/n,cx=along?x0+lx*t:(x0+x1)/2,cz=along?(z0+z1)/2:z0+lz*t,yaw=along?0:Math.PI/2,th=Math.min(lx,lz)/2;
        [-1,1].forEach(function(sd){var ox=along?0:sd*th,oz=along?sd*th:0;card(cx+ox*0.96+(rnd()-0.5)*0.1,hgt-0.34+rnd()*0.12,cz+oz*0.96+(rnd()-0.5)*0.1,0.55+rnd()*0.25,0.5+rnd()*0.08,yaw+(rnd()-0.5)*0.4,0,'#a3b28c',{cx:(x0+x1)/2,cz:(z0+z1)/2,ao:0.7,sw:0.12,tilt:sd*(along?1:-1)*0.35});});
        /* V17.1: Oberseite aus zwei kleineren, gegeneinander geneigten Karten statt einer flachen Platte (wirkt aus der Nähe gewölbt) */
        [-1,-0.5,0,0.5,1].forEach(function(sd){var ox=along?(rnd()-0.5)*0.3:sd*th*0.55,oz=along?sd*th*0.55:(rnd()-0.5)*0.3;card(cx+ox,hgt-0.12+rnd()*0.06,cz+oz,0.36+rnd()*0.16,0.32+rnd()*0.12,yaw+(rnd()-0.5)*1.2,0,['#a3b28c','#9aab84','#a8b690'][(rnd()*3)|0],{cx:(x0+x1)/2,cz:(z0+z1)/2,ao:0.88,sw:0.35,tilt:(sd||(rnd()<0.5?-1:1))*(along?-1:1)*(0.7+rnd()*0.35)});});
        /* V17: unregelmässige Oberkante – einzelne Triebe ragen 5–15 cm über den Schnitt */
        if(i%2===0)card(cx+(rnd()-0.5)*0.2,hgt-0.18,cz+(rnd()-0.5)*0.2,0.38+rnd()*0.2,0.3+rnd()*0.12,yaw+(rnd()-0.5)*0.8,0,'#9fb087',{cx:(x0+x1)/2,cz:(z0+z1)/2,ao:0.85,sw:0.5,tilt:(rnd()-0.5)*0.5});}
      WALLS.push([x0,x1,0,hgt,z0,z1]);occ((x0+x1)/2,(z0+z1)/2,lx/2,lz/2);}
    hedge(-15.6,-1.62,18.55,19.25,1.3);hedge(1.62,15.6,18.55,19.25,1.3);hedge(-15.6,-14.9,6.0,18.55,1.3);hedge(14.9,15.6,6.0,18.55,1.3);
    /* Terrasse vor dem Wohnraum: grossformatige Platten, Stufe zum Rasen, Pflanzkübel, Wandleuchte */
    grp('Terrasse',G);
    MAT=PLA;withSub(0.45,function(){box(7.37,-0.05,ZF+1.4,3.16,0.445,2.8,'#aaa59c',0,0);box(7.37,-0.05,ZF+2.97,3.16,0.27,0.34,'#aaa59c',0,0);},'up');
    /* Terrasse: grossformatige Platten ≈ 79 × 60 cm auf dem Unterbau (Oberkante wie bisher 0,44 m) */
    slabs(5.79,8.95,ZF,ZF+2.8,0.44,4,0.6,'#b3aea5',0.035);
    MAT=BET;withBev(0.015,function(){box(8.55,0.44,ZF+2.3,0.7,0.5,0.5,'#8e8a83',0,0.2);});MAT=ERD;box(8.55,0.94,ZF+2.3,0.62,0.01,0.42,'#3d3129',0,0);MAT=PUTZ;
    grassC(8.55,0.95,ZF+2.3,0.7,'#c4bc8a',4);WALLS.push([8.2,8.9,0.44,1.6,ZF+2.05,ZF+2.55]);
    MAT=MET;box(8.75,2.45,ZF+0.04,0.12,0.2,0.08,'#3a3a39',0,0);MAT=LEU;box(8.75,2.44,ZF+0.06,0.09,0.012,0.05,'#ffe2b6',1.2,0);MAT=PUTZ;light(8.7,2.3,ZF+0.35,4.2,'#ffc98c',0.8,0);halo(8.75,2.42,ZF+0.09,0.3,'#ffcf98',0.28);
    /* Aussenwasserhahn (frostsicher) am Sockel neben der Terrasse */
    MAT=CHR;tube([5.95,0.42,ZF],[5.95,0.42,ZF+0.03],0.03,16,'#c9cacb',0,0);tube([5.95,0.42,ZF+0.03],[5.95,0.42,ZF+0.09],0.012,12,'#c9cacb',0,0);tube([5.95,0.42,ZF+0.09],[5.95,0.36,ZF+0.11],0.011,12,'#c9cacb',0,0);tube([5.95,0.45,ZF+0.06],[5.95,0.5,ZF+0.06],0.006,8,'#c9cacb',0,0);tube([5.93,0.5,ZF+0.06],[5.97,0.5,ZF+0.06],0.006,8,'#c9cacb',0,0);MAT=PUTZ;
    /* Lichtschein aus den hellen Öffnungen auf Terrasse, Weg und Rasen */
    light(7.3,1.7,ZF+0.5,4.6,'#ffcf9a',0.55,0);light(XS+0.5,1.9,0.2,3.4,'#ffcf9a',0.38,0);light(XS+0.5,1.9,3.6,3.4,'#ffcf9a',0.38,0);light(0.6,1.6,ZF+0.4,3.0,'#ffcf9a',0.3,0);
  }
  /* ================= Gebäudehülle ================= */
  function buildShell(){
    grp('Gebaeude_Aussen',G);
    var FRONT={ax:'z',c:ZF,s:1},SIDE={ax:'x',c:XS,s:1},BACK={ax:'z',c:-ZF,s:-1},LEFT={ax:'x',c:-XS,s:-1};
    var HF=[],HS=[],k,f;
    /* Öffnungen: Haustür + Seitenlicht, Terrassentür, Fenster je Geschoss; Treppenhausfenster in der Mittelachse */
    HF.push({u0:-0.85,u1:0.85,y0:FLOOR,y1:FLOOR+2.35,door:1},{u0:6.3,u1:8.3,y0:FLOOR,y1:FLOOR+2.4,door:1});
    var WIN=[];
    for(f=0;f<FL;f++){var Fy=FLOOR+f*FH;
      [-7.2,-4.3,4.3,7.2].forEach(function(x){if(f===0&&x===7.2)return;var d=f>0&&Math.abs(x)===7.2;WIN.push({F:FRONT,u:x,y:d?Fy:Fy+0.85,w:d?1.1:1.3,h:d?2.4:1.55,door:d,f:f});});
      if(f>0)WIN.push({F:FRONT,u:0,y:Fy+0.9,w:1.0,h:1.5,f:f,stair:1});
      [-3.6,0.2,3.6].forEach(function(z){WIN.push({F:SIDE,u:z,y:Fy+0.85,w:1.3,h:1.55,f:f});});
      /* Rückfassade (Wohnseite): Fenster je Wohnung, in den Obergeschossen Fenstertüren mit französischem Balkon;
         linke Seitenfassade wie die rechte – das Gebäude hat ringsum bewohnte Fassaden */
      [-7.0,-4.4,-1.6,1.6,4.4,7.0].forEach(function(x){var fr=f>0&&Math.abs(x)===4.4;WIN.push({F:BACK,u:x,y:fr?Fy:Fy+0.85,w:fr?1.1:1.3,h:fr?2.4:1.55,door:fr,frb:fr,f:f});});
      [-3.6,0.2,3.6].forEach(function(z){WIN.push({F:LEFT,u:z,y:Fy+0.85,w:1.3,h:1.55,f:f});});}
    var HB=[],HL=[];
    WIN.forEach(function(o){var hh={u0:o.u-o.w/2,u1:o.u+o.w/2,y0:o.y,y1:o.y+o.h};(o.F===FRONT?HF:o.F===SIDE?HS:o.F===BACK?HB:HL).push(hh);});
    /* Fassadenflächen (WDVS, Abriebputz), fein gerastert für Licht und Umgebungsverdeckung */
    MAT=PUTZ;
    /* V17.1: Vorder- und Seitenfassade (Hauptansichten) feiner gerastert – Balkonschatten ohne schräge Interpolationsfahnen.
       Überarbeitung 2: 17 cm (Sonnenschatten von Balkonen, Vordach und Baum werden je Eckpunkt gebacken; bei 34 cm verschmierten sie) */
    withSub(0.17,function(){holed(FRONT,-XS,XS,FLOOR,PAR,0,HF,[0,0,1],FAC,true);holed(SIDE,-ZI,ZI,FLOOR,PAR,0,HS,[1,0,0],FAC,true);},'v');
    withSub(0.55,function(){
      holed(BACK,-XS,XS,FLOOR,PAR,0,HB,[0,0,-1],FAC,true);holed(LEFT,-ZI,ZI,FLOOR,PAR,0,HL,[-1,0,0],FAC,true);
      /* Wandstirnen an den Ecken (gehören optisch zur Seitenfassade) */
      [[XS,1],[-XS,-1]].forEach(function(e){rect([e[0],FLOOR,ZI],[0,0,ETW],[0,PAR-FLOOR,0],[e[1],0,0],FAC);rect([e[0],FLOOR,-ZF],[0,0,ETW],[0,PAR-FLOOR,0],[e[1],0,0],FAC);});
    },'v');
    /* Unterkante Putz (2 cm Rücksprung zum Sockel) und Sockelprofil */
    [[FRONT,-XS,XS],[SIDE,-ZF,ZF]].forEach(function(e){var F=e[0],U=FU(F);rect(FP(F,e[1],FLOOR,0),[U[0]*(e[2]-e[1]),0,U[2]*(e[2]-e[1])],sub(FP(F,0,0,0.02),FP(F,0,0,0)),[0,-1,0],FAC);MAT=MET;MAT=ALM;fbox(F,e[1],e[2],FLOOR-0.012,FLOOR,-0.004,0.02,'#8d8a85',0,0);MAT=PUTZ;});
    /* Sockel (Sichtbeton, 2 cm zurückgesetzt) */
    /* fein unterteilt: die unterste Eckpunktreihe liegt im Kies (verschattet) – der Übergang bleibt so auf wenige cm begrenzt */
    MAT=BET;withSub(0.12,function(){fbox(FRONT,-XS+0.02,XS-0.02,-0.02,FLOOR,0.02,ETW,SOC,0,0);fbox(SIDE,-ZF+0.02,ZF-0.02,-0.02,FLOOR,0.02,ETW,SOC,0,0);},'v');
    withSub(0.6,function(){fbox(BACK,-XS+0.02,XS-0.02,-0.02,FLOOR,0.02,ETW,SOC,0,0);fbox(LEFT,-ZF+0.02,ZF-0.02,-0.02,FLOOR,0.02,ETW,SOC,0,0);},'v');MAT=PUTZ;
    /* Attika: Innenseite, Dachfläche (Kies), Blechabdeckung mit Überstand */
    MAT=PUTZ;rect([-XI,TOP+0.25,ZI],[2*XI,0,0],[0,PAR-TOP-0.25,0],[0,0,-1],'#cfc8bd');rect([XI,TOP+0.25,-ZI],[0,0,2*ZI],[0,PAR-TOP-0.25,0],[-1,0,0],'#cfc8bd');rect([-XI,TOP+0.25,-ZI],[2*XI,0,0],[0,PAR-TOP-0.25,0],[0,0,1],'#cfc8bd');rect([-XI,TOP+0.25,-ZI],[0,0,2*ZI],[0,PAR-TOP-0.25,0],[1,0,0],'#cfc8bd');
    MAT=ERD;withSub(1.0,function(){box(0,TOP,0,2*XI,0.25,2*ZI,'#8d8a84',0,0);},'up');
    /* extensive Dachbegrünung (Sedum-Matten, wie in Zürich üblich) mit Kiesstreifen am Rand und um die Aufbauten */
    MAT=RAS;var SED=['#6e7748','#7a7a4c','#86704f','#5f6b42','#727a50'];
    for(var rx=-XI+0.55;rx<XI-0.55-0.01;rx+=0.6)for(var rz=-ZI+0.55;rz<ZI-0.55-0.01;rz+=0.6){
      if(rx>-3.4&&rx<-1.3&&rz>1.6&&rz<3.4)continue;if(rx>0.6&&rx<2.9&&rz>-0.1&&rz<1.95)continue;
      var hn=Math.sin(rx*1.7+rz*2.9)*0.5+Math.sin(rx*0.61-rz*1.37)*0.5;plane(rx,Math.min(rx+0.6,XI-0.55),rz,Math.min(rz+0.6,ZI-0.55),TOP+0.253,SED[((hn*0.5+0.5)*4.99)|0]);}
    MAT=EDS;[[-6.8,-4.6],[6.8,-4.6],[-6.8,4.6],[6.8,4.6]].forEach(function(v){cyl(v[0],TOP+0.25,v[1],0.11,0.06,16,'#6c6a66',0,0);});
    MAT=ALM;BEV=0.006;box(0,PAR,ZF-ETW/2,W+0.06,0.05,ETW+0.06,ALU,0,0.4);box(0,PAR,-ZF+ETW/2,W+0.06,0.05,ETW+0.06,ALU,0,0.4);box(XS-ETW/2,PAR,0,ETW+0.06,0.05,DEP-2*ETW,ALU,0,0.4);box(-XS+ETW/2,PAR,0,ETW+0.06,0.05,DEP-2*ETW,ALU,0,0.4);
    BEV=0;box(0,PAR-0.06,ZF+0.025,W+0.06,0.06,0.008,ALU,0,0);box(XS+0.025,PAR-0.06,0,0.008,0.06,DEP+0.06,ALU,0,0);
    /* Dachaufbau Treppenhaus/Lift */
    /* Aufbauten über dem Kern: Liftüberfahrt über dem Liftschacht, Dachausstieg mit Lichtkuppel über der Treppe */
    MAT=PUTZ;box(1.75,TOP+0.25,0.85,1.5,1.1,1.3,FAC,0,0.4);MAT=ALM;box(1.75,TOP+1.35,0.85,1.56,0.05,1.36,ALU,0,0);
    MAT=PUTZ;box(-2.35,TOP+0.25,2.5,1.2,0.5,1.1,FAC,0,0.3);MAT=ALM;box(-2.35,TOP+0.75,2.5,1.24,0.04,1.14,ALU,0,0);MAT=GLA;box(-2.35,TOP+0.79,2.5,0.9,0.12,0.8,'#39424c',0,0);
    MAT=MET;[[3.5,-3.2],[4.6,-1.4],[-5.5,-2.6]].forEach(function(v){cyl(v[0],TOP+0.25,v[1],0.06,0.55,10,'#7c7a77',0,0);});
    MAT=PUTZ;
    /* Fenster und Fenstertüren */
    var seedw=11;
    WIN.forEach(function(o){var real=o.f===0&&o.F===SIDE&&o.u>-1;var lit=o.stair?0.7:(rnd()<0.62?0.5+0.5*rnd():0);seedw+=1;
      var bl=0,tl=0.5;if(!real&&!o.stair&&rnd()<0.42){var br=rnd();bl=br<0.18?1.0:0.22+rnd()*0.5;tl=[0.12,0.55,0.95,1.3][(rnd()*4)|0];}
      fwin(o.F,o.u,o.y,o.w,o.h,{door:o.door,real:real,inner:real,sd:seedw,fy:FLOOR+o.f*FH,lit:lit,cu:o.stair?0:(rnd()<0.6?0.12+rnd()*0.25:0),blind:bl,tilt:tl});
      /* französischer Balkon: Absturzsicherung aus Flachstahl vor der Fenstertür (Rückfassade) */
      if(o.frb){var Fb=o.F,gy=o.y;MAT=MET;fbox(Fb,o.u-o.w/2-0.04,o.u+o.w/2+0.04,gy+0.97,gy+1.0,-0.07,-0.03,'#3b3b3a',0,0.3);fbox(Fb,o.u-o.w/2-0.04,o.u+o.w/2+0.04,gy+0.12,gy+0.15,-0.07,-0.03,'#3b3b3a',0,0);
        for(var fb=0;fb<=9;fb++)fbox(Fb,o.u-o.w/2+fb*(o.w/9)-0.008,o.u-o.w/2+fb*(o.w/9)+0.008,gy+0.15,gy+0.97,-0.06,-0.04,'#3b3b3a',0,0);
        [-1,1].forEach(function(sd){fbox(Fb,o.u+sd*(o.w/2+0.03)-0.02,o.u+sd*(o.w/2+0.03)+0.02,gy+0.1,gy+1.0,-0.07,0.0,'#3b3b3a',0,0);});MAT=PUTZ;}});
    /* Erdgeschoss: Haustür-Laibung und Rahmen mit festem Seitenlicht (echtes Glas) */
    var hd={u0:-0.85,u1:0.85,y0:FLOOR,y1:FLOOR+2.35};
    withSub(0.35,function(){reveal(FRONT,hd,0,0.1,FAC,{b:true});},'all');
    T=INT;MAT=IPU;reveal(FRONT,hd,0.2,ETW,IW,{b:true});T=G;
    MAT=MET;fbox(FRONT,-0.85,0.85,FLOOR+2.27,FLOOR+2.35,0.1,0.2,FRM,0,0.3);solid(-0.85,-0.77,FLOOR,FLOOR+2.35,ZF-0.2,ZF-0.1,FRM,0,0.3);solid(0.77,0.85,FLOOR,FLOOR+2.35,ZF-0.2,ZF-0.1,FRM,0,0.3);
    solid(0.32,0.38,FLOOR,FLOOR+2.27,ZF-0.2,ZF-0.1,FRM,0,0.3);fbox(FRONT,0.38,0.77,FLOOR,FLOOR+0.12,0.1,0.2,FRM,0,0);
    tglass(TG,[0.38,FLOOR+0.12,ZF-0.15],[0.39,0,0],[0,2.15,0]);
    fbox(FRONT,-0.77,0.32,FLOOR,FLOOR+0.015,0.08,0.24,ALU,0,0);MAT=PUTZ;
    /* Terrassentür: Laibung, Rahmen, fester Flügel rechts (echtes Glas); Schiebeflügel siehe buildMoving */
    var ht={u0:6.3,u1:8.3,y0:FLOOR,y1:FLOOR+2.4};
    withSub(0.35,function(){reveal(FRONT,ht,0,0.12,FAC,{b:true});},'all');T=INT;MAT=IPU;reveal(FRONT,ht,0.28,ETW,IW,{b:true});T=G;
    MAT=MET;fbox(FRONT,6.3,8.3,FLOOR+2.33,FLOOR+2.4,0.12,0.28,FRM,0,0.3);solid(6.3,6.37,FLOOR,FLOOR+2.4,ZF-0.28,ZF-0.12,FRM,0,0.3);solid(8.23,8.3,FLOOR,FLOOR+2.4,ZF-0.28,ZF-0.12,FRM,0,0.3);
    fbox(FRONT,6.3,8.3,FLOOR,FLOOR+0.03,0.1,0.3,ALU,0,0);
    fbox(FRONT,7.28,8.23,FLOOR+0.03,FLOOR+0.13,0.12,0.18,FRM,0,0);fbox(FRONT,7.28,8.23,FLOOR+2.26,FLOOR+2.33,0.12,0.18,FRM,0,0);fbox(FRONT,7.28,7.34,FLOOR+0.03,FLOOR+2.33,0.12,0.18,FRM,0,0);
    tglass(TG,[7.34,FLOOR+0.13,ZF-0.15],[0.89,0,0],[0,2.13,0]);MAT=PUTZ;
    /* Balkone: Platte mit Tropfkante, Staketengeländer, Bodenplatten, wenig Möblierung */
    for(f=1;f<FL;f++){[-5.75,5.75].forEach(function(bx,j){var by=FLOOR+f*FH,z0=ZF,z1=ZF+1.6;
      MAT=BET;BEV=0.012;withSub(0.5,function(){box(bx,by-0.24,(z0+z1)/2,4.4,0.2,1.6,'#d9d4cb',0,0.4);},'down');BEV=0;MAT=PLA;box(bx,by-0.04,(z0+z1)/2-0.02,4.3,0.012,1.52,'#9d988f',0,0);
      /* V17: Geländer stirnseitig montiert – Pfosten vor der Plattenstirn mit je zwei Konsolen und Dübeln, Staketen ab Plattenoberkante;
         dunkle Fuge des Wärmedämmelements unter der Platte an der Fassade */
      MAT=MET;var gc='#3b3b3a',gz=z1+0.04;box(bx,by+0.98,gz,4.36,0.045,0.06,gc,0,0.35);box(bx,by-0.02,gz,4.36,0.04,0.04,gc,0,0);
      for(var b2=0;b2<=36;b2++)box(bx-2.16+b2*0.12,by+0.0,gz,0.018,0.98,0.03,gc,0,0);
      [-2.16,-0.72,0.72,2.16].forEach(function(px){box(bx+px,by-0.22,gz,0.05,1.22,0.04,gc,0,0.2);[by-0.205,by-0.105].forEach(function(cy){box(bx+px,cy,z1+0.012,0.09,0.06,0.024,gc,0,0);[-0.028,0.028].forEach(function(dx){tube([bx+px+dx,cy+0.03,z1+0.024],[bx+px+dx,cy+0.03,z1+0.03],0.007,8,'#5a5a58',0,0);});});});
      MAT=TEX;box(bx,by-0.2405,z0+0.015,4.4,0.002,0.03,'#4f4c47',0,0);MAT=MET;
      [-1,1].forEach(function(sd){box(bx+sd*2.16,by+0.98,(z0+z1)/2,0.06,0.045,1.56,gc,0,0);for(var b3=1;b3<=12;b3++)box(bx+sd*2.16,by+0.08,z0+b3*0.12,0.03,0.9,0.018,gc,0,0);});
      box(bx+1.9,by-0.2,z1+0.06,0.06,0.06,0.16,'#77746f',0,0);MAT=PUTZ;
      if(f===1&&j===1){chair(bx-0.6,ZF+0.85,Math.PI/2,'#6f5a46',by-0.03);chair(bx+0.6,ZF+0.85,-Math.PI/2,'#6f5a46',by-0.03);MAT=MET;cyl(bx,by,ZF+0.85,0.3,0.02,18,'#4a4a4a',0,0);box(bx,by,ZF+0.85,0.04,0.7,0.04,'#4a4a4a',0,0);cyl(bx,by+0.7,ZF+0.85,0.3,0.025,18,'#4a4a4a',0,0);MAT=PUTZ;}
      if(f===2&&j===0){MAT=BET;box(bx-1.5,by,ZF+1.25,0.9,0.42,0.38,'#77736c',0,0);MAT=PUTZ;grassC(bx-1.75,by+0.42,ZF+1.25,0.6,'#c4bc8a',3);grassC(bx-1.25,by+0.42,ZF+1.25,0.55,'#b8b480',3);}
      if(f===3&&j===1){MAT=STE;cyl(bx+1.6,by,ZF+1.2,0.2,0.4,16,'#6a5f55',0,0,0.16);MAT=PUTZ;shrubC(bx+1.6,by+0.38,ZF+1.2,0.3,0.6,LEAF[2],4);}
      /* V17: weitere, unterschiedliche Möblierung – Holzbank mit Kissen (1. OG links), zwei Töpfe verschieden gross (3. OG links) */
      if(f===1&&j===0){MAT=HOLZ;withBev(0.008,function(){box(bx+0.9,by+0.4,ZF+0.32,1.2,0.04,0.38,'#8b6c50',0,0);[-0.5,0.5].forEach(function(dx){box(bx+0.9+dx,by-0.03,ZF+0.32,0.05,0.43,0.34,'#7b5f46',0,0);});});
        MAT=TEX;withBev(0.02,function(){box(bx+0.6,by+0.44,ZF+0.3,0.4,0.09,0.34,'#b8a58c',0,0);});MAT=STE;cyl(bx-1.4,by-0.03,ZF+0.35,0.16,0.32,16,'#8a7e71',0,0,0.13);MAT=PUTZ;perC(bx-1.4,by+0.28,ZF+0.35,0.45,'#7f9a63');}
      if(f===3&&j===0){MAT=STE;cyl(bx-1.2,by-0.03,ZF+0.4,0.24,0.46,18,'#5f5a54',0,0,0.2);cyl(bx-0.7,by-0.03,ZF+0.3,0.13,0.26,14,'#a49482',0,0,0.11);MAT=PUTZ;grassC(bx-1.2,by+0.42,ZF+0.4,0.7,'#a9b07a',5);perC(bx-0.7,by+0.22,ZF+0.3,0.32,'#8aa06c');}
      if(f===2&&j===1){MAT=LEU;cyl(bx,by-0.245,ZF+0.8,0.08,0.008,14,'#fff0da',0.9,0);MAT=PUTZ;light(bx,by-0.4,ZF+0.9,3.4,'#ffd2a0',0.55,0);}
    });}
    /* Regenwasser: Fallrohre an beiden Ecken mit Rohrschellen, Standrohr-Bogen in einen Einlaufschacht im Kies,
       Notüberläufe (Speier) in der Attika */
    MAT=MET;[[XS+0.09,ZF-0.14,1],[-XS-0.09,ZF-0.14,-1]].forEach(function(dp){var x=dp[0],z=dp[1];tube([x,0.32,z],[x,PAR-0.12,z],0.05,16,'#8e8b87',0,0);tube([x,PAR-0.12,z],[x-dp[2]*0.09,PAR-0.02,z],0.05,16,'#8e8b87',0,0);
      for(var c2=1;c2<5;c2++){box(x-dp[2]*0.045,c2*2.8,z,0.1,0.03,0.035,'#7b7975',0,0);}tube([x,0.32,z],[x,0.22,z+0.12],0.05,16,'#8e8b87',0,0);MAT=EDS;box(x,0.028,z+0.2,0.24,0.012,0.24,'#5f5d5a',0,0);for(var g=0;g<5;g++)box(x,0.041,z+0.12+g*0.04,0.2,0.002,0.008,'#2d2c2b',0,0);MAT=MET;});
    MAT=MET;[[XS+0.09,-ZF+0.14,1],[-XS-0.09,-ZF+0.14,-1]].forEach(function(dp){var x=dp[0],z=dp[1];tube([x,0.32,z],[x,PAR-0.12,z],0.05,16,'#8e8b87',0,0);tube([x,PAR-0.12,z],[x-dp[2]*0.09,PAR-0.02,z],0.05,16,'#8e8b87',0,0);
      for(var c2=1;c2<5;c2++){box(x-dp[2]*0.045,c2*2.8,z,0.1,0.03,0.035,'#7b7975',0,0);}tube([x,0.32,z],[x,0.22,z-0.12],0.05,16,'#8e8b87',0,0);MAT=EDS;box(x,0.028,z-0.2,0.24,0.012,0.24,'#5f5d5a',0,0);for(var g=0;g<5;g++)box(x,0.041,z-0.12-g*0.04,0.2,0.002,0.008,'#2d2c2b',0,0);MAT=MET;});
    MAT=ALM;[-6.0,6.0].forEach(function(x){box(x,TOP+0.32,ZF+0.06,0.12,0.06,0.16,'#9a9894',0,0);box(x,TOP+0.32,-ZF-0.06,0.12,0.06,0.16,'#9a9894',0,0);});MAT=PUTZ;
    /* V17: unter den Notüberläufen schmale Wasserfahnen, unter der Attika-Abdeckung ein leichter Grauschleier (gerastert) */
    MAT=PUTZ;[-6.0,6.0].forEach(function(x){decal(FRONT,x-0.05,x+0.06,TOP-0.7,TOP+0.29,0.86);decal(BACK,x-0.06,x+0.05,TOP-0.55,TOP+0.29,0.88);});
    [[FRONT,-XS,XS],[BACK,-XS,XS],[SIDE,-ZF,ZF],[LEFT,-ZF,ZF]].forEach(function(e){for(var u=e[1];u<e[2]-0.01;u+=1.0)decal(e[0],u,Math.min(u+1.0,e[2]),PAR-0.42,PAR-0.065,0.94);});
    /* Hauseingang: Podest, drei Stufen, Handlauf, Vordach mit Downlights, Klingeltableau, Hausnummernschild (ohne Nummer) */
    grp('Eingang',G);
    MAT=BET;BEV=0.012;withSub(0.4,function(){box(0,-0.05,ZF+0.75,2.6,FLOOR-0.02+0.05,1.5,'#b8b3aa',0,0.3);box(0,-0.05,ZF+1.66,2.0,0.384,0.32,'#b5b0a7',0,0.3);box(0,-0.05,ZF+1.98,2.0,0.24,0.32,'#b2ada4',0,0.3);},'up');
    BEV=0;MAT=MET;tube([-1.15,1.36,ZF+0.4],[-1.15,1.36,ZF+1.5],0.022,10,'#3d3c3b',0,0);tube([-1.15,1.36,ZF+1.5],[-1.15,0.95,ZF+2.2],0.022,10,'#3d3c3b',0,0);
    [[ZF+0.45],[ZF+1.45],[ZF+2.15]].forEach(function(q,i){var yb=i===2?0.05:FLOOR-0.02;tube([-1.15,yb,q[0]],[-1.15,1.36-(i===2?0.38:0),q[0]],0.018,8,'#3d3c3b',0,0);});
    MAT=BET;BEV=0.012;withSub(0.4,function(){box(0,2.95,ZF+0.8,3.0,0.2,1.6,'#e1dcd3',0,0.5);},'down');MAT=ALM;BEV=0.006;box(0,3.15,ZF+0.8,3.04,0.04,1.64,ALU,0,0.3);BEV=0;
    MAT=LEU;[-0.62,0.62].forEach(function(x){cyl(x,2.938,ZF+0.95,0.07,0.012,16,'#fff1da',1.25,0);halo(x,2.9,ZF+0.95,0.22,'#ffd8a8',0.22);});MAT=PUTZ;
    light(-0.62,2.8,ZF+1.0,4.6,'#ffcf96',0.95,0);light(0.62,2.8,ZF+1.0,4.6,'#ffcf96',0.95,0);
    /* Briefkasten- und Sonnerieanlage (aufgesetzt, anthrazit): 8 Briefkästen (2 × 4) mit Einwurfklappe, Schloss und
       neutralem Namensschild (unlesbar), darüber Sonnerie mit Gegensprechanlage, 8 Klingeltaster mit Schildern */
    var mbx=1.22,mbz=ZF;MAT=MET;withBev(0.006,function(){box(mbx,1.02,mbz+0.05,0.52,1.06,0.1,'#3c3d3f',0,0.3);});
    for(var mc=0;mc<2;mc++)for(var mr=0;mr<4;mr++){var bx2=mbx-0.125+mc*0.25,by2=1.08+mr*0.165;MAT=ALM;box(bx2,by2,mbz+0.101,0.235,0.15,0.006,'#a7a7a5',0,0);
      MAT=TEX;box(bx2,by2+0.11,mbz+0.105,0.17,0.012,0.003,'#1e1f20',0,0);MAT=ALM;box(bx2,by2+0.122,mbz+0.106,0.18,0.016,0.004,'#8f8f8d',0,0);
      MAT=IPU;box(bx2-0.04,by2+0.035,mbz+0.105,0.11,0.03,0.002,'#efece6',0,0);MAT=TEX;box(bx2-0.045,by2+0.046,mbz+0.1062,0.07,0.004,0.001,'#7a7772',0,0);
      MAT=CHR;tube([bx2+0.08,by2+0.05,mbz+0.104],[bx2+0.08,by2+0.05,mbz+0.111],0.008,10,'#c9cacb',0,0);}
    MAT=ALM;box(mbx,1.76,mbz+0.101,0.48,0.3,0.006,'#a7a7a5',0,0);MAT=TEX;for(var gx2=0;gx2<5;gx2++)for(var gy2=0;gy2<4;gy2++)box(mbx-0.19+gx2*0.022,1.94+gy2*0.022,mbz+0.105,0.008,0.008,0.002,'#262626',0,0);
    MAT=GLA;tube([mbx-0.05,1.98,mbz+0.104],[mbx-0.05,1.98,mbz+0.11],0.012,12,'#121417',0,0);
    for(var kc=0;kc<2;kc++)for(var kr=0;kr<4;kr++){var kx=mbx+0.02+kc*0.11,ky=1.79+kr*0.055;MAT=CHR;tube([kx,ky,mbz+0.104],[kx,ky,mbz+0.11],0.009,12,'#d4d5d6',0,0);MAT=IPU;box(kx+0.045,ky-0.008,mbz+0.105,0.06,0.016,0.002,'#efece6',0,0);}
    WALLS.push([mbx-0.27,mbx+0.27,1.0,2.1,mbz,mbz+0.12]);
    /* Hausnummer: emailliertes Schild weiss auf blau (illustrativ, keine reale Adresse) */
    MAT=KER;box(mbx,2.18,mbz+0.008,0.2,0.15,0.012,'#1f4f8f',0,0);MAT=IPU;box(mbx,2.18,mbz+0.0145,0.2,0.006,0.002,'#f4f2ee',0,0);box(mbx,2.324,mbz+0.0145,0.2,0.006,0.002,'#f4f2ee',0,0);box(mbx-0.097,2.18,mbz+0.0145,0.006,0.15,0.002,'#f4f2ee',0,0);box(mbx+0.097,2.18,mbz+0.0145,0.006,0.15,0.002,'#f4f2ee',0,0);
    glyphs('12',[mbx-0.075,2.205,mbz+0.017],[1,0,0],[0,1,0],0.1,0.0055,'#f4f2ee');
    /* Sauberlaufzone vor der Haustür (eingelassene Bürstenmatte mit Alu-Rahmen) */
    MAT=TEX;box(0,0.481,ZF+0.42,1.1,0.004,0.6,'#3a3836',0,0);for(var mr2=0;mr2<14;mr2++)plane(-0.54,0.54,ZF+0.135+mr2*0.042,ZF+0.135+mr2*0.042+0.02,0.4855,'#262422');MAT=ALM;box(0,0.481,ZF+0.12,1.12,0.006,0.012,'#8f8e8b',0,0);box(0,0.481,ZF+0.72,1.12,0.006,0.012,'#8f8e8b',0,0);
    MAT=PUTZ;
  }
  /* ================= Innen: Treppenhalle und Wohnungsflur ================= */
  function buildHall(){
    grp('Eingangshalle_Treppenhaus',INT);
    var FRONT={ax:'z',c:ZF,s:1};
    MAT=BPL;withSub(0.25,function(){box(0,FLOOR-0.02,(1.5+ZI)/2,6,0.02,ZI-1.5,'#a39c92',0,0);},'up');
    MAT=IPU;withSub(0.3,function(){
      wall('x',-3,1.5,ZI,FLOOR,CEIL,0.12,[],IW,0.2);wall('z',1.5,-3.06,3.06,FLOOR,CEIL,0.12,[],IW,0.2);
      wall('x',3,-1,ZI,FLOOR,CEIL,0.12,[[2.86,3.84,FLOOR+2.15]],IW,0.2);
      holed(FRONT,-2.94,2.94,FLOOR,CEIL,ETW,[{u0:-0.85,u1:0.85,y0:FLOOR,y1:FLOOR+2.35}],[0,0,-1],IW);
    },'v');
    /* Decke mit Treppenauge, darüber das nächste Podest (dunkel) */
    /* Treppenauge über dem ganzen Lauf: überall ≥ 2,0 m Kopfhöhe über den Stufenvorderkanten; darüber der Schacht mit
       der Untersicht des nächsten Laufs (2,2 m über der Stufenlinie) */
    var TZ=4.31;function nose(z){return Math.min(1.94,Math.max(0.176,0.176*(1+(5.01-z)/0.29)));}
    MAT=IPU;withSub(0.3,function(){box(0.625,CEIL,(1.56+ZI)/2,4.75,0.04,ZI-1.56,CW,0,0);box(-2.375,CEIL,(TZ+ZI)/2,1.25,0.04,ZI-TZ,CW,0,0);},'down');
    (function(){var x0=-2.94,x1=-1.75,za=TZ,zb=1.82,zc=1.56,ya=FLOOR+nose(za)+2.2,yb=FLOOR+nose(zb)+2.2,SW='#e4dfd7';
      withSub(0.3,function(){quadN([x0,ya,za],[x1,ya,za],[x1,yb,zb],[x0,yb,zb],[0,-1,0],CW);quadN([x0,yb,zb],[x1,yb,zb],[x1,yb,zc],[x0,yb,zc],[0,-1,0],CW);
        [[x1,-1],[x0,1]].forEach(function(w){var x=w[0];quadN([x,CEIL,za],[x,ya,za],[x,yb,zb],[x,CEIL,zb],[w[1],0,0],SW);quadN([x,CEIL,zb],[x,yb,zb],[x,yb,zc],[x,CEIL,zc],[w[1],0,0],SW);});
        quadN([x0,CEIL,za],[x1,CEIL,za],[x1,ya,za],[x0,ya,za],[0,0,-1],SW);quadN([x0,CEIL,zc],[x1,CEIL,zc],[x1,yb,zc],[x0,yb,zc],[0,0,1],SW);},'all');})();
    MAT=LEU;cyl(0.5,CEIL-0.035,3.5,0.22,0.035,24,'#fff2df',1.15,0);cyl(-0.9,CEIL-0.035,2.4,0.16,0.035,20,'#fff2df',1.05,0);MAT=IPU;
    light(0.5,CEIL-0.25,3.5,5.0,'#ffdcae',0.78,1);light(-0.9,CEIL-0.25,2.4,4.0,'#ffdcae',0.52,1);halo(0.5,CEIL-0.06,3.5,0.32,'#ffe6c4',0.08);
    /* Treppe: Kunststeinstufen, Wange, Handlauf */
    MAT=STE;BEV=0.006;for(var s=0;s<11;s++)solid(-2.94,-1.77,FLOOR,FLOOR+0.176*(s+1),4.72-s*0.29,5.01-s*0.29,'#b8b0a5',0,0.3);
    /* V17: Gleitschutzstreifen an den Stufenvorderkanten, dunkle Fuge Stufe/Wand */
    BEV=0;MAT=TEX;for(s=0;s<11;s++){plane(-2.9,-1.81,4.975-s*0.29,4.997-s*0.29,FLOOR+0.176*(s+1)+0.0012,'#5f5a53');}
    for(s=0;s<11;s++)box(-2.937,FLOOR+0.176*(s+1)-0.004,4.865-s*0.29,0.006,0.008,0.29,'#6b655d',0,0);MAT=STE;
    /* V17.1: Wange (verputzt) bis 6 cm über die Stufenkanten, darauf Staketengeländer aus Flachstahl (Abstand < 12 cm), Eichenhandlauf
       0,9 m über den Stufenkanten. Vorher eine 0,95 m hohe Brüstung, die durch einen Unterteilungsfehler waagrecht gezeichnet wurde. */
    BEV=0;MAT=IPU;(function(){var xa=-1.77,xb=-1.65,z0=5.02,z1=1.82,z2=1.72,y0=FLOOR,t0=FLOOR+nose(z0)+0.06,t1=FLOOR+nose(z1)+0.06,PW='#e2ddd4',xm=(xa+xb)/2;
      /* Oberkante mit Knick am Podest (zk), damit sie überall 6 cm über den Stufenkanten liegt */
      var zk=5.01-0.29*(1.94/0.176-1),tk=FLOOR+1.94+0.06,SEG=[[z0,t0,zk,tk],[zk,tk,z1,t1],[z1,t1,z2,t1]];
      withSub(0.3,function(){SEG.forEach(function(g){[[xa,-1],[xb,1]].forEach(function(w){var x=w[0];quadN([x,y0,g[0]],[x,g[1],g[0]],[x,g[3],g[2]],[x,y0,g[2]],[w[1],0,0],PW);});
        quadN([xa,g[1],g[0]],[xb,g[1],g[0]],[xb,g[3],g[2]],[xa,g[3],g[2]],[0,1,0],PW);});
        quadN([xa,y0,z0],[xb,y0,z0],[xb,t0,z0],[xa,t0,z0],[0,0,1],PW);quadN([xa,y0,z2],[xb,y0,z2],[xb,t1,z2],[xa,t1,z2],[0,0,-1],PW);},'all');
      WALLS.push([xa,xb,FLOOR,FLOOR+nose(z1)+0.95,z2,z0]);
      MAT=MET;var ST2='#3b3b3a';for(var zz=z0-0.06;zz>z1+0.02;zz-=0.115){var yb=FLOOR+nose(zz)+0.06;box(xm,yb,zz,0.012,0.84,0.03,ST2,0,0);}
      [[z0-0.03,0],[z1+0.03,0]].forEach(function(q){var yb=FLOOR+nose(q[0])+0.06;box(xm,yb,q[0],0.03,0.86,0.03,ST2,0,0);});
      /* Handlauf folgt der Steigung bis zum Podest (Knick bei zk), dann waagrecht */
      tube([xm,FLOOR+nose(z0-0.03)+0.9,z0-0.03],[xm,FLOOR+1.94+0.9,zk],0.012,6,ST2,0,0);tube([xm,FLOOR+1.94+0.9,zk],[xm,FLOOR+1.94+0.9,z1+0.03],0.012,6,ST2,0,0);
      MAT=HOLZ;tube([xm,FLOOR+nose(5.05)+0.935,5.05],[xm,FLOOR+1.94+0.935,zk],0.024,14,'#a47e57',0,0.3);tube([xm,FLOOR+1.94+0.935,zk],[xm,FLOOR+1.94+0.935,1.82],0.024,14,'#a47e57',0,0);})();
    tube([-2.9,FLOOR+1.0,4.9],[-2.9,FLOOR+2.85,1.7],0.018,8,'#8d8a86',0,0);
    /* Briefkastenanlage, Anschlagbrett, Leuchtband, Pflanze, Fussabtreter, Sockelleisten, Türzargen */
    /* Lift: Schachttür Chromstahl geschliffen (zwei Teleskopflügel), Portal, Schwelle, Ruftaster, Stockwerkanzeige */
    MAT=EDS;withBev(0.003,function(){box(1.475,FLOOR,1.567,0.45,2.1,0.014,'#b9b9b6',0,0.3);box(1.925,FLOOR,1.567,0.45,2.1,0.014,'#b4b4b1',0,0.3);});
    box(1.225,FLOOR,1.57,0.05,2.16,0.02,'#a9a9a6',0,0.2);box(2.175,FLOOR,1.57,0.05,2.16,0.02,'#a9a9a6',0,0.2);box(1.7,FLOOR+2.1,1.57,1.0,0.06,0.02,'#a9a9a6',0,0.2);
    MAT=ALM;box(1.7,FLOOR-0.002,1.6,1.0,0.008,0.08,'#9a9995',0,0);
    MAT=EDS;box(2.42,FLOOR+0.92,1.565,0.08,0.22,0.01,'#b4b4b1',0,0.2);MAT=CHR;tube([2.42,FLOOR+1.03,1.57],[2.42,FLOOR+1.03,1.578],0.017,16,'#d0d1d2',0,0);MAT=LEU;tube([2.42,FLOOR+1.03,1.5785],[2.42,FLOOR+1.03,1.579],0.012,16,'#ffe9c8',0.7,0);
    MAT=GLA;box(1.7,FLOOR+2.2,1.566,0.2,0.09,0.012,'#141518',0,0);MAT=LEU;glyphs('0',[1.678,FLOOR+2.215,1.5735],[1,0,0],[0,1,0],0.06,0.003,'#ffd9a6',0.9);
    WALLS.push([1.2,2.2,FLOOR,FLOOR+2.2,1.5,1.6]);
    /* Etagenkennzeichnung neben der Treppe */
    MAT=MET;box(-1.25,FLOOR+1.62,1.566,0.17,0.11,0.012,'#3c3d3f',0,0);MAT=IPU;glyphs('EG',[-1.31,FLOOR+1.645,1.574],[1,0,0],[0,1,0],0.06,0.0035,'#f1eee8');
    /* Anschlagbrett: Aushänge mit Textzeilen und Nadeln (statt leerer weisser Flächen) */
    MAT=HOLZ;box(0.2,1.45,1.575,0.8,0.62,0.025,'#b59c7c',0,0.3);MAT=IPU;[[0.0,1.55,'#f2eee6'],[0.33,1.6,'#eef0ea'],[0.12,1.78,'#f4ecdc']].forEach(function(q,qi){box(q[0],q[1],1.5905,0.2,0.26,0.004,q[2],0,0);
      MAT=TEX;box(q[0]-0.01,q[1]+0.205,1.5935,0.15,0.014,0.001,'#5d5a55',0,0);for(var ln=0;ln<5;ln++)box(q[0]-0.005+(ln%2)*0.01,q[1]+0.17-ln*0.028,1.5935,0.15-(ln===4?0.06:0),0.006,0.001,'#a19c94',0,0);
      MAT=EDS;tube([q[0],q[1]+0.235,1.5925],[q[0],q[1]+0.235,1.601],0.0055,10,['#b8483c','#3f6c8f','#c9a23a'][qi],0,0);MAT=IPU;});
    /* Leuchtband in Aluminiumprofil (Licht tritt unten aus) */
    MAT=LEU;cyl(1.7,CEIL-0.012,2.25,0.06,0.012,16,'#fff2df',1.15,0);MAT=IPU;light(1.7,CEIL-0.3,2.25,3.0,'#ffdcae',0.5,1);
    houseplant(2.64,1.98,1.45);
    MAT=IPU;withBev(0.003,function(){box(1.05,FLOOR+1.02,ZI-0.006,0.072,0.072,0.012,'#f3f1ec',0,0.15);});MAT=LEU;tube([1.05,FLOOR+1.056,ZI-0.012],[1.05,FLOOR+1.056,ZI-0.0135],0.014,12,'#ffd9a6',0.5,0);MAT=IPU;
    MAT=TEX;box(-0.22,FLOOR,4.7,1.2,0.008,0.75,'#45403b',0,0);withBev(0.004,function(){box(2.66,FLOOR,3.35,0.46,0.012,0.74,'#5d5249',0,0);});box(2.66,FLOOR+0.0125,3.35,0.38,0.0008,0.66,'#4b423b',0,0);MAT=IPU;
    box(-0.9,FLOOR,1.567,4.2,0.07,0.014,BB,0,0);box(2.6,FLOOR,1.567,0.8,0.07,0.014,BB,0,0);box(2.933,FLOOR,2.14,0.014,0.07,1.28,BB,0,0);box(2.933,FLOOR,4.48,0.014,0.07,1.28,BB,0,0);box(-1.88,FLOOR,ZI-0.007,2.06,0.07,0.014,BB,0,0);box(1.9,FLOOR,ZI-0.007,2.08,0.07,0.014,BB,0,0);
    /* Wohnungstür: Umfassungszarge (lichte Breite 0,91 m), Verkleidung beidseitig, Namensschild (unbeschriftet) und Klingeltaster */
    [2.925,3.075].forEach(function(x){box(x,FLOOR,2.835,0.045,2.2,0.05,'#e6e1d8',0,0.2);box(x,FLOOR,3.865,0.045,2.2,0.05,'#e6e1d8',0,0.2);box(x,FLOOR+2.15,3.35,0.045,0.05,1.08,'#e6e1d8',0,0.2);});
    box(3.0,FLOOR,2.8775,0.12,2.15,0.035,'#e6e1d8',0,0);box(3.0,FLOOR,3.8225,0.12,2.15,0.035,'#e6e1d8',0,0);box(3.0,FLOOR+2.115,3.35,0.12,0.035,0.98,'#e6e1d8',0,0);
    WALLS.push([2.94,3.06,FLOOR,FLOOR+2.15,2.86,2.895]);WALLS.push([2.94,3.06,FLOOR,FLOOR+2.15,3.805,3.84]);
    MAT=EDS;box(2.935,FLOOR+1.42,4.06,0.008,0.04,0.11,'#b4b3af',0,0);MAT=TEX;box(2.931,FLOOR+1.437,4.06,0.002,0.005,0.07,'#4a4846',0,0);
    MAT=IPU;box(2.935,FLOOR+1.08,4.06,0.01,0.065,0.065,'#efece6',0,0);MAT=CHR;tube([2.93,FLOOR+1.112,4.06],[2.924,FLOOR+1.112,4.06],0.013,12,'#d0d1d2',0,0);MAT=IPU;
    grp('Wohnungsflur',INT);
    /* Flur x[3,5.4] z[2.4,4.2]: Plattenboden 60×60 (Eingangsbereich), Garderobenschrank, Leuchte */
    MAT=BPL;withSub(0.25,function(){box(4.2,FLOOR-0.02,3.3,2.4,0.02,1.8,'#bdb6aa',0,0);},'up');
    MAT=IPU;withSub(0.3,function(){wall('z',4.2,3.06,XW-0.06,FLOOR,CEIL,0.12,[],IW,0.2);wall('z',2.4,3.06,XW-0.06,FLOOR,CEIL,0.12,[],IW,0.2);
      wall('x',XW,-1.06,ZI,FLOOR,CEIL,0.12,[[0.6,1.45,FLOOR+2.05],[2.75,3.85,FLOOR+2.2]],IW,0.2);},'v');
    withSub(0.3,function(){box(4.2,CEIL,3.3,2.4,0.04,1.8,CW,0,0);},'down');MAT=LEU;cyl(4.3,CEIL-0.03,3.3,0.12,0.03,16,'#fff2df',1.1,0);MAT=IPU;light(4.3,CEIL-0.25,3.3,3.4,'#ffd9aa',0.95,2);
    MAT=IPU;withBev(0.006,function(){solid(3.65,5.1,FLOOR,FLOOR+2.3,2.46,2.98,'#e2ddd3',0,0.3);});MAT=IPU;for(var gd=1;gd<3;gd++)box(3.65+gd*0.483,FLOOR+0.02,2.985,0.004,2.26,0.004,'#9d907c',0,0);
    MAT=EDS;for(gd=0;gd<3;gd++)box(3.65+gd*0.483+0.42,FLOOR+1.0,3.0,0.012,0.22,0.02,'#a8a6a2',0,0);MAT=IPU;
    box(4.2,FLOOR,2.467,2.4,0.07,0.014,BB,0,0);box(4.25,FLOOR,4.133,2.3,0.07,0.014,BB,0,0);
    /* Schwellen: Naturstein an Wohnungs- und Badtür */
    MAT=STE;withBev(0.003,function(){box(3.0,FLOOR-0.004,3.35,0.13,0.012,0.91,'#c9c3b8',0,0);});MAT=STE;withBev(0.003,function(){box(XW,FLOOR-0.004,1.025,0.13,0.012,0.84,'#c9c3b8',0,0);});MAT=IPU;
    /* Durchgang Flur → Wohnraum: verputzte Laibung mit Kantenschutz */
    box(XW,FLOOR+2.2,3.3,0.12,0.004,1.1,IW,0,0);
    SUB=0;SUBMODE='all';
  }
  /* ================= Innen: Wohnen/Essen/Küche und Bad ================= */
  function buildFlat(){
    grp('Wohnung',INT);
    var FRONT={ax:'z',c:ZF,s:1},SIDE={ax:'x',c:XS,s:1};
    MAT=HOLZ;withSub(0.25,function(){box((XW+0.06+XI)/2,FLOOR-0.02,(-0.94+ZI)/2,XI-XW-0.06,0.02,ZI+0.94,'#a47e57',0,0);},'up');
    MAT=IPU;withSub(0.3,function(){wall('z',-1,3,XI+0.01,FLOOR,CEIL,0.12,[],IW,0.2);
      holed(FRONT,XW+0.06,XI,FLOOR,CEIL,ETW,[{u0:6.3,u1:8.3,y0:FLOOR,y1:FLOOR+2.4}],[0,0,-1],IW);
      holed(SIDE,-0.94,ZI,FLOOR,CEIL,ETW,[{u0:0.2-0.65,u1:0.2+0.65,y0:FLOOR+0.85,y1:FLOOR+2.4},{u0:3.6-0.65,u1:3.6+0.65,y0:FLOOR+0.85,y1:FLOOR+2.4}],[-1,0,0],IW);},'v');
    withSub(0.3,function(){box((XW+XI)/2,CEIL,(-0.94+ZI)/2,XI-XW,0.04,ZI+0.94,CW,0,0);},'down');
    /* Deckenspots, Pendelleuchte über dem Esstisch, Stehleuchte */
    MAT=LEU;[[6.2,3.3],[6.2,4.5],[7.6,4.5],[6.3,-0.1],[7.3,-0.1]].forEach(function(q){cyl(q[0],CEIL-0.012,q[1],0.045,0.012,12,'#fff2df',1.2,0);});MAT=IPU;
    light(6.3,CEIL-0.3,-0.1,2.8,'#ffdcae',0.55,4);light(7.3,CEIL-0.3,-0.1,2.8,'#ffdcae',0.55,4);light(6.2,CEIL-0.3,3.3,3.2,'#ffdcae',0.5,4);light(6.2,CEIL-0.3,4.5,3.2,'#ffdcae',0.5,4);light(7.6,CEIL-0.3,4.5,3.2,'#ffdcae',0.5,4);
    MAT=MET;tube([7.8,CEIL,1.0],[7.8,CEIL-0.68,1.0],0.004,4,'#222222',0,0);tube([7.8,CEIL-0.68,1.0],[7.8,CEIL-0.86,1.0],0.03,16,'#2f2e2d',0,0,0.2,false);
    MAT=LEU;cyl(7.8,CEIL-0.865,1.0,0.19,0.006,20,'#ffe6c2',1.05,0);MAT=IPU;light(7.8,CEIL-1.0,1.0,2.4,'#ffcf96',1.0,4);halo(7.8,CEIL-0.88,1.0,0.3,'#ffd8a8',0.08);WALLS.push([7.55,8.05,CEIL-0.9,CEIL,0.75,1.25]);
    /* Küche an der Rückwand: Unterschränke mit Fugen, Arbeitsplatte, Spüle, Kochfeld, Oberschränke, Hochschrank */
    MAT=IPU;var kc='#e7e3db';
    /* V17: Spülenschrank niedriger (Becken sitzt darin), Sockel 5 cm zurückgesetzt, grifflose Fronten mit Griffleiste */
    withBev(0.006,function(){solid(5.52,5.92,FLOOR+0.1,FLOOR+0.86,-0.94,-0.36,kc,0,0.3);solid(5.92,6.38,FLOOR+0.1,FLOOR+0.7,-0.94,-0.36,kc,0,0);solid(6.38,7.62,FLOOR+0.1,FLOOR+0.86,-0.94,-0.36,kc,0,0.3);box(6.15,FLOOR+0.7,-0.367,0.46,0.16,0.014,kc,0,0);box(6.57,FLOOR,-0.655,2.1,0.1,0.47,'#3a3836',0,0);
    for(var dx=5.52;dx<7.6;dx+=0.6){box(Math.min(dx+0.3,7.32),FLOOR+0.1,-0.355,0.003,0.76,0.004,'#9c968c',0,0);}
    box(6.57,FLOOR+0.6,-0.355,2.1,0.003,0.004,'#9c968c',0,0);
    });MAT=ALM;box(6.57,FLOOR+0.8,-0.353,2.1,0.034,0.01,'#6f6d69',0,0);MAT=IPU;
    /* Arbeitsplatte Naturstein 3,6 cm mit Ausschnitt für das unterbaute Becken */
    MAT=STE;withBev(0.005,function(){var wy=FLOOR+0.86,wh=0.036;box((5.51+5.95)/2,wy,-0.645,0.44,wh,0.62,'#4f4b46',0,0.3);box((6.35+7.63)/2,wy,-0.645,1.28,wh,0.62,'#4f4b46',0,0.3);box(6.15,wy,-0.8975,0.4,wh,0.115,'#4f4b46',0,0);box(6.15,wy,-0.4075,0.4,wh,0.145,'#4f4b46',0,0);});
    MAT=EDS;(function(){var y0=FLOOR+0.72,y1=FLOOR+0.896,x0=5.95,x1=6.35,z0=-0.84,z1=-0.48;quadN([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,1,0],'#a9a7a3');
      quadN([x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[0,0,1],'#b3b1ad');quadN([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,-1],'#b3b1ad');quadN([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[1,0,0],'#b3b1ad');quadN([x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0],[-1,0,0],'#b3b1ad');
      MAT=TEX;cyl(6.2,y0+0.0005,-0.62,0.042,0.002,20,'#2e2d2b',0,0);MAT=CHR;cyl(6.2,y0+0.001,-0.62,0.032,0.003,20,'#d0d2d4',0,0);})();MAT=CHR;tube([6.15,FLOOR+0.9,-0.9],[6.15,FLOOR+1.2,-0.9],0.013,20,'#e2e4e6',0,0);tube([6.15,FLOOR+1.2,-0.9],[6.15,FLOOR+1.18,-0.72],0.011,20,'#e2e4e6',0,0);
    /* Kochfeld: Glaskeramik (spiegelt den Raum über die Reflexionsaufnahme, nicht den Himmel), Kochzonen dezent */
    MAT=KER;box(7.05,FLOOR+0.896,-0.65,0.58,0.004,0.5,'#161617',0,0);MAT=TEX;[[6.9,-0.78,0.1],[7.2,-0.78,0.08],[6.9,-0.52,0.08],[7.2,-0.52,0.1]].forEach(function(z){cyl(z[0],FLOOR+0.9,z[1],z[2],0.0006,32,'#2b2a29',0,0);cyl(z[0],FLOOR+0.9004,z[1],z[2]-0.006,0.0006,32,'#18181a',0,0);});MAT=HOLZ;
    MAT=WPL;box(6.57,FLOOR+0.895,-0.935,2.1,0.6,0.01,'#dcd7cf',0,0);
    MAT=IPU;withBev(0.006,function(){solid(5.52,7.62,FLOOR+1.5,FLOOR+2.25,-0.94,-0.6,kc,0,0.3);});for(var dx2=5.52;dx2<7.6;dx2+=0.7)box(dx2+0.35,FLOOR+1.5,-0.598,0.003,0.75,0.004,'#9c968c',0,0);
    MAT=ALM;box(6.57,FLOOR+1.5,-0.597,2.1,0.018,0.006,'#8f8c87',0,0);MAT=IPU;
    /* Kochfeld-Bedienleiste (Sensortasten, dezent) */
    MAT=TEX;for(var tk=0;tk<6;tk++)box(6.88+tk*0.034,FLOOR+0.9002,-0.43,0.014,0.0006,0.014,'#6a6a6a',0,0);MAT=IPU;
    MAT=LEU;box(6.57,FLOOR+1.49,-0.68,2.0,0.008,0.03,'#ffe9cc',1.0,0);MAT=IPU;light(6.57,FLOOR+1.35,-0.55,2.0,'#ffd9aa',1.3,4);
    MAT=IPU;withBev(0.006,function(){solid(7.64,8.26,FLOOR,FLOOR+2.25,-0.94,-0.34,kc,0,0.3);});box(7.95,FLOOR+0.9,-0.338,0.003,0.004,0.004,'#9c968c',0,0);box(7.95,FLOOR+0.9,-0.337,0.6,0.003,0.004,'#9c968c',0,0);
    MAT=EDS;box(7.7,FLOOR+0.95,-0.33,0.012,0.5,0.02,'#a8a6a2',0,0);MAT=IPU;
    /* Essplatz am Fenster: Eichentisch, drei Stühle, Sitzbank */
    MAT=HOLZ;withBev(0.008,function(){box(7.8,FLOOR+0.72,1.0,0.9,0.035,1.4,'#a0815f',0,0.3);});[[7.4,0.36],[8.2,0.36],[7.4,1.64],[8.2,1.64]].forEach(function(l){box(l[0],FLOOR,l[1],0.05,0.72,0.05,'#8a6648',0,0);});WALLS.push([7.35,8.25,FLOOR,FLOOR+0.76,0.3,1.7]);
    chair(7.12,0.68,Math.PI/2,'#8d735b');chair(7.12,1.34,Math.PI/2,'#8d735b');chair(7.8,1.98,Math.PI,'#8d735b');
    /* Schale auf dem Tisch, kleiner Kräutertopf auf der Arbeitsplatte */
    MAT=KER;tube([7.85,FLOOR+0.755,0.85],[7.85,FLOOR+0.835,0.85],0.07,24,'#d9d3c8',0,0,0.14,false);tube([7.85,FLOOR+0.765,0.85],[7.85,FLOOR+0.835,0.85],0.062,24,'#e4dfd6',0,0,0.13,false);cyl(7.85,FLOOR+0.765,0.85,0.062,0.002,20,'#cfc8bc',0,0);
    MAT=STE;cyl(5.72,FLOOR+0.896,-0.8,0.06,0.11,14,'#b6a48e',0,0,0.065);MAT=BLA;for(var hk=0;hk<7;hk++){var ha=hk*0.9;leaf([5.72,FLOOR+1.0,-0.8],[Math.cos(ha),1.2,Math.sin(ha)],0.09,0.035,0.012,'#5d7c45');}MAT=IPU;
    /* V17.1: Sitzbank auf vier Beinen mit Zarge (unten offen statt Holzkiste), Sitzkissen */
    withBev(0.006,function(){MAT=HOLZ;box(8.44,FLOOR+0.38,1.0,0.34,0.035,1.3,'#9c7652',0,0.2);box(8.44,FLOOR+0.31,1.0,0.3,0.07,1.22,'#8a6648',0,0);MAT=TEX;box(8.44,FLOOR+0.415,1.0,0.32,0.05,1.26,'#6f7469',0,0);});MAT=HOLZ;[[8.3,0.4],[8.58,0.4],[8.3,1.6],[8.58,1.6]].forEach(function(l){box(l[0],FLOOR,l[1],0.04,0.38,0.04,'#8a6648',0,0);});MAT=IPU;
    /* Wohnbereich: Sofa, Couchtisch, Teppich, Sideboard mit Bild, Stehleuchte, grosse Zimmerpflanze */
    MAT=TEX;var sc='#8b867e';BEV=0.03;box(8.17,FLOOR+0.06,3.0,0.88,0.36,1.9,sc,0,0.2);box(8.48,FLOOR+0.42,3.0,0.26,0.4,1.9,sc,0,0);box(8.12,FLOOR+0.42,2.55,0.6,0.12,0.88,'#938e86',0,0);box(8.12,FLOOR+0.42,3.45,0.6,0.12,0.88,'#938e86',0,0);
    box(8.17,FLOOR+0.06,2.0,0.88,0.56,0.12,sc,0,0);box(8.17,FLOOR+0.06,4.0,0.88,0.56,0.12,sc,0,0);box(8.32,FLOOR+0.55,2.6,0.16,0.32,0.5,'#a19a8f',0,0);box(8.32,FLOOR+0.55,3.35,0.16,0.32,0.5,'#7d7f78',0,0);BEV=0;
    MAT=MET;[[7.8,2.0],[8.55,2.0],[7.8,4.0],[8.55,4.0]].forEach(function(l){box(l[0],FLOOR,l[1],0.03,0.06,0.03,'#2e2d2c',0,0);});WALLS.push([7.72,8.62,FLOOR,FLOOR+0.82,1.94,4.06]);
    MAT=TEX;box(7.35,FLOOR,3.0,2.1,0.006,2.3,'#a49b8e',0,0);
    MAT=HOLZ;withBev(0.008,function(){box(7.05,FLOOR+0.36,3.0,0.62,0.035,0.9,'#9c7652',0,0.2);});[[6.8,2.6],[7.3,2.6],[6.8,3.4],[7.3,3.4]].forEach(function(l){box(l[0],FLOOR,l[1],0.035,0.36,0.035,'#3a3836',0,0);});WALLS.push([6.74,7.36,FLOOR,FLOOR+0.4,2.55,3.45]);
    MAT=KER;cyl(7.15,FLOOR+0.395,3.15,0.07,0.16,14,'#d9d2c5',0,0,0.05);MAT=IPU;
    MAT=HOLZ;withBev(0.008,function(){solid(5.47,5.9,FLOOR+0.1,FLOOR+0.62,1.62,2.65,'#7b5f46',0,0.3);});MAT=MET;box(5.68,FLOOR,1.7,0.03,0.1,0.03,'#2e2d2c',0,0);box(5.68,FLOOR,2.57,0.03,0.1,0.03,'#2e2d2c',0,0);
    MAT=IPU;box(5.475,1.55,2.13,0.02,0.72,0.95,'#cdbfa8',0,0.3);box(5.487,1.6,2.13,0.006,0.62,0.85,'#7d8a8c',0,0);box(5.49,1.75,2.0,0.004,0.3,0.4,'#c49a6c',0,0);
    MAT=KER;cyl(5.7,FLOOR+0.62,2.4,0.06,0.24,14,'#e9e4dc',0,0,0.04);MAT=IPU;
    MAT=MET;tube([8.4,FLOOR,4.75],[8.4,FLOOR+1.45,4.75],0.012,8,'#3d3b39',0,0);cyl(8.4,FLOOR,4.75,0.14,0.02,16,'#3d3b39',0,0);
    MAT=TEX;cyl(8.4,FLOOR+1.42,4.75,0.2,0.28,20,'#efe2cc',0,0,0.16);MAT=LEU;cyl(8.4,FLOOR+1.418,4.75,0.19,0.004,18,'#ffe8c8',0.9,0);MAT=IPU;light(8.4,1.7,4.7,2.6,'#ffcb8f',0.75,4);halo(8.4,FLOOR+1.55,4.75,0.32,'#ffd8a8',0.09);WALLS.push([8.2,8.6,FLOOR,FLOOR+1.75,4.55,4.95]);
    houseplant(5.85,4.72,1.7);
    /* Vorhänge (leichter Stoff) an den Fenstern */
    curtain(SIDE,-0.75,-0.45,FLOOR+0.03,CEIL-0.05,ETW+0.1,'#e9e3d8');curtain(SIDE,0.85,1.15,FLOOR+0.03,CEIL-0.05,ETW+0.1,'#e9e3d8');
    curtain(SIDE,2.65,2.95,FLOOR+0.03,CEIL-0.05,ETW+0.1,'#e9e3d8');curtain(SIDE,4.25,4.55,FLOOR+0.03,CEIL-0.05,ETW+0.1,'#e9e3d8');
    curtain(FRONT,5.9,6.25,FLOOR+0.03,CEIL-0.05,ETW+0.1,'#e9e3d8');
    MAT=ALM;box(XI-0.1,CEIL-0.05,2.0,0.02,0.02,5.9,'#c9c6c0',0,0);MAT=IPU;
    /* Sockelleisten, Zargen der Durchgänge */
    box(XI-0.007,FLOOR,2.09,0.014,0.07,6.06,BB,0,0);box(XW+0.067,FLOOR,-0.18,0.014,0.07,1.52,BB,0,0);box(XW+0.067,FLOOR,2.1,0.014,0.07,1.3,BB,0,0);box(XW+0.067,FLOOR,4.48,0.014,0.07,1.28,BB,0,0);box(6.6,FLOOR,-0.933,2.0,0.07,0.014,BB,0,0);
    box(XW+0.06,FLOOR,0.575,0.025,2.1,0.05,'#e6e1d8',0,0.2);box(XW+0.06,FLOOR,1.475,0.025,2.1,0.05,'#e6e1d8',0,0.2);box(XW+0.06,FLOOR+2.05,1.025,0.025,0.05,0.95,'#e6e1d8',0,0.2);
    /* Badtür 0,82 m (lichte Breite 0,80 m): Röhrenspan weiss, ganz geöffnet nach innen, Bänder, Drücker beidseitig */
    MAT=IPU;box(XW,FLOOR,0.6125,0.13,2.05,0.025,'#e6e1d8',0,0);box(XW,FLOOR,1.4375,0.13,2.05,0.025,'#e6e1d8',0,0);box(XW,FLOOR+2.025,1.025,0.13,0.025,0.85,'#e6e1d8',0,0);
    box(XW-0.075,FLOOR,0.575,0.022,2.1,0.05,'#e6e1d8',0,0.2);box(XW-0.075,FLOOR,1.475,0.022,2.1,0.05,'#e6e1d8',0,0.2);box(XW-0.075,FLOOR+2.05,1.025,0.022,0.05,0.95,'#e6e1d8',0,0.2);
    WALLS.push([XW-0.07,XW+0.07,FLOOR,FLOOR+2.05,0.6,0.625]);WALLS.push([XW-0.07,XW+0.07,FLOOR,FLOOR+2.05,1.425,1.45]);
    withBev(0.004,function(){box(XW-0.5,FLOOR,0.648,0.82,2.02,0.04,'#ebe7df',0,0.4);});WALLS.push([XW-0.91,XW-0.09,FLOOR,FLOOR+2.02,0.628,0.668]);
    MAT=EDS;[0.6,0.696].forEach(function(z){var d=z<0.65?-1:1;tube([XW-0.84,FLOOR+1.02,0.648+d*0.02],[XW-0.84,FLOOR+1.02,0.648+d*0.065],0.009,8,'#a9a7a4',0,0);tube([XW-0.84,FLOOR+1.02,0.648+d*0.065],[XW-0.72,FLOOR+1.02,0.648+d*0.065],0.009,8,'#a9a7a4',0,0);});
    [0.25,1.0,1.8].forEach(function(y){tube([XW-0.088,FLOOR+y,0.625],[XW-0.088,FLOOR+y+0.1,0.625],0.009,10,'#a9a7a4',0,0);});MAT=IPU;
    grp('Badezimmer',INT);
    /* ---- Bad x[3,5.4] z[-1,2.4] (V17): Bodenplatten 60×60 anthrazit, Wandplatten 60×30 weiss raumhoch – Fugen je Pixel ab der
       Raumecke x 3,072 / z −0,928 / Boden (Shader), Dusche bodeneben mit Glaswand ---- */
    MAT=BPL;withSub(0.25,function(){box(4.2,FLOOR-0.02,0.7,2.28,0.02,3.28,'#6f6d6a',0,0);},'up');
    MAT=WPL;withSub(0.1,function(){box(3.066,FLOOR,0.7,0.012,CEIL-FLOOR,3.28,'#efeeea',0,0);},'v');/* V17.1: Wand mit Spiegelschrank fein, übrige Badwände 20 cm */
    withSub(0.2,function(){box(4.2,FLOOR,-0.934,2.28,CEIL-FLOOR,0.012,'#efeeea',0,0);box(4.2,FLOOR,2.334,2.28,CEIL-FLOOR,0.012,'#efeeea',0,0);
      box(XW-0.066,FLOOR,-0.17,0.012,CEIL-FLOOR,1.54,'#efeeea',0,0);box(XW-0.066,FLOOR,1.9,0.012,CEIL-FLOOR,0.88,'#efeeea',0,0);box(XW-0.066,FLOOR+2.05,1.025,0.012,CEIL-FLOOR-2.05,0.85,'#efeeea',0,0);},'v');
    MAT=IPU;withSub(0.3,function(){box(4.2,CEIL,0.7,2.28,0.04,3.28,CW,0,0);},'down');
    /* neutralwarmes Licht (≈ 3500 K) statt gelbbeiger Grundstimmung: zwei Deckenleuchten, Spiegelleuchte */
    MAT=LEU;cyl(4.3,CEIL-0.012,1.4,0.045,0.012,12,'#fff8ee',1.2,0);cyl(4.75,CEIL-0.012,-0.4,0.045,0.012,12,'#fff8ee',1.2,0);MAT=IPU;
    light(4.3,CEIL-0.3,1.4,3.4,'#fff0e0',0.95,3);light(4.75,CEIL-0.3,-0.4,3.3,'#fff0e0',0.88,3);
    /* Silikonfugen Boden/Wand und Duschwanne/Wand (hellgrau, 7 mm) */
    MAT=KER;[[[3.074,FLOOR+0.002,0.25],[3.074,FLOOR+0.002,2.326]],[[3.07,FLOOR+0.002,2.326],[4.43,FLOOR+0.002,2.326]],[[4.15,FLOOR+0.032,-0.926],[5.332,FLOOR+0.032,-0.926]],[[5.332,FLOOR+0.032,-0.926],[5.332,FLOOR+0.032,0.15]]].forEach(function(s){tube(s[0],s[1],0.0035,6,'#d3d1cd',0,0,undefined,false);});
    MAT=MET;for(var tr=0;tr<7;tr++)tube([XW-0.12,FLOOR+0.6+tr*0.2,1.62],[XW-0.12,FLOOR+0.6+tr*0.2,2.2],0.011,8,'#ebe8e3',0,0);tube([XW-0.12,FLOOR+0.5,1.6],[XW-0.12,FLOOR+1.95,1.6],0.016,8,'#ebe8e3',0,0);tube([XW-0.12,FLOOR+0.5,2.22],[XW-0.12,FLOOR+1.95,2.22],0.016,8,'#ebe8e3',0,0);
    WALLS.push([XW-0.16,XW-0.06,FLOOR+0.5,FLOOR+1.95,1.58,2.24]);
    /* Dusche: flache Wanne mit Ablauf, Thermostat, Regenbrause, Glaswand mit Stabilisator */
    MAT=KER;withBev(0.006,function(){box(4.74,FLOOR,-0.39,1.2,0.03,1.1,'#f6f5f2',0,0.3);});MAT=EDS;box(4.74,FLOOR+0.031,-0.39,0.12,0.003,0.12,'#a8a7a4',0,0);MAT=TEX;for(var dr=0;dr<5;dr++)box(4.74,FLOOR+0.0335,-0.43+dr*0.02,0.1,0.0005,0.006,'#2c2b2a',0,0);MAT=CHR;
    tube([4.74,FLOOR+1.05,-0.92],[4.74,FLOOR+2.12,-0.92],0.012,16,'#e4e6e8',0,0);tube([4.74,FLOOR+2.12,-0.925],[4.74,FLOOR+2.14,-0.62],0.012,16,'#e4e6e8',0,0);cyl(4.74,FLOOR+2.115,-0.6,0.12,0.012,40,'#e4e6e8',0,0,0.118);
    withBev(0.008,function(){box(4.74,FLOOR+0.98,-0.906,0.3,0.07,0.05,'#e4e6e8',0,0);});cyl(4.62,FLOOR+1.015,-0.88,0.022,0.03,24,'#e4e6e8',0,0);tube([4.62,FLOOR+1.015,-0.88],[4.62,FLOOR+1.015,-0.85],0.022,24,'#e4e6e8',0,0);tube([4.86,FLOOR+1.015,-0.88],[4.86,FLOOR+1.015,-0.85],0.022,24,'#e4e6e8',0,0);MAT=ALM;
    box(4.89,FLOOR+0.03,0.16,0.9,0.018,0.03,'#b9babc',0,0);tube([4.44,FLOOR+2.0,0.16],[4.44,FLOOR+2.0,-0.94],0.008,8,'#b9babc',0,0);
    tglass(TG,[4.44,FLOOR+0.05,0.16],[0.9,0,0],[0,1.95,0]);line([4.44,FLOOR+0.05,0.16],[5.34,FLOOR+0.05,0.16],0.6);line([4.44,FLOOR+0.05,0.16],[4.44,FLOOR+2.0,0.16],0.6);
    WALLS.push([4.42,5.34,FLOOR,FLOOR+2.0,0.14,0.18]);
    /* Duschablage Edelstahl mit zwei Flaschen */
    MAT=EDS;box(5.13,FLOOR+1.22,-0.86,0.34,0.008,0.12,'#b4b3af',0,0);tube([4.97,FLOOR+1.245,-0.8],[5.29,FLOOR+1.245,-0.8],0.004,8,'#b4b3af',0,0);
    MAT=KER;cyl(5.05,FLOOR+1.228,-0.87,0.028,0.17,16,'#d9dfe2',0,0,0.024);cyl(5.14,FLOOR+1.228,-0.87,0.025,0.14,16,'#e8e2d6',0,0,0.021);
    /* Vorwandinstallation 1,20 m (genau 4 Plattenreihen) mit Steinablage – Unterputzspülkasten, Betätigungsplatte */
    var VX=3.222,ac='#d6d9dc';MAT=WPL;withSub(0.1,function(){box((3.072+VX)/2,FLOOR,-0.339,VX-3.072,1.2,1.178,'#efeeea',0,0);},'v');
    MAT=STE;withBev(0.004,function(){box(3.159,FLOOR+1.2,-0.334,0.174,0.02,1.2,'#dcd8d0',0,0.2);});WALLS.push([3.07,3.25,FLOOR,FLOOR+1.22,-0.93,0.27]);
    MAT=KER;tube([VX+0.002,FLOOR+0.002,-0.926],[VX+0.002,FLOOR+0.002,0.25],0.0035,6,'#d3d1cd',0,0,undefined,false);
    /* Betätigungsplatte 246 × 164 mm (Chrom matt), zwei Tasten (gross/klein, 2,5 mm erhaben), Fuge 10 mm */
    (function(){var pz=-0.38,py=FLOOR+0.95;MAT=EDS;withBev(0.002,function(){box(VX+0.003,py,pz,0.006,0.164,0.246,'#c6c8ca',0,0);});
      MAT=KER;withBev(0.0015,function(){box(VX+0.0065,py+0.017,pz-0.039,0.004,0.13,0.148,'#f6f6f4',0,0);box(VX+0.0065,py+0.017,pz+0.079,0.004,0.13,0.068,'#f6f6f4',0,0);});})();
    /* kleine Ablage: Topf mit Sukkulente, gefaltetes Handtuch */
    MAT=KER;cyl(3.15,FLOOR+1.22,-0.78,0.05,0.08,20,'#d8d2c8',0,0,0.042);MAT=BLA;for(var sk=0;sk<6;sk++){var sa2=sk*1.05;leaf([3.15,FLOOR+1.295,-0.78],[Math.cos(sa2),0.9,Math.sin(sa2)],0.07,0.03,0.01,'#6f8a5a');}
    MAT=TEX;withBev(0.006,function(){box(3.15,FLOOR+1.22,-0.2,0.12,0.05,0.2,'#e3ddd3',0,0);});
    /* WC wandhängend, spülrandlos (V17): Keramik leicht konisch mit zur Wand abfallender Unterseite, tiefe asymmetrische Schüssel
       mit ruhiger Wasserfläche; Brille und Deckel getrennt mit gerundetem Querschnitt, zwei Scharniere, Spalte statt Durchdringungen */
    (function(){var cz=-0.38,cc='#f4f3f0',wh='#fafaf8',NW=64,cen=[VX+0.25,FLOOR+0.28,cz];
      function wr(L,y,W){var o=[],ax=L/2,cx=VX+0.003+ax;for(var j=0;j<NW;j++){var t=j/NW*Math.PI*2,c=Math.cos(t),si=Math.sin(t),e=c<0?0.22:0.8;
        o.push([cx+ax*Math.sign(c)*Math.pow(Math.abs(c),e),FLOOR+y,cz+W*Math.sign(si)*Math.pow(Math.abs(si),e)]);}return o;}
      function ov(cx,y,ax,az,e){var o=[];for(var j=0;j<NW;j++){var t=j/NW*Math.PI*2,c=Math.cos(t),si=Math.sin(t);o.push([cx+ax*Math.sign(c)*Math.pow(Math.abs(c),e),FLOOR+y,cz+az*Math.sign(si)*Math.pow(Math.abs(si),e)]);}return o;}
      function sel(cu,cv,a,b,e){var o=[];for(var j=0;j<NW;j++){var t=j/NW*Math.PI*2,c=Math.cos(t),si=Math.sin(t);o.push([cu+a*Math.sign(c)*Math.pow(Math.abs(c),e),cv+b*Math.sign(si)*Math.pow(Math.abs(si),e)]);}return o;}
      MAT=KER;
      var B=[[0.400,0.530,0.174],[0.397,0.537,0.179],[0.388,0.539,0.181],[0.35,0.537,0.180],[0.30,0.526,0.174],[0.26,0.506,0.165],[0.228,0.474,0.153],[0.205,0.43,0.14],[0.186,0.365,0.127],[0.166,0.285,0.115],[0.146,0.2,0.104],[0.128,0.12,0.09],[0.116,0.05,0.07],[0.112,0.002,0.002]];
      surf(B.map(function(b){return wr(b[1],b[0],b[2]);}),cc,0,function(q,n){return dot(n,sub(q,cen))<0;});
      var bo=ov(VX+0.30,0.400,0.150,0.115,0.85);
      surf([wr(0.530,0.400,0.174),bo],cc,0,function(q,n){return n[1]<0;});
      var BW=[[0.300,0.400,0.150,0.115],[0.298,0.394,0.147,0.113],[0.292,0.370,0.138,0.106],[0.278,0.335,0.120,0.093],[0.262,0.300,0.100,0.080],[0.249,0.268,0.082,0.066],[0.241,0.245,0.068,0.056]];
      surf(BW.map(function(b){return ov(VX+b[0],b[1],b[2],b[3],0.85);}),cc,0,function(q,n){return dot(n,sub([VX+0.27,FLOOR+0.6,cz],q))<0;});
      /* V17.1: Wasserfläche mit weichem Übergang zum Geruchsverschluss (drei Ringe statt einer harten grauen Scheibe) */
      surf([ov(VX+0.241,0.245,0.068,0.056,0.85),ov(VX+0.228,0.245,0.048,0.042,0.88),ov(VX+0.212,0.245,0.034,0.034,0.9)],'#c9d0d1',0,function(q,n){return n[1]<0;});
      surf([ov(VX+0.212,0.245,0.034,0.034,0.9),ov(VX+0.206,0.2452,0.026,0.026,0.9)],'#a9b2b3',0,function(q,n){return n[1]<0;});
      surf([ov(VX+0.206,0.2452,0.026,0.026,0.9),ov(VX+0.205,0.2453,0.0001,0.0001,0.9)],'#7f898a',0,function(q,n){return n[1]<0;});
      /* Brille: Duroplast 21 mm, gerundet, 4,5 mm über dem Rand auf vier Puffern */
      shellR(sel(VX+0.302,cz,0.146,0.113,0.85),sel(VX+0.315,cz,0.205,0.172,0.85),
        [[0.03,0.4045,-0.3,-1],[0.0,0.409,-1,-0.3],[0.0,0.417,-1,0.35],[0.07,0.4233,-0.4,1],[0.3,0.4256,-0.06,1],[0.7,0.4256,0.06,1],[0.93,0.4233,0.4,1],[1.0,0.417,1,0.35],[1.0,0.409,1,-0.3],[0.97,0.4045,0.3,-1],[0.03,0.4045,-0.3,-1]],
        function(u,v,w){return [u,FLOOR+w,v];},function(a,b,c){return nrm([a,c,b]);},wh);
      [[0.45,0.1],[0.45,-0.1],[0.2,0.13],[0.2,-0.13]].forEach(function(b){cyl(VX+b[0],FLOOR+0.4,cz+b[1],0.008,0.0045,10,'#e4e4e2',0,0);});
      /* zwei Scharniere: Fuss auf der Keramik, Achse, Gelenkstücke von Brille und Deckel */
      MAT=CHR;[-0.085,0.085].forEach(function(dz){cyl(VX+0.085,FLOOR+0.4,cz+dz,0.017,0.011,24,ac,0,0,0.015);tube([VX+0.085,FLOOR+0.411,cz+dz],[VX+0.085,FLOOR+0.43,cz+dz],0.0075,12,ac,0,0);
        tube([VX+0.085,FLOOR+0.43,cz+dz-0.023],[VX+0.085,FLOOR+0.43,cz+dz+0.023],0.0105,20,ac,0,0);
        var zi=cz+dz+(dz<0?0.036:-0.036),zo=cz+dz+(dz<0?-0.036:0.036);MAT=KER;tube([VX+0.085,FLOOR+0.43,zi-0.012],[VX+0.085,FLOOR+0.43,zi+0.012],0.0135,18,wh,0,0);box(VX+0.103,FLOOR+0.4125,zi,0.034,0.012,0.022,wh,0,0);
        tube([VX+0.085,FLOOR+0.43,zo-0.012],[VX+0.085,FLOOR+0.43,zo+0.012],0.0135,18,wh,0,0);MAT=CHR;});
      /* Deckel geöffnet (94°), gewölbt, mit umlaufender Schürze: von vorne sieht man die hohle Unterseite – keine zweite Brille */
      var th=94*Math.PI/180,H=[VX+0.085,FLOOR+0.43,cz],dv=[Math.cos(th),Math.sin(th),0],nv=[-Math.sin(th),Math.cos(th),0];
      MAT=KER;shellR(sel(0.228,0,0.0002,0.0002,0.85),sel(0.228,0,0.222,0.182,0.85),
        [[0.0,0.040,0,1],[0.2,0.0396,0.04,1],[0.45,0.037,0.12,1],[0.62,0.034,0.2,1],[0.78,0.030,0.3,1],[0.93,0.020,0.7,0.8],[0.985,0.010,0.97,0.3],[1.0,0.0,1,0],[1.0,-0.016,1,-0.1],[0.993,-0.019,0.3,-1],[0.975,-0.016,-0.7,-0.6],[0.955,0.004,-0.6,-0.8],[0.8,0.017,-0.2,-1],[0.6,0.0205,-0.1,-1],[0.4,0.023,-0.05,-1],[0.2,0.0237,-0.02,-1],[0.0,0.024,0,-1]],
        function(u,v,w){return [H[0]+dv[0]*u+nv[0]*w,H[1]+dv[1]*u+nv[1]*w,H[2]+v];},function(a,b,c){return nrm([dv[0]*a+nv[0]*c,dv[1]*a+nv[1]*c,b]);},wh);
      WALLS.push([VX,VX+0.56,FLOOR+0.1,FLOOR+0.9,cz-0.19,cz+0.19]);})();
    MAT=TEX;box(3.85,FLOOR,0.85,0.6,0.008,0.8,'#d9d6d0',0,0);
    grp('Sanitaer_Waschtisch_Armatur_Siphon_Eckventile',INT);
    /* Möbelwaschtisch (Keramik 62 × 47 cm, Oberkante 0,86 m, Schürze 15 cm) auf wandhängendem Unterschrank (Sand matt);
       Siphon und Eckventile liegen verdeckt im Unterschrank (Schemamarkierung nur an der Front) */
    /* Korrektur 3D-Reise: schlanker Keramikrand (vorne 2,5 cm, seitlich 3 cm, hinten Armaturenbank 9 cm), Becken mit steileren
       Wänden und flachem Boden, Aussenecken knapper gerundet – vorher wirkte der Waschtisch in der Nahansicht wie eine Wanne */
    var bY=FLOOR+0.86,hx=0.235,hz=0.31,bcx=3.08+hx,bcz=0.8,NB=72,icx=bcx+0.03,ihx=hx-0.055,ihz=hz-0.03,bD=0.15;
    MAT=KER;var bc='#f4f3f0';
    /* Aussenkontur mit gerader Rückseite (liegt satt an der Wand), vorne gerundet */
    function bring(y,s){var o=[];for(var j=0;j<NB;j++){var t=j/NB*Math.PI*2,c=Math.cos(t),si=Math.sin(t),e=c<0?0.12:0.3,ex=c<0?0.12:0.3;o.push([bcx+hx*(c<0?1:s)*Math.sign(c)*Math.pow(Math.abs(c),ex)-(c<0?0:0),y,bcz+hz*s*Math.sign(si)*Math.pow(Math.abs(si),e)]);}return o;}
    surf([bring(bY,0.975),bring(bY-0.003,0.995),bring(bY-0.012,1),bring(bY-bD+0.006,1),bring(bY-bD,0.985),bring(bY-bD,0.0001)],bc,0,function(q,n){return dot(n,sub(q,[bcx,bY-0.07,bcz]))<0;});
    surf([bring(bY,0.975),sring(icx,bY,bcz,ihx,ihz,1,NB)],bc,0,function(q,n){return n[1]<0;});
    surf([sring(icx,bY,bcz,ihx,ihz,1,NB),sring(icx,bY-0.004,bcz,ihx,ihz,0.99,NB),sring(icx,bY-0.03,bcz,ihx,ihz,0.975,NB),sring(icx,bY-0.075,bcz,ihx,ihz,0.94,NB),sring(icx,bY-0.108,bcz,ihx,ihz,0.86,NB),sring(icx,bY-0.126,bcz,ihx,ihz,0.66,NB),sring(icx,bY-0.133,bcz,ihx,ihz,0.34,NB),sring(icx,bY-0.136,bcz,ihx,ihz,0.0,NB)],bc,0,function(q,n){return dot(n,sub([icx,bY+0.2,bcz],q))<0;});
    var rimO=bring(bY,0.975),rimI=sring(icx,bY,bcz,ihx,ihz,1,NB);for(var rj=0;rj<NB;rj++){line(rimO[rj],rimO[(rj+1)%NB],0.35);line(rimI[rj],rimI[(rj+1)%NB],0.25);}
    /* Ablaufventil (Chromkappe mit Ring), Überlauf mit Chromblende in der Beckenrückwand, Silikonfuge zur Wand */
    MAT=TEX;cyl(icx,bY-0.1348,bcz,0.0245,0.0012,28,'#3a3836',0,0);MAT=CHR;cyl(icx,bY-0.1345,bcz,0.0225,0.0018,32,ac,0,0);cyl(icx,bY-0.1335,bcz,0.019,0.0035,32,ac,0,-1,0.0165);
    /* Überlauf auf der (jetzt steileren) Beckenrückwand */withBev(0.0015,function(){box(3.1745,bY-0.052,bcz,0.004,0.018,0.046,ac,0,0);});MAT=TEX;box(3.1768,bY-0.047,bcz,0.002,0.008,0.03,'#3d3b39',0,0);
    MAT=KER;tube([3.0745,bY+0.0008,bcz-hz+0.012],[3.0745,bY+0.0008,bcz+hz-0.012],0.0032,8,'#dcdad6',0,0,undefined,false);
    WALLS.push([3.08,3.56,bY-bD,bY,bcz-hz,bcz+hz]);
    /* Unterschrank: Korpus und Front Sand matt lackiert, Front mit 3 mm Schattenfuge, Griffmulde unter der Keramik, 38 cm Bodenfreiheit */
    var vy0=FLOOR+0.38,vy1=bY-bD,vx1=3.512;
    MAT=MET;withBev(0.003,function(){box((3.074+vx1-0.02)/2,vy0,bcz,vx1-0.02-3.074,vy1-vy0-0.002,0.58,'#c9bcaa',0,0);box(vx1-0.009,vy0,bcz,0.018,vy1-vy0-0.02,0.574,'#d4c8b6',0,-1);});
    /* V17.1: Griffmulde als eloxiertes Aluprofil über die ganze Breite (statt dunkler Lücke zwischen den Korpusseiten), darüber 3 mm Schattenfuge */
    MAT=ALM;withBev(0.002,function(){box(3.494,vy1-0.021,bcz,0.016,0.019,0.58,'#9d9a94',0,0);});MAT=TEX;box(3.5,vy1-0.0025,bcz,0.012,0.0025,0.575,'#3a3632',0,0);
    WALLS.push([3.07,3.52,vy0,vy1,bcz-0.29,bcz+0.29]);
    /* Spiegelschrank: Korpus weiss lackiert, Spiegelfront (planare Spiegelung), Lichtleiste unten */
    MAT=IPU;withBev(0.004,function(){box(3.16,FLOOR+1.14,0.8,0.16,0.72,0.76,'#eceae6',0,0.3);});MAT=SPI;box(3.2445,FLOOR+1.15,0.8,0.011,0.7,0.74,'#e8ecee',0,0);
    MAT=ALM;box(3.24,FLOOR+1.142,0.8,0.012,0.006,0.76,'#b9b8b5',0,0);
    MAT=LEU;box(3.2,FLOOR+1.134,0.8,0.08,0.006,0.7,'#fff6ea',1.0,0);MAT=IPU;light(3.52,FLOOR+1.06,0.8,1.35,'#fff2e4',0.6,3);WALLS.push([3.08,3.25,FLOOR+1.14,FLOOR+1.86,0.42,1.18]);
    /* Einhebelmischer: runde Rosette, Körper, separater Hebel oben nach vorn, Auslauf als Bézierbogen mit 17 cm Ausladung, Strahlregler */
    var fx=3.08+0.05;
    MAT=CHR;
    cyl(fx,bY,bcz,0.027,0.005,32,ac,0,0,0.025);cyl(fx,bY+0.005,bcz,0.0195,0.168,32,ac,0,-1,0.019);cyl(fx,bY+0.173,bcz,0.019,0.006,32,ac,0,0,0.0165);
    cyl(fx,bY+0.179,bcz,0.012,0.012,24,ac,0,-1,0.011);tube([fx+0.004,bY+0.187,bcz],[fx+0.072,bY+0.2,bcz],0.0062,16,ac,0,-1,0.0046);cyl(fx+0.072,bY+0.196,bcz,0.0048,0.008,12,ac,0,0);
    var arc=[];for(var ai=0;ai<=24;ai++){var tb=ai/24,ib=1-tb,P0=[fx-0.004,bY+0.142],P1=[fx+0.11,bY+0.155],P2=[fx+0.17,bY+0.152],P3=[fx+0.17,bY+0.108];
      arc.push([ib*ib*ib*P0[0]+3*ib*ib*tb*P1[0]+3*ib*tb*tb*P2[0]+tb*tb*tb*P3[0],ib*ib*ib*P0[1]+3*ib*ib*tb*P1[1]+3*ib*tb*tb*P2[1]+tb*tb*tb*P3[1],bcz]);}
    bogen(arc,0.0098,0.0094,28,ac,0);
    cyl(fx+0.17,bY+0.1,bcz,0.0102,0.014,24,ac,0,0);MAT=TEX;cyl(fx+0.17,bY+0.0995,bcz,0.0078,0.001,16,'#4a4846',0,0);
    /* zurückhaltende Accessoires: Seifenspender, Handtuch am Heizkörper, Papierhalter an der Vorwand, WC-Bürste */
    MAT=KER;cyl(3.13,bY,bcz+0.235,0.026,0.11,24,'#d6d2cc',0,0,0.024);MAT=CHR;cyl(3.13,bY+0.11,bcz+0.235,0.012,0.022,16,ac,0,0);tube([3.13,bY+0.128,bcz+0.235],[3.17,bY+0.128,bcz+0.235],0.0045,10,ac,0,0);
    MAT=TEX;box(XW-0.15,FLOOR+0.92,1.9,0.022,0.62,0.42,'#ddd6cb',0,0);box(XW-0.095,FLOOR+1.5,1.9,0.09,0.02,0.42,'#ddd6cb',0,0);
    MAT=CHR;tube([VX,FLOOR+0.74,0.04],[VX+0.008,FLOOR+0.74,0.04],0.022,20,ac,0,0);tube([VX+0.004,FLOOR+0.74,0.04],[VX+0.072,FLOOR+0.74,0.04],0.0055,12,ac,0,0);tube([VX+0.072,FLOOR+0.74,0.04],[VX+0.072,FLOOR+0.74,0.17],0.0055,12,ac,0,0);
    MAT=TEX;tube([VX+0.072,FLOOR+0.74,0.05],[VX+0.072,FLOOR+0.74,0.155],0.054,28,'#f4f2ee',0,0);tube([VX+0.072,FLOOR+0.74,0.049],[VX+0.072,FLOOR+0.74,0.156],0.021,14,'#b9a88f',0,0);
    MAT=KER;cyl(3.31,FLOOR,0.16,0.045,0.3,28,'#f2f1ee',0,0,0.043);MAT=CHR;cyl(3.31,FLOOR+0.3,0.16,0.0445,0.012,28,ac,0,0);tube([3.31,FLOOR+0.31,0.16],[3.31,FLOOR+0.43,0.16],0.0055,12,ac,0,0);cyl(3.31,FLOOR+0.43,0.16,0.012,0.01,16,ac,0,0,0.009);
    WALLS.push([3.26,3.36,FLOOR,FLOOR+0.44,0.11,0.21]);
    /* Elektro: Schweizer Steckdosen Typ 13 (drei Kontakte) und Lichtschalter, weiss, auf üblichen Höhen */
    function epl(x,y,z,ax,sg,kind,n){n=n||1;for(var i=0;i<n;i++){var o=i*0.075,px=ax==='x'?x:x+o,pz=ax==='x'?z+o:z,d=function(k){return ax==='x'?[px+sg*k,y,pz]:[px,y,pz+sg*k];};
      var P=d(0.006);MAT=IPU;withBev(0.003,function(){if(ax==='x')box(P[0],y-0.036,pz,0.012,0.072,0.072,'#f3f1ec',0,0.15);else box(px,y-0.036,P[2],0.072,0.072,0.012,'#f3f1ec',0,0.15);});
      if(kind==='S'){var R=d(0.0135);if(ax==='x')box(R[0],y-0.024,pz,0.004,0.048,0.048,'#f8f6f2',0,0.1);else box(px,y-0.024,R[2],0.048,0.048,0.004,'#f8f6f2',0,0.1);}
      else{var Q=d(0.0125);MAT=IPU;if(ax==='x')box(Q[0],y-0.022,pz,0.002,0.044,0.044,'#dedbd5',0,0);else box(px,y-0.022,Q[2],0.044,0.044,0.002,'#dedbd5',0,0);
        MAT=TEX;[[-0.0095,0.0025],[0.0095,0.0025],[0,-0.004]].forEach(function(h){var hp=d(0.0136);if(ax==='x')box(hp[0],y+h[1]-0.003,pz+h[0],0.001,0.006,0.005,'#3a3936',0,0);else box(px+h[0],y+h[1]-0.003,hp[2],0.005,0.006,0.001,'#3a3936',0,0);});}}MAT=IPU;}
    epl(6.0,FLOOR+1.1,-0.93,'z',1,'T',2);epl(7.5,FLOOR+1.1,-0.93,'z',1,'T',1);epl(XI,FLOOR+0.3,4.35,'x',-1,'T',2);
    epl(XW+0.06,FLOOR+1.05,2.58,'x',1,'S',1);epl(XW+0.06,FLOOR+1.05,1.56,'x',1,'S',1);epl(3.06,FLOOR+1.05,2.66,'x',1,'S',1);
    /* Backofen unter dem Kochfeld (Glasfront, Griff, Bedienleiste) */
    MAT=KER;box(7.05,FLOOR+0.16,-0.349,0.58,0.6,0.012,'#1b1b1c',0,0);box(7.05,FLOOR+0.24,-0.342,0.44,0.34,0.002,'#0f0f10',0,0);MAT=LEU;box(7.05,FLOOR+0.69,-0.342,0.07,0.022,0.002,'#ffcf96',0.55,0);
    MAT=EDS;tube([6.82,FLOOR+0.64,-0.322],[7.28,FLOOR+0.64,-0.322],0.009,10,'#b4b3af',0,0);[6.84,7.26].forEach(function(x){tube([x,FLOOR+0.64,-0.343],[x,FLOOR+0.64,-0.322],0.006,8,'#b4b3af',0,0);});
    MAT=PUTZ;SUB=0;SUBMODE='all';T=G;
  }
  /* ---- bewegte Teile: eigene Sätze, je mit Modellmatrix (Scharnier im Ursprung) ---- */
  function buildMoving(){
    /* Haustür 1,08 m: Alu-Rahmentür anthrazit mit grosser Glasfüllung (echtes Glas) und Sockelfeld, Stossgriff aussen,
       Drücker innen, drei Bänder an der Bandseite, Obentürschliesser auf der Innenseite */
    T=D;MAT=MET;var dc=FRM,L=1.08,Hd=2.25;
    withBev(0.004,function(){box(0.055,0,0,0.11,Hd,0.065,dc,0,0.4);box(L-0.06,0,0,0.12,Hd,0.065,dc,0,0.4);box(L/2-0.005,0,0,L-0.23,0.3,0.065,dc,0,0);box(L/2-0.005,Hd-0.12,0,L-0.23,0.12,0.065,dc,0,0);});
    tglass(TGD,[0.11,0.3,0],[L-0.23,0,0],[0,Hd-0.42,0]);
    MAT=TEX;[[0.035],[-0.035]].forEach(function(zz){var z=zz[0];box(L/2-0.005,0.3,z,L-0.23,0.012,0.008,'#1a1a1a',0,0);box(L/2-0.005,Hd-0.132,z,L-0.23,0.012,0.008,'#1a1a1a',0,0);box(0.116,0.3,z,0.012,Hd-0.42,0.008,'#1a1a1a',0,0);box(L-0.126,0.3,z,0.012,Hd-0.42,0.008,'#1a1a1a',0,0);});
    MAT=EDS;tube([1.02,0.8,0.08],[1.02,1.8,0.08],0.015,16,'#b4b2ae',0,0);tube([1.02,0.86,0.032],[1.02,0.86,0.08],0.009,8,'#a9a7a4',0,0);tube([1.02,1.74,0.032],[1.02,1.74,0.08],0.009,8,'#a9a7a4',0,0);
    tube([1.02,1.05,-0.032],[1.02,1.05,-0.075],0.009,8,'#a9a7a4',0,0);tube([1.02,1.05,-0.075],[0.9,1.05,-0.075],0.009,8,'#a9a7a4',0,0);tube([1.02,1.05,-0.032],[1.02,1.05,-0.04],0.022,14,'#a9a7a4',0,0);
    [0.22,1.1,1.98].forEach(function(y){tube([0.0,y,-0.045],[0.0,y+0.12,-0.045],0.012,10,'#9f9e9a',0,0);});
    MAT=ALM;withBev(0.004,function(){box(0.33,Hd-0.1,-0.05,0.36,0.065,0.035,'#8e8d8a',0,0);});
    /* Wohnungstür 0,98 m: weiss lackiert, Drücker beidseitig (Scharnier bei z=3,80, öffnet in die Wohnung) */
    T=A;MAT=IPU;withBev(0.004,function(){box(0,0,-0.47,0.045,2.05,0.94,'#ebe7df',0,0.45);});MAT=EDS;tube([-0.06,1.02,-0.86],[0.06,1.02,-0.86],0.009,8,'#a9a7a4',0,0);tube([0.06,1.02,-0.86],[0.06,1.02,-0.74],0.009,8,'#a9a7a4',0,0);tube([-0.06,1.02,-0.86],[-0.06,1.02,-0.74],0.009,8,'#a9a7a4',0,0);
    tube([-0.0225,1.02,-0.86],[-0.031,1.02,-0.86],0.022,14,'#a9a7a4',0,0);tube([0.0225,1.02,-0.86],[0.031,1.02,-0.86],0.022,14,'#a9a7a4',0,0);MAT=CHR;tube([-0.03,1.5,-0.47],[0.03,1.5,-0.47],0.007,12,'#c6c7c8',0,0);MAT=EDS;[0.25,1.0,1.8].forEach(function(y){tube([0.03,y,-0.005],[0.03,y+0.1,-0.005],0.009,10,'#a9a7a4',0,0);});
    /* Terrassentür: Schiebeflügel innen vor dem festen Flügel, gleitet nach rechts */
    T=TT;MAT=MET;var fc=FRM,z0=ZF-0.26,z1=ZF-0.2;
    box(6.4,FLOOR+0.03,(z0+z1)/2,0.07,2.3,z1-z0,fc,0,0.4);box(7.28,FLOOR+0.03,(z0+z1)/2,0.07,2.3,z1-z0,fc,0,0.4);box(6.84,FLOOR+0.03,(z0+z1)/2,0.95,0.1,z1-z0,fc,0,0.4);box(6.84,FLOOR+2.26,(z0+z1)/2,0.95,0.07,z1-z0,fc,0,0.4);
    box(7.24,FLOOR+0.95,z0-0.015,0.025,0.4,0.03,'#9d9a96',0,0);
    tglass(TGT,[6.435,FLOOR+0.13,(z0+z1)/2],[0.81,0,0],[0,2.13,0]);
    MAT=PUTZ;T=G;
  }


    /* ---------- Kameraroute (aus rise.json): [p, Auge, Blickziel, Bildwinkel rad] ----------
       Position: Catmull-Rom. Blickrichtung: Gier- und Neigungswinkel (stetig abgewickelt) statt Blickziel –
       so dreht die Kamera auf dem kürzesten Weg und ohne Sprung, auch wenn ein Blickziel nahe an der Kamera liegt. */
    var KY = (function () {
      var out = [], prev = null;
      K.forEach(function (k) { var d = sub(k[2], k[1]), y = Math.atan2(d[0], d[2]); if (prev !== null) { while (y - prev > Math.PI) y -= 2 * Math.PI; while (y - prev < -Math.PI) y += 2 * Math.PI; } prev = y; out.push([y, Math.atan2(d[1], Math.hypot(d[0], d[2])), Math.hypot(d[0], d[1], d[2])]); });
      return out;
    })();
    function cat(p0, p1, p2, p3, t) { var t2 = t * t, t3 = t2 * t; return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3); }
    function camAt(q) {
      q = Math.max(0, Math.min(1, q)); var i = 0; while (i < K.length - 2 && q > K[i + 1][0]) i++;
      var ia = Math.max(0, i - 1), id = Math.min(K.length - 1, i + 2), a = K[ia], b = K[i], c = K[i + 1], d = K[id];
      var u = (q - b[0]) / (c[0] - b[0]); u = u * u * (3 - 2 * u) * 0.35 + u * 0.65;
      var e = [0, 1, 2].map(function (j) { return cat(a[1][j], b[1][j], c[1][j], d[1][j], u); });
      var yaw = cat(KY[ia][0], KY[i][0], KY[i + 1][0], KY[id][0], u), pit = cat(KY[ia][1], KY[i][1], KY[i + 1][1], KY[id][1], u), ds = Math.max(0.5, cat(KY[ia][2], KY[i][2], KY[i + 1][2], KY[id][2], u));
      var dir = [Math.sin(yaw) * Math.cos(pit), Math.sin(pit), Math.cos(yaw) * Math.cos(pit)];
      return { e: e, t: [e[0] + dir[0] * ds, e[1] + dir[1] * ds, e[2] + dir[2] * ds], f: b[3] + (c[3] - b[3]) * u, fit: (b[4] || 0) + ((c[4] || 0) - (b[4] || 0)) * u, yaw: yaw, pitch: pit };
    }
    function win2(d, q, k) { return k * sstep(d.open[0], d.open[1], q) * (1 - sstep(d.close[0], d.close[1], q)); }
    function doorAngle(q) { return win2(D_HT, q, D_HT.angle); }
    function aptAngle(q) { return win2(D_WT, q, D_WT.angle); }
    function terSlide(q) { return win2(D_TT, q, D_TT.slide); }
    function hiAmt(q) { return sstep(HL['in'][0], HL['in'][1], q) * (1 - sstep(HL.out[0], HL.out[1], q)); }
    /* Kamera im Gebäude? 0 = draussen, 1 = drinnen (weicher Übergang an Haus- und Terrassentür) */
    function insideAmt(e) { if (e[0] < -3.2 || e[0] > 8.9 || e[1] > 3.6 || e[2] < -1.2) return 0; return sstep(-0.7, 0.9, 5.5 - e[2]); }

    /* ---------- Shader (V15: linearer Farbraum, Material pro Pixel) ----------
       Material (MAT): 0 Aussenputz · 1 Keramik · 2 Metall lackiert · 3 Glas fern (leuchtend) · 4 Laub (Körper) · 5 Rasen
       6 Stein/Beton · 7 Holz · 8 Wandplatten · 9 Bodenplatten · 10 Leuchte · 12 Textil · 13 Lamellenstoren
       14 Spiegel · 15 Himmel · 16 Glas in Türen (vereinfacht) · 17 Erde/Kies · 18 Innenanstrich · 19 Hecke
       20 Sichtbeton/Sockel · 21 Gehwegplatten · 22 Chrom · 23 Aluminium · 24 Edelstahl gebürstet
       Farbraum: Farben (sRGB) werden beim Aufbau linearisiert, Licht wird linear gerechnet, Ausgabe einmal über eine
       Filmkurve (ACES-Näherung) und die sRGB-Umwandlung. Texturen T1/T2 sind Daten (Helligkeits- und Höhenfaktor),
       der Laubatlas ist Farbe (sRGB → linear im Shader).
       Pro Eckpunkt: gebackenes diffuses Licht, UV, Dunst. Pro Pixel: Textur, Fugen, Relief (Bump über Ableitungen),
       Glanz mit Rauheit und Fresnel, Spiegelung aus der Reflexionsaufnahme des Raums (Kastenprojektion) bzw. dem
       Himmel, Badspiegel aus einer planaren Spiegelung. Materialwerte (Rauheit, F0, Metall, Relief) aus einer LUT. */
    /* Himmel: Dämmerung und (Realismus-Auftrag) weiches, bedecktes Tageslicht; u = Uniform-Name (Vertex: dayv, Fragment: day) */
    function skyf(u) { return 'uniform float ' + u + ';' + 'vec3 sky(vec3 d){float t=d.y;vec3 hz=vec3(0.6,0.54,0.53),lo=vec3(0.33,0.39,0.53),zn=vec3(0.075,0.11,0.21);vec3 c=mix(hz,lo,smoothstep(0.0,0.14,t));c=mix(c,zn,smoothstep(0.14,0.8,t));' +
      'float g=pow(max(dot(normalize(d.xz+vec2(0.0001)),vec2(-0.896,0.443)),0.0),3.0);c+=vec3(0.34,0.17,0.04)*g*(1.0-smoothstep(0.0,0.3,t))*(1.0-' + u + ');' +
      'c=mix(c,hz*0.93,smoothstep(0.0,-0.04,t));vec3 dc=mix(vec3(0.84,0.85,0.86),vec3(0.55,0.64,0.76),smoothstep(0.0,0.65,t));dc=mix(dc,vec3(0.76,0.77,0.78),smoothstep(0.0,-0.04,t));c=mix(c,dc,' + u + ');return c*c;}' + /* V17.1: unter dem Horizont Dunstton statt Dunkelblau (keine schwarzen Flächen hinter fernen Häusern) */
      /* ferner Hügelzug im Dunst (Silhouette am Horizont statt einer geraden Bodenkante) */
      'vec3 hil(vec3 d){return sky(vec3(d.x,0.0,d.z))*mix(0.55,0.78,' + u + ');}'; }
    /* Filmkurve (ACES-Näherung nach Narkowicz) mit weicher Schulter, danach einmalig linear → sRGB */
    var TMF = 'vec3 tm(vec3 x){x=max(x,vec3(0.0));vec3 a=clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0);return pow(a,vec3(0.4545));}';
    function PH(der) { return (der ? '#extension GL_OES_standard_derivatives : enable\n' : '') + '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n'; }
    var FOGV = 'float f=clamp(1.0-exp(-pow(dist/mix(220.0,520.0,dayv),2.0)),0.0,1.0);vec3 fc=sky(vec3(fd.x,max(fd.y,0.0)*0.2,fd.z));';
    var VSM = 'attribute vec3 p;attribute vec3 n;attribute vec3 c;attribute vec2 em;attribute vec3 lt;attribute vec3 lt2;attribute vec4 sl;attribute vec3 sc;' +
      'uniform mat4 m;uniform mat4 mdl;uniform vec3 eye;uniform float ein;uniform float lm;' +
      'varying vec4 vd;varying vec4 vs;varying vec4 vu;varying vec4 vq;varying vec4 vp;varying vec4 vn;varying vec4 vl;varying vec3 va;' + skyf('dayv') +
      'bool M(float k){return abs(em.y-k)<0.5;}' +
      'void main(){vec4 wp=mdl*vec4(p,1.0);vec3 N=normalize(mat3(mdl)*n);gl_Position=m*wp;' +
      'vec3 fd=wp.xyz-eye;float dist=max(length(fd),0.001);fd/=dist;' +
      'bool ins=(wp.y>0.45&&wp.y<3.2&&wp.x>-3.1&&wp.x<8.7&&wp.z>-1.1&&wp.z<5.2)||(wp.x>-3.0&&wp.x<-1.6&&wp.z>1.5&&wp.z<4.35&&wp.y>=3.0&&wp.y<4.8);vp=vec4(wp.xyz,ins?0.0:1.0);' +
      'float ch=-1.0,s=1.0,k=1.0;vq=vec4(0.0);' +
      'if(M(0.0)){ch=0.0;k=0.8;if(abs(n.y)<0.5)vq=vec4(2e4,(p.y-0.5)/3.0,0.42,0.005);}' +
      'else if(M(18.0)){ch=0.0;s=1.7;k=0.3;}' +
      'else if(M(6.0)){ch=1.0;}' +
      'else if(M(17.0)){ch=1.0;s=0.45;k=1.5;}' +
      'else if(M(20.0)){ch=1.0;s=2.3;k=0.8;}' +
      'else if(M(5.0)){ch=2.0;s=0.9;}' +
      'else if(M(19.0)){ch=3.0;s=0.8;}' +
      /* Überarbeitung 2: Parkett – Längsfugen der Dielen (19 cm, wie in der Holztextur) je Pixel nachgezeichnet, nur am Boden */
      'else if(M(7.0)){ch=4.0;s=1.52;if(n.y>0.5&&abs(p.y-0.5)<0.03)vq=vec4(2e4,p.x/0.19,0.3,0.0016/0.19);}' +
      /* V17 Platten: Fugen je Pixel in Metern, Raster ab der Raumecke (Bad: x 3,072 / z −0,928, Boden 0,5), Textur nur noch leicht */
      'else if(M(8.0)||M(9.0)){bool bd=p.x>2.9&&p.z<2.45;vec2 o=bd?vec2(3.072,-0.928):vec2(-3.0,1.5);bool wpl=M(8.0);ch=wpl?5.0:6.0;s=1.2;k=wpl?0.16:0.3;' +
      'vq=abs(n.y)>0.5?vec4(p.x-o.x,p.z-o.y,wpl?-0.26:-0.34,0.0028):vec4(abs(n.x)>0.5?p.z-o.y:p.x-o.x,p.y-0.5,-0.24,0.0022);}' +
      'else if(M(21.0)){ch=6.0;s=1.0;k=1.3;}' +
      'else if(M(2.0)||M(23.0)||M(24.0)){ch=7.0;s=0.5;k=M(2.0)?0.25:1.0;}' +
      'else if(M(12.0)){ch=0.0;s=0.3;k=0.6;}' +
      'else if(M(26.0)){ch=1.0;s=0.35;k=1.25;}' +
      'else if(M(13.0)){vq=vec4(2e4,p.y/0.075,0.38,0.2);}' +
      'vec2 uv=abs(n.y)>0.5?p.xz:(abs(n.x)>0.5?p.zy:p.xy);vu=vec4(uv/s,ch,k);' +
      'vec3 L=mix(lt,lt2,lm);vec3 dif=c*L,add=vec3(0.0);vec3 r=reflect(fd,N);' +
      'if(M(10.0)){dif=vec3(0.0);add=c*em.x*(1.0-dayv*0.85*vp.w);}' +
      'else if(M(16.0)){dif=vec3(0.0);add=mix(ein>0.5?mix(vec3(0.16,0.12,0.11),vec3(0.02,0.035,0.09),smoothstep(1.0,2.9,wp.y)):vec3(0.9,0.5,0.22)*0.4+sky(r)*0.1,vec3(0.05,0.05,0.055)+sky(r)*0.3,dayv);}' +
      'else if(M(3.0)){float fr=0.12+0.88*pow(1.0-max(dot(N,-fd),0.0),3.0);dif=vec3(0.0);add=em.x>0.0?mix(c*em.x*0.9+sky(r)*fr*0.15,mix(c*0.12,sky(r)*0.8,fr),dayv):mix(c*0.12,sky(r)*0.8,fr);}' +
      'else add=c*em.x*(1.0-dayv*0.85*vp.w);' +
      'vd=vec4(dif,em.y);vs=vec4(add,0.0);vn=vec4(N,sl.w);vl=vec4(sl.xyz,(sc.x+sc.y+sc.z)*0.3333);va=c;}';
    /* Software-Grafik (lite): Dunst wieder je Eckpunkt (die fernen Bodenflächen sind dafür in 40-m-Felder geteilt) */
    var VSML = VSM.replace('varying vec3 va;', 'varying vec3 va;varying vec4 vf;').replace(/va=c;}$/, 'va=c;' + FOGV +
      'if(wp.y<0.25){float rr=length(wp.xz-vec2(-1.0,5.0));float g=smoothstep(40.0,120.0,rr);vec3 land=mix(fc*0.36,fc*0.58,smoothstep(140.0,430.0,rr));fc=mix(fc,land,g);f=max(f,g);}vf=vec4(fc,f);}');
    /* mode: 0 normal · 1 Reflexionsaufnahme (nur diffus, Ausgabe √linear) · 2 Spiegelbild (ohne Spiegel-Rekursion) */
    /* lite: Software-Grafik ohne IR_FORCE_HQ – ohne Relief und ohne Reflexionsaufnahme (gemessen: Bildzeit ≈ −…%, siehe Testbericht) */
    /* ---------- Schmutz → sauber (Realismus-Auftrag): bis zu 6 Zonen in Weltkoordinaten ----------
       dzA = Box min + Art (1 Kalk · 2 Wasserränder · 3 Staub/Schuhspuren · 4 Laub/Moos) · dzB = Box max + Reinigungsstand (0 … 1)
       dzC = Wischrichtung + Kantenbreite (Anteil der Zone) · dzD = zwei zulässige Materialnummern (−1 = keine) + Stärke + Startwert.
       Muster aus festem Rauschen in Weltkoordinaten: der Schmutz sitzt auf dem Objekt und wandert nicht mit der Kamera; gleicher
       Fortschritt = gleiches Bild. Die gereinigte Fläche wächst entlang der Wischrichtung mit unregelmässiger, kurz feuchter Kante. */
    /* Schmutzschicht (Realismus-Auftrag): Der Shader wird aus den Zonen in rise.json erzeugt – je Zone nur der Code ihrer Art, Box,
       Wischrichtung, Materialien, Startwert und Stärke als Konstanten, dazu ein Uniform je Zone (Reinigungsstand dzv). Die Software-Grafik
       (SwiftShader) führt Verzweigungsrümpfe für jedes Pixel aus; eine allgemeine Schleife über alle Arten kostete dort das 4- bis 5-Fache
       der Bildzeit, auch ohne aktive Zone. Zusätzlich zeichnet drawSet mit einem Programm ohne Schmutzschicht, solange keine sichtbare
       Zone schmutzig ist (dzAny). */
    var DIRTF = 'uniform float dzv[6];uniform sampler2D nz;' +
      'float dh3(vec3 q){vec3 h=fract(q*0.1031);h+=dot(h,h.zyx+31.32);return fract((h.x+h.y)*h.z);}' +
      /* Rauschen aus der kachelbaren Textur nz (R grob, G mittel, B fein, A Zufall): ein Zugriff statt vieler Rechenschritte */
      'vec4 dzn(vec2 u){return texture2D(nz,u);}';
    var DIRT0 = 'float dAmt=0.0,dR=0.0,dWet=0.0,dMt=0.0;';
    /* Arten als GLSL-Bausteine: q (Punkt in der Box), ext (Boxmass), o (Abstand zu den Seiten), n1/n2 (Rauschen), su/wu (Flächenkoordinaten),
       sdw (Startwert), Cw (Wischrichtung, Kante) → d (Deckung), kc (Farbe, linear), kr (Rauheit), km (Metall weg) */
    var DZTYPE = {
      /* Überarbeitung 2 – Schmutz aus seiner Entstehung (rise.json → focus: Entstehungsorte [x, y, z, Radius, Gewicht], der erste ist
         der Hauptort). Grössen in Millimetern auf den Bildmassstab der Nahansicht abgestimmt (≈ 1 Bildpunkt je mm): feinere Spuren
         würden flimmern oder als dunkle Punkte («Pfeffer») statt als Wasserflecken erscheinen.
         Kalk: Kalkfuss über der Rosette (1–2 cm, ausgefranster Rand), Kruste am Strahlregler (Hauptort), wenige eingetrocknete Tropfen
         am Körper – vorne (Spritzrichtung) häufiger; kein flächiges Fleckenmuster */
      kalk: function (z) {
        return dzFoci(z) + 'float bt=0.024+0.01*n2.g+0.005*(n1.b-0.5);float kb=(1.0-smoothstep(bt-0.004,bt,q.y))*(0.75+0.25*n2.r);float crs=smoothstep(0.3,0.6,fo+(n2.b-0.5)*0.5);' +
          'vec2 kg=wu*125.0+sdw*2.3;vec2 ki=floor(kg),kf=fract(kg);float kp=dh3(vec3(ki,41.0));vec2 kcn=vec2(dh3(vec3(ki,42.0)),dh3(vec3(ki,43.0)))*0.4+0.3;float krr=0.16+0.14*dh3(vec3(ki,44.0));' +
          'float kd=length(kf-kcn);float spot=step(1.0-(0.04+0.12*smoothstep(0.0,0.6,N.x)),kp)*(smoothstep(krr-0.1,krr-0.04,kd)*0.5+0.5)*(1.0-smoothstep(krr-0.02,krr+0.03,kd));' +
          'd=clamp(max(max(kb,crs*0.95),spot*0.75),0.0,1.0);kc=vec3(0.80,0.79,0.75);kr=0.65;km=1.0;';
      },
      /* Wasser und Seife am Waschtisch: matter, beige-grauer Seifen- und Kalkfilm um den Ablauf (Hauptort) mit Schmutzring am Rand des
         Ablaufdeckels; eingetrocknete Tropfenränder (Ø 6–12 mm, hellgrau, zu einer Seite offen) um Armaturenfuss und Seifenspender,
         sonst vereinzelt; aussen an der Schürze wenige blasse Laufspuren mit Tropfen am Ende (Hände tropfen über die Vorderkante).
         Die Beckenwände bleiben weitgehend frei – dort läuft Wasser ab, statt stehen zu bleiben */
      wasser: function (z) {
        var f0 = (z.focus && z.focus[0]) || [(z.box[0][0] + z.box[1][0]) / 2, z.box[0][1], (z.box[0][2] + z.box[1][2]) / 2, 0.1, 1];
        return dzFoci(z) + 'float hz=smoothstep(0.35,0.8,abs(N.y)),dens=0.02+0.9*fo;vec3 h0=P-' + gv(f0.slice(0, 3)) + ';float rd=length(h0.xz),f00=exp(-dot(h0,h0)/' + gf(f0[3] * f0[3]) + ');' +
          'float film=f00*smoothstep(0.28,0.66,n1.r*0.65+n1.b*0.35+f00*0.3)*0.85*hz;' +
          'float grm=(1.0-smoothstep(0.0035,0.0065,abs(rd-0.0272)))*smoothstep(0.3,0.62,n2.g)*(1.0-smoothstep(0.01,0.02,abs(h0.y)));' +
          'vec2 cg=wu*41.7+sdw;vec2 ci=floor(cg),cf=fract(cg);float rp=dh3(vec3(ci,8.0)),rq=dh3(vec3(ci,7.0));vec2 cc=vec2(dh3(vec3(ci,5.0)),dh3(vec3(ci,6.0)))*0.4+0.3;float cr=0.12+0.12*rq;' +
          'vec2 dv=cf-cc;float dc=length(dv)*(1.0+(n2.r-0.5)*0.3);float ra=rp*37.0;float arc=smoothstep(-0.35,0.15,dot(dv,vec2(cos(ra),sin(ra)))/max(dc,0.001)+(n1.g-0.5)*0.6+rq*0.6);' +
          'float ring=step(1.0-dens*0.75,rp)*((smoothstep(cr-0.09,cr-0.045,dc)-smoothstep(cr-0.01,cr+0.025,dc))*arc+(1.0-smoothstep(cr*0.4,cr-0.05,dc))*0.18);' +
          'float apr=step(0.7,N.x)*step(' + gf(z.box[1][0] - 0.035) + ',P.x),ti=floor(P.z*45.0+sdw);float tx=fract(P.z*45.0+sdw)-0.5-(dh3(vec3(ti,32.0,2.0))-0.5)*0.4,tp=dh3(vec3(ti,31.0,1.0)),tl=0.025+0.05*dh3(vec3(ti,33.0,3.0));' +
          'float yy=ext.y-q.y-0.006,ton=apr*step(1.0-(0.02+0.4*fo),tp),tw=0.07+0.05*clamp(yy/tl,0.0,1.0);' +
          'float trl=ton*step(0.0,yy)*(1.0-smoothstep(tw*0.5,tw,abs(tx)))*(1.0-smoothstep(tl*0.85,tl,yy))*(0.65+0.35*n2.g);float blob=ton*(1.0-smoothstep(0.12,0.2,length(vec2(tx,(yy-tl*0.92)*45.0))));' +
          'float rg2=ring*hz*0.8,tr2=max(trl,blob)*0.55;' +
          'd=clamp(max(max(film,grm*0.85),max(rg2,tr2)),0.0,1.0);kc=grm*0.85>max(film,max(rg2,tr2))?vec3(0.32,0.29,0.25):film>max(rg2,tr2)?vec3(0.58,0.54,0.46):vec3(0.7,0.68,0.63);kr=0.45;';
      },
      /* Staub und Schuhspuren: Staub an den Wandkanten und als Film, Gehspuren (Schritt 34 cm, Sohlenprofil) nur am Boden;
         Runde 4: auch auf waagrechten Möbelflächen, Farbe aus der Grundhelligkeit (auf dunklem Parkett hell und grau) */
      staub: function (z) {
        /* Laufwege (rise.json → walk: [x0, z0, x1, z1]): Schuhabdrücke links/rechts im Schritt 34 cm entlang des Wegs, vom Eingang
           her dichter; ohne walk zwei Spuren entlang der Wischrichtung. entry: eingetragener Schmutz um die Tür, nach innen abnehmend */
        var walk = (z.walk || []).map(function (w, k) {
          var dx = w[2] - w[0], dz = w[3] - w[1], L = Math.hypot(dx, dz) || 1;
          return '{vec2 wa=' + gv([w[0], w[1]]) + ',wd=' + gv([dx / L, dz / L]) + ';vec2 wr=P.xz-wa;float ws=dot(wr,wd),wl=dot(wr,vec2(-wd.y,wd.x));' +
            'if(ws>0.0&&ws<' + gf(L) + '){float kz=floor(ws/0.34);float sd=mod(kz,2.0)<0.5?-1.0:1.0;' +
            'vec2 lc=vec2(wl-sd*0.11-(dh3(vec3(kz,' + gf(k) + ',9.0))-0.5)*0.05,fract(ws/0.34)*0.34-0.17);' +
            'float sole=smoothstep(1.0,0.82,length(lc*vec2(1.0/0.052,1.0/0.13)))*(0.55+0.45*step(0.5,fract(lc.y*55.0)));' +
            'pr=max(pr,sole*step(0.2,dh3(vec3(kz,' + gf(k) + ',11.0)))*(1.0-0.55*ws/' + gf(L) + '));}}';
        }).join('');
        var entry = z.entry ? 'du+=(1.0-smoothstep(0.25,1.6,length(P.xz-' + gv(z.entry) + ')))*0.5*fl0*(0.6+0.4*n1.r);' : '';
        return 'float fl0=1.0-smoothstep(0.03,0.08,q.y);float wk=(1.0-smoothstep(0.02,0.4,min(o.x,o.z)))*fl0;float du=((wk*0.75+0.2+0.2*(1.0-fl0))*(0.62+0.38*n1.g)+smoothstep(0.55,0.95,n2.b)*0.18)*smoothstep(0.55,0.9,N.y);' +
          entry + (walk ? 'float pr=0.0;' + walk + 'pr*=fl0;' : 'vec2 ax=abs(Cw.x)>0.5?vec2(q.z-ext.z*0.5,q.x):vec2(q.x-ext.x*0.5,q.z);float pr=0.0;' +
          'for(int tk=0;tk<2;tk++){float off=tk==0?-0.35:0.5;float kz=floor(ax.y/0.34+float(tk)*0.5);float sd=mod(kz,2.0)<0.5?-1.0:1.0;' +
          'vec2 lc=vec2(ax.x-off-sd*0.11-(dh3(vec3(kz,float(tk),9.0))-0.5)*0.05,fract(ax.y/0.34+float(tk)*0.5)*0.34-0.17);' +
          'float sole=smoothstep(1.0,0.82,length(lc*vec2(1.0/0.052,1.0/0.13)))*(0.55+0.45*step(0.5,fract(lc.y*55.0)));pr=max(pr,sole*step(0.25,dh3(vec3(kz,float(tk),11.0))));}pr*=fl0;') +

      /* Runde 4: Staub wirkt auf dunklem Parkett hell und grau, auf hellen Platten dunkler (Farbe aus der Grundhelligkeit vd.rgb) */
      'float al=smoothstep(0.12,0.42,dot(vd.rgb,vec3(0.3,0.59,0.11)));' +
      'd=clamp(max(du*mix(0.85,0.72,al),pr*(0.5+0.5*n2.g)*0.85),0.0,1.0);kc=pr>du?mix(vec3(0.34,0.32,0.29),vec3(0.13,0.12,0.11),al):mix(vec3(0.46,0.44,0.41),vec3(0.24,0.22,0.2),al);kr=0.3;' +
          '';
      },
      /* Fingerabdrücke und Schlieren auf Chromstahl/Glas (senkrechte Flächen): ovale Abdrücke mit Rillen in Griffhöhe, zur Mitte
         (Türspalt) dichter, dazu lange, schräge Wischschlieren. Matt und weniger metallisch – sichtbar als trüber Fleck im Reflex */
      schlieren: 'float hy=smoothstep(0.32,0.5,q.y)*(1.0-smoothstep(1.05,1.3,q.y));vec2 fg=wu*vec2(16.0,12.0)+sdw;vec2 fi=floor(fg),ff=fract(fg)-0.5;float fh=dh3(vec3(fi,21.0));' +
      'vec2 fo=(vec2(dh3(vec3(fi,22.0)),dh3(vec3(fi,23.0)))-0.5)*0.4;float fe=length((ff-fo)*vec2(1.0,0.75));float gap=1.0-smoothstep(0.02,0.16,abs(q.x-ext.x*0.5));' +
      'float fp=step(1.0-hy*(0.25+0.35*gap),fh)*(1.0-smoothstep(0.13,0.23,fe))*(0.75+0.25*sin(fe*95.0+fh*6.0));' +
      'float sl=dot(wu,vec2(0.894,0.447)),sa=dot(wu,vec2(-0.447,0.894));float big=smoothstep(0.45,0.78,dzn(su*0.6+0.17).g);' +
      'float st=smoothstep(0.66,0.88,dzn(vec2(sl*0.22,sa*3.0)+sdw).r)*big*(0.08+0.55*hy);' +
      'd=clamp(max(fp*0.6,st*0.7),0.0,0.75);kc=vec3(0.44,0.44,0.43);kr=0.5;km=0.65;' +
        '',
      /* Laub, Moos und Schmutzfilm – Runde 4: zwei Blattgrössen (≈ 6 und 3 cm) gehäuft in Wolken und zu den Rändern hin, gedämpfte
         Brauntöne, spitz zulaufende Blattform; grünlich-grauer Film in Wolken, Moos an den Rändern und in den Fugen */
      laub: 'float ed=smoothstep(0.5,0.85,abs(q.x-ext.x*0.5)/(ext.x*0.5));float cw=smoothstep(0.3,0.78,n1.r)*0.7+ed*0.45;float lf2=0.0;vec3 lcol=vec3(0.0);' +
      'for(int ly=0;ly<2;ly++){float sc=ly==0?3.2:6.5;vec2 lg=P.xz*sc+sdw+float(ly)*7.1;vec2 li=floor(lg),lf=fract(lg)-0.5;float lh=dh3(vec3(li,2.0+float(ly)));float lr=dh3(vec3(li,3.0+float(ly)))*6.283;' +
      'lf+=(vec2(dh3(vec3(li,12.0)),dh3(vec3(li,13.0)))-0.5)*0.36;vec2 lr2=vec2(cos(lr)*lf.x-sin(lr)*lf.y,sin(lr)*lf.x+cos(lr)*lf.y);' +
      'float sh=length(lr2*vec2(1.0,2.1))+abs(lr2.x)*0.35;float on=step(1.0-cw*0.75,lh)*smoothstep(0.31,0.2,sh);' +
      'if(on>lf2){lf2=on;float tn=dh3(vec3(li,4.0+float(ly)));lcol=tn<0.45?mix(vec3(0.13,0.065,0.025),vec3(0.24,0.12,0.04),tn/0.45):mix(vec3(0.3,0.16,0.05),vec3(0.46,0.3,0.08),(tn-0.45)/0.55);}}' +
      'float fl=smoothstep(0.42,0.8,dzn(su*0.35).r)*0.36;float ms=max(ed,gr*4.0)*smoothstep(0.42,0.7,n2.g);d=clamp(max(max(lf2,ms*0.85),fl),0.0,1.0);' +
      'kc=lf2>max(ms,fl)?lcol:ms>fl?vec3(0.1,0.17,0.045):vec3(0.11,0.115,0.08);kr=0.25;' +
        ''
    };
    /* Sichtweite je Zone: Feinheiten sind darüber hinaus nicht mehr erkennbar; der Shader blendet zwischen 75 % und 100 % weich aus,
       drawSet schaltet jenseits davon auf das Programm ohne Schmutzschicht (kein sichtbarer Wechsel) */
    function dzR(z) { return z.range || (z.type === 'laub' ? 30 : z.type === 'staub' ? 9 : z.type === 'schlieren' ? 6 : 4); }
    /* Entstehungsorte einer Zone (rise.json → focus): fo = stärkster Einfluss 0…1; ohne Angabe gleichmässig mittel */
    function dzFoci(z) {
      if (!z.focus || !z.focus.length) return 'float fo=0.6;';
      return 'float fo=0.0;' + z.focus.map(function (f) { var c = gv(f.slice(0, 3)); return '{vec3 fd=P-' + c + ';fo=max(fo,' + gf(f[4]) + '*exp(-dot(fd,fd)/' + gf(f[3] * f[3]) + '));}'; }).join('');
    }
    function gf(v) { var t = (+v).toFixed(4); return t.indexOf('.') < 0 ? t + '.0' : t; }
    function gv(a) { return 'vec' + a.length + '(' + a.map(gf).join(',') + ')'; }
    /* Wischweg: entlang der Wischrichtung (Front quer über die Zone) oder – mit wipeTo – vom Rand zu einem Ort hin (Becken: zum Ablauf),
       mit leicht welliger Front wie beim Auswischen; der Zustand hängt weiter nur vom Fortschritt ab */
    function dzSv(z) {
      if (!z.wipeTo) return 'float sv=(dot(q,Cw.xyz)-mn)/max(rg,0.001)+(n1.g-0.5)*0.16;';
      var R = 0; for (var c = 0; c < 8; c++) R = Math.max(R, Math.hypot(z.box[c & 1][0] - z.wipeTo[0], z.box[(c >> 1) & 1][1] - z.wipeTo[1], z.box[(c >> 2) & 1][2] - z.wipeTo[2]));
      return 'vec3 wv=P-' + gv(z.wipeTo) + ';float sv=1.0-clamp(length(wv)/' + gf(R) + ',0.0,1.0)+(n1.g-0.5)*0.16+0.035*sin((wv.x*1.7+wv.z)*24.0+sdw);';
    }
    function dirtSrc(zones, mask) {
      var s = 'vec3 dCol=vec3(0.0);float dAmt=0.0,dR=0.0,dWet=0.0,dMt=0.0,dWd=0.0;vec2 wu=abs(N.y)>0.5?P.xz:(abs(N.x)>0.5?P.zy:P.xy);';
      zones.forEach(function (z, i) {
        if (!(mask & (1 << i))) return;
        /* Nasskante je Material: Böden (Staub, Laub) nach dem Wischen deutlich dunkler und breit nass, Keramik und Chrom vor allem
           glänzender und nur leicht dunkler, der Film trocknet schmal hinter dem Tuch [Abdunklung, Breite hinter der Front] */
        var wk = z.type === 'wasser' || z.type === 'kalk' ? [0.07, 0.06] : z.type === 'schlieren' ? [0.12, 0.08] : [0.22, 0.16];
        var mats = z.mat.filter(function (m) { return m >= 0; }).map(function (m) { return 'abs(vd.a-' + gf(m) + ')<0.5'; }).join('||') || 'true';
        var ext = [0, 1, 2].map(function (k) { return z.box[1][k] - z.box[0][k]; });
        s += '{float bw=dzv[' + i + '];vec3 q=P-' + gv(z.box[0]) + ',ext=' + gv(ext) + ',o=min(q,ext-q);float inb=smoothstep(-0.004,0.012,min(min(o.x,o.y),o.z))*(1.0-smoothstep(' + gf(dzR(z) * 0.75) + ',' + gf(dzR(z)) + ',dist));' +
          'if(bw<0.999&&inb>0.0&&(' + mats + ')){vec4 Cw=' + gv(z.dir.concat([z.edge])) + ';float sdw=' + gf(z.seed) + ';' +
          'float mn=min(0.0,Cw.x*ext.x)+min(0.0,Cw.y*ext.y)+min(0.0,Cw.z*ext.z),rg=abs(Cw.x*ext.x)+abs(Cw.y*ext.y)+abs(Cw.z*ext.z);' +
          'vec2 su=wu+sdw*0.37;vec4 n1=dzn(su*1.6),n2=dzn(su*7.0+0.31);' +
          dzSv(z) +
          'float fr=bw*(1.0+2.0*Cw.w+0.18)-Cw.w-0.09;float cl=1.0-smoothstep(fr-Cw.w,fr,sv);' +
          'float act=step(0.001,bw)*(1.0-smoothstep(0.9,1.0,bw));float wt=max(exp(-pow((sv-fr)/(Cw.w*1.3),2.0)),cl*exp(-max(fr-sv,0.0)/' + gf(wk[1]) + ')*0.65)*act;' +
          'float d=0.0;vec3 kc=vec3(0.0);float kr=0.0,km=0.0;' + (typeof DZTYPE[z.type] === 'function' ? DZTYPE[z.type](z) : DZTYPE[z.type]) +
          'd*=' + gf(z.strength) + '*inb*(1.0-cl);dCol+=kc*d;dAmt+=d;dR+=kr*d;dMt+=km*d;dWet=max(dWet,wt*inb);dWd=max(dWd,wt*inb*' + gf(wk[0]) + ');}}';
      });
      return s + 'if(dAmt>0.0001){vec3 Lr=vd.rgb/max(va,vec3(0.03));base=mix(base,(dCol/dAmt)*Lr*fac,clamp(dAmt,0.0,0.92));}base*=1.0-dWd;';
    }
    /* kachelbare Rauschtextur 128² für die Schmutzschicht (eigene Erzeugung, fester Startwert): Wertrauschen mit 8/16/32 Zellen
       je Kachel in R/G/B, weisses Rauschen in A. Ohne Mipmaps (Zugriffe stehen in einer Schleife, keine Ableitungen nötig). */
    function mkNoise() {
      var N = 128, px = new Uint8Array(N * N * 4), seed = 1234567;
      function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
      [8, 16, 32].forEach(function (cells, ch) {
        var g = []; for (var k = 0; k < cells * cells; k++) g.push(rnd());
        for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
          var fx = x / N * cells, fy = y / N * cells, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy;
          tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty);
          var a = g[(iy % cells) * cells + ix % cells], b = g[(iy % cells) * cells + (ix + 1) % cells], c = g[((iy + 1) % cells) * cells + ix % cells], d = g[((iy + 1) % cells) * cells + (ix + 1) % cells];
          px[(y * N + x) * 4 + ch] = Math.round(255 * ((a * (1 - tx) + b * tx) * (1 - ty) + (c * (1 - tx) + d * tx) * ty));
        }
      });
      for (var i = 0; i < N * N; i++) px[i * 4 + 3] = Math.round(255 * rnd());
      var t = gl.createTexture(); textures.push(t); gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, px);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
      gl.activeTexture(gl.TEXTURE0); return t;
    }
    function FSM(der, lite, dirt) {
      return PH(der) + 'varying vec4 vd;varying vec4 vs;varying vec4 vu;varying vec4 vq;varying vec4 vp;varying vec4 vn;varying vec4 vl;varying vec3 va;' + (lite ? 'varying vec4 vf;' : '') +
        'uniform sampler2D t1;uniform sampler2D t2;uniform sampler2D lut;uniform samplerCube pr;uniform sampler2D mr;' +
        'uniform float sw;uniform float expo;uniform vec3 eye;uniform vec4 clip;uniform float mode;uniform float hasPr;uniform vec3 prC;uniform vec3 prA;uniform vec3 prB;uniform vec4 mrv;' + skyf('day') + TMF + (dirt ? DIRTF : '') +
        'void main(){if(dot(vec4(vp.xyz,1.0),clip)<0.0)discard;' +
        'vec4 a=texture2D(t1,vu.xy),b=texture2D(t2,vu.xy);vec4 c4=vec4(vu.z);vec4 m1=1.0-step(0.5,abs(c4-vec4(0.0,1.0,2.0,3.0))),m2=1.0-step(0.5,abs(c4-vec4(4.0,5.0,6.0,7.0)));' +
        'float tv=dot(a,m1)+dot(b,m2)+0.5*(1.0-dot(m1+m2,vec4(1.0)));float fac=1.0+(tv*2.0-1.0)*vu.w;' +
        /* Fugen ohne Verzweigung (Ableitungen bleiben in gleichförmigem Kontrollfluss): Platten 2D in Metern, Putz und
           Lamellen 1D (vq.x = 2e4 bei Rasterweite 4e4 → keine senkrechten Fugen, im mediump-Bereich) */
        'float t2=step(vq.z,-0.0001);vec2 ts=mix(vec2(4e4,1.0),vec2(0.6,abs(vu.z-6.0)<0.5?0.6:0.3),t2);vec2 tq=vq.xy/ts,gq=fract(tq),dq=min(gq,1.0-gq)*ts;float dj=min(dq.x,dq.y);' +
        (der ? 'float fj=max(fwidth(vq.x),fwidth(vq.y))+0.00001,aj=fj*0.75;' : 'float fj=0.0,aj=mix(0.004,0.0012,t2);') +
        'float gr=(1.0-smoothstep(vq.w*0.5-aj,vq.w*0.5+aj,dj))*abs(vq.z)' + (der ? '*mix(clamp(vq.w/(fj*1.5),0.0,1.0),mix(0.35,1.0,clamp(vq.w/(fj*1.5),0.0,1.0)),t2)' : '') + ';' +
        'vec2 ti=floor(tq);fac*=1.0+(fract((ti.x*0.618034+ti.y*0.414214)*7.31)-0.5)*0.03*t2;' +
        /* Überarbeitung 2: Rasen mit dezenten Mähstreifen (Bahnen 0,6 m parallel zum Gartenweg, ±6 %) – gepflegter Rasen statt einheitlicher
           Fläche; ab 25 m ausgeblendet (sonst schmaler als ein Bildpunkt: Moiré) */
        'fac*=1.0+0.06*(1.0-step(0.5,abs(vu.z-2.0)))*(smoothstep(-0.25,0.25,sin(vp.x*5.236))*2.0-1.0)*step(0.5,vp.w)*(1.0-smoothstep(25.0,55.0,length(vp.xyz-eye)));' +
        'vec4 mp=texture2D(lut,vec2((vd.a+0.5)/32.0,0.5));' +
        'vec3 P=vp.xyz,V=normalize(eye-P),N=normalize(vn.xyz);if(dot(N,V)<0.0)N=-N;float dist=length(eye-P);' +
        (der ? 'float bh=((tv-0.5)*mp.a*0.004-gr*0.0012)*(1.0-smoothstep(2.5,8.0,dist));vec3 dpx=dFdx(P),dpy=dFdy(P);float hx=dFdx(bh),hy=dFdy(bh);vec3 r1=cross(dpy,N),r2=cross(N,dpx);float det=dot(dpx,r1);' +
          'vec3 Nb=abs(det)>1e-12?normalize(abs(det)*N-sign(det)*(hx*r1+hy*r2)):N;' : 'vec3 Nb=N;') +
        'vec3 Ld,Lc;float ar;if(vp.w<0.5){vec3 l=vl.xyz-P;float d=max(length(l),0.001);Ld=l/d;float q=clamp(1.0-d/max(vn.w,0.01),0.0,1.0);Lc=((P.x>3.0&&P.x<5.45&&P.z>-1.0&&P.z<2.4)?vec3(1.0,0.9,0.8):vec3(1.0,0.74,0.5))*vl.w*q*q;ar=0.05/(d+0.25);}' +
        'else{Ld=normalize(mix(vec3(-0.857,0.302,0.423),vec3(0.35,0.85,0.4),day));Lc=mix(vec3(0.42,0.24,0.12),vec3(0.3,0.31,0.33)*clamp(vl.w,0.0,1.0),day);ar=mix(0.45,0.9,day);}' +
        'float ndl0=max(dot(N,Ld),0.0),ndl=max(dot(Nb,Ld),0.0);float bs=clamp((ndl+0.3)/(ndl0+0.3),0.75,1.25);' +
        'vec3 base=vd.rgb*fac*(1.0-gr)*bs;' + (dirt ? dirtSrc(DZ, dirt) : DIRT0) + 'vec3 col=base;' +
        /* sehr raue, nichtmetallische Flächen (Putz, Anstrich, Rasen, Textil: Rauheit > 0,76) haben keinen sichtbaren Glanz – Rechnung entfällt */
        'if(abs(mode-1.0)>0.5&&(mp.g>0.004||dWet>0.05)&&(mp.r<0.76||mp.b>0.5||dWet>0.05)){float r=clamp(max(mp.r,0.05)+dR-dWet*0.45,0.05,1.0),mt=mp.b*(1.0-clamp(dMt,0.0,1.0)),al=r*r,a2=clamp(al+ar,0.0,1.0);vec3 F0=mix(vec3(max(mp.g,0.02*dWet)),clamp(va,0.0,1.0),mt);' +
        'vec3 H=normalize(Ld+V);float nh=max(dot(Nb,H),0.0),nv=max(dot(Nb,V),0.001);float sp=2.0/max(a2*a2,0.0004)-2.0;float D=min((sp+8.0)*0.0398*pow(nh,sp),40.0);' +
        /* Metall: F0 = Grundfarbe (unbeleuchtet, linear) – Chrom neutral, Aluminium matter, keine Lichtfarbe im Reflex */
        'vec3 Fs=F0+(1.0-F0)*pow(1.0-max(dot(H,V),0.0),5.0);vec3 tint=vec3(1.0);' +
        'vec3 spec=Lc*D*Fs*ndl*tint*(1.0-clamp(dAmt,0.0,1.0)*0.8);vec3 R=reflect(-V,Nb);vec3 env;' +
        (lite ? '' : 'if(hasPr>0.5&&vp.w<0.5){vec3 f1=(prB-P)/R,f2=(prA-P)/R,ff=max(f1,f2);float t=min(min(ff.x,ff.y),ff.z);vec3 e=textureCube(pr,P+R*t-prC,r*7.0).rgb;env=e*e*1.25;}else ') +
        'if(vp.w<0.5)env=vec3(0.18,0.15,0.12);else env=sky(R)*(0.55+0.45*smoothstep(-0.25,0.05,R.y));' +
        'vec3 Fe=F0+(1.0-F0)*pow(1.0-nv,5.0)*(1.0-r)*(1.0-r);' +
        'col=base*(1.0-mt*0.88)*(1.0-Fe*(1.0-mt))+env*Fe*tint+spec;}' +
        'if(mrv.z>0.5&&abs(vd.a-14.0)<0.5){vec3 mc=texture2D(mr,gl_FragCoord.xy*mrv.xy).rgb;float nv2=max(dot(N,V),0.0);gl_FragColor=vec4(mc*(0.9+0.06*(1.0-nv2))+vec3(0.006,0.007,0.008),1.0);return;}' +
        'col+=vs.rgb+vec3(0.95,0.85,0.70)*exp(-pow((P.x*0.55+P.y-sw)/0.85,2.0))*0.14*vp.w;' +
        'if(vp.w>0.5)col+=vec3(0.55,0.3,0.14)*pow(1.0-max(dot(N,V),0.0),4.0)*0.05*max(dot(N,vec3(-0.857,0.1,0.423)),0.0)*(1.0-day);' +
        'if(mode>0.5&&mode<1.5){gl_FragColor=vec4(sqrt(clamp(col*0.8,0.0,1.0)),1.0);return;}' +
        /* Luftperspektive je Pixel (vorher je Eckpunkt: auf den 350-m-Bodenflächen falsch interpoliert → sichtbare Horizontkante) */
        /* nur rechnen, wo Dunst überhaupt sichtbar ist (innen und im Nahbereich entfällt der Himmelsaufruf) */
        (lite ? 'col=mix(col,vf.rgb,vf.a);gl_FragColor=vec4(tm(col*expo),1.0);}' :
        'vec3 fv=P-eye;float fdi=max(length(fv),0.001);float f=clamp(1.0-exp(-pow(fdi/mix(220.0,520.0,day),2.0)),0.0,1.0),g=0.0,rr=0.0;' +
        'if(P.y<0.25){rr=length(P.xz-vec2(-1.0,5.0));g=smoothstep(40.0,120.0,rr);}float fa=max(f,g);' +
        'if(fa>0.002){vec3 fd=fv/fdi;vec3 fc=sky(vec3(fd.x,max(fd.y,0.0)*0.2,fd.z));vec3 land=mix(fc*0.36,fc*0.58,smoothstep(140.0,430.0,rr));fc=mix(fc,land,g);col=mix(col,fc,fa);}' +
        'gl_FragColor=vec4(tm(col*expo),1.0);}');
    }
    /* Himmel: Verlauf der blauen Stunde + feine, flache Wolkenschleier (nur nahe am Horizont) */
    var VSS = 'attribute vec3 p;uniform mat4 m;varying vec3 vp;void main(){vp=p;gl_Position=m*vec4(p,1.0);}';
    var FSS = PH(false) + 'varying vec3 vp;uniform vec3 eye;uniform float expo;' + skyf('day') + TMF +
      'float hs(vec2 q){vec3 p3=fract(vec3(q.xyx)*0.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}' +
      'float vn(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.0-2.0*f);return mix(mix(hs(i),hs(i+vec2(1.0,0.0)),f.x),mix(hs(i+vec2(0.0,1.0)),hs(i+vec2(1.0,1.0)),f.x),f.y);}' +
      'void main(){vec3 d=normalize(vp-eye);vec3 c=sky(d);vec2 hq=normalize(d.xz+vec2(0.0001));float hh=0.004+0.016*(vn(hq*3.0+1.7)*0.65+vn(hq*9.0+4.2)*0.35);float hm=1.0-smoothstep(hh-0.0012,hh+0.0012,d.y);' +
      'if(d.y>0.015){vec2 q=d.xz/(d.y+0.08)*vec2(1.3,3.6);float cl=vn(q)*0.6+vn(q*2.3+3.1)*0.3+vn(q*5.3+7.7)*0.1;' +
      'cl=smoothstep(0.52,0.86,cl)*(1.0-smoothstep(0.22,0.65,d.y))*smoothstep(0.015,0.07,d.y);float g=pow(max(dot(normalize(d.xz),vec2(-0.896,0.443)),0.0),2.0);' +
      'c=mix(c,c*0.75+vec3(0.006,0.0035,0.004)+vec3(0.03,0.01,0.002)*g,cl*0.5);}c=mix(c,hil(d)*(0.92+0.08*smoothstep(hh-0.015,hh,d.y)),hm);gl_FragColor=vec4(tm(c*expo),1.0);}';
    /* Konturlinien: nur noch für die Scan-Kante beim Start und die Sanitär-Hervorhebung (keine Dauerlinien) */
    var VSL = 'attribute vec3 p;attribute float wt;uniform mat4 m;uniform mat4 mdl;uniform vec3 ev;varying float vw;varying vec3 vp;void main(){vec4 wp=mdl*vec4(p,1.0);vw=wt;vp=wp.xyz;vec3 d=ev-wp.xyz;float l=length(d);wp.xyz+=d/max(l,0.001)*min(0.012+l*0.0015,0.25);gl_Position=m*wp;}';
    var FSL = 'precision mediump float;varying float vw;varying vec3 vp;uniform vec3 eye;uniform float sw;uniform float hi;uniform float lb;void main(){float a;vec3 c=vec3(0.93,0.84,0.70);if(vw<0.0){a=hi;c=vec3(1.0,0.88,0.66);}else{float s=exp(-pow((vp.x*0.55+vp.y-sw)/0.7,2.0));a=vw*lb+s*vw*1.15;}a*=1.0-clamp(pow(distance(vp,eye)/150.0,2.0),0.0,1.0);gl_FragColor=vec4(c*a,a);}';
    /* Fenster mit Raumtiefe (Interior Mapping) – Raumfarben linear gerechnet; Mehrfachverglasung spiegelt stärker (F0 ≈ 0,1) */
    var VSG = 'attribute vec3 p;attribute vec3 n;attribute vec4 wc;attribute vec4 ws;uniform mat4 m;uniform vec3 eye;varying vec3 vo;varying vec3 vv;varying vec4 vw;varying vec4 vr;varying vec4 vf;' + skyf('dayv') +
      'void main(){gl_Position=m*vec4(p,1.0);vec3 R=normalize(cross(vec3(0.0,1.0,0.0),n));vec3 d=p-wc.xyz;vo=vec3(dot(d,R),d.y,wc.w);' +
      'vec3 v=p-eye;vv=vec3(dot(v,R),v.y,dot(v,n));vw=ws;float dist=max(length(v),0.001);vec3 fd=v/dist;' +
      'float cs=max(dot(-fd,n),0.0);vec3 rf=reflect(fd,n);vr=vec4(mix(vec3(0.05,0.055,0.07),sky(rf),smoothstep(-0.12,0.08,rf.y)),0.1+0.9*pow(1.0-cs,5.0));' + FOGV + 'vf=vec4(fc,f);}';
    var FSG = PH(false) + 'varying vec3 vo;varying vec3 vv;varying vec4 vw;varying vec4 vr;varying vec4 vf;uniform float expo;uniform float day;' + TMF +
      'float h1(float s){return fract(sin(s*78.233)*43758.5453);}' +
      'void main(){float sd=floor(vo.z+0.5),hw=vw.x,yb=vw.y,lit=vw.z*(1.0-day*0.9),cu=vw.w;' +
      'float rw=2.8+1.6*h1(sd),rd=3.0+1.8*h1(sd+3.1),rh=2.55,ox=(h1(sd+5.7)-0.5)*0.8;' +
      'vec3 o=vec3(vo.x-ox,vo.y+yb,0.0);vec3 d=normalize(vv);d.z=min(d.z,-0.03);d.x=abs(d.x)<0.0001?0.0001:d.x;d.y=abs(d.y)<0.0001?0.0001:d.y;' +
      'float tx=((d.x>0.0?rw*0.5:-rw*0.5)-o.x)/d.x,ty=((d.y>0.0?rh:0.0)-o.y)/d.y,tz=(-rd-o.z)/d.z;float t=min(tx,min(ty,tz));vec3 h=o+d*t;' +
      'vec3 wall=mix(vec3(0.84,0.8,0.74),vec3(0.74,0.73,0.7),h1(sd+1.3));if(h1(sd+14.0)>0.82)wall=vec3(0.62,0.66,0.66);vec3 col=wall;' +
      'if(t==tz){float fx=(h1(sd+7.7)-0.5)*rw*0.45,fw=0.45+0.55*h1(sd+8.8),fh=0.42+0.5*h1(sd+9.9);' +
      'if(abs(h.x-fx)<fw&&h.y<fh)col=mix(vec3(0.24,0.21,0.19),vec3(0.56,0.47,0.38),h1(sd+2.2));' +
      'else if(h1(sd+4.4)>0.45&&abs(h.x-fx)<0.32&&abs(h.y-1.55)<0.22)col=mix(vec3(0.32,0.36,0.4),vec3(0.62,0.5,0.38),h1(sd+15.0));}' +
      'else if(t==ty){col=d.y>0.0?vec3(0.9,0.88,0.85):mix(vec3(0.46,0.34,0.23),vec3(0.6,0.58,0.55),h1(sd+6.6));}' +
      'else{col=wall*0.94;float sx=-h.z/rd;if(h1(sd+16.0)>0.5&&sx>0.35&&sx<0.75&&h.y<1.9)col=mix(vec3(0.3,0.26,0.22),vec3(0.66,0.6,0.52),h1(sd+17.0));}' +
      /* Zimmerpflanze auf der inneren Fensterbank (Silhouette in 22 cm Tiefe, nur bei einem Teil der Fenster) */
      'if(h1(sd+23.0)>0.62){float t2=(-0.22-o.z)/d.z;if(t2>0.0&&t2<t){vec3 q2=o+d*t2;float px=(h1(sd+24.0)-0.5)*hw*1.1,dx=q2.x-px,dy=q2.y-0.87;' +
      'vec2 e=vec2(dx/0.16,(dy-0.3)/0.2);float an=atan(e.y,e.x);' +
      'if(abs(dx)<0.065&&dy>0.0&&dy<0.12)col=vec3(0.36,0.27,0.22);else if(dy>0.1&&length(e)<0.82+0.2*sin(an*5.0+sd)+0.07*sin(an*11.0))col=vec3(0.16,0.24,0.12);}}' +
      'col*=col;vec3 L=vec3((h1(sd+11.0)-0.5)*rw*0.5,rh-0.35,-rd*(0.35+0.35*h1(sd+12.0)));float dl=length(h-L);' +
      /* Lichtfarbe: meist warm, bei einem Teil neutralweiss (LED) – ruhig, ohne Wechsel */
      'vec3 warm=h1(sd+21.0)>0.72?vec3(1.0,0.84,0.68):mix(vec3(1.0,0.58,0.25),vec3(1.0,0.76,0.49),h1(sd+13.0));' +
      'float lt2=max(lit,0.06+0.1*h1(sd+19.0));vec3 li=warm*lt2*(0.3+0.9/(0.45+dl*dl*0.28))+vec3(0.03,0.036,0.05)*(1.0-0.5*lit);' +
      'col*=li*(1.0-0.25*clamp(-h.z/rd,0.0,1.0));' +
      'if(cu>0.0){float cv=smoothstep(1.0-cu,1.0-cu+0.04,abs(vo.x)/hw);float fo=0.95+0.05*sin(vo.x*22.0);col=mix(col,vec3(0.86,0.76,0.6)*(0.012+lit*0.42)*fo,cv*0.86);}' +
      'col=col*0.85*(1.0-vr.a)+vr.rgb*vr.a;col=mix(col,vf.rgb,vf.a);gl_FragColor=vec4(tm(col*expo),1.0);}';
    /* Laubkarten: Alpha-zu-Abdeckung bei Kantenglättung (ruhige Blattkanten), sonst Alpha-Test. Wind: Spitzen stärker als Fuss */
    var VSF = 'attribute vec3 p;attribute vec2 uv;attribute vec3 c;attribute vec2 wv;attribute vec3 lt;uniform mat4 m;uniform vec3 eye;uniform float tw;uniform float wa;varying vec2 vu;varying vec3 vd;varying vec4 vf;' + skyf('dayv') +
      'void main(){vec3 q=p;float h=wv.x*wv.x;float s=sin(tw*1.3+wv.y)*0.62+sin(tw*2.17+wv.y*1.71)*0.38;q.x+=s*h*wa*0.032;q.z+=(sin(tw*1.07+wv.y*0.8)*0.6+0.4*s)*h*wa*0.02;q.y-=abs(s)*h*wa*0.006;' +
      'gl_Position=m*vec4(q,1.0);vu=uv;vd=c*lt;vec3 v=q-eye;float dist=max(length(v),0.001);vec3 fd=v/dist;' + FOGV + 'vf=vec4(fc,f);}';
    function FSF(der, a2c) {
      return PH(der) + 'varying vec2 vu;varying vec3 vd;varying vec4 vf;uniform sampler2D tl;uniform float expo;' + TMF +
        'void main(){vec4 t=texture2D(tl,vu);float a=t.a;' + (der ? 'vec2 dx=dFdx(vu*1024.0),dy=dFdy(vu*1024.0);a*=1.0+max(0.5*log2(max(dot(dx,dx),dot(dy,dy))),0.0)*0.22;' : '') +
        (a2c ? 'if(a<0.12)discard;a=clamp((a-0.32)/0.36,0.0,1.0);' : 'if(a<0.5)discard;a=1.0;') +
        'vec3 col=t.rgb*t.rgb*vd*2.6;col=mix(col,vf.rgb,vf.a);gl_FragColor=vec4(tm(col*expo),a);}';
    }
    /* Lichthöfe: kleine, weiche Billboards an Leuchten (additiv, verdeckt durch Geometrie, nah ausgeblendet) */
    var VSH = 'attribute vec3 p;attribute vec3 q;attribute vec3 c;uniform mat4 m;uniform vec3 eye;uniform vec3 cx;uniform vec3 cy;varying vec2 vq;varying vec3 vc;' +
      'void main(){vec3 d=eye-p;float l=max(length(d),0.001);vec3 w=p+d/l*min(0.2,l*0.4)+(cx*q.x+cy*q.y)*q.z;gl_Position=m*vec4(w,1.0);vq=q.xy;vc=c*smoothstep(0.4,1.6,l)*(1.0-smoothstep(60.0,140.0,l));}';
    var FSH = 'precision mediump float;varying vec2 vq;varying vec3 vc;uniform float expo;void main(){float r=dot(vq,vq);float g=(exp(-r*6.0)*0.55+exp(-r*26.0)*0.45)*(1.0-smoothstep(0.7,1.0,r));gl_FragColor=vec4(vc*g*expo,0.0);}';
    /* echtes Glas pro Pixel: Durchsicht + Fresnel-Spiegelung aus derselben Raumaufnahme wie die Materialien (innen)
       bzw. dem Himmel (aussen) – Spiegelung und Durchsicht passen so zusammen */
    var VST = 'attribute vec3 p;attribute vec3 n;uniform mat4 m;uniform mat4 mdl;uniform vec3 eye;varying vec3 vw;varying vec3 vnn;varying vec4 vf;' + skyf('dayv') +
      'void main(){vec4 wp=mdl*vec4(p,1.0);vw=wp.xyz;vnn=normalize(mat3(mdl)*n);gl_Position=m*wp;vec3 v=wp.xyz-eye;float dist=max(length(v),0.001);vec3 fd=v/dist;' + FOGV + 'vf=vec4(fc,f);}';
    var FST = PH(false) + 'varying vec3 vw;varying vec3 vnn;varying vec4 vf;uniform vec3 eye;uniform float expo;uniform samplerCube pr;uniform float hasPr;uniform vec3 prC;uniform vec3 prA;uniform vec3 prB;' + skyf('day') + TMF +
      'void main(){vec3 V=normalize(eye-vw),N=normalize(vnn);if(dot(N,V)<0.0)N=-N;float nv=max(dot(N,V),0.0);float fr=0.08+0.92*pow(1.0-nv,5.0);vec3 R=reflect(-V,N);vec3 env;' +
      'bool ins=vw.y>0.45&&vw.y<3.2&&vw.x>-3.1&&vw.x<8.7&&vw.z>-1.1&&vw.z<5.2&&eye.z<5.3;' +
      'if(ins&&hasPr>0.5){vec3 f1=(prB-vw)/R,f2=(prA-vw)/R,ff=max(f1,f2);float t=min(min(ff.x,ff.y),ff.z);vec3 e=textureCube(pr,vw+R*t-prC,0.5).rgb;env=e*e*1.25;}else env=sky(R)*(0.5+0.5*smoothstep(-0.2,0.05,R.y));' +
      'env=mix(env,vf.rgb,vf.a);gl_FragColor=vec4(tm(env*fr*expo),fr*0.92+0.03);}';
    var shaders = [], buffers = [], textures = [];
    function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); shaders.push(o); return o; }
    function prog(v, f) { var q = gl.createProgram(); gl.attachShader(q, sh(gl.VERTEX_SHADER, v)); gl.attachShader(q, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(q); if (!gl.getProgramParameter(q, gl.LINK_STATUS)) throw new Error('link: ' + gl.getProgramInfoLog(q)); q.u = {}; progs.push(q); return q; }
    var progs = [];
    function U(q, n) { return q.u[n] || (q.u[n] = gl.getUniformLocation(q, n)); }
    function vbo(arr) { var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, arr instanceof Float32Array ? arr : new Float32Array(arr), gl.STATIC_DRAW); buffers.push(b); return b; }
    /* Attribute: nur die vom aktuellen Programm genutzten Slots aktiv lassen (Programmwechsel) */
    function attr(q, name, b, size) { var k = q.a || (q.a = {}); var l = name in k ? k[name] : (k[name] = gl.getAttribLocation(q, name)); if (l < 0) return; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, 0, 0); }
    /* MAX_VERTEX_ATTRIBS nur einmal abfragen: getParameter ist ein synchroner GPU-Aufruf und würde jedes Bild ausbremsen */
    var NATTR = 8;
    function disableAttrs() { for (var i = 0; i < NATTR; i++) gl.disableVertexAttribArray(i); }
    /* V17: statische Sätze räumlich in Blöcke ordnen (Dreiecke nach Schwerpunkt in Würfel der Kantenlänge cs); beim Zeichnen
       werden nur Blöcke im Sichtkegel gezeichnet (Begrenzungsquader gegen die 6 Ebenen der Kameramatrix). Nur die GPU-Kopie
       wird umsortiert – Lichtdaten, Prüfsumme und Prüfhilfen (rayY, checkFrustum) arbeiten weiter auf den Originaldaten. */
    function chunkify(Sx, cs) {
      var flat = cs > 10; /* grosse Zellen (Umgebung): nur nach x/z teilen, jenseits von 90 m acht Sektoren */
      var P = Sx.P, nt = P.length / 9, map = {}, keys = [], t, v, a;
      for (t = 0; t < nt; t++) { var o = t * 9, gx = (P[o] + P[o + 3] + P[o + 6]) / 3, gz = (P[o + 2] + P[o + 5] + P[o + 8]) / 3, k = flat && Math.max(Math.abs(gx), Math.abs(gz)) > 90 ? 'f' + Math.floor((Math.atan2(gz, gx) + Math.PI) / (Math.PI / 4)) : Math.floor(gx / cs) + ',' + (flat ? 0 : Math.floor((P[o + 1] + P[o + 4] + P[o + 7]) / 3 / cs)) + ',' + Math.floor(gz / cs);
        if (!map[k]) { map[k] = []; keys.push(k); } map[k].push(t); }
      var order = new Int32Array(nt), n = 0, ranges = [];
      keys.forEach(function (k) { var L = map[k], s0 = n * 3, mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
        L.forEach(function (tt) { order[n++] = tt; for (v = 0; v < 3; v++) for (a = 0; a < 3; a++) { var x = P[(tt * 3 + v) * 3 + a]; if (x < mn[a]) mn[a] = x; if (x > mx[a]) mx[a] = x; } });
        ranges.push({ s: s0, n: L.length * 3, mn: mn, mx: mx }); });
      function perm(arr, w) { var out = new Float32Array(arr.length); for (var i = 0; i < nt; i++) { var src = order[i] * 3 * w, dst = i * 3 * w; for (var j = 0; j < 3 * w; j++) out[dst + j] = arr[src + j]; } return out; }
      return { perm: perm, ranges: ranges };
    }
    function frustumOf(M) { var pl = []; [[3, 0, 1], [3, 0, -1], [3, 1, 1], [3, 1, -1], [3, 2, 1], [3, 2, -1]].forEach(function (q) { pl.push([M[q[0]] + q[2] * M[q[1]], M[4 + q[0]] + q[2] * M[4 + q[1]], M[8 + q[0]] + q[2] * M[8 + q[1]], M[12 + q[0]] + q[2] * M[12 + q[1]]]); }); return pl; }
    function boxIn(F, mn, mx) { for (var i = 0; i < 6; i++) { var p = F[i]; if (p[0] * (p[0] > 0 ? mx[0] : mn[0]) + p[1] * (p[1] > 0 ? mx[1] : mn[1]) + p[2] * (p[2] > 0 ? mx[2] : mn[2]) + p[3] < 0) return false; } return true; }
    var cullStats = { drawn: 0, total: 0 };
    function upload(Sx, fnM, lmFn, cs) {
      if (!Sx.L.length) bakeSet(Sx); var em = new Float32Array(Sx.E.length * 2); for (var i = 0; i < Sx.E.length; i++) { em[i * 2] = Sx.E[i]; em[i * 2 + 1] = Sx.M[i]; }
      var ck = cs ? chunkify(Sx, cs) : null, pm = ck ? ck.perm : function (x) { return x; };
      var lt = vbo(pm(Sx.L, 3));
      return { name: Sx.name, S: Sx, pm: pm, p: vbo(pm(Sx.P, 3)), n: vbo(pm(Sx.N, 3)), c: vbo(pm(Sx.C, 3)), em: vbo(pm(em, 2)), lt: lt, lt2: Sx.L2 ? vbo(pm(Sx.L2, 3)) : lt, sl: vbo(pm(Sx.SL, 4)), sc: vbo(pm(Sx.SC, 3)), lp: vbo(Sx.LP), lw: vbo(Sx.LW), nm: Sx.P.length / 3, nl: Sx.LP.length / 3, M: fnM, LM: lmFn, ranges: ck ? ck.ranges : null };
    }
    var I4 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
    function rotY(a, tx, ty, tz) { var c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, tx, ty, tz, 1]; }
    function aptM(q) { return rotY(aptAngle(q), AH[0], FLOOR, AH[1]); }
    function doorM(q) { return rotY(doorAngle(q), DH[0], FLOOR, DH[1]); }
    function terM(q) { return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, terSlide(q), 0, 0, 1]; }
    function camNow(q) { if (camOverride) return camOverride; if (demoCam) return demoCam; return camAt(q); }
    /* Hochformat (Tablet hochkant): Bildausschnitt je Station verschieben – das Motiv rückt zur Mitte und nach oben,
       weil der Text dort unten steht. Zwischen den Stationen linear übergeblendet; im Querformat ohne Wirkung. */
    function pshift(q) {
      if (q <= ST[0].hold) return ST[0].ps; if (q >= ST[ST.length - 1].hold) return ST[ST.length - 1].ps;
      for (var i = 0; i < ST.length - 1; i++) if (q <= ST[i + 1].hold) { var t = sstep(ST[i].hold, ST[i + 1].hold, q); return [ST[i].ps[0] + (ST[i + 1].ps[0] - ST[i].ps[0]) * t, ST[i].ps[1] + (ST[i + 1].ps[1] - ST[i].ps[1]) * t]; }
      return [0, 0];
    }
    /* Kamera wie in der Architekturfotografie: waagrecht gehalten, die Neigung wird als Objektivverschiebung
       umgesetzt – senkrechte Kanten bleiben senkrecht. Erst bei steilem Blick (> 17°) neigt sich die Kamera anteilig. */
    /* Überarbeitung 2: Bildausschnitt in Bildpunkten (rise.json → keyframes[].fit, 0…1). Stationstext und Stationsleiste haben
       feste Grössen in Bildpunkten; mit festem Bildwinkel würde ein Motiv auf hohen Bühnen (1440×900, 1920×1080) grösser als der
       freie Bereich dazwischen. Auf Bühnen höher als FITPX (1280×720 unter dem Kopf) wird der Bildwinkel deshalb so geweitet, dass
       das Motiv seine Grösse in Bildpunkten behält; niedrigere Bühnen und das Hochformat behalten den geplanten Bildwinkel.
       Stationsbilder (render-stills, window.IR_NO_FIT): im Bildmodus steht der Text unter dem Bild – geplanter Bildwinkel ohne fit. */
    var FITPX = 623;
    function matrix(q) {
      var cm = camNow(q), asp = w / h, f = cm.f * (asp < 1 ? 1.25 : 1);
      if (cm.fit > 0 && asp >= 1.15 && h > FITPX && !win.IR_NO_FIT) f = 2 * Math.atan(Math.tan(f / 2) * (1 + cm.fit * (h / FITPX - 1)));
      var dc = Math.hypot(cm.e[0], cm.e[1] - 5, cm.e[2]), near = Math.max(0.05, Math.min(0.5, (dc - 14) * 0.025));
      var P = persp(f, asp, near, 1400), k = camOverride ? 0 : Math.max(0, Math.min(1, (1.15 - asp) / 0.45));
      if (k > 0) { var sh = pshift(q); P[8] = -(sh[0] || 0) * k; P[9] = -(sh[1] || 0) * k; }
      var dx = cm.t[0] - cm.e[0], dy = cm.t[1] - cm.e[1], dz = cm.t[2] - cm.e[2], pit = Math.atan2(dy, Math.hypot(dx, dz)), yaw = Math.atan2(dx, dz);
      var ap = Math.abs(pit), kk = ap <= 0.3 ? 1 : Math.max(0.55, 1 - (ap - 0.3) / 0.25 * 0.45), keep = pit * (1 - kk);
      P[9] += Math.tan(pit * kk) / Math.tan(f / 2);
      var t = [cm.e[0] + Math.sin(yaw) * Math.cos(keep), cm.e[1] + Math.sin(keep), cm.e[2] + Math.cos(yaw) * Math.cos(keep)], Vw = look(cm.e, t, [0, 1, 0]);
      return { m: mul(P, Vw), e: cm.e, ins: insideAmt(cm.e), rx: [Vw[0], Vw[4], Vw[8]], uy: [Vw[1], Vw[5], Vw[9]] };
    }
    function project(Mx, v) { var x = Mx[0] * v[0] + Mx[4] * v[1] + Mx[8] * v[2] + Mx[12], y = Mx[1] * v[0] + Mx[5] * v[1] + Mx[9] * v[2] + Mx[13], ww = Mx[3] * v[0] + Mx[7] * v[1] + Mx[11] * v[2] + Mx[15]; return [(x / ww * 0.5 + 0.5) * 100, (1 - (y / ww * 0.5 + 0.5)) * 100, ww]; }
    var PS = null, PG = null, PF = null, PH_ = null, PT = null, extra = null, LUT = null, CUBE0 = null, TEX0 = null, A2C = false;
    /* Materialwerte je MAT: Rauheit, F0 (Reflexion bei senkrechtem Blick), Metall, Relief – als LUT-Textur (32×1) */
    var MATP = { 0: [0.92, 0.03, 0, 0.22], 1: [0.1, 0.045, 0, 0], 2: [0.42, 0.045, 0, 0], 4: [0.8, 0.03, 0, 0], 5: [0.95, 0.02, 0, 0.35], 6: [0.72, 0.04, 0, 0.45],
      7: [0.48, 0.04, 0, 0.18], 8: [0.24, 0.045, 0, 0.12], 9: [0.5, 0.04, 0, 0.3], 12: [1.0, 0, 0, 0.3], 13: [0.5, 0.04, 0, 0], 14: [0.03, 0.9, 1, 0],
      17: [1.0, 0.02, 0, 0.7], 18: [0.9, 0.03, 0, 0.1], 19: [0.9, 0.03, 0, 0.6], 20: [0.78, 0.04, 0, 0.35], 21: [0.74, 0.04, 0, 0.45],
      22: [0.07, 0.78, 1, 0], 23: [0.3, 0.62, 1, 0], 24: [0.24, 0.6, 1, 0], 25: [0.42, 0.045, 0, 0], 26: [0.9, 0.03, 0, 0.3] };
    function mkLut() {
      var d = new Uint8Array(32 * 4); for (var i = 0; i < 32; i++) { var v = MATP[i] || [1, 0, 0, 0]; for (var k = 0; k < 4; k++) d[i * 4 + k] = Math.round(v[k] * 255); }
      var t = gl.createTexture(); textures.push(t); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 32, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, d);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t;
    }
    function mkCube(N) {
      var t = gl.createTexture(); textures.push(t); gl.bindTexture(gl.TEXTURE_CUBE_MAP, t);
      for (var f = 0; f < 6; f++) gl.texImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X + f, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, N === 1 ? new Uint8Array([40, 36, 32, 255]) : null);
      gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MIN_FILTER, N === 1 ? gl.NEAREST : gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t;
    }
    /* ---------- Reflexionsaufnahmen (Cubemaps) je Raum, kastenprojiziert; einmalig beim ersten Betreten ---------- */
    var PROBES = [
      { id: 'halle', room: 1, c: [0.4, 1.6, 3.4], a: [-2.94, 0.5, 1.56], b: [2.94, 3.1, 5.12], tex: null },
      { id: 'flur', room: 2, c: [4.2, 1.6, 3.3], a: [3.06, 0.5, 2.46], b: [5.34, 3.1, 4.14], tex: null },
      { id: 'bad', room: 3, c: [4.25, 1.55, 0.75], a: [3.072, 0.5, -0.922], b: [5.33, 3.1, 2.322], tex: null },
      { id: 'wohnen', room: 4, c: [7.0, 1.55, 2.0], a: [5.46, 0.5, -0.94], b: [8.62, 3.1, 5.12], tex: null }
    ], probeFB = null, probeRB = null, probeN = 0, probesDone = 0;
    var CUBEF = [[[1, 0, 0], [0, -1, 0]], [[-1, 0, 0], [0, -1, 0]], [[0, 1, 0], [0, 0, 1]], [[0, -1, 0], [0, 0, -1]], [[0, 0, 1], [0, -1, 0]], [[0, 0, -1], [0, -1, 0]]];
    function probeFor(e) { if (insideAmt(e) < 0.5) return null; var r = roomOf([e[0], Math.min(Math.max(e[1], 0.6), 3.0), e[2]]); for (var i = 0; i < PROBES.length; i++) if (PROBES[i].room === r) return PROBES[i]; return null; }
    function captureProbe(pb) {
      var N = EXT.sw === true ? 64 : 128, t0 = win.performance.now();
      if (!probeFB) { probeFB = gl.createFramebuffer(); probeRB = gl.createRenderbuffer(); }
      if (probeN !== N) { gl.bindRenderbuffer(gl.RENDERBUFFER, probeRB); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, N, N); probeN = N; }
      gl.activeTexture(gl.TEXTURE0); pb.tex = mkCube(N); gl.bindTexture(gl.TEXTURE_CUBE_MAP, null); gl.bindFramebuffer(gl.FRAMEBUFFER, probeFB); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, probeRB);
      gl.viewport(0, 0, N, N); var P = persp(Math.PI / 2, 1, 0.05, 60), by = {}; sets.forEach(function (o) { by[o.name] = o; });
      for (var f = 0; f < 6; f++) {
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_CUBE_MAP_POSITIVE_X + f, pb.tex, 0);
        gl.clearColor(0.18, 0.21, 0.27, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
        var d = CUBEF[f][0], Mx = mul(P, look(pb.c, [pb.c[0] + d[0], pb.c[1] + d[1], pb.c[2] + d[2]], CUBEF[f][1]));
        ['INT', 'A', 'D', 'TT'].forEach(function (n) { var o = by[n]; drawSet(o, Mx, pb.c, o.M ? o.M(ps) : I4, 1, 1, { mode: 1, lm: o.LM ? o.LM(ps) : 0 }); });
      }
      gl.bindTexture(gl.TEXTURE_CUBE_MAP, pb.tex); gl.generateMipmap(gl.TEXTURE_CUBE_MAP);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); disableAttrs(); probesDone++; probeMs += win.performance.now() - t0;
    }
    var probeMs = 0;
    /* ---------- Badspiegel: planare Spiegelung (Szene am Spiegel gespiegelt in eine Textur), nur wenn sichtbar ---------- */
    var MIR = { x: 3.25, y0: FLOOR + 1.17, y1: FLOOR + 1.83, z0: 0.45, z1: 1.15, fb: null, rb: null, tex: null, w: 0, h: 0, frames: 0 };
    function mirrorVisible(mm) {
      /* Korrektur 3D-Reise: auch beim Blick durch die Badtür (Kamera in Flur/Wohnung bis x 7,6) echte Spiegelung – vorher sprang der
         Spiegel dort auf die grobe Reflexionsaufnahme (128²) um, die Deckenleuchte erschien als gezackter weisser Fleck */
      var e = mm.e; if (e[0] < MIR.x + 0.05 || e[0] > 7.6 || e[2] < -0.95 || e[2] > 3.0 || e[1] < 0.5 || e[1] > 3.1) return false;
      var cs = [[MIR.x, MIR.y0, MIR.z0], [MIR.x, MIR.y1, MIR.z0], [MIR.x, MIR.y0, MIR.z1], [MIR.x, MIR.y1, MIR.z1]], inx = false;
      cs.forEach(function (v) { var q = project(mm.m, v); if (q[2] > 0 && q[0] > -10 && q[0] < 110 && q[1] > -10 && q[1] < 110) inx = true; }); return inx;
    }
    function renderMirror(mm, ord, ms, expo) {
      var s = EXT.sw === true ? 0.35 : 1.0, W2 = Math.max(16, Math.round(canvas.width * s)), H2 = Math.max(16, Math.round(canvas.height * s));
      if (!MIR.fb) { MIR.fb = gl.createFramebuffer(); MIR.rb = gl.createRenderbuffer(); }
      if (MIR.w !== W2 || MIR.h !== H2) {
        if (!MIR.tex) { MIR.tex = gl.createTexture(); textures.push(MIR.tex); }
        gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, MIR.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W2, H2, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); /* Einheit 5, nie Einheit 0 (dort liegt die Materialtextur) */
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.bindRenderbuffer(gl.RENDERBUFFER, MIR.rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, W2, H2); MIR.w = W2; MIR.h = H2;
      }
      gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, TEX0); gl.activeTexture(gl.TEXTURE0); /* keine Rückkopplung: Ziel nicht gleichzeitig als Textur gebunden */
      gl.bindFramebuffer(gl.FRAMEBUFFER, MIR.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, MIR.tex, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, MIR.rb);
      gl.viewport(0, 0, W2, H2); gl.clearColor(0.05, 0.05, 0.06, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      var Rm = [-1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 2 * MIR.x, 0, 0, 1], Mr = mul(mm.m, Rm), ev = [2 * MIR.x - mm.e[0], mm.e[1], mm.e[2]];
      /* Korrektur 3D-Reise: Hülle (BLD) und Himmel gehören ins Spiegelbild – sonst fehlten durch die Badtür hindurch die
         Aussenwand und der Himmel hinter dem Wohnzimmerfenster (heller, gezackter Fleck oben im Spiegel). Umgebung (ENV) bleibt weg. */
      for (var i = 0; i < ord.length; i++) if (ord[i].name !== 'ENV') drawSet(ord[i], Mr, ev, ms[i], expo, 1, { mode: 2, clip: [1, 0, 0, -MIR.x - 0.004], lm: ord[i].LM ? ord[i].LM(ps) : 0 });
      var skyS = sets.filter(function (o) { return o.name === 'SKY'; })[0]; if (skyS) { gl.depthMask(false); drawSky(skyS, Mr, ev, expo); gl.depthMask(true); disableAttrs(); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); disableAttrs(); MIR.frames++;
    }
    function drawSky(o, Mx, e, expo) {
      gl.useProgram(PS); dayU(PS); attr(PS, 'p', o.p, 3); gl.uniformMatrix4fv(U(PS, 'm'), false, Mx); gl.uniform3fv(U(PS, 'eye'), e); gl.uniform1f(U(PS, 'expo'), expo);
      gl.disable(gl.BLEND); gl.drawArrays(gl.TRIANGLES, 0, o.nm);
    }
    var curProbe = null, mirOn = false, NOCLIP = [0, 0, 0, 1];
    /* o.x: {mode, clip, lm} – Sonderdurchgänge (Reflexionsaufnahme, Spiegelbild) */
    /* Reinigungsstand je Zone: aus dem tatsächlichen Kamerafortschritt (smoothstep über z.p) – vorwärts und rückwärts gleich.
       Ein manueller Vergleich (Vorher/Nachher/Regler) gilt nur für die Zonen seiner Station und endet beim Stationswechsel. */
    var NZ = null;
    var DZ = ((C.cleaning && C.cleaning.zones) || []).slice(0, 6), dzOv = null, DZV = new Float32Array(6), PMDV = {};
    function dzClean(z, q) {
      if (dzOv && dzOv.st === z.st) return dzOv.v;
      if (dzDemo && dzDemo[z.st] !== undefined) return dzDemo[z.st];
      var a = z.p[0], b = z.p[1], t = Math.max(0, Math.min(1, (q - a) / (b - a))); return t * t * (3 - 2 * t);
    }
    function dzFill(q) { for (var i = 0; i < 6; i++) DZV[i] = DZ[i] ? dzClean(DZ[i], q) : 1; }
    /* sichtbare, nicht ganz saubere Zone im Bildausschnitt F? Sonst zeichnet drawSet ohne Schmutzschicht (schneller) */
    function dzDist(e, b) { var x = Math.max(b[0][0] - e[0], 0, e[0] - b[1][0]), y = Math.max(b[0][1] - e[1], 0, e[1] - b[1][1]), z = Math.max(b[0][2] - e[2], 0, e[2] - b[1][2]); return Math.sqrt(x * x + y * y + z * z); }
    /* Programmvariante je Satz naher, nicht sauberer Zonen (Bitmaske): Zonen ausser Sichtweite kosten nichts. Im Bildausschnitt muss
       mindestens eine davon liegen, sonst ohne Schmutzschicht. Auf GPUs werden die Varianten entlang Route und Demo im Leerlauf vorab
       übersetzt (dzWarm), in der Software-Grafik erst bei Bedarf. */
    function dzKey(e, vs) { var k = 0; for (var i = 0; i < DZ.length; i++) if (vs[i] < 0.999 && dzDist(e, DZ[i].box) < dzR(DZ[i])) k |= 1 << i; return k; }
    function dzProg(F, e) {
      var k = dzKey(e, DZV), vis = false; if (!k) return PMN;
      for (var i = 0; i < DZ.length && !vis; i++) if ((k & (1 << i)) && boxIn(F, DZ[i].box[0], DZ[i].box[1])) vis = true;
      if (!vis) return PMN;
      if (!PMDV[k]) { try { PMDV[k] = progM(k); } catch (er) { if (win.console) win.console.warn('ImmoReady-Rundgang: Schmutzschicht nicht verfügbar', er && er.message); PMDV[k] = PMN; } }
      return PMDV[k];
    }
    function progM(dirt) { return EXT.sw === true ? prog(VSML, FSM(false, true, dirt)) : prog(VSM, FSM(EXT.der, false, dirt)); }
    var warmId = 0;
    function dzWarm() {
      if (!DZ.length || EXT.sw) return; var keys = {}, vs = new Float32Array(6), i, j;
      for (i = 0; i <= 200; i++) { var q = i / 200; for (j = 0; j < DZ.length; j++) vs[j] = dzClean(DZ[j], q); keys[dzKey(camAt(q).e, vs)] = 1; }
      if (DM) for (i = 0; i < DM.duration * 4; i++) { var d = demoAt(i / 4); for (j = 0; j < DZ.length; j++) vs[j] = d.clean[DZ[j].st] !== undefined ? d.clean[DZ[j].st] : dzClean(DZ[j], d.q); keys[dzKey((d.cam || camAt(d.q)).e, vs)] = 1; }
      var list = Object.keys(keys).map(Number).filter(function (k) { return k && !PMDV[k]; });
      (function next() { warmId = 0; if (!gl || !running || !list.length) return; var k = list.shift(); try { PMDV[k] = progM(k); } catch (er) { PMDV[k] = PMN; }
        warmId = win.requestIdleCallback ? win.requestIdleCallback(next, { timeout: 2000 }) : win.setTimeout(next, 120); })();
    }
    /* Lichtfassungen: «tag» (Standard, weiches Tageslicht für den Materialvergleich) und «nacht» (Dämmerung als zweite Gestaltung).
       Der Aufbau rechnet die Startfassung; die andere entsteht einmalig beim ersten Umschalten und wird in die vorhandenen Puffer geladen. */
    var DAY = BDAY, LC = {}, lcMs = null;
    function lightSetOf(Sx, Mx) { var L = Sx.L, SL = Sx.SL, SC = Sx.SC; bakeSet(Sx, Mx, Sx._ao, Sx._lv, Sx._sv, Sx._ws); var o = Sx.L; Sx.L = L; Sx.SL = SL; Sx.SC = SC; return o; }
    function lightsNow() { return { BLD: G.L, INT: INT.L, ENV: ENV.L, FOL: FOL.L, D: [D.L, D.L2], A: [A.L, A.L2], TT: [TT.L, TT.L2] }; }
    function lightsFor(day) {
      var t0 = win.performance.now(), keep = BDAY; BDAY = day;
      try {
        return { BLD: lightSetOf(G), INT: lightSetOf(INT), ENV: lightSetOf(ENV), FOL: lightSetOf(FOL),
          D: [lightSetOf(D, doorM(0)), lightSetOf(D, doorM(D_HT.open[1]))], A: [lightSetOf(A, aptM(0)), lightSetOf(A, aptM(D_WT.open[1]))], TT: [lightSetOf(TT, terM(0)), lightSetOf(TT, terM(D_TT.open[1]))] };
      } finally { BDAY = keep; lcMs = Math.round(win.performance.now() - t0); }
    }
    function putLight(o, L, L2) { gl.bindBuffer(gl.ARRAY_BUFFER, o.lt); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(o.pm(L, 3)), gl.STATIC_DRAW); if (L2 && o.lt2 !== o.lt) { gl.bindBuffer(gl.ARRAY_BUFFER, o.lt2); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(o.pm(L2, 3)), gl.STATIC_DRAW); } }
    function setDaylight(on) {
      on = on ? 1 : 0;
      if (on !== DAY) {
        if (!LC[DAY]) LC[DAY] = lightsNow();
        if (!LC[on]) LC[on] = lightsFor(on);
        DAY = on; BDAY = on; var Lx = LC[on];
        if (gl && sets.length) {
          sets.forEach(function (o) { var v = Lx[o.name]; if (!v) return; if (v.length === 2 && v[0].length) putLight(o, v[0], v[1]); else putLight(o, v); });
          if (extra && extra.fol) { gl.bindBuffer(gl.ARRAY_BUFFER, extra.fol.lt); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(Lx.FOL), gl.STATIC_DRAW); }
          PROBES.forEach(function (pb) { pb.tex = null; }); expoCur = -1;
        }
      }
      root.classList.toggle('jr-day', !!DAY); root.querySelectorAll('[data-light]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.light === (DAY ? 'tag' : 'nacht'))); });
      emit('light-change', { light: DAY ? 'tag' : 'nacht' });
      if (running) request();
    }
    function dayU(pg) { var a = U(pg, 'day'), b = U(pg, 'dayv'); if (a) gl.uniform1f(a, DAY); if (b) gl.uniform1f(b, DAY); }
    function drawSet(o, Mx, e, mdl, expo, ein, x) {
      x = x || {}; var mode = x.mode || 0, pb = mode === 1 ? null : curProbe, F = frustumOf(Mx), PM = PMN;
      if (DZ.length) PM = dzProg(F, e);
      gl.useProgram(PM); dayU(PM); attr(PM, 'p', o.p, 3); attr(PM, 'n', o.n, 3); attr(PM, 'c', o.c, 3); attr(PM, 'em', o.em, 2); attr(PM, 'lt', o.lt, 3); attr(PM, 'lt2', o.lt2, 3); attr(PM, 'sl', o.sl, 4); attr(PM, 'sc', o.sc, 3);
      gl.uniformMatrix4fv(U(PM, 'm'), false, Mx); gl.uniformMatrix4fv(U(PM, 'mdl'), false, mdl); gl.uniform3fv(U(PM, 'eye'), e); gl.uniform1f(U(PM, 'sw'), sweep); gl.uniform1f(U(PM, 'expo'), expo); gl.uniform1f(U(PM, 'ein'), ein);
      gl.uniform1f(U(PM, 'lm'), x.lm !== undefined ? x.lm : (o.LM ? o.LM(ps) : 0)); gl.uniform1f(U(PM, 'mode'), mode); gl.uniform4fv(U(PM, 'clip'), x.clip || NOCLIP);
      gl.uniform1i(U(PM, 't1'), 0); gl.uniform1i(U(PM, 't2'), 1); gl.uniform1i(U(PM, 'lut'), 3); gl.uniform1i(U(PM, 'pr'), 4); gl.uniform1i(U(PM, 'mr'), 5);
      gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_CUBE_MAP, pb && pb.tex ? pb.tex : CUBE0); gl.activeTexture(gl.TEXTURE0);
      gl.uniform1f(U(PM, 'hasPr'), pb && pb.tex ? 1 : 0); if (pb) { gl.uniform3fv(U(PM, 'prC'), pb.c); gl.uniform3fv(U(PM, 'prA'), pb.a); gl.uniform3fv(U(PM, 'prB'), pb.b); }
      gl.uniform4f(U(PM, 'mrv'), 1 / canvas.width, 1 / canvas.height, mode === 0 && mirOn ? 1 : 0, 0);
      gl.uniform1i(U(PM, 'nz'), 6); gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, NZ); gl.activeTexture(gl.TEXTURE0);
      if (PM !== PMN) gl.uniform1fv(U(PM, 'dzv[0]'), DZV);
      gl.disable(gl.BLEND); gl.depthMask(true);
      if (o.ranges && !win.IR_NO_CULL) { var st0 = -1, en = -1;
        for (var r = 0; r < o.ranges.length; r++) { var R = o.ranges[r]; if (!boxIn(F, R.mn, R.mx)) continue; cullStats.drawn += R.n;
          if (R.s === en) en += R.n; else { if (st0 >= 0) gl.drawArrays(gl.TRIANGLES, st0, en - st0); st0 = R.s; en = R.s + R.n; } }
        if (st0 >= 0) gl.drawArrays(gl.TRIANGLES, st0, en - st0); cullStats.total += o.nm;
      } else gl.drawArrays(gl.TRIANGLES, 0, o.nm);
    }
    function drawLines(o, Mx, e, mdl, hi) {
      if (!o.nl) return;
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
      gl.useProgram(PL); dayU(PL); attr(PL, 'p', o.lp, 3); attr(PL, 'wt', o.lw, 1); gl.uniformMatrix4fv(U(PL, 'm'), false, Mx); gl.uniformMatrix4fv(U(PL, 'mdl'), false, mdl); gl.uniform3fv(U(PL, 'eye'), e); gl.uniform3fv(U(PL, 'ev'), e); gl.uniform1f(U(PL, 'sw'), sweep); gl.uniform1f(U(PL, 'hi'), hi); gl.uniform1f(U(PL, 'lb'), 0);
      gl.drawArrays(gl.LINES, 0, o.nl); gl.depthMask(true); gl.disable(gl.BLEND);
    }
    var hiNow = 0, expoCur = -1, windT = 0;
    /* Reihenfolge gegen Überzeichnen: Nahes zuerst, Wiese/Ferne danach, Himmel zuletzt (nur freie Pixel), dann Glas und Lichthöfe */
    var ORDER_OUT = ['BLD', 'D', 'TT', 'INT', 'A', 'ENV'], ORDER_IN = ['INT', 'A', 'D', 'TT', 'BLD', 'ENV'];
    function bindTex() {
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TX.t1 || TX.n1);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, TX.t2 || TX.n1);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, TX.lb || TX.n1);
      gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, LUT);
      gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_CUBE_MAP, CUBE0);
      gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, MIR.tex || TEX0);
      gl.activeTexture(gl.TEXTURE0);
    }
    var drawCount = 0;
    function draw() {
      drawCount++; cullStats.drawn = 0; cullStats.total = 0;
      var mm = matrix(ps), Mx = mm.m, ein = mm.ins > 0.5 ? 1 : 0, expo = expoCur > 0 ? expoCur : expoTarget(mm.ins, mm.e), q = ps;
      dzFill(ps);
      var by = {}; sets.forEach(function (o) { by[o.name] = o; });
      /* Reflexionsaufnahme des Raums, in dem die Kamera steht (einmalig erzeugt) */
      curProbe = camOverride && camOverride.noProbe ? null : probeFor(mm.e); if (curProbe && !curProbe.tex) { bindTex(); captureProbe(curProbe); }
      var ord = (mm.ins > 0.5 ? ORDER_IN : ORDER_OUT).map(function (n) { return by[n]; }), ms = ord.map(function (o) { return o.M ? o.M(q) : I4; });
      bindTex();
      mirOn = mirrorVisible(mm); if (mirOn) { renderMirror(mm, ord, ms, expo); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, MIR.tex); gl.activeTexture(gl.TEXTURE0); }
      gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
      for (var i = 0; i < ord.length; i++) drawSet(ord[i], Mx, mm.e, ms[i], expo, ein);
      disableAttrs();
      var X = extra;
      if (X.gz.nm) {
        gl.useProgram(PG); dayU(PG); attr(PG, 'p', X.gz.p, 3); attr(PG, 'n', X.gz.n, 3); attr(PG, 'wc', X.gz.wc, 4); attr(PG, 'ws', X.gz.ws, 4);
        gl.uniformMatrix4fv(U(PG, 'm'), false, Mx); gl.uniform3fv(U(PG, 'eye'), mm.e); gl.uniform1f(U(PG, 'expo'), expo); gl.drawArrays(gl.TRIANGLES, 0, X.gz.nm); disableAttrs();
      }
      if (X.fol.nm && TX.lb) {
        gl.useProgram(PF); dayU(PF); attr(PF, 'p', X.fol.p, 3); attr(PF, 'uv', X.fol.uv, 2); attr(PF, 'c', X.fol.c, 3); attr(PF, 'wv', X.fol.wv, 2); attr(PF, 'lt', X.fol.lt, 3);
        gl.uniformMatrix4fv(U(PF, 'm'), false, Mx); gl.uniform3fv(U(PF, 'eye'), mm.e); gl.uniform1f(U(PF, 'expo'), expo); gl.uniform1f(U(PF, 'tw'), windT); gl.uniform1f(U(PF, 'wa'), RMQ.matches ? 0 : 1); gl.uniform1i(U(PF, 'tl'), 2);
        if (A2C) gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
        gl.drawArrays(gl.TRIANGLES, 0, X.fol.nm); if (A2C) gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); disableAttrs();
      }
      gl.depthMask(false); drawSky(by.SKY, Mx, mm.e, expo); disableAttrs();
      /* durchsichtiges Glas nach dem Himmel (sonst überschreibt der Himmel das Glas), ohne Tiefe zu schreiben;
         Scheiben von hinten nach vorn sortiert (keine Sortierfehler bei hintereinanderliegendem Glas) */
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(PT); dayU(PT);
      gl.uniformMatrix4fv(U(PT, 'm'), false, Mx); gl.uniform3fv(U(PT, 'eye'), mm.e); gl.uniform1f(U(PT, 'expo'), expo); gl.uniform1i(U(PT, 'pr'), 4);
      gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_CUBE_MAP, curProbe && curProbe.tex ? curProbe.tex : CUBE0); gl.activeTexture(gl.TEXTURE0);
      gl.uniform1f(U(PT, 'hasPr'), curProbe && curProbe.tex ? 1 : 0); if (curProbe) { gl.uniform3fv(U(PT, 'prC'), curProbe.c); gl.uniform3fv(U(PT, 'prA'), curProbe.a); gl.uniform3fv(U(PT, 'prB'), curProbe.b); }
      X.tg.forEach(function (g) {
        if (!g.nm) return; attr(PT, 'p', g.p, 3); attr(PT, 'n', g.n, 3); gl.uniformMatrix4fv(U(PT, 'mdl'), false, g.M ? g.M(q) : I4);
        if (g.panes) { g.panes.sort(function (a, b) { return dist2(b.c, mm.e) - dist2(a.c, mm.e); }); g.panes.forEach(function (pn) { gl.drawArrays(gl.TRIANGLES, pn.s, 6); }); }
        else gl.drawArrays(gl.TRIANGLES, 0, g.nm);
      });
      disableAttrs();
      if (X.hal.nm && !DAY) { /* Lichthöfe nur in der Dämmerung */
        gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(PH_); attr(PH_, 'p', X.hal.p, 3); attr(PH_, 'q', X.hal.q, 3); attr(PH_, 'c', X.hal.c, 3);
        gl.uniformMatrix4fv(U(PH_, 'm'), false, Mx); gl.uniform3fv(U(PH_, 'eye'), mm.e); gl.uniform3fv(U(PH_, 'cx'), mm.rx); gl.uniform3fv(U(PH_, 'cy'), mm.uy); gl.uniform1f(U(PH_, 'expo'), expo);
        gl.drawArrays(gl.TRIANGLES, 0, X.hal.nm); disableAttrs();
      }
      gl.disable(gl.BLEND); gl.depthMask(true);
      if (scan.state === 'run' || hiNow > 0.001) { for (i = 0; i < ord.length; i++) drawLines(ord[i], Mx, mm.e, ms[i], hiNow); disableAttrs(); }
      if (labels.length && root.classList.contains('jr-hi')) {
        var lx0 = 100, lx1 = 0, ly0 = 100, ly1 = 0;
        labels.forEach(function (l) { var p3 = project(Mx, l.w); l.p3 = p3; l.el.style.setProperty('--x', p3[0].toFixed(2) + '%'); l.el.style.setProperty('--y', p3[1].toFixed(2) + '%'); l.el.classList.toggle('l', p3[0] > 62); l.el.classList.remove('off'); });
        /* Überarbeitung 2: eine Beschriftung erscheint nur innerhalb der Bühne und ohne Überschneidung mit Stationstext,
           Stationsleiste, Bedienleiste, Kennzeichnung oder einer anderen Beschriftung – sonst bleibt sie aus (die Information
           steht im Text). Die «Schematische Kennzeichnung» folgt den sichtbaren Beschriftungen. */
        var lsr = stage.getBoundingClientRect(), lbk = Array.prototype.map.call(root.querySelectorAll('.jr-st.on, .jr-nav, .jr-skip, .jr-steps, .jr-tag'), function (el) {
          var r = el.getBoundingClientRect(), o = { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height };
          /* Stationstext als linke Spalte über der Bühne (Desktop): die ganze Spalte im abgedunkelten Verlauf bleibt frei – sonst stehen
             Beschriftungen von Bauteilen am Bildrand (z. B. Armatur in der WC-Nahansicht) über oder unter dem Text */
          if (el.classList.contains('jr-st') && r.top < lsr.bottom && r.bottom > lsr.top && r.right < lsr.left + lsr.width * 0.6) { o.top = lsr.top; o.bottom = lsr.bottom; }
          return o; }).filter(function (r) { return r.width > 0 && r.height > 0; }), shown = [];
        function hit(r, b, m) { return r.left < b.right + m && r.right > b.left - m && r.top < b.bottom + m && r.bottom > b.top - m; }
        labels.forEach(function (l) {
          var r = l.el.getBoundingClientRect(), ok = l.p3[2] > 0.2 && r.left > lsr.left + 8 && r.right < lsr.right - 8 && r.top > lsr.top + 8 && r.bottom < lsr.bottom - 8;
          if (ok) lbk.concat(shown).forEach(function (b) { if (hit(r, b, 8)) ok = false; });
          l.el.classList.toggle('off', !ok); if (ok) { shown.push(r); lx0 = Math.min(lx0, l.p3[0]); lx1 = Math.max(lx1, l.p3[0]); ly0 = Math.min(ly0, l.p3[1]); ly1 = Math.max(ly1, l.p3[1]); }
        });
        /* «Schematische Kennzeichnung» direkt unter (oder, wenn unten kein Platz, über) den sichtbaren Markierungen */
        if (capEl) {
          capEl.classList.remove('off');
          if (!shown.length) capEl.classList.add('off');
          else {
            var cyv = ly1 + 7 < 86 ? ly1 + 7 : Math.max(6, ly0 - 7); capEl.style.setProperty('--cx', Math.max(14, Math.min(86, (lx0 + lx1) / 2)).toFixed(2) + '%'); capEl.style.setProperty('--cy', cyv.toFixed(2) + '%');
            var cr = capEl.getBoundingClientRect(), cok = cr.top > lsr.top + 4 && cr.bottom < lsr.bottom - 4; lbk.concat(shown).forEach(function (b) { if (hit(cr, b, 4)) cok = false; }); capEl.classList.toggle('off', !cok);
          }
        }
      }
      /* Leistungspunkte: nie über Stationstext, Navigation oder Bedienknöpfen (sonst ausgeblendet; die CTA bleibt) */
      var blk = null, sr = null;
      hots.forEach(function (l) {
        var p3 = project(Mx, l.w), vis = p3[2] > 0.2 && p3[0] > 2 && p3[0] < 96 && p3[1] > 6 && p3[1] < 94 && hotOn(l, q), side = p3[0] > 72;
        if (vis) {
          if (!blk) { sr = stage.getBoundingClientRect(); blk = Array.prototype.map.call(root.querySelectorAll('.jr-st.on, .jr-nav, .jr-skip, .jr-steps, .jr-tag'), function (el) { return el.getBoundingClientRect(); }).filter(function (r) { return r.width > 0 && r.height > 0; }); }
          var px = sr.left + p3[0] / 100 * sr.width, py = sr.top + p3[1] / 100 * sr.height;
          var free = function (lf) { var x0 = lf ? px - 190 : px - 30, x1 = lf ? px + 30 : px + 190, ok = true; blk.forEach(function (r) { if (x1 > r.left && x0 < r.right && py + 30 > r.top && py - 30 < r.bottom) ok = false; }); return ok; };
          /* Überarbeitung 2: ist die bevorzugte Seite belegt (z. B. Stationsleiste), steht die Beschriftung auf der anderen Seite */
          if (!free(side)) { if (free(!side)) side = !side; else vis = false; }
        }
        /* rechts im Bild steht die Beschriftung links vom Punkt (bleibt im Bild) */
        l.el.classList.toggle('l', side);
        l.el.style.setProperty('--x', p3[0].toFixed(2) + '%'); l.el.style.setProperty('--y', p3[1].toFixed(2) + '%'); l.el.classList.toggle('on', vis);
      });
    }
    function dist2(a, b) { var x = a[0] - b[0], y = a[1] - b[1], z = a[2] - b[2]; return x * x + y * y + z * z; }
    /* Renderauflösung: Gerätepixel begrenzt (max. 1,5), bei langsamen Bildern adaptiv bis 0,5 reduziert */
    var rs = 1, ft = [], rsLock = false;
    /* Pixelbudget: höchstens MAXPX Bildpunkte je Bild (grosse Bildschirme, z. B. 1920×1080 bei Pixeldichte 1,5),
       Seitenverhältnis bleibt. Projektion (w/h), Zeichenfläche und Spiegelziel folgen jeder Grössenänderung. */
    var MAXPX = opts.maxPixels || 2e6, pxCap = 1;
    function resize() { if (!stage) return; var r = stage.getBoundingClientRect(); w = Math.max(1, r.width); h = Math.max(1, r.height); if (canvas) { var f = dpr * rs; pxCap = Math.min(1, Math.sqrt(MAXPX / Math.max(1, w * h * f * f))); f *= pxCap; var cw = Math.max(1, Math.round(w * f)), ch = Math.max(1, Math.round(h * f)); if (canvas.width !== cw) canvas.width = cw; if (canvas.height !== ch) canvas.height = ch; } if (gl) gl.viewport(0, 0, canvas.width, canvas.height); }
    function adapt(dt) {
      if (rsLock) return; ft.push(dt); if (ft.length < 5) return; var avg = ft.reduce(function (a, b) { return a + b; }, 0) / ft.length; ft = [];
      if (avg > 45 && rs > 0.5) { rs = Math.max(0.5, rs * 0.75); resize(); } else if (avg < 20 && rs < 1) { rs = Math.min(1, rs / 0.85); resize(); }
    }
    function easeIO(k) { return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }
    /* Belichtung: drinnen (warm, hell beleuchtet) etwas knapper als draussen in der Dämmerung; der Wechsel geschieht
       weich über ≈0,45 s wie bei einer Kamera-Belichtungsautomatik (bei «Bewegung reduzieren» sofort) */
    /* Korrektur 3D-Reise: die Wohnung (x > 5,4) war deutlich zu dunkel – dort gezielt etwas mehr Belichtung; Bad und Halle unverändert */
    function expoTarget(ins, e) { var wo = e ? sstep(5.25, 5.95, e[0]) * sstep(-0.95, -0.6, e[2]) : 0; return DAY ? 0.92 + 0.22 * ins + 0.08 * ins * wo : 1.0 - 0.15 * ins + 0.32 * ins * wo; }
    /* Wind: nur wenn Aussenraum im Bild, nicht bei «Bewegung reduzieren», höchstens 30 Bilder/s und nur bis
       WIND.idleMs nach der letzten Eingabe – danach steht die Szene still und rendert nicht mehr */
    var WIND = C.wind || { idleMs: 15000, maxFps: 30 }, lastInput = 0, lastDraw = 0;
    function windOn(now) { return !!(TX.lb && extra && extra.fol.nm && !RMQ.matches && insideAmt(camNow(ps).e) < 0.5 && now - lastInput < WIND.idleMs); }
    function poke() { lastInput = win.performance.now(); if (running) request(); }
    /* ---------- Demo-Rundlauf (Realismus-Auftrag): nur ausdrücklich gestartet, ≈48 s, nahtlos wiederholt ----------
       Zeitplan aus rise.json → tour.demo: Abschnitte mit Fortschritt p (weich ein- und ausgeschwungen) und die Naht.
       Anfang und Ende liegen formatfüllend vor der strassenseitigen Hecke; nur dort (Bild vollständig verdeckt) springt
       der Reinigungszustand zurück auf «Vorher». Gleiche rAF-Schleife wie Scroll und Stationen (Quelle «demo»).
       Die Zeit läuft nur, solange Bilder entstehen: ausserhalb des Sichtbereichs und im verdeckten Tab steht sie still. */
    var DM = C.demo || null, demo = null, demoCam = null, dzDemo = null, SEAM = null;
    function sm(u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }
    /* Fahrprofil: 30 % anfahren, gleichmässig, 30 % abbremsen (Spitze 1,43 × Mittel statt 1,5 × bei smoothstep) */
    function trap(u) { u = Math.max(0, Math.min(1, u)); var a = 0.3, v = 1 / (1 - a); return u < a ? 0.5 * v * u * u / a : u > 1 - a ? 1 - 0.5 * v * (1 - u) * (1 - u) / a : v * (u - a / 2); }
    /* Fahrabschnitt nach Weg und Drehung gleichmässig: Tabelle Fortschritt → Anteil (1 rad Drehung zählt wie 4 m Weg),
       sonst liefe die Kamera in langen Stützpunktabständen sehr schnell und drehte an Türen ruckartig */
    var SEGT = {};
    function segQ(a, b, u) {
      var key = a + ':' + b, T = SEGT[key], n = 160;
      if (!T) { T = [0]; var pc = camAt(a); for (var i = 1; i <= n; i++) { var c = camAt(a + (b - a) * i / n), dy = c.yaw - pc.yaw, dp = c.pitch - pc.pitch; T.push(T[i - 1] + Math.hypot(c.e[0] - pc.e[0], c.e[1] - pc.e[1], c.e[2] - pc.e[2]) + 4.0 * Math.hypot(dy * Math.cos(c.pitch), dp)); pc = c; } SEGT[key] = T; }
      var L = T[n] * u, lo = 0, hi = n; if (!(T[n] > 0)) return a + (b - a) * u;
      while (hi - lo > 1) { var m = (lo + hi) >> 1; if (T[m] < L) lo = m; else hi = m; }
      var f = (L - T[lo]) / Math.max(1e-9, T[hi] - T[lo]); return a + (b - a) * (lo + f) / n;
    }
    /* Nahtweg: u = 0 an der Hecke, u = 1 am Anschluss an die Fahrt («out»: Anfang p 0 über via, «in»: Ende der Fahrt über viaIn) */
    function seamCam(u, dir) {
      if (!SEAM) SEAM = {};
      if (!SEAM[dir]) {
        var sg = DM.segments, pe = dir === 'in' ? sg[sg.length - 2].p[1] : sg[1].p[0];
        var o = camAt(pe), sd = sub(DM.seam.t, DM.seam.e), od = sub(o.t, o.e), y0 = Math.atan2(sd[0], sd[2]), y1 = Math.atan2(od[0], od[2]);
        while (y1 - y0 > Math.PI) y1 -= 2 * Math.PI; while (y1 - y0 < -Math.PI) y1 += 2 * Math.PI;
        SEAM[dir] = { pe: pe, P: [DM.seam.e].concat((dir === 'in' ? DM.seam.viaIn : DM.seam.via) || [], [o.e]), y: [y0, y1], pt: [Math.atan2(sd[1], Math.hypot(sd[0], sd[2])), Math.atan2(od[1], Math.hypot(od[0], od[2]))], d: [Math.hypot(sd[0], sd[1], sd[2]), Math.hypot(od[0], od[1], od[2])], f: [DM.seam.f, o.f] };
      }
      var SE = SEAM[dir]; if (u >= 1) return camAt(SE.pe);
      var P = SE.P, n = P.length - 1, x = u * n, i = Math.min(n - 1, Math.floor(x)), v = x - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)];
      var e = [0, 1, 2].map(function (j) { return cat(a[j], b[j], c[j], d[j], v); }), k = sm(u);
      var yaw = SE.y[0] + (SE.y[1] - SE.y[0]) * k, pit = SE.pt[0] + (SE.pt[1] - SE.pt[0]) * k, ds = SE.d[0] + (SE.d[1] - SE.d[0]) * k;
      var dv = [Math.sin(yaw) * Math.cos(pit), Math.sin(pit), Math.cos(yaw) * Math.cos(pit)];
      return { e: e, t: [e[0] + dv[0] * ds, e[1] + dv[1] * ds, e[2] + dv[2] * ds], f: SE.f[0] + (SE.f[1] - SE.f[0]) * k, yaw: yaw, pitch: pit };
    }
    /* Zustand zur Demo-Zeit t (Sekunden, deterministisch): Fortschritt, Kamera an der Naht, Reinigungsstand je Station */
    function demoAt(t) {
      var T = DM.duration; t = ((t % T) + T) % T; var sg = DM.segments, s = sg[sg.length - 1];
      for (var i = 0; i < sg.length; i++) if (t < sg[i].t[1]) { s = sg[i]; break; }
      var r = (t - s.t[0]) / (s.t[1] - s.t[0]), u = sm(r), q, cam = null, cl = {};
      if (s.seam) { cam = seamCam(s.seam === 'out' ? u : 1 - u, s.seam); q = SEAM[s.seam].pe; } else q = s.p[0] === s.p[1] ? s.p[0] : segQ(s.p[0], s.p[1], trap(r));
      Object.keys(DM.clean || {}).forEach(function (k) { var c = DM.clean[k]; cl[k] = sm((t - c[0]) / (c[1] - c[0])); });
      return { t: t, q: q, cam: cam, clean: cl };
    }
    /* Überarbeitung 2: an der Naht (Hecke verdeckt das Bild) blendet der Stationstext aus – der Wechsel 6 → 1 bleibt unsichtbar.
       Die Deckkraft folgt der Demo-Zeit (--seam-o: aus ab 1,4 s vor dem Ende, ein ab 0,9 s, je 0,45 s), nicht einer Überblendung in
       Echtzeit: bei langsamen Bildern (Demo-Zeit je Bild ≤ 0,25 s) war der Text sonst noch zu sehen, wenn die Hecke schon verdeckte. */
    function seamO(t) { var D = DM.duration; return t > D - 1.4 ? 1 - sm((t - (D - 1.4)) / 0.45) : sm((t - 0.9) / 0.45); }
    function demoApply(t) { var s = demoAt(t), so = s.cam ? seamO(s.t) : 1; p = ps = s.q; demoCam = s.cam; dzDemo = s.clean; root.style.setProperty('--seam-o', so.toFixed(3)); root.classList.toggle('jr-seam', so < 1); ui(s.q); return s; }
    function canDemo() { return !!(DM && running && gl && mode !== 'static' && !RMQ.matches); }
    function demoUi() {
      var g = root.querySelector('.jr-demo'); if (!g) return; g.hidden = !canDemo() && !demo;
      var tg = g.querySelector('[data-demo="toggle"]'), sp = g.querySelector('[data-demo="stop"]'), on = !!(demo && !demo.paused);
      if (tg) { tg.setAttribute('aria-pressed', String(on)); var l = tg.querySelector('span') || tg; l.textContent = !demo ? 'Demo-Rundlauf starten' : on ? 'Pause' : 'Fortsetzen'; }
      if (sp) sp.hidden = !demo;
      root.classList.toggle('jr-demo-on', !!demo);
    }
    function demoStart() {
      if (destroyed || demo || !canDemo()) return false;
      demo = { el: 0, paused: false, sy: win.scrollY, loops: 0 }; tau = C.smoothing.tauMs; demoApply(0); demoUi(); emit('demo-change', { state: 'running', t: 0 }); request(); return true;
    }
    function demoPause(on) { if (!demo) return; demo.paused = on !== undefined ? !!on : !demo.paused; demoUi(); emit('demo-change', { state: demo.paused ? 'paused' : 'running', t: +demo.el.toFixed(2) }); if (!demo.paused) { lastT = 0; request(); } }
    /* Beenden: das Bild bleibt, wo die Demo stand; im Scrollmodus folgt die Seite dem Fortschritt (kein Sprung).
       Durch Scrollen beendet (byScroll): die Kamera gleitet zur Scrollposition. */
    function demoStop(byScroll) {
      if (!demo) return; var t = demo.el; demo = null; dzDemo = null; root.classList.remove('jr-seam');
      if (demoCam) { demoCam = null; p = ps = demoAt(t).q; }
      if (mode === 'live' && !byScroll) { var top = root.getBoundingClientRect().top + win.scrollY, span = root.offsetHeight - win.innerHeight; win.scrollTo({ top: Math.round(top + p * span - (p >= 1 ? 2 : 0)), behavior: 'instant' }); }
      demoUi(); emit('demo-change', { state: 'stopped', t: +t.toFixed(2) }); ui(p); if (running) request();
    }
    function step(now) {
      raf = 0; if (!running) return; if (!show()) { lastT = 0; return; } /* V17.1: kein Bild mehr, wenn die Szene inzwischen unsichtbar ist */ var need = dirty, more = false; dirty = false; var d = p - ps; var raw = lastT ? now - lastT : 0, dt = lastT ? Math.min(100, raw) : 16; lastT = now;
      /* Texturen: das erste 3D-Bild höchstens 1,5 s auf die Materialtexturen warten lassen (bis dahin bleibt das Standbild) */
      if (!ready && TX.state === 'loading' && Date.now() - TX.t0 < 1500) { dirty = true; cont(); return; }
      /* Demo: Zeit nur mit tatsächlich gezeichneten Bildern fortschreiben (je Bild höchstens 0,25 s) */
      if (demo && !demo.paused) { var dl = demo.el + Math.min(250, raw) / 1000; if (dl >= DM.duration) demo.loops++; demo.el = dl % DM.duration; demoApply(demo.el); d = 0; need = true; more = true; }
      /* zeitbasierte Glättung: unabhängig von der Bildrate, kein langes Hinterherlaufen */
      if (Math.abs(d) > 0.0004) { ps += d * (1 - Math.exp(-dt / tau)); need = true; } else if (d !== 0) { ps = p; need = true; }
      if (Math.abs(p - ps) < 0.002) tau = C.smoothing.tauMs;
      /* Scan-Kante: einmalig, 1,2 s, weich beschleunigt und abgebremst */
      if (scan.state === 'wait' && now >= scan.start) scan.state = 'run';
      if (scan.state === 'wait') more = true;
      if (scan.state === 'run') { var k = (now - scan.start) / SCAN_MS; if (k >= 1) { scan.state = 'done'; scan.end = now; sweep = 1e4; } else { sweep = -8 + easeIO(k) * 30; } need = true; }
      /* Hervorhebung am Waschtisch: 0,28 s ein, 1,4 s halten, 0,9 s aus – bei jedem neuen Betreten des Bads */
      /* V17: Beschriftung nach der tatsächlichen Kameraposition (ps) – nicht schon während der Fahrt durch andere Räume */
      var ha = hiAmt(ps), hOld = hiNow; hiNow = 0; if (mode !== 'static') root.classList.toggle('jr-hi', ha > 0.4);
      if (ha < 0.1) { pulse.armed = true; pulse.t0 = 0; }
      else if (!RMQ.matches) {
        if (pulse.armed && ha > 0.5) { pulse.armed = false; pulse.t0 = now; }
        if (pulse.t0) { var tt = now - pulse.t0, env = tt < 280 ? tt / 280 : tt < 1680 ? 1 : Math.max(0, 1 - (tt - 1680) / 900); hiNow = ha * env * 0.95; pulse.last = hiNow; if (tt < 2600) more = true; }
      }
      if (hiNow !== hOld) need = true;
      /* Belichtung nachführen */
      var cn = camNow(ps).e, et = expoTarget(insideAmt(cn), cn);
      if (expoCur < 0 || RMQ.matches) { if (expoCur !== et) need = true; expoCur = et; }
      else if (Math.abs(et - expoCur) > 0.002) { expoCur += (et - expoCur) * (1 - Math.exp(-(raw ? Math.min(1000, raw) : 16) / 450)); need = true; } /* zeitbasiert auch bei langsamen Bildern (sonst ≈20 Bilder Nachlauf) */ else if (expoCur !== et) { expoCur = et; need = true; }
      var windy = windOn(now);
      if (windy && now - lastDraw >= 1000 / WIND.maxFps - 2) need = true;
      if (need || !ready) {
        if (raw && lastDrew) { adapt(raw); if (inline3d) perfCheck(raw); }
        windT = now / 1000; draw(); lastDraw = now; lastDrew = true;
        if (!ready) { ready = true; root.classList.add('jr-ready'); }
      } else lastDrew = false;
      if (!visible || doc.hidden) { lastT = 0; return; }
      if (need || more) cont();
      /* nur Wind: nächstes Bild erst nach 1/maxFps planen (keine leeren Bildaufrufe dazwischen) */
      else if (windy) { if (!windTimer) windTimer = win.setTimeout(function () { windTimer = 0; cont(); }, Math.max(4, 1000 / WIND.maxFps - (win.performance.now() - lastDraw))); lastT = 0; }
      else lastT = 0;
    }
    var windTimer = 0;
    var lastDrew = false;
    /* request(): von aussen (Grösse, Kamera, Sichtbarkeit, Texturen …) → nächstes Bild sicher zeichnen.
       Die Fortsetzung innerhalb von step() (Glättung, Wind) plant ohne diese Markierung. */
    var dirty = true;
    /* V17.1: ausserhalb des Sichtbereichs bzw. bei verstecktem Tab wird nichts geplant – die Markierung bleibt und das
       nächste Bild entsteht, sobald IntersectionObserver/visibilitychange die Szene wieder sichtbar melden */
    /* zusätzlich synchron die Lage im Fenster prüfen: unabhängig davon, wann der IntersectionObserver meldet (bei langsamer
       Grafik kann das mehrere Bilder dauern) */
    function show() { if (!visible || doc.hidden) return false; var r = root.getBoundingClientRect(), vh = win.innerHeight || doc.documentElement.clientHeight; return r.bottom > 0 && r.top < vh && r.width > 0; }
    function request() { dirty = true; if (!raf && running && show()) raf = win.requestAnimationFrame(step); }
    function cont() { if (!raf && running && show()) raf = win.requestAnimationFrame(step); }

    /* ---------- HTML-Einblendungen und Ereignisse aus dem Fortschritt ---------- */
    function stationOf(q) { for (var i = 0; i < ST.length; i++) if (q < ST[i].b || i === ST.length - 1) return i; return 0; }
    function ui(q) {
      var i = stationOf(q);
      if (i !== lastSt) {
        lastSt = i; cur = i; root.dataset.st = i; dzOv = null; root.querySelectorAll('.jr-still-v').forEach(function (x) { x.classList.remove('on'); });
        root.querySelectorAll('.jr-st').forEach(function (el, j) { var on = j === i; el.classList.toggle('on', on); el.setAttribute('aria-hidden', String(!on)); if (on) el.removeAttribute('inert'); else el.setAttribute('inert', ''); });
        root.querySelectorAll('.jr-nav button').forEach(function (b, j) { b.classList.toggle('on', j === i); if (j === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
        /* V17: waagrecht scrollbare Stationsleiste (Smartphone) – aktive Station mittig sichtbar, ohne die Seite zu verschieben */
        var nvEl = root.querySelector('.jr-nav'), onB = root.querySelectorAll('.jr-nav button')[i];
        if (nvEl && onB && nvEl.scrollWidth > nvEl.clientWidth + 2) { var li = onB.parentNode, tl = li.offsetLeft - (nvEl.clientWidth - li.offsetWidth) / 2; try { nvEl.scrollTo({ left: Math.max(0, tl), behavior: RMQ.matches ? 'auto' : 'smooth' }); } catch (e2) { nvEl.scrollLeft = Math.max(0, tl); } }
        if (started) emit('station-change', { station: ST[i].k, index: i, progress: Math.round(q * 1000) / 1000 });
      }
      var bar = root.querySelector('.jr-bar i'); if (bar) bar.style.transform = 'scaleY(' + q.toFixed(4) + ')';
      if (!dzOv) cmpUi(null);
      if (mode !== 'static') syncDet(q);
    }
    function setProgress(q) { if (destroyed) return; q = Math.max(0, Math.min(1, q)); if (Math.abs(q - p) < 0.00001) return; p = q; lastInput = win.performance.now(); ui(q); if (running) request(); }
    function glide(q, ms) { tau = ms || C.smoothing.jumpTauMs; setProgress(q); }

    /* ---------- WebGL-Start, Fehler, Freigabe ---------- */
    function fail(code) {
      emit('tour-error', { code: code, fallback: 'stills' });
      if (inline3d) { end3d('3D wurde beendet. Sie sehen Bilder derselben Szene.'); return; }
      stopGL(); setStatic();
    }
    function initGL() {
      if (!canvas) { return 'WEBGL_UNAVAILABLE'; }
      try { gl = canvas.getContext('webgl', { antialias: true, alpha: false, powerPreference: 'low-power' }); } catch (e) { gl = null; }
      if (!gl) return 'WEBGL_UNAVAILABLE';
      try {
        ensureBuilt();
        EXT.der = !!gl.getExtension('OES_standard_derivatives');
        EXT.an = gl.getExtension('EXT_texture_filter_anisotropic') || gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
        if (EXT.an) EXT.anMax = Math.min(8, gl.getParameter(EXT.an.MAX_TEXTURE_MAX_ANISOTROPY_EXT) || 1);
        /* Software-Grafik (z. B. SwiftShader, llvmpipe – Rechner ohne nutzbare GPU): ohne anisotrope Filterung,
           einfachere Mipmap-Filterung und Start mit 60 % Auflösung. Auf echten GPUs bleibt alles unverändert. */
        var rn = String(gl.getParameter(gl.RENDERER) || '');
        if (/^WebKit WebGL$/.test(rn)) { var dri = gl.getExtension('WEBGL_debug_renderer_info'); if (dri) rn = String(gl.getParameter(dri.UNMASKED_RENDERER_WEBGL) || rn); }
        EXT.sw = /swiftshader|llvmpipe|softpipe|software|basic render/i.test(rn);
        if (EXT.sw && !win.IR_FORCE_HQ) { EXT.an = null; EXT.anMax = 1; if (!rsLock) rs = 0.5; } else EXT.sw = EXT.sw ? 'hq' : false;
        var ca = gl.getContextAttributes(); A2C = !!(ca && ca.antialias) && (gl.getParameter(gl.SAMPLES) || 0) > 1;
        PMN = progM(false); PMDV = {}; PL = prog(VSL, FSL); PS = prog(VSS, FSS); PG = prog(VSG, FSG); PF = prog(VSF, FSF(EXT.der, A2C)); PH_ = prog(VSH, FSH); PT = prog(VST, FST);
        NATTR = Math.min(8, gl.getParameter(gl.MAX_VERTEX_ATTRIBS) || 8);
        TX.n1 = mkTex(1, new Uint8Array([128, 128, 128, 128]));
      } catch (e) { if (win.console) win.console.warn('ImmoReady-Rundgang:', e && e.message); return 'WEBGL_INIT_FAILED'; }
      LUT = mkLut(); CUBE0 = mkCube(1); TEX0 = mkTex(1, new Uint8Array([20, 20, 22, 255])); NZ = mkNoise();
      sets = [upload(G, null, null, 4), upload(INT, null, null, 3), upload(ENV, null, null, 30), upload(D, doorM, function (q) { return doorAngle(q) / D_HT.angle; }), upload(A, aptM, function (q) { return aptAngle(q) / D_WT.angle; }), upload(TT, terM, function (q) { return terSlide(q) / D_TT.slide; }), upload(SKY)];
      extra = {
        gz: { p: vbo(GZ.P), n: vbo(GZ.N), wc: vbo(GZ.WC), ws: vbo(GZ.WS), nm: GZ.P.length / 3 },
        fol: { p: vbo(FOL.P), uv: vbo(FOL.U), c: vbo(FOL.C), wv: vbo(FOL.WV), lt: vbo(FOL.L), nm: FOL.P.length / 3 },
        hal: { p: vbo(HAL.P), q: vbo(HAL.Q), c: vbo(HAL.C), nm: HAL.P.length / 3 },
        tg: [[TG, null], [TGD, doorM], [TGT, terM]].map(function (x) {
          var P = x[0].P, panes = []; for (var s0 = 0; s0 < P.length / 3; s0 += 6) { var c = [0, 0, 0]; for (var k = 0; k < 6; k++) { c[0] += P[(s0 + k) * 3] / 6; c[1] += P[(s0 + k) * 3 + 1] / 6; c[2] += P[(s0 + k) * 3 + 2] / 6; } panes.push({ s: s0, c: c }); }
          return { p: vbo(P), n: vbo(x[0].N), nm: P.length / 3, M: x[1], panes: x[1] ? null : panes };
        })
      };
      if (TX.imgs) uploadTex();
      labels = Array.prototype.map.call(stage.querySelectorAll('[data-w]'), function (el) { return { el: el, w: el.dataset.w.split(',').map(Number) }; });
      capEl = stage.querySelector('.jr-tech-c');
      hots = Array.prototype.map.call(stage.querySelectorAll('[data-hot]'), function (el) { return { el: el, w: el.dataset.hot.split(',').map(Number), st: +el.dataset.st }; });
      var weak = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) || (navigator.deviceMemory && navigator.deviceMemory <= 4);
      dpr = Math.min(win.devicePixelRatio || 1, weak ? 1 : 1.5); resize(); running = true; ps = p; expoCur = -1; lastInput = win.performance.now();
      if (win.ResizeObserver) { ro = new win.ResizeObserver(function () { resize(); request(); }); ro.observe(stage); }
      if (win.IntersectionObserver) { io = new win.IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) request(); else if (windTimer) { win.clearTimeout(windTimer); windTimer = 0; } }); io.observe(root); }
      on(doc, 'visibilitychange', function () { if (!doc.hidden) request(); else if (windTimer) { win.clearTimeout(windTimer); windTimer = 0; } });
      on(canvas, 'webglcontextlost', function (e) { e.preventDefault(); if (!destroyed && running && e.target === canvas) fail('WEBGL_CONTEXT_LOST'); }); /* eigenes Beenden (stopGL) ist kein Fehler */
      /* Scan nur beim ersten Start auf der Gesamtansicht und ohne «Bewegung reduzieren» */
      if (scan.count === 0 && !RMQ.matches && p < ST[0].b) { scan.count = 1; scan.state = 'wait'; scan.start = win.performance.now() + SCAN_DELAY; sweep = -8; }
      else { scan.state = 'done'; sweep = 1e4; }
      request();
      return null;
    }
    function stopGL() {
      running = false; if (raf) { win.cancelAnimationFrame(raf); raf = 0; } if (windTimer) { win.clearTimeout(windTimer); windTimer = 0; }
      if (demo || demoCam) { demo = null; demoCam = null; dzDemo = null; } root.classList.remove('jr-seam'); demoUi();
      if (ro) { ro.disconnect(); ro = null; } if (io) { io.disconnect(); io = null; }
      if (gl) {
        try {
          buffers.forEach(function (b) { gl.deleteBuffer(b); }); textures.forEach(function (t) { gl.deleteTexture(t); });
          progs.forEach(function (q) { gl.deleteProgram(q); }); shaders.forEach(function (s) { gl.deleteShader(s); });
          if (probeFB) gl.deleteFramebuffer(probeFB); if (probeRB) gl.deleteRenderbuffer(probeRB); if (MIR.fb) gl.deleteFramebuffer(MIR.fb); if (MIR.rb) gl.deleteRenderbuffer(MIR.rb);
          var ext = gl.getExtension('WEBGL_lose_context'); if (ext && !gl.isContextLost()) ext.loseContext();
        } catch (e) {}
      }
      probeFB = probeRB = null; probeN = 0; PROBES.forEach(function (pb) { pb.tex = null; }); MIR.fb = MIR.rb = MIR.tex = null; MIR.w = MIR.h = 0; LUT = CUBE0 = TEX0 = NZ = null; curProbe = null;
      buffers = []; shaders = []; textures = []; progs = []; sets = []; extra = null; gl = null; PMN = PL = PS = PG = PF = PH_ = PT = null; PMDV = {}; if (warmId) { if (win.cancelIdleCallback) win.cancelIdleCallback(warmId); win.clearTimeout(warmId); warmId = 0; } TX.t1 = TX.t2 = TX.lb = TX.n1 = null; ready = false; root.classList.remove('jr-ready');
      if (scan.state !== 'done') { scan.state = 'done'; sweep = 1e4; }
    }

    /* ---------- Modi: Standbilder, Stationen, Scroll ---------- */
    function showStill(i) { cur = i; ui(ST[i].hold); root.querySelectorAll('.jr-still').forEach(function (im, j) { im.classList.toggle('on', j === i); }); root.querySelectorAll('.jr-det [data-det]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.detI === '-1')); }); if (mode === 'static') cmpAvail(); }
    function setStatic() { mode = 'static'; root.classList.add('jr-static'); root.classList.remove('jr-live', 'jr-button'); showStill(cur); cmpAvail(); }
    /* Bildmodus: Vergleich nur anbieten, wenn ein «Vorher»-Bild derselben Kamera vorliegt (Komponente ohne Vorher-Bilder: ausgeblendet) */
    /* je gezeigtem Bild (Station oder Nahansicht): ohne sichtbaren Unterschied gibt es kein «Vorher»-Bild und keinen Vergleich */
    function cmpAvail() {
      var on = root.querySelector('.jr-still.on:not(.jr-still-v)'), n = on && on.dataset.n, g = root.querySelectorAll('.jr-st')[cur];
      root.querySelectorAll('.jr-cmp').forEach(function (x) { x.classList.remove('jr-cmp-nov'); });
      g = g && g.querySelector('.jr-cmp'); if (g) g.classList.toggle('jr-cmp-nov', !(n && root.querySelector('.jr-still-v[data-v="' + n + '"]')));
      cmpoSync();
    }
    /* Überarbeitung 2: Vergleich am Bild (Handy, Bildmodus, Handy-3D): gleiche Verfügbarkeit wie im Stationstext */
    function cmpoSync() {
      var o = root.querySelector('.jr-cmpo'); if (!o) return;
      var i = currentIndex(), g = root.querySelectorAll('.jr-st')[i], k = ST[i] && ST[i].k; g = g && g.querySelector('.jr-cmp');
      var ok = !!g && DZ.some(function (z) { return z.st === k; }) && (mode === 'static' || inline3d) && !g.classList.contains(inline3d ? 'jr-cmp-nov3' : 'jr-cmp-nov');
      o.hidden = !ok;
    }
    /* Handy und niedrige Bildschirme: Bildmodus zuerst; «3D-Ansicht starten» startet dieselbe Szene im Stationsmodus
       (gleicher Fortschritt, gleiche Schleife, kein Festhalten beim Scrollen) innerhalb des Bildrahmens. Läuft sie auf dem
       Gerät nicht flüssig (gemessene Bildzeiten), kehrt sie mit Hinweis zu den Bildern derselben Szene zurück. */
    var inline3d = false, perf = null, PERF_MS = C.mobile3d ? C.mobile3d.maxFrameMs : 60;
    function canOffer3d() { return !!(win.WebGLRenderingContext && canvas) && !opts.no3dOffer; }
    function set3dBtn(on) { root.querySelectorAll('[data-3d]').forEach(function (b) { b.hidden = !canOffer3d(); b.setAttribute('aria-pressed', String(!!on)); var l = b.querySelector('span') || b; l.textContent = on ? (b.dataset.off || 'Bilder statt 3D') : (b.dataset.on || '3D-Ansicht starten'); }); }
    function offer3d() { set3dBtn(false); }
    function note3d(t) { var n = root.querySelector('.jr-3d-note'); if (n) { n.textContent = t || ''; n.hidden = !t; } }
    function start3D() {
      if (destroyed || inline3d || mode !== 'static' || !canOffer3d()) return false;
      inline3d = true; note3d(''); root.classList.add('jr-3d-wait'); p = ps = ST[cur].hold; schedule(start); return true;
    }
    function end3d(msg) {
      if (!inline3d) return; inline3d = false; perf = null; if (gl || running) stopGL();
      /* abgegebener Kontext lässt sich nicht wieder öffnen: frische Zeichenfläche für einen späteren Neustart */
      if (canvas && canvas.parentNode) { var nc = canvas.cloneNode(false); canvas.parentNode.replaceChild(nc, canvas); canvas = nc; }
      root.classList.remove('jr-3d', 'jr-3d-wait', 'jr-ready'); setStatic(); set3dBtn(false); if (msg) note3d(msg);
    }
    function perfCheck(raw) {
      if (!perf || !raw) return; perf.push(raw); if (perf.length < 12) return;
      var a = perf.slice().sort(function (x, y) { return x - y; }), med = a[a.length >> 1]; perf = null;
      if (med > (win.IR_PERF_MS || PERF_MS) && !win.IR_NO_PERF_FALLBACK) { emit('tour-error', { code: 'TOO_SLOW', fallback: 'stills' }); end3d('3D läuft auf diesem Gerät nicht flüssig. Sie sehen Bilder derselben Szene.'); }
    }
    function scrollProg() { var r = root.getBoundingClientRect(); var span = root.offsetHeight - win.innerHeight; return span > 0 ? (-r.top) / span : 0; }
    /* Vergleich an der Station: im 3D setzt er den Reinigungsstand der Zonen dieser Station (Vorrang vor dem Fortschritt),
       im Bildmodus zeigt «Vorher» das Bild derselben Kamera im Ausgangszustand. Stationswechsel stellt den Fortschrittszustand her. */
    function cmpUi(v) {
      var stEl = root.querySelectorAll('.jr-st')[cur]; if (!stEl) return;
      Array.prototype.forEach.call(stEl.querySelectorAll('[data-cmp]'), function (b) { b.setAttribute('aria-pressed', String(v !== null && +b.dataset.cmp === (v >= 0.5 ? 1 : 0) && (v === 0 || v === 1))); });
      root.querySelectorAll('.jr-cmpo [data-cmp]').forEach(function (b) { b.setAttribute('aria-pressed', String(v !== null && +b.dataset.cmp === (v >= 0.5 ? 1 : 0) && (v === 0 || v === 1))); });
      var r = stEl.querySelector('[data-cmpr]'); if (r) { var val = Math.round((v === null ? cmpAuto() : v) * 100); r.value = val; r.setAttribute('aria-valuetext', val + ' % gereinigt'); }
    }
    function cmpAuto() { var k = ST[cur].k, z = DZ.filter(function (x) { return x.st === k; })[0]; return z ? dzClean(z, mode === 'static' ? ST[cur].hold : ps) : 1; }
    function compare(v, snap) {
      var k = ST[cur].k; if (!DZ.some(function (z) { return z.st === k; })) return;
      if (mode === 'static') {
        var vor = v < 0.5, img = root.querySelector('.jr-still.on:not(.jr-still-v)') || root.querySelector('.jr-still-v.on');
        var n = img && (img.dataset.n || img.dataset.v), vi = n && root.querySelector('.jr-still-v[data-v="' + n + '"]');
        root.querySelectorAll('.jr-still-v').forEach(function (x) { x.classList.remove('on'); });
        if (vi) { var base = root.querySelector('.jr-still[data-n="' + n + '"]'); if (base) base.classList.toggle('on', !vor); vi.classList.toggle('on', vor); }
        cmpUi(vor ? 0 : 1); return;
      }
      dzOv = { st: k, v: Math.max(0, Math.min(1, v)) }; cmpUi(snap ? v : dzOv.v); lastInput = win.performance.now(); if (running) request();
    }
    function goStation(i) {
      if (destroyed) return; i = Math.max(0, Math.min(ST.length - 1, i | 0)); var q = ST[i].hold; cur = i;
      if (mode === 'live') { var top = root.getBoundingClientRect().top + win.scrollY; var span = root.offsetHeight - win.innerHeight; glide(q, C.smoothing.jumpTauMs); win.scrollTo({ top: Math.round(top + q * span + (i === ST.length - 1 ? -2 : 0)), behavior: 'instant' }); }
      else if (mode === 'button') { glide(q, RMQ.matches ? 1 : C.smoothing.stepsTauMs); }
      else showStill(i);
    }
    function currentIndex() { return mode === 'static' ? cur : stationOf(p); }
    /* Nahansichten einer Station (rise.json → details): 3D fährt zum Fortschritt q, im Bildmodus wechselt das Bild */
    function goDetail(btn) {
      if (destroyed) return; var q = +btn.dataset.det, k = +btn.dataset.detI, grp = btn.closest('.jr-det');
      if (grp) grp.querySelectorAll('[data-det]').forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
      if (mode === 'live') { var top = root.getBoundingClientRect().top + win.scrollY, span = root.offsetHeight - win.innerHeight; glide(q, C.smoothing.jumpTauMs); win.scrollTo({ top: Math.round(top + q * span), behavior: 'instant' }); }
      else if (mode === 'button') glide(q, RMQ.matches ? 1 : C.smoothing.stepsTauMs);
      else { root.querySelectorAll('.jr-still-v').forEach(function (x) { x.classList.remove('on'); }); root.querySelectorAll('.jr-still').forEach(function (im, j) { im.classList.toggle('on', k < 0 ? j === cur : im.dataset.detStill === String(k)); }); cmpUi(null); cmpAvail(); }
    }
    function syncDet(q) {
      var best = null, bd = 0.012; root.querySelectorAll('.jr-st.on [data-det]').forEach(function (b) { var d = Math.abs(+b.dataset.det - q); if (d < bd) { bd = d; best = b; } });
      if (best) root.querySelectorAll('.jr-st.on [data-det]').forEach(function (b) { b.setAttribute('aria-pressed', String(b === best)); });
      /* Überarbeitung 2: Nahansicht (Waschtisch, WC) → kompakter Stationstext */
      root.classList.toggle('jr-close', !!best && best.dataset.detI !== '-1');
      /* Vergleich nur, wo er etwas zeigt: wie im Bildmodus gilt das «Vorher»-Bild derselben Ansicht als Beleg (render-stills verwirft es
         ohne sichtbaren Unterschied, z. B. WC – dort liegt keine Reinigungszone im Bild). Ohne Vorher-Bilder im Dokument (Komponente)
         lässt sich das nicht beurteilen; der Vergleich bleibt dann sichtbar. */
      var g = root.querySelector('.jr-st.on .jr-cmp');
      if (g && root.querySelector('.jr-still-v')) {
        var dk = best ? +best.dataset.detI : -1, im = dk >= 0 ? root.querySelector('.jr-still[data-det-still="' + dk + '"]') : root.querySelectorAll('.jr-still')[stationOf(q)], n = im && im.dataset.n;
        g.classList.toggle('jr-cmp-nov3', !!n && !root.querySelector('.jr-still-v[data-v="' + n + '"]'));
      }
      cmpoSync();
    }
    /* «Details ansehen»: erklärende Überlagerungen zurücknehmen (Titel, Vergleich, Stationen und Anfrage bleiben) */
    function setClean(on) {
      root.classList.toggle('jr-clean', !!on);
      root.querySelectorAll('[data-view]').forEach(function (b) { b.setAttribute('aria-pressed', String(!!on)); b.textContent = on ? 'Text einblenden' : 'Details ansehen'; });
      if (running) request();
    }
    /* Auswahl in der Wohnung (Reinigung · Räumung · Leerstand): Klick, Tastatur, Touch – Text immer sichtbar */
    function choose(btn, focus) {
      var g = btn.closest('.jr-choice'); if (!g) return; var key = btn.dataset.choice; if (SERVICES.indexOf(key) < 0) return;
      g.querySelectorAll('[data-choice]').forEach(function (b) { var onB = b === btn; b.setAttribute('aria-checked', String(onB)); b.tabIndex = onB ? 0 : -1; b.classList.toggle('on', onB); });
      g.querySelectorAll('[data-choice-text]').forEach(function (t) { t.hidden = t.dataset.choiceText !== key; });
      var cta = g.querySelector('[data-choice-cta]'); if (cta) { cta.dataset.pre = key; var lab = cta.querySelector('.jr-cl'); if (lab) lab.textContent = btn.dataset.cta || lab.textContent; }
      if (focus) btn.focus();
    }
    function skipTour() {
      var r = root.getBoundingClientRect(), y = r.bottom + win.scrollY;
      win.scrollTo({ top: Math.round(y), behavior: RMQ.matches ? 'instant' : 'smooth' });
    }
    on(root, 'click', function (e) {
      var vw = e.target.closest('[data-view]'); if (vw && root.contains(vw)) { e.preventDefault(); setClean(!root.classList.contains('jr-clean')); return; }
      var dm = e.target.closest('[data-demo]'); if (dm && root.contains(dm)) { e.preventDefault(); if (dm.dataset.demo === 'stop') demoStop(false); else if (demo) demoPause(); else demoStart(); return; }
      /* jede andere Bedienung (Station, Vergleich, Nahansicht, Anfrage, Überspringen) beendet die Demo; Licht und Ansicht nicht */
      if (demo && e.target.closest('a,button,input') && !e.target.closest('[data-light]')) demoStop(false);
      var ch = e.target.closest('[data-choice]'); if (ch && root.contains(ch)) { e.preventDefault(); choose(ch, false); return; }
      var lb = e.target.closest('[data-light]'); if (lb && root.contains(lb)) { e.preventDefault(); setDaylight(lb.dataset.light === 'tag'); return; }
      var cb = e.target.closest('[data-cmp]'); if (cb && root.contains(cb)) { e.preventDefault(); compare(+cb.dataset.cmp, true); return; }
      var b3 = e.target.closest('[data-3d]'); if (b3 && root.contains(b3)) { e.preventDefault(); if (inline3d) end3d(); else start3D(); return; }
      var dtb = e.target.closest('[data-det]'); if (dtb && root.contains(dtb)) { e.preventDefault(); goDetail(dtb); return; }
      var g = e.target.closest('[data-go]'); if (g && root.contains(g)) { e.preventDefault(); goStation(+g.dataset.go); return; }
      var s = e.target.closest('[data-step]'); if (s && root.contains(s)) { e.preventDefault(); goStation(currentIndex() + (+s.dataset.step)); return; }
      var sk = e.target.closest('[data-skip]'); if (sk && root.contains(sk)) { e.preventDefault(); skipTour(); return; }
      var ct = e.target.closest('a[data-contact]');
      if (ct && root.contains(ct)) {
        var dc = { station: ST[currentIndex()].k, source: 'tour', version: C.eventsVersion };
        emit('request-contact', dc);
        if (opts.interceptContact && opts.interceptContact(dc)) { e.preventDefault(); e.stopPropagation(); }
        return;
      }
      var a = e.target.closest('a[href="#offerte"]');
      if (a && root.contains(a)) {
        var svc = a.dataset.pre || ''; if (svc && SERVICES.indexOf(svc) < 0) svc = '';
        var detail = { service: svc, station: ST[currentIndex()].k, source: 'tour', version: C.eventsVersion };
        emit('request-quote', detail);
        if (opts.interceptQuote && opts.interceptQuote(detail)) { e.preventDefault(); e.stopPropagation(); }
      }
    });
    on(root, 'input', function (e) { var r = e.target.closest && e.target.closest('[data-cmpr]'); if (r && root.contains(r)) { if (demo) demoStop(false); compare(+r.value / 100, false); } });
    on(root, 'keydown', function (e) {
      var d = (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? 1 : (e.key === 'ArrowLeft' || e.key === 'ArrowUp') ? -1 : 0;
      var og = e.target.closest && e.target.closest('.jr-choice-opts');
      if (og && (d || e.key === 'Home' || e.key === 'End')) {
        var bs = Array.prototype.slice.call(og.querySelectorAll('[data-choice]')), k = bs.indexOf(e.target.closest('[data-choice]'));
        var n = e.key === 'Home' ? 0 : e.key === 'End' ? bs.length - 1 : (k + d + bs.length) % bs.length;
        e.preventDefault(); choose(bs[n], true); return;
      }
      if (mode === 'live' || !e.target.closest('.jr-nav') || !d) return;
      e.preventDefault(); if (demo) demoStop(false); goStation(currentIndex() + d); var b = root.querySelectorAll('.jr-nav button')[cur]; if (b) b.focus();
    });
    /* Eingaben halten den Wind kurz am Leben (danach steht die Szene still) */
    ['pointermove', 'pointerdown', 'wheel', 'keydown', 'touchstart'].forEach(function (ev) { on(root, ev, function () { if (running && win.performance.now() - lastInput > 250) poke(); }, { passive: true }); });
    if (reqMode === 'scroll') on(win, 'scroll', function () { /* Demo im Scrollmodus: eigenes Scrollen beendet sie, danach folgt die Kamera wieder der Seite (Stationsmodus: ausserhalb des Bildes steht sie still) */ if (demo && mode === 'live') { if (Math.abs(win.scrollY - demo.sy) < 6) return; demoStop(true); } /* V17.1: ausserhalb des Sichtbereichs ohne Bildanforderung (Fortschritt bleibt am Rand) */ if (!show()) { if (mode === 'live' && !scrollTick) setProgress(scrollProg()); return; } if (!scrollTick) { scrollTick = true; win.requestAnimationFrame(function () { scrollTick = false; if (mode === 'live') setProgress(scrollProg()); }); } }, { passive: true });
    function prefChange() { if (demo && RMQ.matches) demoStop(false); if (mode !== 'static' && !inline3d && (SMALL.matches || (RMQ.matches && reqMode === 'scroll'))) { stopGL(); setStatic(); } }
    onMQ(RMQ, prefChange); onMQ(SMALL, prefChange);

    /* Ereignisse erst nach dem Start: Listener (z. B. Velo in $w.onReady) verpassen nichts */
    function ready_(m) { started = true; emit('tour-ready', { version: C.version, mode: m }); var i = currentIndex(); emit('station-change', { station: ST[i].k, index: i, progress: Math.round((mode === 'static' ? ST[i].hold : p) * 1000) / 1000 }); }
    function start() {
      startTimer = 0; idleId = 0; if (destroyed) return;
      if (!inline3d && (SMALL.matches || (RMQ.matches && reqMode === 'scroll'))) { setStatic(); ready_('stills'); offer3d(); return; }
      /* Texturen und vorab gerechnetes Licht nur laden, wenn 3D wirklich startet (nicht auf Smartphones) */
      if (TX.state === 'none') loadTex();
      if (pbState === 'none') loadBake();
      /* lange Rechenarbeit in Etappen, damit Eingaben zwischendurch verarbeitet werden */
      if (!baked) { if (!buildStep()) { schedule(start); return; } }
      if (inline3d) { root.classList.add('jr-3d'); mode = 'button'; }
      else if (reqMode === 'scroll') { root.classList.add('jr-live'); mode = 'live'; } else { root.classList.add('jr-live', 'jr-button'); mode = 'button'; }
      if (!inline3d) root.classList.remove('jr-static');
      if (mode === 'live') { p = Math.max(0, Math.min(1, scrollProg())); ui(p); } else p = ST[cur].hold;
      var err = initGL();
      if (err) { stopGL(); if (inline3d) end3d(); setStatic(); emit('tour-error', { code: err, fallback: 'stills' }); ready_('stills'); return; }
      ps = p; ui(p); setDaylight(DAY); demoUi(); dzWarm();
      if (inline3d) { perf = []; root.classList.remove('jr-3d-wait'); set3dBtn(true); }
      ready_('webgl');
    }

    /* Startzustand: Station 1 als Standbild + Text sofort; 3D danach */
    showStill(0);
    root.querySelectorAll('.jr-choice').forEach(function (g) { var f = g.querySelector('[data-choice][aria-checked="true"]') || g.querySelector('[data-choice]'); if (f) choose(f, false); });
    if (SMALL.matches || (RMQ.matches && reqMode === 'scroll')) setStatic();
    else root.classList.add('jr-live'), reqMode === 'steps' && root.classList.add('jr-button');
    function schedule(fn) { if (destroyed) return; if (win.requestIdleCallback) idleId = win.requestIdleCallback(fn, { timeout: 600 }); else startTimer = win.setTimeout(fn, 60); }
    var later = function () { schedule(start); };
    var startAfterLoad = function () { if (doc.readyState === 'complete') later(); else on(win, 'load', later, { once: true }); };
    if (opts.deferStart === false) { ensureBuilt(); start(); }
    /* Fertigstellung: Auf der Seite steht der Rundgang als optionaler Abschnitt weiter unten. Geometrie, Texturen, Lichtdaten
       und WebGL erst vorbereiten, wenn er in Sichtnähe kommt (1,5 Bildschirmhöhen) – der Seitenstart bleibt frei.
       Bildmodus (Smartphone, Bewegung reduzieren) startet wie bisher sofort, weil er nichts lädt. */
    else if (opts.lazyStart && win.IntersectionObserver && !(SMALL.matches || (RMQ.matches && reqMode === 'scroll'))) {
      var lazyIO = new win.IntersectionObserver(function (es) {
        if (!es[0].isIntersecting || destroyed) return;
        lazyIO.disconnect(); startAfterLoad();
      }, { rootMargin: '150% 0px 150% 0px' });
      lazyIO.observe(root);
      disposers.push(function () { lazyIO.disconnect(); });
    }
    else startAfterLoad();

    /* Routenprüfung: Abstand der Kamera zu allen Wänden und Möbeln entlang der ganzen Fahrt (interpoliert) */
    function checkRoute(n) {
      ensureGeo();
      var bad = [], r = C.routeClearance;
      for (var i = 0; i <= n; i++) { var q = i / n, e = camAt(q).e; WALLS.forEach(function (b, j) { if (e[0] > b[0] - r && e[0] < b[1] + r && e[1] > b[2] - r && e[1] < b[3] + r && e[2] > b[4] - r && e[2] < b[5] + r) bad.push([+q.toFixed(3), j]); }); }
      return bad;
    }
    /* Kennzahlen der Fahrt: grösste Drehung (Grad je 1 % Fortschritt), grösster Bildwinkel, Türdurchgänge */
    function routeStats(n) {
      var maxRot = 0, maxRotAt = 0, maxFov = 0, prev = null, passes = [];
      for (var i = 0; i <= n; i++) {
        var q = i / n, c = camAt(q);
        if (prev) {
          var dYaw = Math.abs(c.yaw - prev.yaw), dPit = Math.abs(c.pitch - prev.pitch), rot = Math.hypot(dYaw * Math.cos(c.pitch), dPit) * 180 / Math.PI * (n / 100);
          if (rot > maxRot) { maxRot = rot; maxRotAt = q; }
          var a = prev.e, b = c.e;
          if ((a[2] - 5.5) * (b[2] - 5.5) <= 0 && Math.abs(b[0]) < 1.5) passes.push({ door: 'haustuer', p: +q.toFixed(4), deg: Math.round(doorAngle(q) * 180 / Math.PI) });
          if ((a[0] - 3) * (b[0] - 3) <= 0 && b[2] > 2.3 && b[2] < 4.3) passes.push({ door: 'wohnungstuer', p: +q.toFixed(4), deg: Math.round(aptAngle(q) * 180 / Math.PI) });
          if ((a[2] - 5.5) * (b[2] - 5.5) <= 0 && b[0] > 5.5 && b[0] < 9) passes.push({ door: 'terrassentuer', p: +q.toFixed(4), slide: +terSlide(q).toFixed(3) });
        }
        maxFov = Math.max(maxFov, c.f); prev = c;
      }
      return { maxRotDegPerPercent: +maxRot.toFixed(1), at: +maxRotAt.toFixed(3), maxFovDeg: +(maxFov * 180 / Math.PI).toFixed(1), passes: passes };
    }
    /* Nahebene statt nur Kameramittelpunkt: Ecken und Kantenmitten der Nahebene (aus der inversen Bildmatrix, inkl.
       Objektivverschiebung) gegen alle Kollisionskörper und die bewegten Türflügel (orientierte Box im Türsystem).
       Liefert den kleinsten Abstand der Nahebene zu Geometrie; < 0 hiesse: eine Wand wird angeschnitten. */
    function inv4(m) {
      var a = m, o = new Array(16), b00 = a[0] * a[5] - a[1] * a[4], b01 = a[0] * a[6] - a[2] * a[4], b02 = a[0] * a[7] - a[3] * a[4], b03 = a[1] * a[6] - a[2] * a[5], b04 = a[1] * a[7] - a[3] * a[5], b05 = a[2] * a[7] - a[3] * a[6],
        b06 = a[8] * a[13] - a[9] * a[12], b07 = a[8] * a[14] - a[10] * a[12], b08 = a[8] * a[15] - a[11] * a[12], b09 = a[9] * a[14] - a[10] * a[13], b10 = a[9] * a[15] - a[11] * a[13], b11 = a[10] * a[15] - a[11] * a[14];
      var d = 1 / (b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06);
      o[0] = (a[5] * b11 - a[6] * b10 + a[7] * b09) * d; o[1] = (a[2] * b10 - a[1] * b11 - a[3] * b09) * d; o[2] = (a[13] * b05 - a[14] * b04 + a[15] * b03) * d; o[3] = (a[10] * b04 - a[9] * b05 - a[11] * b03) * d;
      o[4] = (a[6] * b08 - a[4] * b11 - a[7] * b07) * d; o[5] = (a[0] * b11 - a[2] * b08 + a[3] * b07) * d; o[6] = (a[14] * b02 - a[12] * b05 - a[15] * b01) * d; o[7] = (a[8] * b05 - a[10] * b02 + a[11] * b01) * d;
      o[8] = (a[4] * b10 - a[5] * b08 + a[7] * b06) * d; o[9] = (a[1] * b08 - a[0] * b10 - a[3] * b06) * d; o[10] = (a[12] * b04 - a[13] * b02 + a[15] * b00) * d; o[11] = (a[9] * b02 - a[8] * b04 - a[11] * b00) * d;
      o[12] = (a[5] * b07 - a[4] * b09 - a[6] * b06) * d; o[13] = (a[0] * b09 - a[1] * b07 + a[2] * b06) * d; o[14] = (a[13] * b01 - a[12] * b03 - a[14] * b00) * d; o[15] = (a[8] * b03 - a[9] * b01 + a[10] * b00) * d;
      return o;
    }
    function checkFrustum(n) {
      ensureGeo();
      function aabb(S) { var lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (var i = 0; i < S.P.length; i += 3) for (var k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], S.P[i + k]); hi[k] = Math.max(hi[k], S.P[i + k]); } return [lo, hi]; }
      function bd(p, lo, hi) { var dx = Math.max(lo[0] - p[0], 0, p[0] - hi[0]), dy = Math.max(lo[1] - p[1], 0, p[1] - hi[1]), dz = Math.max(lo[2] - p[2], 0, p[2] - hi[2]); if (dx || dy || dz) return Math.hypot(dx, dy, dz); return -Math.min(p[0] - lo[0], hi[0] - p[0], p[1] - lo[1], hi[1] - p[1], p[2] - lo[2], hi[2] - p[2]); }
      function loc(M, p) { var x = p[0] - M[12], y = p[1] - M[13], z = p[2] - M[14]; return [M[0] * x + M[1] * y + M[2] * z, M[4] * x + M[5] * y + M[6] * z, M[8] * x + M[9] * y + M[10] * z]; }
      var movers = [[D, doorM], [A, aptM], [TT, terM]].map(function (x) { return { b: aabb(x[0]), M: x[1] }; });
      var sw = w, sh = h; if (!w || !h) { w = 1440; h = 900; }
      var min = 1e9, at = 0, what = '', hits = [];
      for (var i = 0; i <= n; i++) {
        var q = i / n, mx = matrix(q), iv = inv4(mx.m), pts = [];
        [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, -1], [0, 1], [-1, 0], [1, 0], [0, 0]].forEach(function (c) { var x = c[0], y = c[1], z = -1; var X = iv[0] * x + iv[4] * y + iv[8] * z + iv[12], Y = iv[1] * x + iv[5] * y + iv[9] * z + iv[13], Z = iv[2] * x + iv[6] * y + iv[10] * z + iv[14], W = iv[3] * x + iv[7] * y + iv[11] * z + iv[15]; pts.push([X / W, Y / W, Z / W]); });
        pts.forEach(function (pt) {
          WALLS.forEach(function (b, j) { var d = bd(pt, [b[0], b[2], b[4]], [b[1], b[3], b[5]]); if (d < min) { min = d; at = q; what = 'Körper ' + j; } if (d < 0.0) hits.push([+q.toFixed(4), 'Körper ' + j]); });
          movers.forEach(function (mv, j) { var M = mv.M(q), d = bd(loc(M, pt), mv.b[0], mv.b[1]); if (d < min) { min = d; at = q; what = ['Haustür', 'Wohnungstür', 'Terrassentür'][j]; } if (d < 0.0) hits.push([+q.toFixed(4), ['Haustür', 'Wohnungstür', 'Terrassentür'][j]]); });
        });
      }
      w = sw; h = sh;
      return { minClearM: +min.toFixed(3), at: +at.toFixed(4), nearest: what, hits: hits.slice(0, 20), samples: n + 1 };
    }
    function destroy() {
      if (destroyed) return; destroyed = true;
      if (idleId && win.cancelIdleCallback) win.cancelIdleCallback(idleId); if (startTimer) win.clearTimeout(startTimer);
      stopGL(); disposers.splice(0).forEach(function (f) { try { f(); } catch (e) {} });
      root.classList.remove('jr-live', 'jr-button', 'jr-static', 'jr-hi', 'jr-ready');
    }

    return {
      /* Bedienung von aussen (Velo, iFrame, Tests) beendet eine laufende Demo wie ein Klick */
      goStation: function (i) { if (demo) demoStop(false); goStation(i); }, setProgress: function (q) { if (demo) demoStop(false); setProgress(q); }, glide: function (q, ms) { if (demo) demoStop(false); glide(q, ms); }, destroy: destroy, start3D: start3D, stop3D: function () { end3d(); }, setDaylight: function (on) { setDaylight(on); }, lightMode: function () { return { light: DAY ? 'tag' : 'nacht', switchMs: lcMs }; }, setClean: function (st, v) { dzOv = (v === null || v === undefined) ? null : { st: st, v: Math.max(0, Math.min(1, +v)) }; if (running) request(); }, cleanZones: function () { return DZ.map(function (z) { return { id: z.id, st: z.st, v: dzClean(z, ps) }; }); },
      /* Demo-Rundlauf: start · pause (umschalten oder fest) · stop; demoSeek(t) zeichnet die Demo-Zeit t (Aufnahme, Nahtprüfung) */
      setDetailsView: function (on) { setClean(on); }, detailsView: function () { return root.classList.contains('jr-clean'); },
      demoStart: demoStart, demoPause: demoPause, demoStop: function () { demoStop(false); },
      demoState: function () { return { on: !!demo, paused: !!(demo && demo.paused), t: demo ? +demo.el.toFixed(3) : null, loops: demo ? demo.loops : 0, duration: DM ? DM.duration : 0, seam: !!demoCam, available: canDemo() }; },
      demoSeek: function (t) { if (!demo) return null; demo.el = ((t % DM.duration) + DM.duration) % DM.duration; var s = demoApply(demo.el); if (running) request(); return { q: s.q, seam: !!s.cam, clean: s.clean }; },
      demoAt: function (t) { if (!DM) return null; var s = demoAt(t); return { t: s.t, q: s.q, cam: s.cam ? { e: s.cam.e, t: s.cam.t, f: s.cam.f } : null, clean: s.clean }; },
      progress: function () { return p; }, mode: function () { return mode; }, station: function () { return currentIndex(); },
      jump: function (q) { if (demo) demoStop(false); p = ps = q; expoCur = -1; if (scan.state !== 'done') { scan.state = 'done'; } sweep = 1e4; ui(q); if (running) request(); },
      ui: ui, stationOf: stationOf, checkRoute: checkRoute, checkFrustum: checkFrustum, routeStats: routeStats, camAt: camAt, doorAngle: doorAngle, aptAngle: aptAngle, terSlide: terSlide,
      /* Messung: n Bilder an Position q synchron zeichnen (readPixels), mittlere Dauer in ms – für den Testbericht */
      bench: function (q, n) { if (!gl) return null; var o = ps; ps = q; var px = new Uint8Array(4); draw(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); var t0 = win.performance.now(); for (var i = 0; i < n; i++) { draw(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); } var ms = (win.performance.now() - t0) / n; ps = o; draw(); return { ms: +ms.toFixed(1), px: canvas.width * canvas.height, scale: rs }; },
      bakeAt: function (q, n, m) { ensureBuilt(); return bakeOne(q, n, m || 0); },
      /* Prüfhilfen: Weltpunkt → Bildschirm in % (aktuelle Kamera inkl. Objektivverschiebung); Bildstatistik des aktuellen Bilds */
      project: function (v) { if (!w || !h) return null; var q = project(matrix(ps).m, v); return [+q[0].toFixed(3), +q[1].toFixed(3)]; },
      frameStats: function () {
        if (!gl) return null; draw(); var W2 = canvas.width, H2 = canvas.height, px = new Uint8Array(W2 * H2 * 4); gl.readPixels(0, 0, W2, H2, gl.RGBA, gl.UNSIGNED_BYTE, px);
        var n = W2 * H2, sum = 0, clip = 0; for (var i = 0; i < n; i++) { var r = px[i * 4], g = px[i * 4 + 1], b = px[i * 4 + 2]; sum += 0.2126 * r + 0.7152 * g + 0.0722 * b; if (r >= 253 && g >= 253 && b >= 253) clip++; }
        return { mean: +(sum / n / 255).toFixed(3), clipped: +(clip / n).toFixed(5), w: W2, h: H2 };
      },
      /* Prüfhilfe Realismus: Bild als gw×gh-Raster mittlerer RGB-Werte (0…255), Windzeit fest (wt) – Vergleich Vorher/Nachher, Naht */
      frameGrid: function (gw, gh, wt) {
        if (!gl) return null; var t0 = windT; if (wt !== undefined) windT = wt; draw(); windT = t0; var W2 = canvas.width, H2 = canvas.height, px = new Uint8Array(W2 * H2 * 4); gl.readPixels(0, 0, W2, H2, gl.RGBA, gl.UNSIGNED_BYTE, px);
        var out = []; for (var gy = 0; gy < gh; gy++) for (var gx = 0; gx < gw; gx++) {
          var x0 = Math.floor(gx * W2 / gw), x1 = Math.floor((gx + 1) * W2 / gw), y0 = Math.floor((gh - 1 - gy) * H2 / gh), y1 = Math.floor((gh - gy) * H2 / gh), r = 0, g = 0, b = 0, n = 0;
          for (var y = y0; y < y1; y += 2) for (var x = x0; x < x1; x += 2) { var i = (y * W2 + x) * 4; r += px[i]; g += px[i + 1]; b += px[i + 2]; n++; }
          out.push([r / n, g / n, b / n]);
        }
        return out;
      },
      /* Prüfhilfen V15: Mischwert des Türlichts (0 = zu gebacken, 1 = offen gebacken) · Bildstabilität (zwei Bilder bei
         gleicher Kamera und gleicher Windzeit, mittlere absolute Differenz 0…1) · Leuchtenanteil eines Wandpunkts */
      doorLight: function (q) { return Math.max(0, Math.min(1, doorAngle(q) / D_HT.angle)); },
      frameDiff: function () {
        if (!gl) return null; var W2 = canvas.width, H2 = canvas.height, a = new Uint8Array(W2 * H2 * 4), b2 = new Uint8Array(W2 * H2 * 4), t0 = windT;
        draw(); gl.readPixels(0, 0, W2, H2, gl.RGBA, gl.UNSIGNED_BYTE, a); windT = t0; draw(); gl.readPixels(0, 0, W2, H2, gl.RGBA, gl.UNSIGNED_BYTE, b2);
        var s = 0; for (var i = 0; i < a.length; i += 4) s += Math.abs(a[i] - b2[i]) + Math.abs(a[i + 1] - b2[i + 1]) + Math.abs(a[i + 2] - b2[i + 2]); return s / (W2 * H2 * 3 * 255);
      },
      /* Leuchten wirken nur im eigenen Raum (roomOf). Ein Lichtdurchtritt entstünde, wenn eine Wandseite dem falschen Raum
         zugeordnet würde – roomAt prüft genau diese Zuordnung; lightAt liefert das Licht eines Punkts (ohne Vorabdaten). */
      roomAt: function (q) { ensureGeo(); return roomOf(q); },
      lightAt: function (q, n) { ensureGeo(); var s = []; var c = bakeOne(q, n, 0, s); return { rgb: c.map(function (v) { return +v.toFixed(4); }), room: roomOf(q) }; },
      setScale: function (v, lock) { rs = Math.max(0.25, Math.min(1, v)); rsLock = !!lock; resize(); if (running) request(); },
      /* nur für die Bildproduktion (tools/render-stills.js): feste Kamera {e,t,f} oder null */
      setCamera: function (c) { camOverride = c || null; expoCur = -1; if (running) request(); },
      walls: function () { ensureGeo(); return WALLS.slice(); },
      /* Prüfhilfe V16: senkrechter Strahl durch die echte Dreiecksgeometrie (Gebäude, Innenräume, Umgebung) –
         dir = +1 nach oben, −1 nach unten; liefert die Höhe der ersten getroffenen Fläche oder null (Kopfhöhe, WC-Schüssel) */
      rayY: function (x, y, z, dir) {
        ensureGeo(); var best = null;
        [G, INT, ENV].forEach(function (S) { var P = S.P; for (var i = 0; i < P.length; i += 9) {
          var ax = P[i], az = P[i + 2], bx = P[i + 3], bz = P[i + 5], cx = P[i + 6], cz = P[i + 8];
          var d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (Math.abs(d) < 1e-12) continue;
          var l1 = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, l2 = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d, l3 = 1 - l1 - l2;
          if (l1 < 0 || l2 < 0 || l3 < 0) continue; var yy = l1 * P[i + 1] + l2 * P[i + 4] + l3 * P[i + 7];
          if (dir > 0 ? (yy > y + 1e-4 && (best === null || yy < best)) : (yy < y - 1e-4 && (best === null || yy > best))) best = yy; } });
        return best === null ? null : +best.toFixed(4);
      },
      /* Export für das GLB-Modell: Gebäude, Innenräume und Umgebung zu einem Satz G zusammengeführt, Gruppen mit Startindex */
      exportGeo: function () {
        ensureBuilt(); var base = {}, off = 0, M = { P: [], N: [], C: [], E: [], M: [], L: [] };
        [G, INT, ENV].forEach(function (x) { base[x.name] = off; off += x.P.length / 3; ['P', 'N', 'C', 'E', 'M', 'L'].forEach(function (k) { M[k] = M[k].concat(Array.prototype.slice.call(x[k])); }); });
        var gr = GR.map(function (g) { return [g[0], base[g[1].name] + g[2]]; }).sort(function (a, b) { return a[1] - b[1]; });
        function g(x) { return { P: x.P, N: x.N, C: x.C, E: x.E, M: x.M }; }
        return { G: M, D: g(D), A: g(A), TT: g(TT), groups: gr };
      },
      cull: function () { return { drawn: cullStats.drawn, total: cullStats.total, chunks: sets.filter(function (o) { return o.ranges; }).map(function (o) { return o.name + ':' + o.ranges.length; }) }; },
      sceneStats: function () {
        ensureGeo(); var all = [G, INT, ENV, D, A, TT];
        return { vertices: all.reduce(function (a, x) { return a + x.P.length / 3; }, 0) + FOL.P.length / 3 + GZ.P.length / 3 + (TG.P.length + TGD.P.length + TGT.P.length) / 3 + HAL.P.length / 3,
          surfaces: all.reduce(function (a, x) { return a + x.P.length / 3; }, 0), foliage: FOL.P.length / 3, cards: FOL.P.length / 18, panes: GZ.P.length / 18, glass: (TG.P.length + TGD.P.length + TGT.P.length) / 18, halos: HAL.P.length / 18,
          lines: all.reduce(function (a, x) { return a + x.LP.length / 6; }, 0), lights: LIT.length, occluders: OCC.length, colliders: WALLS.length, renderScale: rs, buildMs: buildMs, bakeMs: bakeMs,
          prebaked: pbUsed, bakeChannels: pbUsed ? pbK : 0, bakeState: pbState, textures: TX.state, derivatives: EXT.der, anisotropy: EXT.anMax, softwareGL: EXT.sw,
          probes: PROBES.filter(function (pb) { return !!pb.tex; }).map(function (pb) { return pb.id; }), probeMs: Math.round(probeMs), mirrorFrames: MIR.frames, alphaToCoverage: A2C,
          glResources: { buffers: buffers.length, textures: textures.length, programs: progs.length } };
      },
      /* nur für tools/bake-light.js: Geometrie, Leuchten und Gewichte zum Vorabrechnen von Umgebungsverdeckung und Schatten */
      bakeKit: function () {
        ensureGeo(); function pk(x) { return { name: x.name, P: Array.prototype.slice.call(x.P), N: Array.prototype.slice.call(x.N), M: Array.prototype.slice.call(x.M) }; }
        function mv(x, Mx) { var o = pk(x); for (var i = 0; i < o.P.length; i += 3) { var a = o.P[i], b = o.P[i + 1], c = o.P[i + 2]; o.P[i] = Mx[0] * a + Mx[4] * b + Mx[8] * c + Mx[12]; o.P[i + 1] = Mx[1] * a + Mx[5] * b + Mx[9] * c + Mx[13]; o.P[i + 2] = Mx[2] * a + Mx[6] * b + Mx[10] * c + Mx[14]; } return o; }
        return { hash: geoHash(), sund: SUND.slice(), sets: [pk(G), pk(INT), pk(ENV)], movers: [mv(D, doorM(0)), mv(A, aptM(0)), mv(TT, terM(0))], foliage: { P: FOL.P.slice() }, lights: LIT.map(function (l) { return l.slice(); }) };
      },
      lightW: function (q, n, m) { return lightW(q, n, m); },
      roomOf: function (q) { return roomOf(q); },
      state: function () { return { frames: drawCount, p: p, ps: ps, ready: ready, running: running, mode: mode, destroyed: destroyed, listeners: disposers.length, expo: expoCur, wind: !!windTimer || (running && windOn(win.performance.now())), scan: { state: scan.state, start: scan.start, end: scan.end, count: scan.count }, hi: hiNow, pulseLast: pulse.last, canvas: canvas ? [canvas.width, canvas.height] : null, css: [w, h], inline3d: inline3d, dpr: dpr, rs: rs, pxCap: pxCap, source: demo ? 'demo' : mode === 'live' ? 'scroll' : mode === 'button' ? 'stations' : 'stills', raf: !!raf, cam: camNow(ps).e.map(function (v) { return +v.toFixed(3); }) }; }
    };
  }

  global.IRTour = { create: create, version: '14' };
})(window);


(function(){
  var root=document.getElementById('reise');if(!root||root.__tour||root.classList.contains('mt'))return;   /* .mt = Medienrundgang (unten) */
  var EMBED=!!window.IR_EMBED;
  var t=IRTour.create(root,{
    config:window.IR_RISE,
    mode:EMBED?'steps':'scroll',
    lazyStart:!EMBED,
    textures:function(){return window.IR_TEX;},
    bake:function(){return window.IR_BAKE;},
    emit:function(name,detail){
      if(name==='tour-ready'){window.__jr=detail.mode==='webgl';if(EMBED&&window.__irMsg)window.__irMsg.ready();}
      try{root.dispatchEvent(new CustomEvent(name,{detail:detail,bubbles:true}));}catch(e){}
    },
    interceptQuote:function(d){return !!(EMBED&&window.__irMsg&&window.__irMsg.quote(d));},
    interceptContact:function(d){return !!(EMBED&&window.__irMsg&&window.__irMsg.contact(d));}
  });
  root.__tour=t;window.__JR=t;window.__jrGo=t.goStation;
})();

/* ===================== Scrollfahrt durchs Gebäude (Medienrundgang) =====================
   Ein einziger Fortschrittswert x (aus der Scrollposition) steuert Bild, Kamerabewegung, aktive Station, Beschriftung und
   Navigation. Die Bühne (.mt-pin) bleibt stehen (position: sticky), der Abschnitt ist um die Länge der Fahrt höher. Vorwärts =
   rückwärts; beim Anhalten steht das Bild. Klicks, Tasten und Stationssprünge scrollen nur an die passende Stelle – es gibt
   keinen zweiten Zustand. Nichts fängt das Mausrad oder Touch ab.
   Bilder: Standbilder je Station plus optionale Zwischenbilder (rise.json → tour.media.scenes[].bridge). Übergänge werden aus x
   gerechnet (zoom: auf den Blickpunkt zu, door: Tür öffnet sich, pan: Seitenschritt, down: Abstieg, out: hinaus). Liegt für ein
   Stationspaar ein Übergangsfilm vor, wird er als Bildfolge gezeichnet: Jede Scrollposition hat ihr Bild, vorwärts wie rückwärts
   ohne Verzögerung (kein <video>, kein Suchen, kein Abspielen). Bis die Bildfolge bereit ist und bei Fehlern bleiben die
   Standbilder sichtbar. Bilder und Bildfolgen laden erst in der Nähe ihrer Verwendung.
   Ruhige Darstellung (kein Scroll-Antrieb): «Bewegung reduzieren» und sehr niedrige Bildschirme – Stationen wechseln dort per
   Knopf ohne Bewegung. Markup: tools/rise.py → media_markup. Ereignisse wie beim 3D-Rundgang: station-change, request-quote. */
(function () {
  var root = document.querySelector('section.mt#reise'); if (!root || root.__mt) return;
  var q = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  var pin = root.querySelector('.mt-pin'), pics = q('.mt-pic'), texts = q('.mt-sc'), navb = q('.mt-nav button'),
    hots = q('.mt-hot'), steps = q('.mt-stepb'), film = root.querySelector('.mt-film'), bar = root.querySelector('.mt-prog i');
  var keys = texts.map(function (t) { return t.getAttribute('data-k'); }), N = keys.length, SEQS = {};
  try { SEQS = JSON.parse(root.getAttribute('data-q') || '{}'); } catch (e) { }
  var RMQ = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  var MOB = window.matchMedia ? matchMedia('(max-width:700px)') : { matches: false };
  function emit(name, detail) { try { root.dispatchEvent(new CustomEvent(name, { detail: detail, bubbles: true })); } catch (e) { } }
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var sm = function (v, a, b) { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };

  /* ---- Zeitachse: je Bild ein ruhiger Abschnitt (Halt) und ein Übergang zum nächsten; Einheit = Höhe der Bühne ---- */
  /* Je Bild gibt es zwei Dateien: Hochformat (bis 700 px Breite) und Querformat. Das <picture> wählt beim Laden die passende.
     Beim Drehen des Geräts wird aber NICHT im selben Element umgeschaltet: Es kommt ein zweites <img> daneben (einmal geladen,
     danach nur ein- und ausgeblendet), und die Wahl des <picture> wird festgehalten. Grund: Bei jedem Umschalten im selben
     Element behielt Chromium die dekodierten Bilder des vorherigen Zustands – gemessen rund 11 MB je Drehung und sichtbarem
     Bild, auch auf einer leeren Testseite mit einem einzigen <picture> (tools/abnahme/speicher-bild.js). So wächst nichts.
     f.v = { m: Hochformat, d: Querformat }, je Variante { img, k, loaded, dec, ready, bad }. */
  var F = pics.map(function (p, i) { var im = p.querySelector('img'), so = p.querySelector('source');
    return { el: p, img0: im, v: {}, url: { m: so ? (so.getAttribute('srcset') || so.getAttribute('data-srcset')) : null, d: im.getAttribute('src') || im.getAttribute('data-src') }, dw: +im.getAttribute('width') || 1920, dh: +im.getAttribute('height') || 1080,
      st: +p.getAttribute('data-st'), bridge: p.hasAttribute('data-bridge'), fx: p.getAttribute('data-fx') || 'zoom', i: i }; });
  var L = 0, first = [];           /* first[s] = Index des Hauptbilds der Station s */
  F.forEach(function (f, i) {
    if (!f.bridge) first[f.st] = i;
    f.cap = f.bridge && i > 0 ? F[i - 1].st : f.st;   /* Station der Beschriftung: ein Zwischenbild zählt noch zur vorherigen */
    f.h0 = L; L += f.bridge ? 0.14 : (i === 0 ? 0.42 : 0.62); f.h1 = L;
    if (i < F.length - 1) { var nx = F[i + 1]; f.t0 = L; L += nx.fx === 'door' ? 1.15 : (nx.bridge || f.bridge ? 0.85 : 0.95); f.t1 = L; }
  });
  /* Übergangsfilme je Stationspaar: Bereich auf der Zeitachse vom Ende des Halts A bis zum Beginn des Halts B */
  var clips = [];
  Object.keys(SEQS).forEach(function (k) { var ab = k.split('>'), a = keys.indexOf(ab[0]), b = keys.indexOf(ab[1]); if (a < 0 || b !== a + 1) return; clips.push({ k: k, q: SEQS[k], a: a, b: b, x0: F[first[a]].h1, x1: F[first[b]].h0, s: null }); });
  clips.sort(function (p, r) { return p.a - r.a; }); clips.forEach(function (c, i) { c.i = i; });

  var mode = 'scroll', U = 1, cur = -1, lastA = -2, lastB = -2, X = 0, raf = 0, held = 0, goal = -1, goalT = 0, lastY = 0, snap = true, lastT = 0, gl = 0, glT = 0, idleT = 0, touchT = 0, wheelT = 0, qCur = -2;
  function staticMode() { return (RMQ && RMQ.matches) || window.innerHeight < 430 || !window.requestAnimationFrame || FLOW; }
  /* ---- Passt die Bedienung in die stehende Bühne? ----
     Die Bühne der Fahrt hat eine feste Höhe (die sichtbare Fläche unter dem Kopf). Bei vergrösserter Schrift – auf dem Handy je
     nach Gerät ab 115–150 % – oder in sehr kleinen Fenstern haben Stationsleiste, Text, Knöpfe und Bedienzeile darin keinen
     Platz mehr: Was unten überstand, war abgeschnitten bzw. lag hinter der Kontaktleiste («Tour überspringen» und «Weiter»
     waren nicht zu erreichen). Zwei Stufen:
     1. knapp (.mt-tight): Beschreibung und Überzeile der Station weichen – die Fahrt bleibt scrollgesteuert;
     2. frei (.mt-flow, zusammen mit der ruhigen Darstellung): Die Bühne ist so hoch wie ihr Inhalt, Bild oben, alles andere
        darunter und vollständig; die Seite scrollt normal, Stationen wechseln über Knöpfe und Stationsleiste.
     Gemessen wird im Zustand der Fahrt am Seitenanfang, wo am wenigsten Platz ist: Der Kopf ist dort noch nicht kompakt, die
     Bedienfläche um diese Differenz angehoben (--mt-lift = HG, 26 bzw. 36 px). Das Hinweisband der Vorschau zählt nicht mit
     (es scrollt als Erstes weg und fehlt in der öffentlichen Fassung). Verglichen wird die Unterkante der Bedienfläche mit der
     Unterkante der Bühne (mit kleiner Toleranz, siehe over()). Alle Stationstexte liegen in derselben Rasterzelle – das Ergebnis gilt für jede Station. Steht die
     Fahrt gerade so am Seitenanfang, ist das eine einzige Messung. Sonst werden Abstand und Klassen kurz umgestellt und wieder
     zurückgesetzt (dazwischen wird nichts gezeichnet); die Höhe des Abschnitts ist so lange festgehalten und die
     Scroll-Verankerung aus, damit die Seite dabei nicht rückt.
     Das Ergebnis hängt nur von Fenster und Schrift ab, nicht vom Zustand davor – es kann nicht hin- und herkippen. */
  var FLOW = false, TIGHT = false, uiEl = root.querySelector('.mt-ui'), hdEl = document.querySelector('.hdr');
  function headGap() { return hdEl ? Math.max(0, Math.min(60, Math.ceil(hdEl.getBoundingClientRect().height) - Math.round(pinTop()))) : 0; }   /* nur bei haftender Bühne gültig (.mt-scroll) */
  function fitCheck() {
    if (!uiEl || !root.offsetParent) return;                               /* Seite gerade nicht sichtbar: letzter Stand gilt */
    if (window.innerHeight < 430) { FLOW = TIGHT = false; return; }        /* niedriges Fenster: eigene Darstellung im CSS, ohne feste Höhe */
    var cl = root.classList, s = cl.contains('mt-static'), f = cl.contains('mt-flow'), sc = cl.contains('mt-scroll'), t = cl.contains('mt-tight'), norm = sc && !s && !f && !t;
    /* Die Bedienfläche endet mit einem festen unteren Abstand (10–22 px) plus der Anhebung. Ragt sie um weniger als diesen Abstand
       über die Bühne, steht die Bedienzeile immer noch frei über der Kontaktleiste bzw. dem Fensterrand – nur der Abstand ist
       kleiner. Bis 8 px davon (mindestens 2 px bleiben) gilt deshalb noch als passend: Sonst verlor z. B. ein iPhone SE mit
       eingeblendeten Browserleisten (375 × 553) bei normaler Schrift die Überzeile wegen 0,2 px, und sehr niedrige Fenster
       (390 × 540) verloren die Fahrt wegen 16 px, die nur am Seitenanfang fehlen. */
    var over = function () { var pb = parseFloat(getComputedStyle(uiEl).paddingBottom) || 0, lf = parseFloat(root.style.getPropertyValue('--mt-lift')) || 0;
      return uiEl.getBoundingClientRect().bottom - pin.getBoundingClientRect().bottom > 1.5 + Math.max(0, Math.min(pb - lf - 2, 8)); };
    if (norm && LIFT >= headGap() - 1 && !over()) { FLOW = TIGHT = false; return; }   /* passt schon bei gleich viel oder mehr Abstand */
    var de = document.documentElement, oa = de.style.overflowAnchor, lv = root.style.getPropertyValue('--mt-lift'), bv = root.style.getPropertyValue('--mt-band'), mh = root.style.minHeight;
    root.style.minHeight = root.offsetHeight + 'px'; de.style.overflowAnchor = 'none';
    cl.remove('mt-static'); cl.remove('mt-flow'); cl.remove('mt-tight'); cl.add('mt-scroll'); root.style.setProperty('--mt-lift', headGap() + 'px'); root.style.removeProperty('--mt-band');
    if (!over()) FLOW = TIGHT = false;
    else { cl.add('mt-tight'); FLOW = over(); TIGHT = !FLOW; }
    cl.toggle('mt-static', s); cl.toggle('mt-flow', f); cl.toggle('mt-scroll', sc); cl.toggle('mt-tight', t);
    if (lv) root.style.setProperty('--mt-lift', lv); else root.style.removeProperty('--mt-lift');
    if (bv) root.style.setProperty('--mt-band', bv);
    root.style.minHeight = mh; de.style.overflowAnchor = oa;
  }
  /* Textgrösse ohne Grössenänderung des Fensters verändert (Einstellung des Browsers, nachgeladene Schrift): neu entscheiden */
  function refitMode() { var f = FLOW, t = TIGHT; fitCheck(); if (f !== FLOW || t !== TIGHT) layout(); }
  function origin(f) { var m = MOB.matches; return (f.el.getAttribute(m ? 'data-oxm' : 'data-ox') || '50') + '% ' + (f.el.getAttribute(m ? 'data-oym' : 'data-oy') || '55') + '%'; }
  /* Variante des Bilds für die aktuelle Breite; beim ersten Mal das <img> des <picture>, für das andere Format ein zweites <img> */
  function vr(f) { var k = f.url.m && MOB.matches ? 'm' : 'd', v = f.v[k]; if (v) return v;
    var im = f.img0; if (f.v.m || f.v.d) { im = document.createElement('img'); im.alt = f.img0.alt; im.decoding = 'async'; im.hidden = true; f.el.appendChild(im); }
    v = f.v[k] = { img: im, k: k, loaded: false, dec: false, ready: false, bad: false };
    im.addEventListener('load', schedule); im.addEventListener('error', function () { v.bad = true; pick(f); schedule(); });
    return v; }
  function rdy(f) { return (f.v.m && f.v.m.ready) || (f.v.d && f.v.d.ready) || false; }
  /* sichtbar ist die Variante der aktuellen Breite, sobald sie bereit ist – bis dahin bleibt die andere stehen (nie eine leere Bühne) */
  function pick(f) { var w = f.v[f.url.m && MOB.matches ? 'm' : 'd'], o = w === f.v.m ? f.v.d : f.v.m, use = w && w.ready ? w : (o && o.ready ? o : w);
    if (f.v.m) f.v.m.img.hidden = f.v.m !== use; if (f.v.d) f.v.d.img.hidden = f.v.d !== use;
    f.el.classList.toggle('mt-bad', !!(w && w.bad) && !rdy(f)); }
  function ensure(i) {             /* Bilder in der Nähe laden (vorheriges, aktuelles, zwei nächste) */
    for (var k = i - 1; k <= i + 2; k++) { var f = F[k]; if (!f) continue; var v = vr(f); if (v.loaded) continue; v.loaded = true;
      if (v.img === f.img0) {      /* Wahl des <picture> festhalten: dieselbe Datei als src, die Quelle mit der Medienabfrage entfällt (kein Neuladen – die Datei bleibt dieselbe) */
        var s = f.el.querySelector('source'), u = f.url[v.k]; if (v.img.getAttribute('src') !== u) v.img.src = u; v.img.removeAttribute('data-src'); if (s) s.parentNode.removeChild(s); }
      else v.img.src = f.url[v.k];
      pick(f); }
  }
  /* bereit = geladen UND dekodiert (decode() vor dem ersten Einblenden vermeidet einen Ruckler mitten im Übergang). Nach einem
     Wechsel der Breite gilt ein Bild als zeigbar, solange die Variante der alten Breite bereit ist – die neue löst sie ab, sobald sie da ist. */
  function ok(f) { var v = vr(f); if (v.ready) return true;
    if (!v.bad && v.loaded && v.img.complete && v.img.naturalWidth > 0 && !v.dec) { v.dec = true; var fin = function () { v.ready = true; pick(f); schedule(); }; if (v.img.decode) v.img.decode().then(fin, fin); else fin(); }
    return rdy(f); }
  /* Ersatz, wenn das Bild der Position (noch) nicht bereit ist oder ausgefallen ist: zuletzt gezeigtes, sonst nächstgelegenes
     bereites Bild – die Bühne ist nie leer, die Beschriftung passt trotzdem zur Position */
  function fallback(i) { if (F[held] && rdy(F[held])) return held; for (var d = 1; d < F.length; d++) { if (F[i - d] && rdy(F[i - d])) return i - d; if (F[i + d] && rdy(F[i + d])) return i + d; } return 0; }
  function alone(i) { pair(i, -1); put(F[i], 1, 'scale(1)'); }
  function put(f, o, tr, cp) { var s = f.el.style; s.opacity = o; s.transform = tr || 'none'; s.clipPath = cp || 'none'; s.webkitClipPath = cp || 'none'; }
  function pair(a, b) {            /* nur beim Wechsel des Bildpaars: Sichtbarkeit, Reihenfolge, Drehpunkt */
    if (a === lastA && b === lastB) return; lastA = a; lastB = b;
    F.forEach(function (f, i) { var on = i === a || i === b; f.el.style.visibility = on ? 'visible' : 'hidden'; f.el.style.zIndex = i === b ? 1 : 0; f.el.style.willChange = on ? 'transform,opacity' : 'auto'; if (!on) put(f, 0); });
    F[a].el.style.transformOrigin = origin(F[a]); if (b >= 0) F[b].el.style.transformOrigin = '50% 55%';
  }
  /* Stationsleiste (Handy, niedrige Fenster: waagrecht scrollbar): die aktive Station steht in der Mitte – auch nach jeder
     Breitenänderung (Handy gedreht, Fenster verändert). Vorher blieb die Leiste dort stehen, wo sie für die alte Breite stand; die
     aktive Station war danach angeschnitten oder gar nicht mehr zu sehen. Gemessen wird am Bildschirm (nicht über offsetLeft:
     dessen Bezugselement ist nicht die Leiste). Ohne Einrasten (scroll-snap) im CSS: WebKit rastete die Leiste nach jedem
     Umbruch selbst neu ein und landete dabei auf einer fremden Station. */
  var navO = navb.length ? navb[0].parentNode.parentNode : null;
  function navPut() { var b = navb[cur]; if (!b || !navO || navO.scrollWidth <= navO.clientWidth + 2) return;
    var r = navO.getBoundingClientRect(), c = b.getBoundingClientRect(), d = c.left + c.width / 2 - (r.left + navO.clientLeft + navO.clientWidth / 2); if (Math.abs(d) > 1) navO.scrollLeft += d; }
  function station(i) {
    if (i === cur) return; var af = document.activeElement, inOld = cur >= 0 && af && (texts[cur].contains(af) || (af.classList && af.classList.contains('mt-hot') && root.contains(af)));
    cur = i; root.setAttribute('data-i', i);
    texts.forEach(function (t, k) { var on = k === i; t.classList.toggle('on', on); if (on) { t.removeAttribute('aria-hidden'); t.removeAttribute('inert'); } else { t.setAttribute('aria-hidden', 'true'); t.setAttribute('inert', ''); } });
    navb.forEach(function (b, k) { b.classList.toggle('on', k === i); if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); }); navPut();
    hots.forEach(function (h) { var on = +h.getAttribute('data-sc') === i; h.classList.toggle('on', on); h.tabIndex = on ? 0 : -1; if (on) h.removeAttribute('aria-hidden'); else h.setAttribute('aria-hidden', 'true'); });
    steps[0].disabled = i === 0; steps[1].disabled = i === N - 1;
    /* lag der Fokus in der bisherigen Beschriftung, geht er nicht verloren, sondern auf die aktive Station der Leiste */
    if (inOld) { try { navb[i].focus({ preventScroll: true }); } catch (e) { } }
    fitHots();
    emit('station-change', { station: keys[i], index: i, progress: N > 1 ? i / (N - 1) : 0 });
  }
  /* Beschriftete Punkte einpassen: stösst ein Etikett an Navigation, Text, Schildchen oder den Bildrand, wandert es auf die
     linke Seite des Punkts; reicht das nicht, bleibt nur der Punkt (Name bleibt für Hilfstechnik erhalten) */
  /* Punkte folgen dem Bildausschnitt. Ihre Koordinaten (x, y) sind Prozent des Querformatbilds (16:9). Das Bild füllt die
     Bühne beschnitten (object-fit:cover, mittig): Ist die Bühne nicht 16:9 – Tablet, fast quadratisches Fenster, sehr breiter
     Bildschirm –, lägen Prozent der Bühne neben dem Motiv (bei 768 × 1024 bis zu 150 px). Darum werden sie hier in Bühnenpixel
     umgerechnet; was im Beschnitt liegt, blendet fitHots() aus. Handy: xm/ym gelten für die Bühne des Hochformatbilds (CSS).
     Geschrieben wird nur beim Stationswechsel und bei Grössenänderungen, nie während der Fahrt. */
  function placeHots(stg) {
    if (MOB.matches) { hots.forEach(function (h) { if (h.style.left) { h.style.left = ''; h.style.top = ''; } }); return; }
    var fr = F[first[Math.max(cur, 0)]], iw = fr.dw, ih = fr.dh, sc = Math.max(stg.width / iw, stg.height / ih), ox = (stg.width - iw * sc) / 2, oy = (stg.height - ih * sc) / 2;
    hots.forEach(function (h) { if (!h.classList.contains('on')) return; var x = parseFloat(h.style.getPropertyValue('--x')), y = parseFloat(h.style.getPropertyValue('--y')); if (isNaN(x) || isNaN(y)) return;
      /* Motiv knapp im Beschnitt (bis 60 px): Der Punkt bleibt am Rand stehen statt zu verschwinden (z. B. «Technikraum» ganz links) */
      var px = ox + x / 100 * iw * sc, py = oy + y / 100 * ih * sc, m = 26;
      if (px < m && px > -60) px = m; else if (px > stg.width - m && px < stg.width + 60) px = stg.width - m;
      if (py < m && py > -60) py = m; else if (py > stg.height - m && py < stg.height + 60) py = stg.height - m;
      h.style.left = px.toFixed(1) + 'px'; h.style.top = py.toFixed(1) + 'px'; });
  }
  function fitHots() {
    var stg = root.querySelector('.mt-stage').getBoundingClientRect(); if (!stg.width) return; placeHots(stg);
    /* Hindernisse: Stationsleiste, Bedienzeile und die Beschriftung – von ihr die wirklich beschriebene Fläche (Textzeilen, einzelne
       Knöpfe), nicht die Blockbreite: Ein Absatz von 300 px in einer 660 px breiten Spalte verdeckte sonst Punkte neben dem Text
       (1280 × 720 und 1366 × 768: «Garten» an der ersten Station ausgeblendet, obwohl dort nichts stand). */
    var obs = [root.querySelector('.mt-nav ol').getBoundingClientRect()];
    [].forEach.call(root.querySelector('.mt-steps').children, function (c) { obs.push(c.getBoundingClientRect()); });   /* die einzelnen Knöpfe, nicht die ganze Zeile */
    [].forEach.call((texts[cur] || root).children, function (e) {
      if (e.classList.contains('mt-acts')) { [].forEach.call(e.children, function (c) { obs.push(c.getBoundingClientRect()); }); return; }
      var n0 = obs.length; try { var rg = document.createRange(), tw = document.createTreeWalker(e, 4, null, false), tn;   /* 4 = Textknoten: ihre Zeilen, nicht die Kästen von Blockelementen (<b> im Titel ist ein Block über die ganze Spalte) */
        while ((tn = tw.nextNode())) { if (!/\S/.test(tn.nodeValue)) continue; rg.selectNodeContents(tn); [].forEach.call(rg.getClientRects(), function (r) { obs.push(r); }); } } catch (x) { }
      if (obs.length === n0) obs.push(e.getBoundingClientRect()); });
    obs = obs.filter(function (r) { return r.width > 0 && r.height > 0; });
    var act = hots.filter(function (h) { return h.classList.contains('on'); }), done = [];
    var hit = function (a, r) { return a.left < r.right - 1 && a.right > r.left + 1 && a.top < r.bottom - 1 && a.bottom > r.top + 1; };
    var bad = function (h) { var r = h.getBoundingClientRect(); return r.left < stg.left || r.right > stg.right || r.top < stg.top || r.bottom > stg.bottom || obs.some(function (o) { return hit(r, o); }) || done.some(function (o) { return hit(r, o); }); };
    act.forEach(function (h) { h.classList.remove('flip', 'dot', 'off'); if (bad(h)) { h.classList.add('flip'); if (bad(h)) { h.classList.remove('flip'); h.classList.add('dot'); if (bad(h)) { h.classList.add('off'); h.tabIndex = -1; return; } } } h.tabIndex = 0; done.push(h.getBoundingClientRect()); });   /* passt auch der Punkt nicht (sehr kleine Fenster): ausblenden – Leiste und Knöpfe führen an dieselben Ziele */
  }
  /* ---- ein Bild aus dem Fortschritt x ---- */
  function render(x) {
    X = x; var fc = clipIn(x);
    if (!fc) seqC = stillC = null;
    else if (seqC !== fc && stillC !== fc) {       /* Film oder Standbilder? Entscheid beim Eintritt, er gilt bis zum Verlassen des Übergangs – nichts springt mittendrin um */
      var fs = fc.s, fu = (x - fc.x0) / (fc.x1 - fc.x0);
      if (fs && fs.l0 && !SEQOFF && near(fc, Math.round(fu * (fs.n - 1)), 2)) { seqC = fc; stillC = null; }
      else { seqC = null; if (fu > 0.06 && fu < 0.94) stillC = fc; } }
    if (fc && seqC === fc) { renderClip(fc, x); return; } hideFilm();
    var i = 0; while (i < F.length - 1 && x >= F[i].t1) i++;
    var a = F[i]; ensure(i);
    if (i === F.length - 1 || x <= a.h1) {                                   /* Halt: leichtes Näherkommen, sonst ruhig */
      var k = clamp((x - a.h0) / (a.h1 - a.h0), 0, 1);
      if (ok(a)) { held = i; pair(i, -1); put(a, 1, 'scale(' + (1 + 0.04 * k).toFixed(4) + ')'); } else alone(fallback(i));
      root.classList.toggle('mt-moving', a.bridge); station(a.cap);   /* Zwischenbild: Punkte noch ausgeblendet */ if (bar) bar.style.transform = 'scaleX(' + (x / L).toFixed(4) + ')'; return;
    }
    var b = F[i + 1], u = clamp((x - a.t0) / (a.t1 - a.t0), 0, 1), fx = b.fx, e = u * u * (3 - 2 * u), rb = ok(b), ra = ok(a), th = fx === 'zoom' ? 0.68 : 0.5;
    if (!ra) { alone(rb ? i + 1 : fallback(i)); root.classList.toggle('mt-moving', u > 0.06 && u < 0.94); station(u < th ? a.cap : b.cap); if (bar) bar.style.transform = 'scaleX(' + (x / L).toFixed(4) + ')'; return; }
    held = i; pair(i, i + 1);
    if (!rb) { put(a, 1, 'scale(' + (1.04 + 0.5 * e).toFixed(4) + ')'); put(b, 0); }   /* Zielbild noch nicht da: gültiges Bild bleibt stehen */
    else if (fx === 'door') {      /* durch die Tür: das vordere Bild fährt auf die Tür zu, das Innere öffnet sich aus der Türmitte */
      var w = sm(u, 0.18, 0.92); put(a, 1, 'scale(' + (1.04 + 1.9 * e * e).toFixed(4) + ')');
      put(b, 1, 'scale(' + (1.22 - 0.22 * sm(u, 0.2, 1)).toFixed(4) + ')', 'inset(' + (38 * (1 - w)).toFixed(2) + '% ' + (50 * (1 - w)).toFixed(2) + '% ' + (30 * (1 - w)).toFixed(2) + '% ' + (50 * (1 - w)).toFixed(2) + '%)');
    } else if (fx === 'pan') { put(a, 1 - sm(u, 0.35, 0.8), 'translate3d(' + (-10 * e).toFixed(3) + '%,0,0) scale(' + (1.04 + 0.05 * e).toFixed(4) + ')'); put(b, sm(u, 0.2, 0.75), 'translate3d(' + (10 * (1 - e)).toFixed(3) + '%,0,0) scale(' + (1.09 - 0.09 * e).toFixed(4) + ')'); }
    else if (fx === 'down') { put(a, 1 - sm(u, 0.35, 0.8), 'translate3d(0,' + (-11 * e).toFixed(3) + '%,0) scale(' + (1.04 + 0.05 * e).toFixed(4) + ')'); put(b, sm(u, 0.2, 0.75), 'translate3d(0,' + (11 * (1 - e)).toFixed(3) + '%,0) scale(' + (1.09 - 0.09 * e).toFixed(4) + ')'); }
    else if (fx === 'out') { put(a, 1 - sm(u, 0.3, 0.8), 'scale(' + (1.04 - 0.1 * e).toFixed(4) + ')'); put(b, sm(u, 0.15, 0.7), 'scale(' + (1.3 - 0.3 * e).toFixed(4) + ')'); }
    else { put(a, 1 - sm(u, 0.6, 0.86), 'scale(' + (1.04 + 1.45 * e * e).toFixed(4) + ')'); put(b, sm(u, 0.56, 0.84), 'scale(' + (1.2 - 0.2 * sm(u, 0.45, 1)).toFixed(4) + ')'); }   /* kurze Überblendung, wenn das Ziel fast bildfüllend ist */
    root.classList.toggle('mt-moving', u > 0.06 && u < 0.94);
    station(u < th ? a.cap : b.cap);   /* Beschriftung wechselt, wenn das neue Bild überwiegt */ if (bar) bar.style.transform = 'scaleX(' + (x / L).toFixed(4) + ')';
  }
  /* ---- Übergangsfilm als Bildfolge (nur wenn vorhanden und bereit) ----
     Je Übergang zwei Dateien mit Einzelbildern (tools/fahrt-sequenzen.py; Handy: 720×648 im Ausschnitt der Hochformatbilder,
     sonst 1280×720): Teil 1 enthält jedes 4. Bild (zuerst jedes 8.) – damit ist der Film schon lückenlos fahrbar –, Teil 2 die
     Bilder dazwischen. Geladen wird nur, was als Nächstes gebraucht wird: der Übergang aus der aktuellen Station und der zurück
     in die vorherige ganz, vom übernächsten bei guter Verbindung Teil 1. Vor dem Start der Fahrt nur Teil 1 des ersten
     Übergangs. Bei langsamer Verbindung bleibt es bei Teil 1; im Datensparmodus, mit 2G und bei lokal geöffneter Datei wird
     nichts geladen – dann fährt die Tour mit den Standbildern. Dekodiert wird ein kleines Fenster um die aktuelle Stelle in
     Fahrtrichtung; gezeichnet wird das nächstliegende fertige Bild. Verspätet eintreffende Daten ändern nie Position oder Station. */
  var fctx = null, SEQOFF = !film || !film.getContext || !window.fetch || !window.Blob || !window.URL || !window.Uint8Array || !/^https?:$/.test(location.protocol);
  var BM = {}, bmN = 0, pend = {}, pendN = 0, wantSet = {}, tick = 0, shown = null, draws = 0, decFail = 0, seqC = null, stillC = null, started = false, loaded = false, active = 0, ferr = -1, NOW = 0, fadeT = 0, moveT = 0;
  function form() { return MOB.matches ? 'm' : 'd'; }
  /* 0 = nichts laden (Datensparmodus, 2G), 1 = nur Teil 1 (3G oder gemessen langsam: unter rund 0,6 Mbit/s), 2 = alles */
  var slowNet = false;
  function net() { var c = navigator.connection || navigator.mozConnection || navigator.webkitConnection; if (c && c.saveData) return 0; var t = c && c.effectiveType; return t === 'slow-2g' || t === '2g' ? 0 : (t === '3g' || slowNet) ? 1 : 2; }
  function lvl(i, n) { return (i % 8 === 0 || i === n - 1) ? 0 : i % 8 === 4 ? 1 : i % 4 === 2 ? 2 : 3; }
  /* dekodierte Bilder freigeben: gesammelt und in kleinen Portionen ausserhalb der Bildberechnung (das Freigeben kostet Zeit) */
  var trash = [], trashT = 0;
  function flush() { trashT = 0; for (var i = 0; i < 6 && trash.length; i++) { var bm = trash.shift(); try { if (bm.close) bm.close(); if (bm.__u) URL.revokeObjectURL(bm.__u); } catch (e) { } } if (trash.length) trashT = setTimeout(flush, 40); }
  function close(bm) { if (!bm) return; trash.push(bm); if (!trashT) trashT = setTimeout(flush, 90); }
  function drop(c) { var s = c.s; if (!s) return; c.s = null; s.ctl.forEach(function (x, p) { if (x && s.ps[p] === 1) { try { x.abort(); } catch (e) { } } }); if (seqC === c) seqC = null;
    Object.keys(BM).forEach(function (k) { if (BM[k].c === c.i) { if (shown === BM[k]) shown = null; close(BM[k].bm); delete BM[k]; bmN--; } }); }
  function seq(c) {                /* Bildfolge in der passenden Grösse (Handy/Desktop); nach einem Wechsel (Drehen) wird die andere geholt */
    var q = c.q[form()]; if (!q) { drop(c); return null; }
    if (!c.s || c.s.u[0] !== q[0]) { drop(c); var n = q[2], n0 = 0; for (var i = 0; i < n; i++) if (lvl(i, n) === 0) n0++;
      c.s = { u: [q[0], q[1]], n: n, w: q[3], h: q[4], ps: [0, 0], ctl: [null, null], stop: [0, 0], fail: [0, 0], blob: [], got: 0, g0: 0, n0: n0, l0: false }; }   /* ps je Teil: 0 offen, 1 lädt, 2 da, -1 gescheitert */
    return c.s;
  }
  function load(c, p) {
    var s = seq(c); if (!s || s.ps[p] !== 0) return; s.ps[p] = 1; active++;
    var chunks = [], base = 0, have = 0, tab = null, ni = 0, pos = 0, t0 = Date.now(), ctl = window.AbortController ? new AbortController() : null; s.ctl[p] = ctl; s.stop[p] = 0;
    /* Hängender Abruf (Verbindung offen, aber 15 s lang kein Byte): abbrechen. Sonst blieb einer der zwei Ladeplätze für immer
       belegt – zwei hängende Dateien, und keine weitere Bildfolge wurde mehr geholt. Danach gilt er als gescheitert (neuer Versuch später). */
    var tl = Date.now(), wd = ctl ? setInterval(function () { if (Date.now() - tl > 15000) { clearInterval(wd); wd = 0; try { ctl.abort(); } catch (e) { } } }, 2500) : 0;
    var cut = function (a, z, flat) { var o = flat ? new Uint8Array(z - a) : [], off = base, w = 0; for (var i = 0; i < chunks.length && off < z; i++) { var ch = chunks[i], e = off + ch.length; if (e > a) { var pc = ch.subarray(Math.max(0, a - off), Math.min(ch.length, z - off)); if (flat) { o.set(pc, w); w += pc.length; } else o.push(pc); } off = e; } return o; };
    var feed = function (u8) {       /* Daten laufend zerlegen: jedes vollständig angekommene Bild ist sofort verwendbar */
      if (c.s !== s) return; chunks.push(u8); have += u8.length; tl = Date.now();
      if (!tab) { if (have < 14) return; var h = cut(0, 14, true); if (h[0] !== 73 || h[1] !== 82 || h[2] !== 83 || h[3] !== 81 || h[4] !== 1) throw new Error('irsq');
        var n = h[6] | (h[7] << 8); if (have < 14 + 6 * n) return;
        var t = cut(14, 14 + 6 * n, true), dv = new DataView(t.buffer); tab = []; for (var i = 0; i < n; i++) tab.push([dv.getUint16(i * 6, true), dv.getUint32(i * 6 + 2, true)]); pos = 14 + 6 * n; }
      while (ni < tab.length && have >= pos + tab[ni][1]) { var e = tab[ni], f = e[0];
        if (f < s.n && !s.blob[f]) { s.blob[f] = cut(pos, pos + e[1]); s.got++; if (lvl(f, s.n) === 0) s.g0++; }   /* Ausschnitte der geladenen Daten (keine Kopie) */
        pos += e[1]; ni++; }
      while (chunks.length && base + chunks[0].length <= pos) { base += chunks[0].length; chunks.shift(); }
      if (!s.l0 && s.g0 >= s.n0) s.l0 = true;
      var el = Date.now() - t0; if (el > 2500) slowNet = have / el < 75;                     /* Bytes je ms: unter 75 kB/s gilt die Verbindung als langsam */
      schedule();
    };
    var end = function (err) { active--; if (wd) { clearInterval(wd); wd = 0; }
      if (c.s === s) { chunks = [];
        if (s.stop[p]) { s.stop[p] = 0; s.ps[p] = 0; }                      /* von der Warteschlange zurückgestellt: später neu holen */
        else if (tab && ni >= tab.length) s.ps[p] = 2;
        else { s.ps[p] = -1;                                              /* Abruf gescheitert: zweimal später erneut versuchen, bis dahin Standbilder */
          if (++s.fail[p] < 3) setTimeout(function () { if (c.s === s && s.ps[p] === -1) { s.ps[p] = 0; queue(); } }, 6000 * s.fail[p]); } }
      schedule(); queue(); };
    try { fetch(s.u[p], ctl ? { signal: ctl.signal } : {}).then(function (r) { if (!r.ok) throw new Error('http');
      if (r.body && r.body.getReader) { var rd = r.body.getReader(); return (function next() { return rd.read().then(function (x) { if (x.done) return; feed(x.value); return next(); }); })(); }
      return r.arrayBuffer().then(function (b) { feed(new Uint8Array(b)); }); }).then(function () { end(); }, end); } catch (e) { end(e); }
  }
  function clipK(x) { var k = 0; while (k < clips.length - 1 && clips[k].x1 <= x + 1e-6) k++; return k; }   /* Übergang, in dem die Fahrt steht oder der als nächster kommt */
  /* Was wird als Nächstes gebraucht? [Übergang, Anzahl Teile] in der Reihenfolge der Dringlichkeit. Höchstens zwei Abrufe
     gleichzeitig; muss ein gebrauchter warten, wird ein nicht mehr gebrauchter zurückgestellt. */
  function wants() { var n = net(), k = clipK(X); if (!n) return [];
    return (started ? [[clips[k], n], [clips[k - 1], n], n === 2 ? [clips[k + 1], 1] : null] : n === 2 ? [[clips[0], 1]] : []).filter(function (w) { return w && w[0]; }); }
  function queue() {
    if (SEQOFF || mode !== 'scroll' || !loaded || !clips.length || !root.offsetParent) return;
    var w = wants(), need = function (o, p) { return w.some(function (x) { return x[0] === o && p < x[1]; }); };
    for (var i = 0; i < w.length; i++) { var c = w[i][0], s = seq(c); if (!s) continue;
      var p = s.ps[0] === 0 ? 0 : (s.ps[0] === 2 && w[i][1] > 1 && s.ps[1] === 0) ? 1 : -1; if (p < 0) continue;      /* Teil 2 erst, wenn Teil 1 da ist */
      if (active < 2) { load(c, p); continue; }
      var old = null; clips.forEach(function (o) { if (o.s) o.s.ps.forEach(function (st, pp) { if (!old && st === 1 && !o.s.stop[pp] && o.s.ctl[pp] && !need(o, pp)) old = [o, pp]; }); });
      if (old) { old[0].s.stop[old[1]] = 1; try { old[0].s.ctl[old[1]].abort(); } catch (e) { } } break; }
  }
  function decode(c, f) {
    var s = c.s, k = c.i * 1000 + f; if (BM[k]) { BM[k].t = ++tick; return; } if (pend[k] || !s.blob[f] || pendN >= (MOB.matches ? 3 : 4)) return;
    pend[k] = 1; pendN++;
    var fin = function (bm) { delete pend[k]; pendN--;
      if (!bm) { if (++decFail >= 4) { SEQOFF = true; seqC = null; } schedule(); return; }      /* Bildformat nicht lesbar: Standbilder */
      if (c.s !== s) { close(bm); return; }
      BM[k] = { bm: bm, t: ++tick, c: c.i, f: f }; bmN++; evict(); schedule(); };
    var blob = new Blob(s.blob[f], { type: 'image/webp' });
    var img = function () { var im = new Image(), u = URL.createObjectURL(blob), ok2 = function () { im.__u = u; fin(im); }; im.onload = function () { if (im.decode) im.decode().then(ok2, ok2); else ok2(); }; im.onerror = function () { URL.revokeObjectURL(u); fin(null); }; im.src = u; };
    if (window.createImageBitmap) { try { createImageBitmap(blob).then(fin, img); } catch (e) { img(); } } else img();
  }
  var CAP = (navigator.deviceMemory && navigator.deviceMemory <= 2) ? 16 : 24;   /* dekodierte Bilder im Speicher: Handy rund 1,3 MB, sonst 3,7 MB je Bild */
  function evict() { var cap = CAP; if (bmN <= cap) return;
    var ks = Object.keys(BM).filter(function (k) { return !wantSet[k] && BM[k] !== shown; }).sort(function (a, b) { return BM[a].t - BM[b].t; });
    for (var i = 0; i < ks.length && bmN > cap; i++) { close(BM[ks[i]].bm); delete BM[ks[i]]; bmN--; } }
  /* Welche Bilder werden als Nächstes gebraucht? Im Übergang: das aktuelle, dann in Fahrtrichtung voraus, dazu zwei dahinter.
     Bei schneller Fahrt nur jedes 2., 4. oder 8. Bild – immer auf demselben Raster, damit schon dekodierte Bilder wieder
     verwendet werden (das Raster 8 ist zugleich das, was von jeder Datei zuerst ankommt). Im Halt davor/danach: die ersten bzw.
     letzten Bilder – der Einstieg ist sofort da. */
  function plan(x, dx) {
    wantSet = {}; if (SEQOFF || mode !== 'scroll' || !clips.length) return; var list = [], dir = dx < 0 ? -1 : 1;
    var add = function (c, f) { var s = c.s; f = clamp(f, 0, s.n - 1); if (!s.blob[f]) { for (var d = 1; d <= 4; d++) { if (s.blob[f + d]) { f += d; break; } if (s.blob[f - d]) { f -= d; break; } } if (!s.blob[f]) return; }
      var k = c.i * 1000 + f; if (!wantSet[k]) { wantSet[k] = 1; list.push([c, f]); } };
    for (var m = 0; m < clips.length; m++) { var c = clips[dir > 0 ? clips.length - 1 - m : m], s = c.s, j; if (!s || !s.l0 || x < c.x0 - 0.5 || x > c.x1 + 0.5) continue;
      if (x <= c.x0) { for (j = 0; j < 6; j++) add(c, j); add(c, 8); add(c, 16); }
      else if (x >= c.x1) { for (j = 0; j < 6; j++) add(c, s.n - 1 - j); add(c, s.n - 9); add(c, s.n - 17); }
      else { var per = Math.abs(dx) / (c.x1 - c.x0) * (s.n - 1), st = per > 5 ? 8 : per > 2.5 ? 4 : per > 1.3 ? 2 : 1, f = Math.round((x - c.x0) / (c.x1 - c.x0) * (s.n - 1) / st) * st, ah = CAP > 16 ? 10 : 6;
        add(c, f); for (j = 1; j <= ah; j++) add(c, f + dir * j * st); add(c, f - dir * st); add(c, f - 2 * dir * st); } }
    for (var i = 0; i < list.length; i++) decode(list[i][0], list[i][1]);
  }
  function clipIn(x) { for (var k = 0; k < clips.length; k++) if (x > clips[k].x0 + 1e-6 && x < clips[k].x1 - 1e-6) return clips[k]; return null; }
  function near(c, f, r) { for (var d = 0; d <= r; d++) { var e = BM[c.i * 1000 + f + d] || (f - d >= 0 ? BM[c.i * 1000 + f - d] : null); if (e) return e; } return null; }
  function hideFilm() { if (film && film.style.opacity !== '0') film.style.opacity = 0; root.classList.remove('mt-clip'); }
  function renderClip(c, x) {
    var s = c.s, u = clamp((x - c.x0) / (c.x1 - c.x0), 0, 1), ia = first[c.a], ib = first[c.b], A = F[ia], B = F[ib]; ensure(ia); ensure(ib);
    /* darunter: bis zur Mitte das Bild der Station A (Stand am Ende ihres Halts), danach das Bild der Station B */
    var rb = ok(B), sb = u >= 0.5 && rb;   /* Beschriftung wechselt erst, wenn auch das Standbild der Station B bereit ist */
    if (NOW < fadeT) { }                   /* Film blendet gerade nachträglich ein: die Standbilder darunter bleiben so lange stehen */
    else if (!sb) { if (ok(A)) { held = ia; pair(ia, -1); put(A, 1, 'scale(1.04)'); } else alone(fallback(ia)); }
    else { held = ib; pair(ib, -1); put(B, 1, 'scale(1)'); }
    /* nächstliegendes fertiges Bild zeichnen; fehlt es kurz (sehr schnelle Fahrt), bleibt das zuletzt gezeichnete stehen */
    var fi = Math.round(u * (s.n - 1)), e = near(c, fi, 12) || (shown && shown.c === c.i && Math.abs(shown.f - fi) <= 40 ? shown : null);   /* nie ein weit entferntes, früher gezeichnetes Bild */
    if (e && e !== shown) { try { if (film.width !== s.w || film.height !== s.h) { film.width = s.w; film.height = s.h; fctx = null; } if (!fctx) fctx = film.getContext('2d');
      fctx.drawImage(e.bm, 0, 0, s.w, s.h); shown = e; draws++; } catch (x2) { e = null; } }
    if (e) e.t = ++tick; ferr = e ? Math.abs(e.f - fi) : -1;
    film.style.transformOrigin = origin(A); film.style.transform = 'scale(' + (1 + 0.04 * (1 - sm(u, 0, 0.3))).toFixed(4) + ')';
    film.style.opacity = e ? clamp(Math.min(u, 1 - u) / 0.01, 0, 1).toFixed(3) : 0;   /* erstes/letztes Bild der Folge = Standbild: sofort deckend, keine lange Überblendung (sonst Doppelbild bei Filmen, die sofort losfahren) */
    root.classList.add('mt-clip'); root.classList.toggle('mt-moving', u > 0.06 && u < 0.94); station(sb ? c.b : c.a);
    if (bar) bar.style.transform = 'scaleX(' + (x / L).toFixed(4) + ')';
  }
  /* ---- Scrollposition ↔ Fortschritt ---- */
  function pinTop() { return parseFloat(getComputedStyle(pin).top) || 0; }
  /* Am Seitenanfang steht die Bühne noch unter dem hohen Kopf (in der Vorschau auch unter dem Hinweisband) und ragt um GAP unter
     den Rand; mit jedem gescrollten Pixel wird es einer weniger, bis sie unter dem Kopf haftet. Die Bedienzeile ist um genau
     diesen Rest angehoben (--mt-lift) und bleibt so auf dem Bildschirm stehen – kein Sprung, wenn der Kopf kompakt wird.
     Geschrieben wird nur, wenn sich der Wert ändert: also während der ersten GAP Pixel, danach nie mehr. */
  var GAP = 0, LIFT = -1, liftT = 0, HG = 0, BAND = 0, SB = 0;
  /* Was vom Abstand über den noch hohen Kopf (HG) hinausgeht, gehört dem Hinweisband der Vorschau, das über dem Kopf steht und als
     Erstes wegscrollt (--mt-band; öffentlich gibt es kein Band, der Wert ist dort immer 0). Um diesen Anteil darf das Bild auf
     Handy und Tablet hochkant unter seine Mindesthöhe schrumpfen (CSS): Die Platzprüfung (fitCheck) rechnet ohne Band, damit
     sich die Vorschau wie die öffentliche Seite verhält – ohne diesen Ausgleich lag die Bedienzeile in der Vorschau auf kleinen
     Handy-Fenstern am Seitenanfang hinter der Kontaktleiste, bis das Band weggescrollt war (375 × 553: 70 px).
     In der ruhigen Darstellung steht die Bühne nicht; dort gilt die ganze Höhe des Bands (SB, aus offStatic()). */
  function band(b) { b = Math.max(0, b); if (b !== BAND) { BAND = b; if (b) root.style.setProperty('--mt-band', b + 'px'); else root.style.removeProperty('--mt-band'); } }
  function lift() { var sc = mode === 'scroll', v = sc ? Math.max(0, GAP - Math.round(window.pageYOffset || document.documentElement.scrollTop || 0)) : 0; band(sc ? v - HG : SB); if (v !== LIFT) { LIFT = v; root.style.setProperty('--mt-lift', v + 'px');
    /* Die Bedienzeile steht jetzt anders zum Bild: Punkte neu einpassen – an den Endlagen sofort, dazwischen erst, wenn die Seite ruht */
    clearTimeout(liftT); if (v === 0 || v === GAP) refit(); else liftT = setTimeout(refit, 140); } }
  function refit() { clearTimeout(liftT); if (cur >= 0 && root.offsetParent) fitHots(); }
  /* ruhige Darstellung: Höhe von allem, was über dem Rundgang steht (--mt-off), und der Anteil des Hinweisbands daran (SB) */
  function offStatic() { if (!root.offsetParent) return; var so = Math.round(root.getBoundingClientRect().top + (window.pageYOffset || document.documentElement.scrollTop)), ok = so > 0 && so < window.innerHeight * 0.5;
    if (ok) root.style.setProperty('--mt-off', so + 'px');
    SB = ok && !FLOW && hdEl && window.innerHeight >= 430 ? Math.max(0, so - Math.ceil(hdEl.getBoundingClientRect().height)) : 0; }
  function layout() {
    fitCheck(); root.classList.toggle('mt-tight', TIGHT);
    var st = staticMode(), same = !st && mode === 'scroll' && root.classList.contains('mt-scroll') && root.offsetParent && Math.abs(pin.offsetHeight * (MOB.matches ? 0.8 : 1) - U) < 1.5;
    /* nur die Browserleiste hat sich bewegt (Handy) oder ein Ereignis ohne Grössenwechsel: Masse gelten weiter, eine laufende Fahrt läuft weiter */
    if (same && !clips.some(function (c) { var q = c.q[form()]; return c.s && (!q || c.s.u[0] !== q[0]); })) { var o2 = Math.round(root.getBoundingClientRect().top + (window.pageYOffset || document.documentElement.scrollTop));
      if (o2 > 0 && o2 < window.innerHeight * 0.5) root.style.setProperty('--mt-off', o2 + 'px'); measure(); fitHots(); snap = true; schedule(); return; }
    jumpY = -1; var gg = gl ? goal : -1; if (gl) { cancelAnimationFrame(gl); gl = 0; goal = -1; }   /* laufende Gleitfahrt: ihre Pixelziele gelten nach dem Grössenwechsel nicht mehr – direkt ans Ziel */
    /* Wer schon unterhalb der Fahrt liest (z. B. «Tour überspringen» noch während des Ladens, Handy gedreht), behält seine Stelle:
       Der Abschnitt wird gleich höher oder niedriger – der folgende Abschnitt bleibt an seinem Platz auf dem Bildschirm.
       Die Scroll-Verankerung des Browsers ist dafür kurz aus (nicht jeder Browser hat sie; so gleicht nur eine Stelle aus). */
    var nx = root.nextElementSibling; while (nx && !nx.getClientRects().length) nx = nx.nextElementSibling;   /* der nächste Abschnitt mit Fläche (kein Skript, nichts Verborgenes) */
    var de = document.documentElement, vh = window.innerHeight, y0 = window.pageYOffset || de.scrollTop, nt = nx && root.offsetParent ? nx.getBoundingClientRect().top : 1e9;
    /* «unterhalb der Fahrt»: Hat sich das Fenster geändert (Handy gedreht), hat der Browser die Seite schon neu umbrochen – dann
       gilt, was vor der Änderung zu sehen war (seenPast, beim Scrollen aus den gemerkten Massen gerechnet), nicht die neue Lage. */
    var vsame = !gH || (gW === window.innerWidth && gVH === vh);
    var past = vsame ? y0 > 2 && (nt < vh * 0.5 || (mode === 'scroll' && U > 1 && X >= L - 0.001 && nt < vh)) : seenPast, oa = de.style.overflowAnchor;
    /* nach einer Drehung, kurz unterhalb der Fahrt: der folgende Abschnitt kommt wieder dorthin, wo er vor der Drehung stand
       (der Browser hat die Bühne schon in neuer Höhe umbrochen); weiter unten auf der Seite wird nur die eigene Änderung ausgeglichen */
    if (!vsame && past && seenNt > -vh && seenNt < 2 * vh) nt = Math.min(seenNt, vh * 0.5);
    if (past) de.style.overflowAnchor = 'none';
    var ua = !vsame && past && anc && document.documentElement.contains(anc.el) && anc.el.getClientRects().length ? anc : null;   /* gemerkte Lesestelle (nur nach einer Grössenänderung, nur wenn die Seite seither ruhte) */
    var hold = function () { if (!past || !nx) return; var d = ua ? ua.el.getBoundingClientRect().top - (hb() + ua.dy) : nx.getBoundingClientRect().top - nt; if (Math.abs(d) > 1) { try { window.scrollBy({ top: d, behavior: 'instant' }); } catch (e) { window.scrollBy(0, d); } } de.style.overflowAnchor = oa; };
    F.forEach(pick);   /* andere Breite (Gerät gedreht): je Bild die passende, schon geladene Variante zeigen */
    st = staticMode(); var wasStatic = mode === 'static' && root.classList.contains('mt-static'); mode = st ? 'static' : 'scroll'; root.classList.toggle('mt-static', st); root.classList.toggle('mt-scroll', !st); root.classList.toggle('mt-flow', st && FLOW);
    if (st) { var keepTop = !past && !wasStatic && root.offsetParent && X > 0.02;
      /* Auch hier gilt die sichtbare Höhe unter allem, was über dem Rundgang steht: nachführen (offStatic, auch aus measure():
         das Hinweisband der Vorschau bricht nach dem Drehen oder mit geladener Schrift anders um; vorher blieb der Wert vom
         Laden stehen). Der Anteil des Bands geht auf Handy und Tablet hochkant vom Bild ab – nicht in der freien Darstellung
         und nicht in niedrigen Fenstern, wo die Bühne ohnehin so hoch ist wie ihr Inhalt. */
      root.style.height = ''; offStatic(); lift();
      lastA = lastB = -2; render(F[first[gg >= 0 ? gg : Math.max(cur, 0)]].h0); fitHots(); hold();
      if (keepTop) { try { window.scrollTo({ top: Math.max(0, Math.round(root.getBoundingClientRect().top + (window.pageYOffset || document.documentElement.scrollTop) - pinTop())), behavior: 'instant' }); } catch (e) { } }   /* Abschnitt ist jetzt kurz: an seinen Anfang */
      measure(); navPut(); return; }
    clips.forEach(function (c) { var q = c.q[form()]; if (c.s && (!q || c.s.u[0] !== q[0])) drop(c); });   /* andere Bildgrösse (Handy gedreht, Fenster verändert): Bildfolgen der neuen Grösse holen */
    if (!root.offsetParent) { hold(); return; }         /* Seite gerade nicht sichtbar */
    /* Bühnenhöhe = sichtbare Höhe unter allem, was über dem Rundgang steht (Kopf, in der Vorschau auch das Hinweisband) */
    var off = Math.round(root.getBoundingClientRect().top + (window.pageYOffset || document.documentElement.scrollTop)); if (off > 0 && off < window.innerHeight * 0.5) root.style.setProperty('--mt-off', off + 'px');
    /* solange der Kopf noch nicht kompakt ist, ragt die Bühne um diese Differenz unter den Bildschirmrand: Bedienzeile entsprechend anheben */
    GAP = Math.max(0, Math.round(off - pinTop())); HG = headGap(); root.style.setProperty('--mt-gap', GAP + 'px'); lift();   /* vor der Messung der Bühnenhöhe: der Abstand bestimmt auf dem Handy die Bildhöhe */
    var h = pin.offsetHeight; if (!h) { hold(); return; }
    /* Stelle der Fahrt merken: mitten in der Fahrt der genaue Fortschritt; kommt die Seite aus der ruhigen Darstellung zurück
       (Handy wieder hochkant), die Station, die dort zu sehen war – in ihrer Ruhelage, nicht am Ende des Übergangs davor */
    /* Eine Grössenänderung kommt selten allein: Nach dem Drehen fährt der Kopf über mehrere Bilder auf seine neue Höhe, mit ihm
       ändert sich die Bühnenhöhe, und layout() läuft mehrmals hintereinander. Nahm jeder Durchgang den gerade gerechneten
       Fortschritt als Ausgangswert, summierten sich die Reste (gemessen auf dem Tablet: 0,05–0,1 Stationslängen je Drehung, nach
       fünf Drehungen stand die Fahrt nicht mehr an der Station). Darum gilt für alle Durchgänge einer Änderung der Fortschritt
       von VOR dem ersten – aber nur, wenn die Seite dabei ruhte (gedreht wird im Stand). Scrollt jemand, während z. B. die
       Browserleiste ein- oder ausfährt, bleibt es beim laufenden Wert: Eine Eingabe wird nie zurückgestellt. */
    var tn = (window.performance && performance.now) ? performance.now() : Date.now(), kept = keepX >= 0 && tn - keepT < 800;
    var was = past || wasStatic ? -1 : kept ? keepX : U > 1 && X > 0.02 ? Math.min(X, L) : -1, backTo = !past && wasStatic && cur > 0 ? cur : -1;
    if (was >= 0 && (kept || tn - scT > 200)) { keepX = was; keepT = tn; } else keepX = -1;
    U = h * (MOB.matches ? 0.8 : 1); root.style.height = Math.round(h + L * U) + 'px'; lastA = lastB = -2; hold(); measure();
    if (backTo >= 0) { geoT = 0; try { window.scrollTo({ top: target(backTo), behavior: 'instant' }); } catch (e) { } }
    else if (was >= 0 && Math.abs(progress() - was) > (keepX >= 0 ? 0.002 : 0.03)) { geoT = 0; try { window.scrollTo({ top: Math.round(root.getBoundingClientRect().top + (window.pageYOffset || document.documentElement.scrollTop) - pinTop() + was * U), behavior: 'instant' }); } catch (e) { } }
    snap = true; update(); fitHots(); if (gg >= 0) { go(gg, { instant: true }); keepX = progress(); keepT = tn; }   /* Gleitfahrt lief: ihr Ziel gilt, auch für die folgenden Durchgänge */
    navPut(); queue();
  }
  /* Lage des Abschnitts auf der Seite: nicht in jedem Bild gemessen (das erzwingt Layoutberechnungen), sondern beim Aufbau,
     bei Grössenänderungen und während der Bewegung höchstens viermal je Sekunde; je Bild wird nur die Scrollposition gelesen */
  var gTop = 0, gPin = 0, geoT = 0, gH = 0, gW = 0, gVH = 0, seenPast = false, seenNt = 0;
  function measure() { gPin = pinTop(); gTop = root.getBoundingClientRect().top + (window.pageYOffset || document.documentElement.scrollTop); gH = root.offsetParent ? root.offsetHeight : 0; gW = window.innerWidth; gVH = window.innerHeight;
    geoT = (window.performance && performance.now) ? performance.now() : Date.now(); see();
    /* Was über dem Rundgang steht, kann seine Höhe ändern (Schrift geladen, Hinweisband der Vorschau bricht anders um): GAP nachführen */
    if (root.offsetParent) { if (mode === 'static') offStatic(); else { var g = Math.max(0, Math.round(gTop - gPin)); if (g !== GAP) { GAP = g; HG = headGap(); root.style.setProperty('--mt-gap', g + 'px'); } } lift(); } }
  /* Liest die Leserin schon unterhalb der Fahrt? Aus den gemerkten Massen gerechnet (keine Layoutmessung), bei jedem Scroll-Ereignis;
     gilt nur, solange das Fenster so gross ist wie bei der letzten Messung. layout() braucht den Stand von VOR einer Drehung. */
  function see() { if (!gH || gW !== window.innerWidth || gVH !== window.innerHeight) return; var y = window.pageYOffset || document.documentElement.scrollTop, n = gTop + gH - y;
    seenNt = n; seenPast = y > 2 && (n < gVH * 0.5 || (mode === 'scroll' && U > 1 && X >= L - 0.001 && n < gVH)); }
  function progress() { return clamp(((window.pageYOffset || document.documentElement.scrollTop) + gPin - gTop) / U, 0, L); }
  function update() { raf = 0; if (!root.offsetParent) return; if (mode !== 'scroll') { lastA = lastB = -2; render(F[first[Math.max(cur, 0)]].h0); return; }   /* ruhige Darstellung: nachgeladenes Bild einsetzen */
    /* Das Bild folgt der Scrollposition; die Seite selbst scrollt unverändert (kein Abfangen von Rad oder Finger). Mit dem
       Finger und während einer Gleitfahrt gilt die Position unmittelbar – das Scrollen des Browsers ist dort schon gleichmässig;
       beim Mausrad (Stufen) wird kurz geglättet. Ein grosser Sprung zeigt direkt das Ziel. */
    var now = (window.performance && performance.now) ? performance.now() : Date.now(); if (now - geoT > 250) measure();
    lift();
    var T = progress(), dt = Math.min(120, Math.max(8, now - lastT)), d = T - X, ox = X; lastT = now;
    NOW = now;
    if (snap || Math.abs(d) > 1.8) { snap = false; if (Math.abs(d) > 0.3) seqC = stillC = null; moveT = now; render(T); ox = X; }   /* grosser Sprung: direkt das Ziel */
    else if (Math.abs(d) < 0.0015) {
      /* Die Fahrt steht in einem Übergang, der mit Standbildern begonnen hat (Film war noch nicht da), und das passende
         Filmbild ist inzwischen bereit: weich einblenden. Position und Station ändern sich dadurch nicht. */
      if (stillC && !SEQOFF && now - moveT > 300) { var us = stillC.s, uu = (T - stillC.x0) / (stillC.x1 - stillC.x0);
        if (us && us.l0 && near(stillC, Math.round(uu * (us.n - 1)), 1)) { seqC = stillC; stillC = null; fadeT = now + 300; film.style.transition = 'opacity .28s linear';
          setTimeout(function () { film.style.transition = ''; fadeT = 0; schedule(); }, 320); } }
      render(T); if (now < idleT) schedule(); }   /* kurz weiterprüfen: der Kopf ändert seine Höhe ohne Scroll-Ereignis; fertig dekodierte Bilder melden sich selbst (schedule) */
    else { moveT = now; render(X + d * ((gl || touchT > wheelT) ? 1 : 1 - Math.exp(-dt / 70))); idleT = now + 600; schedule(); }
    if (!started && X > 0.02) started = true;
    plan(X, X - ox); var kq = clipK(X) + (started ? 100 : 0); if (qCur !== kq) { qCur = kq; queue(); }
    lastY = window.pageYOffset || document.documentElement.scrollTop; }
  function schedule() { if (!raf) raf = requestAnimationFrame(update); }
  function target(i) { var f = F[first[i]], r = root.getBoundingClientRect(); return Math.round(r.top + (window.pageYOffset || document.documentElement.scrollTop) - pinTop() + (i === 0 ? 0 : (f.h0 + (f.h1 - f.h0) * 0.45) * U)); }
  function go(i, opt) {
    i = clamp(i, 0, N - 1);
    if (mode === 'static') { lastA = lastB = -2; render(F[first[i]].h0); return; }
    stopGlide(); keepX = -1; goal = i; clearTimeout(goalT); goalT = setTimeout(function () { goal = -1; }, 1400);
    var y = target(i), inst = (opt && opt.instant) || (RMQ && RMQ.matches);
    try { window.scrollTo({ top: y, behavior: inst ? 'instant' : 'smooth' }); } catch (e) { window.scrollTo(0, y); }   /* 'instant': html hat scroll-behavior:smooth */
    if (inst) { snap = true; update(); jumpY = y; jumpN = 4; requestAnimationFrame(settle); }
  }
  /* Sofortsprung: Die Seite muss genau am Ziel stehen bleiben. In Chromium (Handybreite, Fingertipp) verschob der Browser die
     Seite im Bild nach dem Sprung einmal um 12–13 px, ohne dass ein Skript scrollte (gemessen: 9 von 10 Sprüngen aus «Im
     Rundgang ansehen»). Darum wird die Lage in den nächsten Bildern nachgeprüft und einmal richtiggestellt. Jede Eingabe der
     Leserin (Finger, Rad, Taste, Maus) und jede Grössenänderung beendet die Nachprüfung sofort – sie hat immer Vorrang. */
  var jumpY = -1, jumpN = 0, keepX = -1, keepT = 0, scT = 0;
  function settle() { if (jumpY < 0) return; var cy = window.pageYOffset || document.documentElement.scrollTop, d = cy - jumpY;
    if (Math.abs(d) > 1 && Math.abs(d) < 120 && mode === 'scroll') { try { window.scrollTo({ top: jumpY, behavior: 'instant' }); } catch (e) { } snap = true; update(); }
    if (--jumpN > 0) requestAnimationFrame(settle); else jumpY = -1; }
  /* Gleitfahrt: ruhige, gleichmässige Fahrt an eine Station (Knöpfe «Gebäude betreten», Weiter/Zurück, Punkte im Bild) – die
     Übergangsvideos laufen dabei sichtbar ab statt in einem Sekundenbruchteil. Jede Eingabe (Mausrad, Finger, Taste, Klick)
     beendet sie sofort; es wird nur gescrollt, nichts abgefangen. */
  function stopGlide(e) { if (e && e.type) { jumpY = -1; keepX = -1; } if (gl && !(e && e.type && performance.now() - glT < 120)) { cancelAnimationFrame(gl); gl = 0; clearTimeout(goalT); if (e && e.type) goalT = setTimeout(function () { goal = -1; }, 400); else goal = -1; } }   /* Ziel kurz merken: ein Klick auf «Weiter» während der Fahrt zählt von dort weiter */   /* die Eingabe, die die Fahrt gerade ausgelöst hat, zählt nicht */
  function glide(i, cap) {
    i = clamp(i, 0, N - 1);
    if (mode === 'static' || (RMQ && RMQ.matches) || !window.performance) { go(i); return; }
    stopGlide(); keepX = -1; clearTimeout(goalT); goal = i; glT = performance.now(); if (!started) { started = true; queue(); }
    var y0 = window.pageYOffset || document.documentElement.scrollTop, y1 = target(i), ms = clamp(Math.abs(y1 - y0) / U * 2500, 700, cap || 15000), t0 = performance.now(), ra = Math.min(0.16, 700 / ms), vm = 1 / (1 - ra);   /* An- und Auslauf höchstens 0,7 s: Bei der langen Fahrt «Gebäude betreten» (rund 14 s) dauerte der Anlauf 2,3 s – nach 0,3 s hatte sich das Bild erst 4 px bewegt, der Knopf wirkte träge */
    if (Math.abs(y1 - y0) < 2) { goal = -1; return; }
    (function step() { var k = clamp((performance.now() - t0) / ms, 0, 1), e = k < ra ? vm * k * k / (2 * ra) : k > 1 - ra ? 1 - vm * (1 - k) * (1 - k) / (2 * ra) : vm * (k - ra / 2);   /* gleichmässiges Tempo, sanft an und aus */
      try { window.scrollTo({ top: Math.round(y0 + (y1 - y0) * e), behavior: 'instant' }); } catch (x) { window.scrollTo(0, y0 + (y1 - y0) * e); }
      if (k < 1) gl = requestAnimationFrame(step); else { gl = 0; goalT = setTimeout(function () { goal = -1; }, 260); } })();
  }
  /* direkt an eine Station (Links ausserhalb der Fahrt, z. B. «Im Rundgang ansehen»): ohne Fahrt durch die Stationen davor,
     Fokus auf die Station in der Leiste */
  function show(i) { i = clamp(i, 0, N - 1); stopGlide();
    if (mode === 'static') { go(i); try { root.scrollIntoView({ behavior: 'instant', block: 'start' }); } catch (e) { root.scrollIntoView(); } }
    else { if (!started) { started = true; } go(i, { instant: true }); queue(); }
    try { navb[i].focus({ preventScroll: true }); } catch (e) { } }
  ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (ev) { window.addEventListener(ev, stopGlide, { passive: true }); });
  window.addEventListener('touchmove', function () { keepX = -1; }, { passive: true });   /* Finger bewegt sich: nichts festhalten */
  ['touchstart', 'touchmove'].forEach(function (ev) { window.addEventListener(ev, function () { touchT = Date.now(); }, { passive: true }); });
  ['wheel', 'keydown'].forEach(function (ev) { window.addEventListener(ev, function () { wheelT = Date.now(); }, { passive: true }); });
  /* zurück im Tab oder aus dem Seitenspeicher: Stelle der Fahrt bleibt, Bild wird frisch gezeichnet */
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { snap = true; schedule(); } });
  window.addEventListener('pageshow', function (e) { if (e.persisted) layout(); });
  /* ---- Lesestelle unterhalb der Fahrt beim Drehen des Geräts ----
     Wer weiter unten auf der Seite liest und das Gerät dreht, behält seine Stelle. Der Abschnitt des Rundgangs ändert dabei
     zweimal seine Höhe (der Browser bricht ihn in der neuen Breite um, danach setzt layout() die Länge der Fahrt), und die Texte
     dazwischen umbrechen neu. Mit dem Ausgleich am Folgeabschnitt allein wanderte die Stelle je Drehung um rund 450 px
     (gemessen in der Chromium-Simulation). Deshalb merkt sich die Seite, sobald sie ruht, das Element unter dem Kopf und seinen
     Abstand zur Kopfkante; layout() stellt nach einer Grössenänderung genau dieses Element wieder dorthin. Hält ein Browser die
     Stelle beim Drehen schon selbst, ist der Ausgleich null. Scrollt jemand, wird der Merker verworfen – während einer Scrollbewegung
     (auch wenn dabei die Browserleiste ein- oder ausfährt) wird nie zurückgestellt. */
  var anc = null, ancT = 0, hdrEl = document.querySelector('header');
  function hb() { var r = hdrEl ? hdrEl.getBoundingClientRect() : null; return r && r.bottom > 0 && r.bottom < window.innerHeight * 0.6 ? r.bottom : 0; }   /* Unterkante des feststehenden Kopfs */
  function ancRec() { ancT = 0; if (anc) return; if (!seenPast || !root.offsetParent) return;
    /* Tastpunkte unter dem Kopf (Mitte, links, rechts; drei Höhen): das kleinste getroffene Element nahe der Kopfkante. Ein Treffer
       auf einen ganzen Abschnitt (Punkt in einer Lücke) wäre ein schlechter Merker – sein Inhalt bricht nach dem Drehen anders um. */
    var top = hb(), vw = window.innerWidth, vh = window.innerHeight, xs = [0.5, 0.25, 0.75], ys = [28, 80, 140], best = null, bh = 1e9;
    for (var j = 0; j < ys.length; j++) { for (var i = 0; i < xs.length; i++) {
        var e = document.elementFromPoint(vw * xs[i], top + ys[j]), o, fix = false; if (!e || root.contains(e) || e === document.body || e === document.documentElement) continue;
        while (e.parentElement && getComputedStyle(e).display.indexOf('inline') === 0) e = e.parentElement;      /* Textstück → sein Absatz */
        for (o = e; o && o !== document.body; o = o.parentElement) { var ps = getComputedStyle(o).position; if (ps === 'fixed' || ps === 'sticky') { fix = true; break; } }   /* Kopf, Menü, Kontaktleiste: stehen fest, taugen nicht als Merker */
        if (fix) continue; var r = e.getBoundingClientRect(); if (r.height < 4 || r.height >= bh) continue; bh = r.height; best = { el: e, dy: r.top - top }; }
      if (best && bh < vh * 0.9) break; }   /* nahe der Kopfkante und klein genug: nicht weiter unten suchen */
    anc = best; }
  window.addEventListener('scroll', function () { see(); schedule(); if (goal >= 0) { clearTimeout(goalT); goalT = setTimeout(function () { goal = -1; }, 260); }
    if (keepX < 0) scT = (window.performance && performance.now) ? performance.now() : Date.now();   /* eigene Korrekturen während des Festhaltens zählen nicht als Bewegung */
    /* wirklich gescrollt (das gemerkte Element steht nicht mehr an seinem Platz): Merker verwerfen und neu setzen, sobald die Seite
       ruht. Die eigenen Ausgleichsschritte nach dem Drehen lassen ihn stehen – so führt Hin- und Zurückdrehen an dieselbe Stelle. */
    if (anc && Math.abs(anc.el.getBoundingClientRect().top - (hb() + anc.dy)) > 40) anc = null;
    if (!anc) { clearTimeout(ancT); ancT = setTimeout(ancRec, 160); } }, { passive: true });
  window.addEventListener('resize', layout); window.addEventListener('orientationchange', layout); 
  /* Seitenwechsel und Sprungziele (Router in p3b):
     – jede laufende Gleitfahrt endet;
     – ein Sprungziel ausserhalb der Fahrt («Tour überspringen» → Leistungen, Menü → Kontakt …) wird direkt angesprungen, die
       Fahrt läuft nicht im Zeitraffer durch;
     – zurück von einer Leistungsseite oder vom Formular (Browser-Zurück): an dieselbe Stelle der Startseite, nicht an den
       Seitenanfang, und der Fokus steht wieder auf dem Link, über den die Seite verlassen wurde. */
  var page = root.closest ? root.closest('[data-page]') : null, lastLink = null, away = !root.offsetParent, hn = 0;
  /* Zurück/Vor oder neuer Seitenaufruf? Ein Klick auf einen Link legt einen neuen Verlaufseintrag ohne Zustand an; jeder
     besuchte Eintrag bekommt hier eine Marke. Trägt der Eintrag beim Wechsel schon eine, ist es eine Bewegung im Verlauf.
     (popstate taugt dafür nicht: es kommt auch bei Klicks auf Sprungziele.) */
  function seen() { try { var st = history.state; if (st && st.irN !== undefined) { hn = Math.max(hn, st.irN); return true; }
    var o = {}; if (st && typeof st === 'object') for (var k in st) o[k] = st[k]; o.irN = ++hn; history.replaceState(o, ''); } catch (e) { } return false; }
  seen();
  document.addEventListener('click', function (e) { var a = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null; if (a && page && page.contains(a)) lastLink = a; }, true);
  window.addEventListener('hashchange', function () {
    var back = seen() && away, y = lastY, id = (location.hash || '').slice(1), el = id ? document.getElementById(id) : null; stopGlide(); goal = -1;   /* back: im Verlauf zurück auf die Startseite, von einer anderen Seite aus */
    if (!back && el && el !== root && !root.contains(el) && root.offsetParent && el.offsetParent) { try { el.scrollIntoView({ behavior: 'instant', block: 'start' }); } catch (e) { } snap = true; }
    setTimeout(function () { layout(); away = !root.offsetParent; if (!back || away) return;
      var put2 = function () { if (!root.offsetParent) return; if (mode === 'scroll' && y > 4) { try { window.scrollTo({ top: y, behavior: 'instant' }); } catch (e) { } snap = true; update(); }
        var a = lastLink; if (a && document.contains(a) && a.offsetParent && !(a.closest && a.closest('[inert]')) && a.tabIndex >= 0) { try { a.focus({ preventScroll: true }); } catch (e) { } }
        else if (cur >= 0 && X > 0.02 && X < L - 0.02) { try { navb[cur].focus({ preventScroll: true }); } catch (e) { } } };
      put2(); setTimeout(put2, 220); }, 80);   /* zweimal: der Browser stellt seine eigene (oft falsche) Position teils verspätet her */
  });
  if (RMQ) { if (RMQ.addEventListener) RMQ.addEventListener('change', layout); else if (RMQ.addListener) RMQ.addListener(layout); }
  if (window.ResizeObserver) { var ro3 = new ResizeObserver(refitMode); ['.mt-texts', '.mt-steps'].forEach(function (q2) { var e = root.querySelector(q2); if (e) ro3.observe(e); }); }
  if (window.ResizeObserver && navO) new ResizeObserver(navPut).observe(navO);   /* Leiste ist breiter oder schmaler geworden: aktive Station wieder in die Mitte */
  if (window.ResizeObserver) new ResizeObserver(function () { if (mode === 'scroll' && Math.abs(pin.offsetHeight * (MOB.matches ? 0.8 : 1) - U) > 2) layout(); else { geoT = 0; schedule(); } }).observe(pin);
  /* Kopf und (in der Vorschau) Hinweisband stehen über dem Rundgang: Ändert sich ihre Höhe ohne Scroll-Ereignis (Schrift nachgeladen,
     Kopf wird kompakt), verschiebt sich der Abschnitt – Lage neu messen, sonst stimmt der Abstand der Bedienzeile am Seitenanfang nicht. */
  var above = []; (function () { for (var e = root; e && e !== document.body; e = e.parentNode) for (var q = e.previousElementSibling; q; q = q.previousElementSibling) above.push(q); })();
  var regeo = function () { if (!root.offsetParent) return; measure(); schedule(); };
  if (window.ResizeObserver && above.length) { var ro2 = new ResizeObserver(regeo); above.forEach(function (e) { ro2.observe(e); }); }
  if (document.fonts && document.fonts.ready && document.fonts.ready.then) document.fonts.ready.then(function () { refitMode(); regeo(); });
  root.addEventListener('click', function (e) {
    var g = e.target.closest('[data-go]'); if (g && root.contains(g)) { e.preventDefault(); glide(+g.getAttribute('data-go'), g.closest('.mt-nav') ? 2600 : 0); return; }
    var s = e.target.closest('[data-step]'); if (s) { glide((goal >= 0 ? goal : cur) + (+s.getAttribute('data-step'))); return; }
    var a = e.target.closest('a[data-pre]'); if (a && root.contains(a)) emit('request-quote', { service: a.getAttribute('data-pre'), station: keys[cur], source: 'tour', version: 1 });
  });
  root.querySelector('.mt-nav').addEventListener('keydown', function (e) {       /* nur in der Stationsleiste; Seite scrollt sonst wie gewohnt */
    var d = (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? 1 : (e.key === 'ArrowLeft' || e.key === 'ArrowUp') ? -1 : 0; if (!d) return;
    var n = clamp((goal >= 0 ? goal : cur) + d, 0, N - 1); glide(n, 2600); e.preventDefault(); try { navb[n].focus({ preventScroll: true }); } catch (x) { }   /* Fokus wandert mit */
  });
  vr(F[0]).ready = true; layout(); if (cur < 0) station(0);   /* das erste Bild steht schon im Dokument (vom Browser geladen) */
  if (clips.length) { var pf = function () { setTimeout(function () { loaded = true; queue(); schedule(); }, 400); }; if (document.readyState === 'complete') pf(); else window.addEventListener('load', pf); }   /* Bildfolgen erst nach dem Laden der Seite */
  root.__mt = true;
  window.__MT = { go: go, glide: glide, show: show, stop: stopGlide, layout: layout, target: target,
    state: function () { return { index: cur, key: keys[cur], n: N, mode: mode, flow: FLOW && mode === 'static', tight: TIGHT, x: +X.toFixed(4), length: +L.toFixed(3), progress: +(X / L).toFixed(4), lag: mode === 'scroll' && root.offsetParent ? +Math.abs(progress() - X).toFixed(4) : 0, moving: root.classList.contains('mt-moving'), clip: !!seqC && root.classList.contains('mt-clip') && +film.style.opacity > 0, playing: false, draws: draws, film: shown ? [shown.c, shown.f] : null, ferr: seqC ? ferr : -1, still: !!stillC, spans: clips.map(function (c) { return [+c.x0.toFixed(3), +c.x1.toFixed(3)]; }), started: started, cache: bmN, seqs: clips.map(function (c) { return c.s ? [c.k, c.s.ps[0], c.s.ps[1], c.s.got, c.s.n, c.s.l0 ? 1 : 0] : [c.k, 0, 0, 0, c.q[form()] ? c.q[form()][2] : 0, 0]; }), seqOff: SEQOFF, net: net(), fx: null, frames: F.length, loaded: F.filter(rdy).length, imgs: root.querySelectorAll('.mt-pic img').length }; } };
  window.__jrGo = function (i) { go(i); };
})();


/* ---------- Einbettung als HTML-iFrame (Alternative zum Custom Element): Nachrichten mit geprüftem Ursprung ----------
   Eingehend: SET_PROGRESS {value:0…1}, GO_TO_STATION {index:0…5}
   Ausgehend: SCENE_READY {stations}, REQUEST_QUOTE {leistung}, REQUEST_CONTACT {} – keine Formulardaten. */
(function(){
  if(!window.IR_EMBED)return;
  var CFG=window.IR_RISE,ALLOWED=(window.IR_ALLOWED_ORIGINS||CFG.allowedOrigins||[]).slice(),N=CFG.stations.length;
  var parentOrigin=null;try{var ro=document.referrer?new URL(document.referrer).origin:null;if(ro&&ALLOWED.indexOf(ro)>-1)parentOrigin=ro;}catch(e){}
  function send(msg){if(!parentOrigin||window.parent===window)return false;window.parent.postMessage(msg,parentOrigin);return true;}
  window.__irMsg={ready:function(){send({type:'SCENE_READY',version:1,stations:N});},quote:function(d){return send({type:'REQUEST_QUOTE',leistung:d.service||''});},contact:function(){return send({type:'REQUEST_CONTACT'});},origin:function(){return parentOrigin;}};
  window.addEventListener('message',function(e){
    if(e.source!==window.parent)return;if(ALLOWED.indexOf(e.origin)<0){if(window.console)console.info('ImmoReady-Rundgang: Nachricht von nicht freigegebenem Ursprung ignoriert:',e.origin);return;}
    var m=e.data;if(!m||typeof m!=='object'||typeof m.type!=='string')return;
    if(!parentOrigin)parentOrigin=e.origin;
    var t=window.__JR;if(!t)return;
    if(m.type==='GO_TO_STATION'){if(typeof m.index!=='number')return;if(Number.isInteger(m.index)&&m.index>=0&&m.index<N)t.goStation(m.index);}
    else if(m.type==='SET_PROGRESS'){if(typeof m.value!=='number')return;if(isFinite(m.value)&&m.value>=0&&m.value<=1)t.setProgress(m.value);}
  });
})();

/* ---------- Navigation: wandernde Markierung ---------- */
(function(){var nav=document.querySelector('.nav');if(!nav||nav.__ind)return;nav.__ind=true;
  var ind=document.createElement('span');ind.className='nav-ind';ind.setAttribute('aria-hidden','true');nav.appendChild(ind);
  /* Die Markierung sitzt 6 px unter dem Menü. Ist das Menü umbrochen (stark vergrösserte Schrift: zwei Zeilen), rückt sie unter
     die Zeile des Menüpunkts – sonst stand sie bei einem Punkt der ersten Zeile unter der zweiten. Einzeilig bleibt alles wie bisher. */
  var seen=false,last=null;
  function to(a){seen=true;last=a||null;if(!a){ind.style.opacity='0';return;}var nr=nav.getBoundingClientRect(),r=a.getBoundingClientRect(),dy=nr.height>r.height*1.5?Math.round(r.bottom-nr.bottom):0;ind.style.opacity='1';ind.style.transform='translate('+(r.left-nr.left)+'px,'+dy+'px) scaleX('+(r.width/100)+')';}
  function cur(){return nav.querySelector('a[aria-current="page"]');}
  nav.addEventListener('pointerover',function(e){var a=e.target.closest('.nav>a,.nav>.dd>button');if(a)to(a);});
  nav.addEventListener('focusin',function(e){var a=e.target.closest('.nav>a,.nav>.dd>button');if(a)to(a);});
  nav.addEventListener('pointerleave',function(){to(cur());});
  window.addEventListener('hashchange',function(){setTimeout(function(){to(cur());},60);});
  setTimeout(function(){to(cur());},400);
  /* Das Menü ändert sich auch ohne Eingabe: Die Schrift trifft erst nach dem ersten Setzen ein (langsame Verbindung – die
     Markierung stand dann 18 px neben dem Menüpunkt, bis die Maus das Menü berührte), die Schriftgrösse oder die Fensterbreite
     ändert sich, das Menü bricht um oder wird erst sichtbar (Tablet von hoch auf quer). Die Markierung folgt dann dem Punkt,
     an dem sie steht. Ohne ResizeObserver (ältere Browser) bleibt es beim bisherigen Verhalten. */
  function again(){if(seen)to(last&&nav.contains(last)?last:cur());}
  if(window.ResizeObserver){var ro=new ResizeObserver(again);ro.observe(nav);[].forEach.call(nav.querySelectorAll('.nav>a,.nav>.dd>button'),function(e){ro.observe(e);});}
  if(document.fonts&&document.fonts.ready&&document.fonts.ready.then)document.fonts.ready.then(function(){setTimeout(again,60);});
})();


/* ---------------- Umsetzungsmappe ---------------- */
function tbl(head,rows){return '<div class="tbl"><table><thead><tr>'+head.map(function(x){return '<th>'+x+'</th>';}).join('')+'</tr></thead><tbody>'+rows.map(function(r){return '<tr>'+r.map(function(c){return '<td>'+c+'</td>';}).join('')+'</tr>';}).join('')+'</tbody></table></div>';}
var OK='<span class="status st-ok">erledigt</span>', OPEN='<span class="status st-open">offen</span>', NO='<span class="status st-no">Problem</span>';
var umsDone=false;
function renderUmsetzung(){ if(umsDone)return; umsDone=true;
var h='<section class="phead"><div class="wrap" style="grid-template-columns:1fr"><div><p class="crumbs mono">Intern · nicht Teil der öffentlichen Website</p><h1>Umsetzungsmappe</h1><p class="lead" style="color:#DAD8D0;max-width:60ch">Analyse, Seitenstruktur, Texte für SEO, Anleitung für Wix, E-Mail-Texte, offene Punkte und Testprotokoll zum Relaunch von immoready.ch. Stand 6. Oktober 2026 · Version 6 · Canva-Bildserie und Effekte.</p>';
h+='<nav class="toc" aria-label="Inhalt"><a href="#u-status">Status</a><a href="#u-analyse">Analyse</a><a href="#u-urls">URLs &amp; Weiterleitungen</a><a href="#u-seo">SEO</a><a href="#u-wix">Wix-Anleitung</a><a href="#u-form">Formular</a><a href="#u-mails">E-Mail-Texte</a><a href="#u-bilder">Bilder</a><a href="#u-fragen">Offene Punkte</a><a href="#u-test">Tests</a></nav></div></div></section>';
h+='<section class="sec doc" style="padding-top:24px"><div class="wrap">';

h+='<h2 id="u-status">1. Status auf einen Blick</h2>';
h+=tbl(['Bereich','Stand','Bemerkung'],[
 ['Design, Texte, Seitenstruktur',OK,'In dieser Vorschau vollständig umgesetzt (Startseite, 7 Leistungsseiten, Verwaltungen, Über, Kontakt, Offerte, Impressum- und Datenschutz-Entwurf).'],
 ['Vorschau',OK,'Läuft ausserhalb von Wix. Formular im Demo-Modus, sendet nichts.'],
 ['Live-Website immoready.ch',OK,'Unverändert. In Wix wurde nichts bearbeitet, nichts installiert, nichts veröffentlicht.'],
 ['Wix-Zugriff','<span class="status st-ok">vorhanden</span>','Lesend geprüft: Site «Immoready», Wix Editor (klassisch), Premium, Velo aktiv, eigene Domain.'],
 ['Formular, Speicherung, Benachrichtigungen in Wix',OPEN,'Noch nicht eingerichtet – braucht Ihre Freigabe (siehe Abschnitt 5).'],
 ['Gestaltung in Wix',OPEN,'Das Layout im klassischen Wix Editor lässt sich nicht über die Schnittstelle bauen; Umsetzung im Editor nach Anleitung (Abschnitt 5).'],
 ['Rechtliche Seiten',NO,'Live-Seiten Datenschutz, AGB, Rückerstattung sind Wix-Mustertexte mit dem Vermerk «kann nicht veröffentlicht werden».']
]);

h+='<h2 id="u-analyse">2. Analyse der bestehenden Website</h2>';
h+=tbl(['Thema','Befund','Empfehlung'],[
 ['Logo','Verwendet: Ihre transparente Original-PNG (1536×1024 px, Balken beige und grau, Wortmarke IMMOREADY, «einfach bereit»).','Unverändert in Farbe, Form und Proportion. Entfernt wurde nur der leere, vollständig transparente Rand der Datei, damit das Logo gross genug erscheint. Einsatz in Navigation, mobilem Menü und Footer, jeweils auf hellem Hintergrund und verlinkt auf die Startseite.'],
 ['Farben','Aus den Logodateien gemessen: Hintergrund #FCF8F5, Beige #DCC5A8, Grau #9A9798, Wortmarke #5E5E5E.','Palette ausschliesslich daraus plus Abstufungen (Text #3B3A39, Hellbeige #F3EDE6, warmes Graphit #302E2C für Kontrastflächen). Frühere Paletten sind verworfen.'],
 ['Screenshots Website','Ausser dem Logo noch nicht gesehen (Desktop/Mobil-Ansicht, Schriften, Navigation). Der Wix-Bildserver ist aus meiner Umgebung gesperrt.','Bitte Screenshots senden; danach Schriften, Bildsprache und Seitenaufbau abgleichen.'],
 ['Inhalte','Startseite «Willkommen bei ImmoReady», Claim «Aufbereiten. Vermarkten. Erfolgreich vermitteln.», Aussagen «keine versteckten Kosten, keine Vorauszahlung, volle Transparenz».','Neuer Claim «Ihre Immobilie. Bereit für mehr.». Die Aussagen zu Kosten/Vorauszahlung nur übernehmen, wenn sie verbindlich gelten.'],
 ['Buchungen (Wix Bookings)','8 kostenlose Termine: Beratungsgespräch, Offerte Aufbereitung, Hauswartung, Verkauf &amp; Vermittlung, Immobilienbewertung, Leerstand-Management, 360° Rundgang, Drohnenfotografie.','Alle Services und Buchungs-URLs bleiben erhalten und werden von den Leistungsseiten verlinkt.'],
 ['Kontakt','078 630 93 33, info@immoready.ch. Keine Adresse, keine Rechtsform, keine UID.','Telefon als antippbarer Link +41786309333. GmbH in Gründung: Adresse und Registerangaben erst nach der Eintragung (rise.json → firm.company).'],
 ['Social Media','Footer verlinkt facebook.com/wix, instagram.com/wix, x.com/wix, tiktok.com/@wix – das sind die Standardprofile von Wix, nicht Ihre.','Sofort entfernen oder durch echte Profile ersetzen.'],
 ['Hero-Bild','Wix-Stockbild (11062b_…).','Durch echtes Foto einer gepflegten Liegenschaft ersetzen.'],
 ['Rechtliche Seiten','/blank (Datenschutz), /blank-1 (Barrierefreiheit), /blank-2 (AGB), /blank-3 (Rückerstattung) – Mustertexte.','Neue Seiten /datenschutz und /impressum; AGB und Rückerstattung erst mit echten Inhalten; alte URLs weiterleiten.'],
 ['Navigation','Willkommen, Online buchen, Anmelden (Mitgliederbereich).','«Anmelden» ausblenden – ein Kundenkonto wird nicht benötigt.'],
 ['Installierte Apps','Bookings, Forms &amp; Payments (alte Version), Members Area, Invoices, Portfolio, Hotels, SEO.','Wix Hotels und Portfolio werden nicht gebraucht; nach Prüfung deinstallieren. Für das neue Formular: Wix Forms (neue Version).'],
 ['Automatisierung','Bestehender n8n-Workflow «Wix Lead Intake (Jarvis)» hängt an einem Wix-Formular.','Vor dem Wechsel klären, welches Formular angebunden ist, und den Workflow auf das neue Formular umstellen.']
]);

h+='<h2 id="u-urls">3. Seitenstruktur, URLs und Weiterleitungen</h2><p>Der klassische Wix Editor unterstützt keine Unterordner wie /leistungen/hauswartung. Deshalb kurze, flache URLs.</p>';
h+=tbl(['Seite','Neue URL','Bestehende URL','Weiterleitung (301)'],[
 ['Startseite','/','/','–'],['Leistungen (Übersicht)','/leistungen','–','–'],
 ['Hauswartung','/hauswartung','–','–'],['Sanitär &amp; Unterhalt','/sanitaer','–','–'],['Gartenunterhalt','/gartenunterhalt','–','–'],['Reinigung','/reinigung','–','–'],['Räumung &amp; Aufbereitung','/raeumung-aufbereitung','–','–'],['Leerstandsmanagement','/leerstandsmanagement','–','–'],['Verkauf, Vermittlung &amp; Bewertung','/verkauf-bewertung','–','–'],['Fotografie, Drohne &amp; 360°','/immobilienfotografie','–','–'],
 ['Für Verwaltungen','/verwaltungen','–','–'],['Über ImmoReady','/ueber-immoready','–','–'],['Offerte anfragen','/offerte','–','–'],['Kontakt','/kontakt','–','–'],
 ['Terminbuchung','/book-online (bleibt)','/book-online','–, Buchungsseiten /booking-calendar/… bleiben unverändert'],
 ['Datenschutz','/datenschutz','/blank','/blank → /datenschutz'],
 ['Barrierefreiheit','/barrierefreiheit (optional)','/blank-1','/blank-1 → /barrierefreiheit oder → /'],
 ['AGB','erst mit echten AGB','/blank-2','/blank-2 → / (bis echte AGB vorliegen)'],
 ['Rückerstattung','entfällt','/blank-3','/blank-3 → /'],
 ['Impressum','/impressum','–','–']
]);
h+='<p>Einrichten unter <b>Dashboard → Marketing &amp; SEO → SEO-Tools → URL-Weiterleitungen</b>.</p>';

h+='<h2 id="u-seo">4. Seitentitel und Meta-Beschreibungen</h2>';
var seoRows=[['/','Startseite'].concat(META.start)];
['leistungen','verwaltungen','ueber','offerte','kontakt'].forEach(function(k){seoRows.push(['/'+({ueber:'ueber-immoready'}[k]||k),k].concat(META[k]));});
ORDER.forEach(function(k){seoRows.push(['/'+({raeumung:'raeumung-aufbereitung',leerstand:'leerstandsmanagement',verkauf:'verkauf-bewertung',fotografie:'immobilienfotografie'}[k]||k),S[k].name].concat(S[k].seo));});
h+=tbl(['URL','Seite','Seitentitel','Meta-Beschreibung'],seoRows.map(function(r){return [r[0],esc(r[1]),esc(r[2]),esc(r[3])];}));
h+='<ul><li>Pro Seite genau eine H1 (in der Vorschau umgesetzt).</li><li>Social-Vorschau (Open Graph): je Seite Titel und Beschreibung wie oben, Bild = echtes Liegenschaftsfoto 1200×630 px.</li><li>Alternativtexte: beschreibend, z. B. «Gepflegtes Treppenhaus eines Mehrfamilienhauses» – erst mit echten Bildern setzen.</li><li>Strukturierte Daten (LocalBusiness) erst mit bestätigter Adresse und Rechtsform. Keine Ortsseiten in Serie.</li><li>Keine Garantie für Platzierungen.</li></ul>';

h+='<h2 id="u-wix">5. Umsetzung in Wix – Schritt für Schritt</h2>';
h+='<h3>A. Sicher arbeiten</h3><ol><li>Im Editor <b>Website → Website-Verlauf</b> öffnen und die aktuelle Version notieren (Rücksprungpunkt).</li><li>Direkt in der bestehenden Website arbeiten, aber <b>nicht auf «Veröffentlichen» klicken</b>. Änderungen im Editor bleiben ein Entwurf, bis veröffentlicht wird. So bleiben Kontakte, Buchungen, Einstellungen und Domain erhalten.</li><li>Alternative: Website duplizieren und dort gestalten. Nachteil: Buchungsdaten, Kontakte und Domain hängen an der Original-Website; die Gestaltung müsste später zurückgeführt werden.</li><li>Domain-Verbindung nicht ändern.</li></ol>';
h+='<h3>B. Design-Grundlagen (Editor → Website-Design)</h3>'+tbl(['Token','Wert','Verwendung'],[['Hintergrund (Logo)','#FCF8F5','Seitenhintergrund, Header'],['Hellbeige','#F3EDE6','Zweite helle Fläche, Footer'],['Beige (Logo-Balken)','#DCC5A8','Akzent, Hauptschaltfläche auf dunklen Flächen – nie als Textfarbe auf Hell'],['Grau (Logo-Balken)','#9A9798','Linien, Details'],['Wortmarke','#5E5E5E','Leichte Überschriftzeilen'],['Text','#3B3A39','Fliesstext, Hauptschaltfläche auf Hell'],['Graphit warm','#302E2C','Kontrastflächen (Hauswartung, Abschluss)'],['Nebentext','#68645F / #D3CCC4','auf Hell / auf Dunkel'],['Schrift','Archivo (Google Fonts, OFL)','Breiter Schnitt passend zur Wortmarke; leichte Titel mit fetter Betonung. Abgleich mit der heutigen Website-Schrift steht aus.']]);
h+='<ul><li>Schaltflächen: vollständig abgerundet, Pfeil rechts; Hover: weicher Farbwechsel und warmer Lichtschein, Pfeil 4–6 px nach rechts; Klick: kurz auf 97 % skalieren; Fokus: deutlicher Rahmen.</li><li>Effekte in Wix: Startbereich «Einblenden» mit 0,1–0,6 s Verzögerung gestaffelt; Abschnitte «Einblenden + leicht nach oben» beim ersten Erscheinen; Bilder «Hover: Zoom»; Header «beim Scrollen verkleinern» mit halbtransparentem Graphit; Parallax als Hintergrund-Scrolleffekt nur auf 1–2 grossen Bildern, auf Mobil aus. Wix respektiert die Einstellung «Bewegung reduzieren».</li><li>Abschnittsabstände Desktop ca. 120–140 px, Mobil ca. 72 px. Inhaltsbreite max. 1320 px.</li></ul>';
h+='<h3>C. Seiten anlegen</h3><ol><li>Seiten gemäss Tabelle in Abschnitt 3 anlegen, SEO-Einstellungen der Seite mit Titel/Beschreibung aus Abschnitt 4 füllen.</li><li>Texte aus der Vorschau übernehmen (öffentliche Ansicht: Schalter «Prüfhinweise anzeigen» oben ausschalten).</li><li>Menü: Leistungen (Untermenü mit 7 Leistungen), Für Verwaltungen, Über ImmoReady, Kontakt. Schaltfläche «Offerte anfragen» rechts im Header, im Header fixiert.</li><li>Mitgliederbereich-Login aus dem Header entfernen. Footer: Fake-Social-Links löschen.</li></ol>';
h+='<h3>D. Terminbuchung</h3><ul><li>Bestehende 8 Services nicht löschen, damit vorhandene Buchungen erhalten bleiben. Leistungsseiten verlinken direkt auf die passende Buchungsseite.</li><li>Beschreibungen der Services an die neuen Texte angleichen; «kostenlos» nur belassen, wenn es so gilt.</li></ul>';
h+='<h3>E. Mobile Kontaktleiste</h3><p>Im Mobil-Editor die «Mobile Aktionsleiste» bzw. einen fixierten Streifen unten mit zwei Schaltflächen: «Anrufen» (tel:+41786309333) und «Offerte» (/offerte). Auf der Seite /offerte ausblenden, damit sie keine Eingabefelder verdeckt. Im Fusszeilenbereich unten ca. 70 px Abstand lassen.</p>';
h+='<h3>F. Cookie-Banner und Tracking</h3><p>Wix-Cookie-Banner aktivieren. Statistik- oder Marketing-Tools (z. B. Google Analytics, Meta Pixel) nur mit Einwilligung laden. Ohne solche Tools reicht der Hinweis auf technisch notwendige Cookies.</p>';

h+='<h2 id="u-form">Formular in Wix (Wix Forms, neue Version)</h2>';
h+='<p>Empfehlung: natives <b>Wix Forms</b> als einfaches einseitiges Formular in drei Abschnitten. Jede Anfrage wird im Dashboard gespeichert; Benachrichtigung und Bestätigungs-E-Mail laufen ohne eigenen Code.</p>';
h+='<ol><li><b>App:</b> Installiert ist die alte Version «Wix Forms &amp; Payments». Empfohlen ist die neue Wix Forms App (kostenlos). Die Installation verändert die Live-Website nicht, solange das Formular nicht platziert und veröffentlicht ist.</li>';
h+='<li><b>Kosten:</b> Das Feld «Datei-Upload» ist bei Wix an einen Premium-Plan ab «Core» gebunden. Ihre Website hat einen Premium-Plan – welcher genau, prüfe ich vor dem Einrichten. Ich bestelle nichts.</li>';
h+='<li><b>Erfolgsmeldung:</b> «Vielen Dank für Ihre Anfrage. Wir prüfen Ihre Angaben und melden uns bei Ihnen, um die nächsten Schritte zu besprechen.» – Wix zeigt sie erst nach erfolgreicher Speicherung.</li>';
h+='<li><b>Vorauswahl:</b> Links mit Parameter, z. B. <code>/offerte?leistung=sanitaer&amp;art=einzel</code>, per Velo ins Formular übernehmen (Code unten).</li></ol>';
h+=tbl(['Feld (Schlüssel)','Typ','Pflicht'],[['leistung','Auswahl: Hauswartung, Sanitär &amp; Unterhalt, Gartenunterhalt, Reinigung, Räumung &amp; Aufbereitung, Leerstand, Vermarktung &amp; Vermittlung, Immobilienpräsentation, Mehrere','ja'],['auftragsart','Auswahl: Einmaliger Auftrag / Regelmässige Betreuung','nein'],['ort','Ort oder Postleitzahl','ja'],['beschreibung','Langtext','ja'],['fotos','Datei-Upload, max. 5 Bilder','nein'],['name, email','Kontaktfelder (mit Kontakt verknüpft)','ja'],['telefon','Telefon','nein']]);
h+='<p>Velo-Code für die Seite /offerte (Element-ID des Formulars anpassen; die Methode <code>setFieldValues</code> der neuen Wix-Forms-Elemente vor dem Einsatz im Editor testen):</p>';
h+='<pre>import wixLocationFrontend from \'wix-location-frontend\';\n\nconst LEISTUNG = {\n  hauswartung: \'Hauswartung / Liegenschaftsbetreuung\', sanitaer: \'Sanitär &amp; Unterhalt\',\n  gartenunterhalt: \'Gartenunterhalt\', reinigung: \'Reinigung\',\n  raeumung: \'Räumung &amp; Aufbereitung\', leerstand: \'Leerstandsmanagement\',\n  verkauf: \'Verkauf, Vermittlung &amp; Bewertung\', fotografie: \'Fotografie, Drohne &amp; 360°\'\n};\nconst ART = { einzel: \'Einzelauftrag\', laufend: \'Regelmässige Betreuung\' };\n\n$w.onReady(() =&gt; {\n  const q = wixLocationFrontend.query;\n  const v = {};\n  if (LEISTUNG[q.leistung]) v.leistung = LEISTUNG[q.leistung];\n  if (ART[q.art]) v.auftragsart = ART[q.art];\n  if (Object.keys(v).length) $w(\'#offerteForm\').setFieldValues(v);\n});</pre>';
h+='<h3>Benachrichtigungen und n8n</h3><ol><li>Formular-Einstellungen → Benachrichtigungen: E-Mail an <b>info@immoready.ch</b> bei jeder Anfrage (enthält alle Felder und Fotos als Links).</li><li>Automation «Formular abgeschickt» → «E-Mail an Absender senden» mit dem Text aus Abschnitt 6.</li><li>n8n: den Auslöser des Workflows «Wix Lead Intake (Jarvis)» auf das neue Formular umstellen (z. B. Wix-Automation «Webhook senden» oder die bestehende Anbindung). Erst testen, dann altes Formular entfernen.</li><li>Test mit klar markierten Daten («TEST ImmoReady – bitte ignorieren», test@…), danach nur diese Testeinträge löschen.</li></ol>';

h+='<h2 id="u-mails">6. E-Mail-Texte</h2><h3>Eingangsbestätigung an den Kunden</h3><pre>Betreff: Ihre Anfrage bei ImmoReady ist eingegangen\n\nGuten Tag {Name}\n\nVielen Dank für Ihre Anfrage. Wir haben folgende Angaben erhalten:\n\nLeistung: {Leistung}\nArt: {Auftragsart}\nObjekt: {PLZ} {Ort}\nBeschreibung: {Beschreibung}\n\nBitte beachten Sie: Diese E-Mail bestätigt nur den Eingang Ihrer Anfrage.\nSie ist keine Auftrags- und keine Terminbestätigung.\n\nWir prüfen Ihre Angaben und melden uns bei Ihnen, um die nächsten Schritte\nzu besprechen.\n\nFreundliche Grüsse\nArdit Gashi\nImmoReady · 078 630 93 33 · info@immoready.ch</pre>';
h+='<h3>Benachrichtigung an ImmoReady</h3><pre>Betreff: Neue Anfrage: {Leistung} – {PLZ} {Ort} ({Kundentyp})\n\n{Name} · {Firma}\n{E-Mail} · {Telefon} · Kontaktweg: {Kontaktweg}\n\nLeistung: {Leistung} · {Auftragsart}\nObjekt: {PLZ} {Ort}\nZusatzangaben: {bedingte Felder}\nWunschzeitraum: {Zeitraum}\nBeschreibung: {Beschreibung}\nFotos: {Links}</pre>';

h+='<h2 id="u-bilder">7. Bildserie (mit Canva generiert)</h2><p>Die sieben Fotos der Vorschau wurden am 6.10.2026 mit der Canva-Bildgenerierung (KI) erstellt, in Canva im Entwurf «ImmoReady photo board» gesammelt und für die Vorschau komprimiert (1200 px, JPG). Sie zeigen <b>keine echten ImmoReady-Objekte</b> und sind auf der Website als «Symbolbild» gekennzeichnet. Nicht für «Vorher – nachher» oder Referenzen verwenden.</p>';
h+=tbl(['Einsatz','Motiv','Canva-Medien-ID','Sichtprüfung'],[
 ['Startseite','Moderne Wohnliegenschaft, Hecken, Abendlicht','MAHXQOWmzz8','Architektur stimmig; Balkone und Fenster plausibel'],
 ['Hauswartung','Helles Treppenhaus','MAHXQF3vVsU','Treppenlauf und Geländer plausibel'],
 ['Sanitär','Waschtischarmatur','MAHXQD6j0II','Armatur glaubwürdig; Überlaufloch im Becken leicht ungewöhnlich'],
 ['Gartenunterhalt','Hecke, Rasen, Lavendel','MAHXQObXe7Y','Ohne sichtbare Fehler'],
 ['Reinigung/Aufbereitung','Heller leerer Wohnraum','MAHXQL4RSwI','Ohne sichtbare Fehler'],
 ['Eingang/Leerstand','Hauseingang mit Vordach','MAHXQFIIWVk','Briefkastenanlage ohne Text; plausibel'],
 ['Vermarktung','Luftaufnahme Überbauung','MAHXQA9PyUY','Dachbegrünung plausibel; Details bei starker Vergrösserung prüfen']
]);
h+='<p>Für Wix: Die Bilder liegen in Ihrem Canva-Konto. In Canva öffnen, als JPG herunterladen und im Wix-Medienmanager hochladen. Mobile Ausschnitte über den Fokuspunkt in Wix setzen. Rechte: Prüfen Sie die aktuellen Canva-Nutzungsbedingungen für KI-generierte Inhalte vor der Veröffentlichung. Echte Fotos Ihrer Objekte haben weiterhin Vorrang.</p>';

h+='<h2 id="u-fragen">8. Offene Punkte – was ich noch von Ihnen brauche</h2><ol>';
['<b>Screenshots</b> der heutigen Website (Desktop und Smartphone), damit Schriften, Navigation und Seitenaufbau genau abgeglichen werden können.',
 '<b>Logo als Vektordatei</b> (SVG/PDF) für maximale Schärfe – und falls vorhanden eine waagrechte Logo-Variante für die Navigation.',
 '<b>Fotos:</b> echte Aufnahmen gepflegter Liegenschaften, Arbeitsbilder und ein Porträt. Die Vorschau enthält Illustrationen als Platzhalter.',
 '<b>Unternehmensangaben (GmbH in Gründung):</b> eingetragener Firmenname, Sitz, Geschäftsadresse, UID, Handelsregister, zeichnungsberechtigte Person(en) und Funktion, MWST – erst nach bestätigter Eintragung in rise.json → firm.company eintragen; Prüfung: python3 tools/rise.py --launch.',
 '<b>Sanitär:</b> Welche der fünf markierten Arbeiten führen Sie bzw. Ihr Techniker selbst aus? Gibt es Einschränkungen (z. B. Arbeiten, die eine konzessionierte Fachfirma erfordern)?',
 '<b>Social Media:</b> Echte Profiladressen – oder sollen die Links ganz weg?',
 '<b>WhatsApp:</b> Darf 078 630 93 33 geschäftlich über WhatsApp genutzt werden?',
 '<b>Vermarktung:</b> Wer führt Verkauf/Vermittlung und Bewertung aus, wer macht Drohnen- und 360°-Aufnahmen (selbst oder Partner)?',
 '<b>Aussagen:</b> Sollen «kostenlose Offerte», «keine Vorauszahlung» und «keine versteckten Kosten» verbindlich auf der Website stehen?',
 '<b>Vertrauen:</b> Soll die Betriebshaftpflichtversicherung erwähnt werden? Falls ja, mit welcher Formulierung?',
 '<b>Einsatzgebiet:</b> Gibt es Regionen, die Sie ausdrücklich nennen möchten (z. B. Bezirke)?',
 '<b>Fotos:</b> Gibt es bereits eigene Fotos von Objekten, Arbeiten oder ein Porträt?',
 '<b>Freigabe für Wix:</b> Darf ich die neue Wix Forms App installieren, das Formular samt Benachrichtigungen anlegen und mit Testdaten prüfen (ohne Veröffentlichung)?'
].forEach(function(x){h+='<li>'+x+'</li>';});
h+='</ol>';

h+='<h2 id="u-motion">8b. Bewegungssystem (V8)</h2><p>Zentrale Werte: direkte Rückmeldung 80–180 ms (Drücken, Hover), Zustandswechsel 200–320 ms (Menüs, Akkordeon, Felder), grössere Übergänge 420–800 ms (Bildwechsel, Überschriften), Staffelung 35–70 ms. Kurven: ease-out cubic-bezier(.23,1,.32,1); Schublade cubic-bezier(.32,.72,0,1); Feder nur für den Radio-Punkt. Alle Übergänge über transform und opacity, unterbrechbar (CSS-Transitions und Web Animations API ohne Warteschlange). Hover-Effekte nur bei echter Maus; «Bewegung reduzieren» wird live berücksichtigt. Impeccable war in dieser Umgebung nicht verfügbar; die Prüfung erfolgte mit dem Design-Critique-Werkzeug und eigener Kontrastmessung (Akzenttext neu #7E6343, 5.3:1).</p>';
h+='<p><b>V9:</b> Bewegungswerte als CSS-Variablen (--ease-out .22,1,.36,1 · --duration-press 140 ms · --duration-ui 240 ms · --duration-reveal 650 ms · --stagger-step 60 ms). Neu: Maskenenthüllung und Zoom 1.05→1 im Einstieg, Parallaxe nur auf dem Einstiegsbild (Desktop), wandernde Markierung in der Leistungsbühne, räumliche Neigung (max. 3°, Lichtreflex) auf Hauswartungsbild und Karten der Leistungsübersicht – nur bei Maus und ohne reduzierte Bewegung, Magnet-Label (max. 4 px) auf den zwei Hauptaktionen, Kopfzeile kompakt ohne Layoutsprung (sticky mit negativem top), Fokusfalle im mobilen Menü. Initialisierung mit Guard gegen Doppelaufrufe, Cleanup über window.__irFx.destroy().</p>';
h+='<h2 id="u-v10">8c. Futuristische Richtung (V10) und Übertragung nach Wix</h2>';
h+='<p><b>Gebäude:</b> echtes 3D in WebGL, selbst geschrieben (keine Bibliothek, keine 3D-Datei, kein Spline). Das Modell ist prozedural aus Grundkörpern aufgebaut: 5 Geschosse, Balkone, Eingang mit Vordach, Fallrohr mit Technikschacht, Rasen, Hecken, Bäume. Konturlinien mit einmaligem Lichtlauf, Kamera folgt der Maus begrenzt (±0.07 rad), Rendern nur bei Bedarf, Pause ausserhalb des Sichtbereichs und bei inaktivem Tab, Auflösung auf schwachen Geräten 1×. Standbild (aus derselben Szene gerendert) erscheint sofort; Smartphone, «Bewegung reduzieren» und fehlendes WebGL zeigen das Standbild mit denselben Markierungen.</p>';
h+='<p><b>Spline:</b> nicht verwendet – es gibt keine Spline-Szene und keinen Spline-Zugang in dieser Umgebung; es wurde keine Szenen-URL erfunden. Sobald eine Szene existiert, kann sie den Bereich #bstage ersetzen (Spline-Viewer als Web-Komponente), Markierungen und Infofläche bleiben.</p>';
h+='<p><b>GSAP + ScrollTrigger:</b> in V12 entfernt (war nur eine ungetestete Erweiterung für Bildenthüllungen); alle Effekte laufen nativ und sind getestet. <b>Motion</b> nicht verwendet (kein React im Projekt).</p>';
h+='<div style="overflow-x:auto;max-width:100%"><table><thead><tr><th>Effekt</th><th>Wix nativ</th><th>Wix mit eigener Komponente</th></tr></thead><tbody>'+
[['Interaktives 3D-Gebäude mit Markierungen','–','Custom Element (Velo) oder HTML-Embed (iFrame) mit diesem Code; Markierungen als Teil der Komponente'],
 ['Standbild-Fallback','Bild-Element','–'],
 ['Scroll-Einblendungen','Animationen/Scroll-Effekte im Editor (eingeschränkt steuerbar)','Custom Element für exakte Zeiten'],
 ['Maskenenthüllung, Scroll-Übergang (GSAP)','teilweise (Reveal-Effekte)','Custom Element bzw. Embed (natives JavaScript)'],
 ['Leistungsbühne mit wandernder Markierung','Tabs/Multi-State-Box (ohne wandernde Markierung)','Velo-Code + Custom Element'],
 ['Neigung, Magnet-Label, Lichtreflex','Hover-Effekte (einfach)','Custom Element'],
 ['Kopfzeile kompakt','„Fixierte Kopfzeile“ mit Scroll-Effekt','–'],
 ['Formular mit Zuständen','Wix Forms (Validierung, Bestätigung nach Speicherung)','Feinschliff der Zustände über Velo']].map(function(r){return '<tr><td>'+r[0]+'</td><td>'+r[1]+'</td><td>'+r[2]+'</td></tr>';}).join('')+'</tbody></table></div>';
h+='<h2 id="u-v11">8d. Rundgang durch den Wohnblock (V11/V12)</h2>';
h+='<p><b>Stand:</b> funktionsfähiger Zwischenstand mit einfachen Geometrien. Echtes 3D in eigenem WebGL-Code (keine Bibliothek: Three.js, npm und cdnjs waren in der Arbeitsumgebung gesperrt; kein Blender verfügbar). Gebäude, Garten, Eingangshalle mit Treppe, Wohnungsflur, Wohnung und Bad gehören zur selben Szene; die Kamera fährt nur durch reale Öffnungen (automatische Prüfung: 2000 Punkte der Route, Mindestabstand 12 cm zu allen Wänden).</p>';
h+='<p><b>Verbindung Modell – Scroll – Website:</b> Der Abschnitt #reise ist 760 vh hoch, die Szene bleibt darin sticky. Aus der Scrollposition entsteht ein Fortschritt p (0…1). Daraus werden Kamera (Catmull-Rom-Pfade für Position und Blickziel, 21 Stützpunkte), Bildwinkel, Haustür (zu → offen 0.31–0.355 → zu 0.94–0.975), Sanitär-Hervorhebung, Tageslichtrichtung und die HTML-Einblendungen berechnet. Die Kamera folgt p zeitbasiert geglättet (τ≈110 ms). Kein Ereignis wird einmalig ausgelöst – rückwärts entsteht exakt derselbe Zustand. Stationen (V12): Aussen 0–0.15 · Garten 0.15–0.30 · Eingang/Hauswartung 0.30–0.47 · Wohnung/Aufbereitung 0.47–0.63 · Bad/Sanitär 0.63–0.80 · Rückfahrt/Kontakt 0.80–1. Haustür und Wohnungstür öffnen sich vor dem Durchfahren und schliessen nach der Rückfahrt.</p>';
h+='<p><b>Modelldatei:</b> immoready-wohnblock.glb (289 KB, 10 benannte Objekte, u. a. Eingangstuer mit Scharnier als Ursprung, Sanitaer_Waschtisch_Armatur_Siphon_Eckventile) – exportiert aus genau der Geometrie der Website (geo_to_glb.py). Sie dient zur Verfeinerung in Blender; die Website lädt sie derzeit nicht, sondern erzeugt die Geometrie im Code.</p>';
h+='<p><b>Fallback:</b> Smartphone, «Bewegung reduzieren», kein WebGL oder Kontextverlust → sechs Stationsbilder aus derselben Szene mit Stationsknöpfen (Touch, Pfeiltasten), Texte und Anfrage-Knöpfe identisch, Abschnitt kurz.</p>';
h+='<p><b>Wix:</b> Ein HTML-Einbettungsfeld (iFrame) hat einen eigenen Scrollbereich – eine an das Seitenscrollen gekoppelte Fahrt funktioniert darin nicht sinnvoll (verschachteltes Scrollen). Möglich ist ein <b>Custom Element (Velo)</b>, das im Seiten-DOM läuft, das Fenster-Scrollen auswertet und eine eigene Höhe von ca. 760 vh bekommt; ob position:sticky innerhalb der Wix-Sektion zuverlässig greift, muss im Editor getestet werden. Voraussetzungen: Velo aktiv (ist es), Skript als öffentliche Datei bzw. Custom-Element-Quelle, Premium-Domain. Alternative ohne Risiko: Rundgang als eigene, schnelle Unterseite ausserhalb von Wix verlinken. Umgesetzt wurde in Wix nichts.</p>';
h+='<h2 id="u-v12">8e. Wix-Prüfung und Einbindung des Rundgangs (V12)</h2>';
h+='<p><b>Geprüft (7.10.2026):</b> Verbunden ist die Website «Immoready» (Classic Editor, Premium, eigene Domain, Velo aktiv). Über die verfügbare Wix-Verbindung lassen sich Daten und Einstellungen per API lesen/schreiben sowie Bilder in die Medienverwaltung hochladen. <b>Nicht</b> möglich: Seiten, Layout, Elemente oder Velo-Code des Classic Editors bearbeiten, Entwürfe oder Kopien anlegen. Die Custom-Embeds-API würde Code sofort auf der veröffentlichten Website ausspielen – das wurde ohne Freigabe nicht genutzt. <b>In Wix wurde nichts verändert.</b></p>';
h+='<p><b>Gewählte Einbindung:</b> eigenständige Komponente immoready-rundgang-embed.html im HTML-iFrame (Website-Adresse). Im iFrame steht das Scrollen der Wix-Seite nicht zur Verfügung; der Rundgang läuft dort im Stationsmodus mit «Weiter»/«Zurück», Stationsnavigation und weichen Kamerafahrten. Nachrichten: SCENE_READY und REQUEST_QUOTE {leistung} an die Seite (nur an freigegebene Ursprünge https://www.immoready.ch und https://immoready.ch), GO_TO_STATION {index} und SET_PROGRESS {value} von der Seite (Quelle = Elternfenster, Ursprung geprüft, Typen streng geprüft). Keine Formulardaten.</p>';
h+='<ol><li>immoready-rundgang-embed.html auf einer eigenen Adresse veröffentlichen (Hosting noch offen – keine Adresse festgelegt).</li><li>Im Wix Editor auf der Startseite oben ein HTML-iFrame einfügen, ID «rundgang», volle Breite, Höhe ca. 100 % Bildschirm, Modus «Website-Adresse».</li><li>Velo-Seitencode aus velo-seitencode-startseite.js einfügen; Zielseite der Offertanfrage prüfen.</li><li>In der Vorschau testen. Erscheint in der Browser-Konsole «Nachricht von nicht freigegebenem Ursprung ignoriert», diesen Ursprung (Editor-Vorschau) in IR_ALLOWED_ORIGINS ergänzen.</li><li>Erst nach Freigabe veröffentlichen.</li></ol>';
h+='<h2 id="u-v12b">8f. RISE-Datei und Web Component (V12)</h2>';
h+='<p><b>rise.json</b> ist die einzige Quelle für Firmen- und Kontaktdaten, Leistungen, Tour-Stationen, Texte, Kameraroute (21 Stützpunkte), Türen, Hervorhebung, Ereignisse und Wix-Regeln. Unbekanntes steht als «[UNSPECIFIED]» und darf nicht erfunden werden. build.py prüft die Datei gegen rise.schema.json und inhaltliche Regeln (lückenlose Stationen, aufsteigende Keyframes, geordnete Türfenster, bekannte Leistungen, kein «ß») und erzeugt daraus Rundgang-Markup, Laufzeitkonfiguration und die Komponente.</p>';
h+='<p><b>&lt;immoready-tour&gt;</b> (dist/component/immoready-tour.js, 164 KB, Bilder in assets/tour/ als WebP; Variante mit eingebetteten Bildern: immoready-tour.inline.js). Shadow DOM, mehrfach einsetzbar, räumt beim Entfernen WebGL, Beobachter und alle Listener auf. Attribute: mode=steps|scroll, station=0–5, assets-base. Ereignisse (CustomEvent): tour-ready {version, mode}, station-change {station, index, progress}, request-quote {service, station, source:"tour", version:1}, tour-error {code, fallback:"stills"}. Velo-Beispiel: wix/velo-custom-element.js.</p>';
h+='<h2 id="u-v13">8g. Visueller Ausbau «Digital Twin at Dusk» (V13)</h2>';
h+='<p><b>Szene:</b> dasselbe Gebäude, derselbe Grundriss. Neu: blaue Stunde mit eigenem Himmel und Dunst, warme, unterschiedlich helle Fenster, Fensterlaibungen, Fensterbänke und Lamellenstoren, Balkone mit Staketengeländer, Attika, Vordach mit Leuchten, Wegleuchten, Beete mit Stahlkanten, Gräser und Stauden, Bodenschatten, Terrasse mit Schiebetür, möblierter Wohnraum (Küche, Sideboard, Sessel, Leuchten, Vorhänge), Bad mit Keramik-Waschtisch, Einhebelmischer, Siphon, Eckventilen, Spiegelschrank mit Lichtleiste, Wand-WC und Dusche. Licht wird pro Eckpunkt vorberechnet (gebacken), damit die Szene auch auf schwächerer Hardware flüssig bleibt.</p>';
h+='<p><b>Fahrt:</b> Blickrichtung ohne Sprünge (max. 25° je 1 % Fortschritt statt 459°), Türen erst bei voller Öffnung durchfahren, Rückweg über die Terrassentür statt durch alle Räume zurück. Einmalige Scan-Kante (1,2 s) nach dem Laden, kurzes Aufleuchten der Sanitär-Konturen im Bad, beides entfällt bei «Bewegung reduzieren».</p>';
h+='<p><b>Oberfläche:</b> Stationspunkte mit Namen (Gebäude · Garten · Eingang · Wohnung · Sanitär · Offerte), ruhige Textanordnung direkt auf der Szene, Auswahl Reinigung / Räumung & Aufbereitung / Leerstandsmanagement in der Wohnung, «Kontakt aufnehmen» am Schluss, kein Magnet-Effekt. Smartphone: eigene Hochformat-Bilder; Tablet hochkant: Text unten, Motiv oben.</p>';
h+='<p><b>Wix:</b> Einbau weiterhin vorbereitet, nicht ausgeführt. Empfohlen ist das Custom Element im Stationsmodus (Element-ID immoreadyTour); Anleitung: wix/EINBAU.md.</p>';
h+='<h2 id="u-test">9. Testprotokoll</h2><p>Automatisiert im Browser (Chromium) geprüft am 6.10.2026, mit klar bezeichneten Testdaten («TEST ImmoReady», test@beispiel.ch). In Wix wurden keine Testdaten angelegt.</p>'+tbl(['Prüfung','Ergebnis'],[
 ['Alle 17 Seiten auf Desktop (1440 px), Tablet (820 px), Smartphone (390 px): kein horizontales Scrollen, genau eine H1',OK],
 ['Keine Skriptfehler (nur Webschrift in der Testumgebung nicht ladbar)',OK],
 ['Desktop-Untermenü öffnen/schliessen (Maus, Esc), mobiles Menü öffnen/schliessen, Menülinks',OK],
 ['Vorauswahl: Sanitär-Link setzt Sanitär + Einzelauftrag; Hauswartungs-Link setzt Hauswartung + regelmässige Betreuung',OK],
 ['Pflichtfelder und verständliche Fehlermeldungen, Fehlerübersicht mit Sprunglinks',OK],
 ['Effekte: gestaffelter Einstieg, Einblenden beim Scrollen, kompakter Header, Parallax nur Desktop, Vorher-nachher-Regler per Maus und Tastatur',OK],
 ['Reduzierte Bewegung: Einstieg, Einblenden und Parallax abgeschaltet, alle Inhalte sichtbar',OK],
 ['Pflichtfelder Leistung, Ort, Beschreibung, Name, E-Mail; Telefon optional mit Formatprüfung',OK],
 ['Foto-Upload (Auswahl, Anzeige, Entfernen, Grössen-/Anzahlgrenze)',OK],
 ['Eingaben bleiben bei simuliertem Übermittlungsfehler erhalten',OK],
 ['Demo-Abschluss zeigt deutlich «nichts gesendet» statt echter Erfolgsmeldung',OK],
 ['Öffentliche Ansicht blendet Prüfhinweise und unbestätigte Leistungen aus',OK],
 ['Telefonlinks einheitlich tel:+41786309333, E-Mail-Links mailto:',OK],
 ['Original-Logo in Header, mobilem Menü und Footer scharf und unverzerrt',OK],
 ['Mobile Kontaktleiste: erst nach dem ersten Bildschirm, auf Formularseite und bei offener Tastatur ausgeblendet',OK],
 ['Tatsächliche Speicherung in Wix, Firmenbenachrichtigung, Kundenbestätigung, n8n-Anbindung','<span class="status st-open">nicht getestet</span> – noch nicht eingerichtet'],
 ['Echte Geräte (iPhone/Android), Screenreader','<span class="status st-open">nicht getestet</span>']
])+'';
h+='</div></section>';
var el=document.getElementById('umsetzungPage');el.innerHTML=h;
}
var TESTLOG='';

/* ---------------- Start ---------------- */
paintArrows();renderOverview();renderSX();fixOverview();mq.addEventListener&&mq.addEventListener('change',fixOverview);
buildForm();
route();
})();
