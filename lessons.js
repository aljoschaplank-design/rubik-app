/* Lernpfad: fünf Würfelseiten mit je neun Lektionen.
   do.k: turns | tap | home | find | alg | calls | goal | quiz | set | metro | real
   ex:1 kennzeichnet eine Übung. goal: rounds = Runden, tips = erlaubte Tipps pro Runde (ohne Angabe beliebig viele). */
(function (root) {
  const SX = "R U R' U'", PET = 'F2 R2 B2 L2', RA = "U R U' R' U' F' U F", LA = "U' L' U L U F U' F'", YA = "F R U R' U' F'", SU = "R U R' U R U2 R' U", NI = "U R U' L' U R' U' L", CO = "R' D' R D";
  const TWO = CO + ' ' + CO + ' U ' + [CO, CO, CO, CO].join(' ') + " U'";
  const START = [
    { id:'b1', n:'Aufbau', c:'yellow', cards:[
      { t:'Dreh den Würfel', p:'Wisch über den Würfel, und die Ebene folgt deinem Finger. Wisch daneben, und du siehst ihn von einer anderen Seite. Mach drei beliebige Züge.', do:{ k:'turns', n:3 } },
      { t:'Mitten bleiben stehen', p:'Jede Seite hat eine Mitte, und die wandert nie. Sie sagt dir also immer, welche Farbe die Seite bekommt. Gegenüber liegen Weiß und Gelb, Grün und Blau, Rot und Orange. Tippe drei verschiedene Mitten an.', do:{ k:'tap', want:1, n:3, word:'Mitten' } },
      { t:'Kanten haben zwei Farben', p:'Zwölf Steine sitzen zwischen zwei Ecken. Jeder hat zwei Farben und genau einen richtigen Platz. Tippe drei Kanten an.', do:{ k:'tap', want:2, n:3, word:'Kanten' } },
      { t:'Ecken haben drei Farben', p:'Acht Ecken gibt es. Eine Ecke bleibt immer eine Ecke, eine Kante immer eine Kante. Tippe drei Ecken an.', do:{ k:'tap', want:3, n:3, word:'Ecken' } }
    ]},
    { id:'n1', n:'Plätze finden', c:'orange', cards:[
      { t:'Wohin gehört diese Kante?', p:'Ihre zwei Farben verraten es: Der richtige Platz liegt genau zwischen den zwei Mitten in diesen Farben. Tippe dort hin. Zum Suchen darfst du den Würfel drehen.', do:{ k:'home', kind:2, n:4 } },
      { t:'Und diese Ecke?', p:'Bei Ecken ist es dasselbe mit drei Mitten. Such den Punkt, an dem sich die drei Farben treffen.', do:{ k:'home', kind:3, n:4 } },
      { t:'Ebenen lösen, nicht Seiten', p:'Unten ist hier alles weiß. Vergleiche die unterste Reihe mit den Mitten darüber: Ist diese Ebene gelöst?', do:{ k:'quiz', setup:"x2 R U R' U' R' F R2 U' R' U' R U R' F' x2", mask:'f1', view:[-35,14], a:['Ja, Weiß ist fertig','Nein, die Seiten passen nicht'], r:1, why:'Genau. Eine Ebene ist erst fertig, wenn auch ihr Rand zu den Mitten passt. Deshalb lösen wir von unten nach oben, Ebene für Ebene.' } }
    ]},
    { id:'b2', n:'Sechs Züge', c:'blue', cards:[
      { t:'Rechts und links', p:'R dreht die rechte Seite, L die linke. Der Buchstabe allein heißt: eine Vierteldrehung im Uhrzeigersinn, so als würdest du direkt auf diese Seite schauen. Darum laufen R und L gegeneinander.', do:{ k:'alg', alg:'R L R L', setup:'', letters:true, modes:['follow','recall'] } },
      { t:'Oben und unten', p:'U dreht oben, D dreht unten. Die Buchstaben kommen aus dem Englischen: up und down.', do:{ k:'alg', alg:'U D U D', setup:'', letters:true, modes:['follow','recall'] } },
      { t:'Vorn und hinten', p:'F dreht vorn, B dreht hinten: front und back. B brauchst du am Anfang fast nie.', do:{ k:'alg', alg:'F B F B', setup:'', letters:true, modes:['follow','recall'] } },
      { t:'Alle sechs gemischt', p:'Einmal mit Pfeilen, dann unter „Auswendig“ ohne.', ex:1, do:{ k:'alg', alg:'R U F L D B', setup:'', letters:true, modes:['follow','recall'] } }
    ]},
    { id:'n2', n:'Strich und Zwei', c:'green', cards:[
      { t:'Der Strich dreht zurück', p:'R\' sprich „R Strich“: dieselbe Seite, aber gegen den Uhrzeigersinn. Ein Zug und sein Strich heben sich auf.', do:{ k:'alg', alg:"R R' U U' F F'", setup:'', letters:true, modes:['follow','recall'] } },
      { t:'Die Zwei dreht doppelt', p:'R2 heißt zweimal R. Die Richtung ist dabei egal, du landest am selben Ort.', do:{ k:'alg', alg:'R2 U2 F2 L2', setup:'', letters:true, modes:['follow','recall'] } },
      { t:'Zuruf mit drei Seiten', p:'Nur R, U und F, dafür ohne Pfeile. Dreh, was auf dem Stein steht. Ein Fehlgriff dreht sich von selbst zurück.', ex:1, do:{ k:'calls', n:8, only:'RUF' } },
      { t:'Zuruf mit allen Seiten', p:'Zehn Züge, alle sechs Seiten. Wiederhole die Runde, bis du nicht mehr überlegen musst.', ex:1, do:{ k:'calls', n:10 } }
    ]},
    { id:'n3', n:'Erster Handgriff', c:'red', cards:[
      { t:'Vier Züge, die du immer brauchst', p:'R U R\' U\' ist der wichtigste Handgriff am Würfel. Du nimmst ihn für die Ecken und später für das gelbe Kreuz. Sprich leise mit: hoch, links, runter, rechts.', do:{ k:'alg', alg:SX, setup:'' } },
      { t:'Sechsmal, und alles ist wie vorher', p:'Probier es auch am echten Würfel, am besten mit einem gelösten Bereich, den du im Blick behältst. Kommt nach sechsmal das alte Bild, hast du sauber gedreht.', do:{ k:'alg', alg:SX, reps:6, setup:'' } },
      { t:'Aus dem Kopf', p:'Dreimal hintereinander ohne Fehler und ohne Aufdecken.', ex:1, do:{ k:'alg', alg:SX, setup:'', modes:['recall'], streak:3 } }
    ]},
    { id:'b3', n:'Blütenblätter', c:'white', cards:[
      { t:'Ein Blatt aus der Mitte', p:'Erstes Ziel ist eine Blume: Gelb in der Mitte, vier weiße Kanten drumherum. Hier steckt eine weiße Kante in der mittleren Ebene. Ein Zug, und sie ist oben.', do:{ k:'alg', alg:'R', base:PET, mask:'cross' } },
      { t:'Der Platz ist schon belegt', p:'R würde hier ein fertiges Blatt wegdrehen. Dreh darum erst oben die Lücke nach rechts, dann hol die Kante hoch.', do:{ k:'alg', alg:"U' R", base:PET, mask:'cross' } },
      { t:'Ein Blatt von ganz unten', p:'Zeigt Weiß nach unten, drehst du diese Seite zweimal. Auch hier zuerst die Lücke darüberstellen.', do:{ k:'alg', alg:'U F2', base:PET, mask:'cross' } },
      { t:'Weiß schaut nach vorn', p:'Die Kante liegt oben, aber falsch herum. Dreh sie mit F zur Seite weg, mach mit U\' Platz und hol sie mit R hoch.', do:{ k:'alg', alg:"F U' R", base:PET, mask:'cross' } },
      { t:'Weiß schaut unten nach vorn', p:'Dreh die Seite einmal, dann steckt die Kante in der mittleren Ebene, und den Rest kennst du. Hier kommen so gleich zwei Blätter nach oben.', do:{ k:'alg', alg:"F L'", base:PET, mask:'cross' } }
    ]},
    { id:'n5', n:'Blume üben', c:'yellow', cards:[
      { t:'Leicht gemischt', p:'Hol die vier weißen Kanten nach oben um die gelbe Mitte. Ihre zweite Farbe ist noch egal. Graue Steine kannst du ignorieren.', ex:1, do:{ k:'goal', goal:'flower', easy:3, rounds:3 } },
      { t:'Ganz gemischt', p:'Jetzt mischt der Zufall richtig. Immer eine Kante nach der anderen, und vor jedem Zug schauen: Ist oben Platz?', ex:1, do:{ k:'goal', goal:'flower', from:'flower', rounds:3 } },
      { t:'Blume ohne Tipp', p:'Zweimal allein, dann hast du den ersten Schritt sicher.', ex:1, do:{ k:'goal', goal:'flower', from:'flower', rounds:2, tips:0 } }
    ]},
    { id:'n6', n:'Weißes Kreuz', c:'blue', cards:[
      { t:'Ein Blatt nach unten', p:'Vergleiche die Seitenfarbe des Blatts mit der Mitte darunter. Passt sie, drehst du diese Seite zweimal, und das Blatt liegt unten bei Weiß.', do:{ k:'alg', alg:'F2', mask:'cross' } },
      { t:'Erst passend drehen', p:'Passt die Farbe nicht, dreh nur U, bis sie über der richtigen Mitte steht. Dann erst zweimal nach unten.', do:{ k:'alg', alg:'U F2', mask:'cross' } },
      { t:'Alle vier Blätter', p:'Viermal dasselbe: passend drehen, zweimal nach unten.', ex:1, do:{ k:'goal', goal:'cross', from:'cross', rounds:2 } },
      { t:'Von der Mischung zum Kreuz', p:'Erst die Blume, dann das Kreuz.', ex:1, do:{ k:'goal', goal:'cross', from:'flower', rounds:2 } }
    ]},
    { id:'t1', n:'Prüfung Kreuz', c:'red', cards:[
      { t:'Das Kreuz ohne Hilfe', p:'Drei Mischungen, drei Kreuze. Es zählt nur, was du ohne Tipp schaffst. Kommst du nicht weiter, hol dir einen Tipp, lern daraus und nimm eine neue Mischung.', ex:1, do:{ k:'goal', goal:'cross', from:'flower', rounds:3, tips:0 } }
    ]}
  ];
  const LAYERS = [
    { id:'b4', n:'Ecke nach rechts', c:'red', cards:[
      { t:'Weiße Ecken suchen', p:'Das Kreuz liegt unten. Jetzt kommen die vier weißen Ecken dazwischen. Tippe oben alle Ecken an, die Weiß haben.', do:{ k:'find', what:'white', n:3 } },
      { t:'Über den richtigen Platz', p:'Dreh die Ecke mit U genau über ihre Lücke, zwischen die Mitten ihrer zwei anderen Farben. Halte die Lücke vorn rechts. Zeigt Weiß nach rechts, reicht einmal R U R\' U\'.', do:{ k:'alg', alg:SX, mask:'f1' } },
      { t:'Erst U, dann der Handgriff', p:'Hier steht die Ecke noch falsch. Dreh sie über ihren Platz und setz sie ein.', ex:1, do:{ k:'alg', alg:"U R U R' U'", mask:'f1' } }
    ]},
    { id:'n7', n:'Ecke nach vorn', c:'orange', cards:[
      { t:'Weiß zeigt nach vorn', p:'Fünfmal R U R\' U\' geht immer. Schneller ist dieselbe Folge rückwärts: U R U\' R\'.', do:{ k:'alg', alg:"U R U' R'", mask:'f1' } },
      { t:'Der lange Weg zum Vergleich', p:'Merkst du dir lieber nur einen Handgriff? Dann ist das hier völlig in Ordnung.', do:{ k:'alg', alg:SX, reps:5, mask:'f1' } }
    ]},
    { id:'n8', n:'Ecke nach oben', c:'yellow', cards:[
      { t:'Weiß zeigt nach oben', p:'Derselbe Handgriff, dreimal. Schau nach jedem Durchgang hin: Die Ecke wandert rein, raus und richtig wieder rein.', do:{ k:'alg', alg:SX, reps:3, mask:'f1' } },
      { t:'Verdreht am richtigen Platz', p:'Die Ecke steckt schon unten in ihrer Lücke, nur falsch herum. Mach einfach weiter: zwei- oder viermal, bis sie passt.', do:{ k:'alg', alg:SX, reps:2, mask:'f1' } },
      { t:'Wie oft brauchst du den Handgriff?', p:'Schau nur, wohin Weiß an der Ecke vorn rechts zeigt.', ex:1, do:{ k:'quiz', still:true, rounds:4, mask:'f1', cases:[[SX,0],[[SX,SX,SX].join(' '),1],[[SX,SX,SX,SX,SX].join(' '),2]], a:['Einmal','Dreimal','Fünfmal, oder rückwärts'], why:'Stimmt.' } }
    ]},
    { id:'n9', n:'Ecken üben', c:'green', cards:[
      { t:'Nur noch eine Ecke', p:'Drei sitzen schon. Such die letzte, stell sie über ihre Lücke und setz sie ein.', ex:1, do:{ k:'goal', goal:'layer1', from:'layer1', left:1, rounds:3 } },
      { t:'Ecken am falschen Platz', p:'Oben ist nichts Weißes mehr, trotzdem ist unten nicht alles fertig. Stell eine falsche Ecke nach vorn rechts und hol sie mit einmal R U R\' U\' nach oben. Dann setz sie neu ein.', do:{ k:'goal', goal:'layer1', from:'wrongcorner' } },
      { t:'Alle vier Ecken', p:'Die ganze unterste Ebene, zweimal.', ex:1, do:{ k:'goal', goal:'layer1', from:'layer1', rounds:2 } }
    ]},
    { id:'t2', n:'Prüfung Ebene eins', c:'white', cards:[
      { t:'Die erste Ebene ohne Hilfe', p:'Vom gemischten Würfel bis zur fertigen untersten Ebene. Zweimal, ohne Tipp.', ex:1, do:{ k:'goal', goal:'layer1', from:'flower', rounds:2, tips:0 } }
    ]},
    { id:'b5', n:'Kante nach rechts', c:'green', cards:[
      { t:'Kanten ohne Gelb', p:'Für die mittlere Ebene brauchst du Kanten ohne Gelb, denn Gelb gehört nach oben. Tippe oben alle Kanten an, die kein Gelb haben.', do:{ k:'find', what:'noyellow', n:3 } },
      { t:'Einsetzen nach rechts', p:'Dreh U, bis die vordere Farbe zur Mitte passt. Muss die Kante nach rechts, dann erst weg vom Ziel (U) und mit diesem Ablauf einsetzen.', do:{ k:'alg', alg:RA, mask:'f2' } },
      { t:'In zwei Hälften merken', p:'Weg vom Ziel und rechts: U R U\' R\'. Zurück und vorn: U\' F\' U F. Zweimal fehlerfrei aus dem Kopf.', ex:1, do:{ k:'alg', alg:RA, mask:'f2', modes:['follow','recall'], first:'recall', streak:2 } }
    ]},
    { id:'n11', n:'Kante nach links', c:'blue', cards:[
      { t:'Das Spiegelbild', p:'Erst nach rechts weg (U\'), dann links einsetzen. Achte darauf, wie jeder Zug des ersten Ablaufs sein Gegenstück bekommt.', do:{ k:'alg', alg:LA, mask:'f2' } },
      { t:'Aus dem Kopf', p:'Zweimal fehlerfrei.', ex:1, do:{ k:'alg', alg:LA, mask:'f2', modes:['follow','recall'], first:'recall', streak:2 } },
      { t:'Rechts oder links?', p:'Schau auf die Kante oben vorn. Die Farbe auf ihrer Oberseite sagt dir, zu welcher Seite sie muss.', ex:1, do:{ k:'quiz', gen:'edge', rounds:5 } }
    ]},
    { id:'n12', n:'Kante steckt fest', c:'orange', cards:[
      { t:'Richtig, aber verdreht', p:'Die Kante vorn rechts sitzt am richtigen Platz, nur falsch herum. Setz irgendeine andere an ihre Stelle, dann kommt sie nach oben. Danach setzt du sie normal ein.', do:{ k:'alg', alg:RA + ' U2 ' + RA, mask:'f2' } },
      { t:'Nur noch eine Kante', p:'Drei von vieren sitzen schon. Findest du die letzte?', ex:1, do:{ k:'goal', goal:'layer2', from:'layer2', left:1, rounds:3 } },
      { t:'Alle vier Kanten', p:'Haben oben alle Kanten Gelb und ist die Mitte noch nicht fertig, steckt eine fest.', ex:1, do:{ k:'goal', goal:'layer2', from:'layer2', rounds:2 } }
    ]},
    { id:'t3', n:'Prüfung zwei Ebenen', c:'yellow', cards:[
      { t:'Mittlere Ebene ohne Hilfe', p:'Die unterste Ebene liegt. Zweimal ohne Tipp bis zu zwei fertigen Ebenen.', ex:1, do:{ k:'goal', goal:'layer2', from:'layer2', rounds:2, tips:0 } },
      { t:'Alles von Anfang an', p:'Gemischter Würfel, zwei Ebenen, kein Tipp. Schaffst du das, liegen zwei Drittel des Wegs hinter dir.', ex:1, do:{ k:'goal', goal:'layer2', from:'flower', rounds:1, tips:0 } }
    ]}
  ];
  const TOP = [
    { id:'b6', n:'Drei gelbe Bilder', c:'yellow', cards:[
      { t:'Was siehst du oben?', p:'Schau nur auf die gelben Kanten, nicht auf die Ecken. Es gibt genau drei Bilder: Punkt, Winkel oder Linie. Welches ist das hier?', do:{ k:'quiz', cases:[[YA + " f R U R' U' f'",0],["f R U R' U' f'",1],[YA,2]], mask:'oedge', view:[-30,58], a:['Punkt','Winkel','Linie'], rounds:4, why:'Richtig.' } },
      { t:'Die Linie', p:'Halte die Linie waagerecht vor dir. Der Ablauf ist dein erster Handgriff, eingerahmt von F und F\'. Einmal, und das gelbe Kreuz steht.', do:{ k:'alg', alg:YA, mask:'oedge', view:[-30,45] } },
      { t:'Aus dem Kopf', p:'Zweimal fehlerfrei.', ex:1, do:{ k:'alg', alg:YA, mask:'oedge', view:[-30,45], modes:['follow','recall'], first:'recall', streak:2 } }
    ]},
    { id:'n14', n:'Gelbes Kreuz', c:'orange', cards:[
      { t:'Der Winkel', p:'Halte den Winkel nach hinten links, wie Uhrzeiger auf neun Uhr. Der Ablauf macht daraus eine Linie, danach noch einmal.', do:{ k:'alg', alg:YA, reps:2, mask:'oedge', view:[-30,45] } },
      { t:'Der Punkt', p:'Einmal ausführen, egal wie du hältst. Dann hast du einen Winkel vorn rechts. U2 bringt ihn nach hinten links, und du machst weiter wie eben.', do:{ k:'alg', alg:[YA,'U2',YA,YA].join(' '), mask:'oedge', view:[-30,45] } },
      { t:'Der Zufall mischt', p:'Erkennen, richtig halten, ausführen.', ex:1, do:{ k:'goal', goal:'ycross', from:'ycross', rounds:3 } },
      { t:'Gelbes Kreuz ohne Tipp', p:'Dreimal allein.', ex:1, do:{ k:'goal', goal:'ycross', from:'ycross', rounds:3, tips:0 } }
    ]},
    { id:'b7', n:'Gelbe Kanten', c:'blue', cards:[
      { t:'Welche passen schon?', p:'Das Kreuz steht, aber die Seitenfarben stimmen noch nicht alle. Mit U findest du immer eine Stellung, in der genau zwei passen. Tippe diese zwei Kanten an.', do:{ k:'find', what:'match', n:3 } },
      { t:'Nach hinten und rechts', p:'Halte die zwei passenden Kanten hinten und rechts. Der Ablauf tauscht die anderen beiden, das U am Ende rückt alles gerade.', do:{ k:'alg', alg:SU, mask:'ll4' } },
      { t:'Aus dem Kopf', p:'Zweimal fehlerfrei.', ex:1, do:{ k:'alg', alg:SU, mask:'ll4', modes:['follow','recall'], first:'recall', streak:2 } }
    ]},
    { id:'n15', n:'Kanten üben', c:'green', cards:[
      { t:'Und wenn sie sich gegenüberliegen?', p:'Dann einmal ausführen, egal wie du hältst. Danach liegen die passenden nebeneinander. Bring alle vier Kanten an ihren Platz.', ex:1, do:{ k:'goal', goal:'yedges', from:'yedges', rounds:3 } },
      { t:'Kanten ohne Tipp', p:'Zweimal allein. Vergiss am Ende nicht, U gerade zu rücken.', ex:1, do:{ k:'goal', goal:'yedges', from:'yedges', rounds:2, tips:0 } }
    ]},
    { id:'b8', n:'Ecken ordnen', c:'red', cards:[
      { t:'Eine richtige Ecke finden', p:'Eine Ecke ist richtig platziert, wenn ihre drei Farben zu den drei Seiten passen. Sie darf dabei verdreht sein. Welche ist es hier?', do:{ k:'find', what:'placed', n:3 } },
      { t:'Drei wandern im Kreis', p:'Halte die richtige Ecke vorn rechts, sie bleibt liegen. Die anderen drei tauschen ihre Plätze.', do:{ k:'alg', alg:NI } },
      { t:'Rechte Hand, linke Hand', p:'R und L wechseln sich ab, dazwischen immer U oder U\'. Zweimal fehlerfrei aus dem Kopf.', ex:1, do:{ k:'alg', alg:NI, modes:['follow','recall'], first:'recall', streak:2 } }
    ]},
    { id:'n16', n:'Ordnen üben', c:'orange', cards:[
      { t:'Alle Ecken an ihren Platz', p:'Keine passt? Einmal ausführen, dann gibt es eine. Manchmal brauchst du zwei Durchgänge.', ex:1, do:{ k:'goal', goal:'ycorners', from:'ycorners', rounds:3 } },
      { t:'Ecken ordnen ohne Tipp', p:'Zweimal allein.', ex:1, do:{ k:'goal', goal:'ycorners', from:'ycorners', rounds:2, tips:0 } }
    ]},
    { id:'b9', n:'Ecken drehen', c:'blue', cards:[
      { t:'Der letzte Handgriff', p:'R\' D\' R D kennst du schon fast: Es ist dein erster Handgriff, nur nach unten. Auch er führt nach sechsmal zum Anfang zurück.', do:{ k:'alg', alg:CO, reps:6, setup:'' } },
      { t:'Zwei verdrehte Ecken', p:'Verdrehte Ecke nach vorn rechts. Dann R\' D\' R D, zweimal oder viermal, bis dort Gelb oben liegt. Zwischendurch sieht alles kaputt aus, das ist richtig so.', do:{ k:'alg', alg:TWO } }
    ]},
    { id:'n17', n:'Nur U dazwischen', c:'white', cards:[
      { t:'Den Würfel nicht umgreifen', p:'Ist die Ecke fertig, dreh allein die obere Ebene, bis die nächste verdrehte Ecke vorn rechts liegt. Greifst du den ganzen Würfel um, geht alles verloren. Und mach den Handgriff immer ganz zu Ende, auch das letzte D.', do:{ k:'goal', goal:'solved', from:'solved', rounds:2 } },
      { t:'Die letzten Ecken ohne Tipp', p:'Zweimal allein. Bleib ruhig, auch wenn es unten wild aussieht.', ex:1, do:{ k:'goal', goal:'solved', from:'solved', rounds:2, tips:0 } }
    ]},
    { id:'n18', n:'Erster ganzer Würfel', c:'yellow', cards:[
      { t:'Dein erster ganzer Würfel', p:'Gemischt, und du kennst jeden Schritt. Lös ihn komplett. Nimm dir Zeit und so viele Tipps, wie du willst.', ex:1, do:{ k:'goal', goal:'solved', from:'flower' } }
    ]}
  ];
  const ALONE = [
    { id:'p1', n:'Etappe erkennen', c:'blue', cards:[
      { t:'Was ist als Nächstes dran?', p:'Wer allein löst, muss jederzeit wissen, wo er steht. Schau den Würfel von allen Seiten an: Was ist fertig, und welcher Schritt kommt jetzt?', ex:1, do:{ k:'quiz', gen:'stage', rounds:8 } }
    ]},
    { id:'p2', n:'Ablauf wählen', c:'green', cards:[
      { t:'Welcher Ablauf passt?', p:'Der Würfel ist schon richtig gehalten. Welche Züge gehören hierher?', ex:1, do:{ k:'quiz', gen:'alg', rounds:8 } }
    ]},
    { id:'p3', n:'Aus dem Kopf', c:'orange', cards:[
      { t:'Alle sieben Abläufe', p:'Zusammen mit Blume und Kreuz reichen sie für jeden Würfel. Dreh jeden einmal fehlerfrei auswendig. Üben kannst du sie jederzeit unter „Fälle“.', ex:1, do:{ k:'set', ids:['g1','g2','g3','g4','g5','g6','g7'], recall:true } }
    ]},
    { id:'p4', n:'Fehler retten', c:'red', cards:[
      { t:'Ablauf abgebrochen?', p:'Verdrehst du dich mittendrin, geh rückwärts: letzter Zug zuerst, jeder mit umgekehrter Richtung. Hier wurden U R U\' gedreht. So nimmst du sie zurück.', do:{ k:'alg', alg:"U R' U'" } },
      { t:'Etwas Fertiges ist kaputt', p:'Kein Grund, neu zu mischen. Such von unten nach oben die erste Etappe, die nicht mehr stimmt, und mach dort weiter. Hier hat sich ein Handgriff zu viel eingeschlichen.', ex:1, do:{ k:'goal', goal:'layer2', from:'broken', rounds:2 } },
      { t:'Lösbar oder nicht?', p:'Manchmal liegt es wirklich am Würfel. Eine einzelne verdrehte Ecke oder eine einzelne umgedrehte Kante kann durch Drehen nie entstehen. Dann war der Würfel auseinandergefallen, oder eine Ecke wurde von Hand verdreht.', do:{ k:'quiz', gen:'legal', rounds:4 } }
    ]},
    { id:'p5', n:'Unten allein', c:'white', cards:[
      { t:'Zwei Ebenen ohne Tipp', p:'Zwei gemischte Würfel, jeweils bis zu zwei fertigen Ebenen.', ex:1, do:{ k:'goal', goal:'layer2', from:'flower', rounds:2, tips:0 } }
    ]},
    { id:'p6', n:'Oben allein', c:'yellow', cards:[
      { t:'Die letzte Ebene ohne Tipp', p:'Kreuz, Kanten, Ecken ordnen, Ecken drehen: vier Schritte hintereinander, zweimal.', ex:1, do:{ k:'goal', goal:'solved', from:'ycross', rounds:2, tips:0 } }
    ]},
    { id:'p7', n:'Drei Tipps', c:'orange', cards:[
      { t:'Ganzer Würfel, höchstens drei Tipps', p:'Heb sie dir auf, bis du wirklich feststeckst. Zwei Würfel.', ex:1, do:{ k:'goal', goal:'solved', from:'flower', rounds:2, tips:3 } }
    ]},
    { id:'p8', n:'Kein Tipp', c:'green', cards:[
      { t:'Drei Würfel ganz allein', p:'Gemischt bis gelöst, ohne jede Hilfe. Du kannst zwischen den Runden aufhören, geschaffte Würfel bleiben gezählt.', ex:1, do:{ k:'goal', goal:'solved', from:'flower', rounds:3, tips:0 } }
    ]},
    { id:'p9', n:'Dein echter Würfel', c:'blue', cards:[
      { t:'Meisterprüfung', p:'Leg das Handy weg, sobald gemischt ist. Löst du drei echte Würfel ohne nachzusehen, kannst du jeden 3x3 lösen.', ex:1, do:{ k:'real', rounds:3 } },
      { t:'Und jetzt?', p:'Du brauchst diese App zum Lösen nicht mehr. Damit es so bleibt:', list:['Diese Woche: jeden Tag einen Würfel, auch wenn es zehn Minuten dauert','Hakt ein Ablauf, wiederhol nur diesen unter „Fälle“ in der Sammlung „Basis“','Unter drei Minuten? Dann lohnt sich die Würfelseite „Schneller werden“'] }
    ]}
  ];
  const SPEED = [
    { id:'s1', n:'Finger', c:'orange', cards:[
      { t:'Finger statt Handgelenk', p:'Daumen vorn, Zeige- und Mittelfinger hinten an der oberen Ebene. U stößt der rechte Zeigefinger an, U\' der linke. R dreht das Handgelenk, ohne dass die Finger loslassen. So wird aus vier Zügen eine Bewegung.', do:{ k:'alg', alg:SX, reps:6, setup:'', clock:'sprint', modes:['follow','recall'] } },
      { t:'Der zweite Handgriff', p:'R\' F R F\' steckt in Dutzenden Algorithmen. Die linke Hand hält nur fest, die rechte macht alles. Zusammen mit R U R\' U\' löst er schon die T-Form.', do:{ k:'alg', alg:"R U R' U' R' F R F'", mask:'oll', view:[-30,45] } }
    ]},
    { id:'s2', n:'Kreuz unten', c:'white', cards:[
      { t:'Kreuz ohne Blume', p:'Bau das weiße Kreuz direkt unten. Jede Lage geht in höchstens acht Zügen, meistens in sechs. Schau erst, plane alle vier Kanten, dann dreh. Vor dem Start hast du im Wettkampf 15 Sekunden dafür.', do:{ k:'goal', goal:'cross', from:'flower', par:true } }
    ]},
    { id:'s3', n:'Paare', c:'green', cards:[
      { t:'Zwei Steine, eine Lücke', p:'Statt erst Ecken und dann Kanten setzt du beides zusammen ein. Diese Methode heißt CFOP, der Schritt F2L. Damit kommst du auf rund 60 Züge statt weit über 100. Hier ist das Paar fast fertig: Lücke auf, Paar rein, zu.', do:{ k:'alg', alg:"U R U' R'", mask:'f2l' } },
      { t:'Dasselbe nach vorn', p:'Das Spiegelbild, eingesetzt über die Vorderseite.', do:{ k:'alg', alg:"U' F' U F", mask:'f2l' } },
      { t:'Getrennt und passend', p:'Zeigt Weiß zur Seite und haben Ecke und Kante oben verschiedene Farben, schiebst du die Ecke unter die Kante. Drei Züge.', do:{ k:'alg', alg:"R U R'", mask:'f2l' } }
    ]},
    { id:'s4', n:'Paare bauen', c:'blue', cards:[
      { t:'Erst trennen, dann verbinden', p:'Jeder schwierige Fall wird mit zwei Handgriffen zu einem der drei einfachen. Such dir einen aus und schau genau hin, wann das Paar entsteht. Alle 41 Fälle warten unter „Fälle“.', do:{ k:'set', ids:['f5','f7','f12','f17','f19','f21','f33','f34'] } },
      { t:'Die ersten zwei Ebenen, frei', p:'Das Kreuz liegt. Setz alle vier Paare ein. Versuch, den Würfel dabei möglichst selten umzugreifen.', do:{ k:'goal', goal:'layer2', from:'layer1', free:true } }
    ]},
    { id:'s5', n:'Oben: Kanten', c:'yellow', cards:[
      { t:'Der Winkel in einem Durchgang', p:'Bisher brauchte der Winkel zwei Durchgänge. Mit einem kleinen f, also zwei Ebenen auf einmal, reicht einer. Halte den Winkel diesmal nach vorn rechts, wie Uhrzeiger um halb vier. Der Punkt ist beides nacheinander.', do:{ k:'set', ids:['e1','e2','e3'] } }
    ]},
    { id:'s6', n:'Oben: Ecken', c:'orange', cards:[
      { t:'Sieben Bilder, alles gelb', p:'Das Kreuz steht, jetzt dreht ein einziger Algorithmus alle Ecken. Sune kennst du schon: Es ist der Ablauf für die gelben Kanten. Antisune ist sein Gegenstück.', do:{ k:'set', ids:['o27','o26','o21','o22','o23','o24','o25'] } }
    ]},
    { id:'s7', n:'Ecken tauschen', c:'red', cards:[
      { t:'Such die Scheinwerfer', p:'Zwei gleiche Farben an den Ecken einer Seite nennt man Scheinwerfer. Gibt es sie, halte sie links und nimm T. Gibt es keine, nimm Y.', do:{ k:'set', ids:['pT','pY'] } }
    ]},
    { id:'s8', n:'Kanten tauschen', c:'green', cards:[
      { t:'Vier Fälle bis zum Schluss', p:'Ist eine Seite komplett fertig, halte sie nach hinten: U-Perm, links oder rechts herum. Ist keine fertig, ist es H oder Z. M ist die mittlere Ebene, sie dreht wie L.', do:{ k:'set', ids:['pUa','pUb','pH','pZ'] } }
    ]},
    { id:'s9', n:'Vorausschauen', c:'white', cards:[
      { t:'Langsam drehen, nie anhalten', p:'Unter 30 Sekunden entscheidet nicht die Drehgeschwindigkeit, sondern jede Pause. Stell den Takt so langsam, dass du ohne Stocken durchkommst. Während die Hände ein Paar einsetzen, suchen die Augen schon das nächste.', do:{ k:'metro' } },
      { t:'So trainierst du weiter', p:'Kurz und täglich schlägt lang und selten. Eine gute halbe Stunde:', list:['10 Minuten: fünf Mischungen nur bis zum Kreuz, vorher alles planen','10 Minuten: langsame Lösungen im Takt, ohne Pause','10 Minuten: fünf Lösungen auf Zeit im Timer','Dazu zwei neue Fälle pro Woche, zuerst die 21 PLL, dann die 57 OLL'] }
    ]}
  ];
  root.Lessons = { FACES: [
    { n:'Von null zum Kreuz', col:'white', l:START }, { n:'Zwei Ebenen', col:'red', l:LAYERS }, { n:'Die letzte Ebene', col:'yellow', l:TOP }, { n:'Ganz ohne Hilfe', col:'blue', l:ALONE }, { n:'Schneller werden', col:'green', l:SPEED }
  ], BASIC: [['g1','Ecke einsetzen',SX,'f1'],['g2','Kante nach rechts',RA,'f2'],['g3','Kante nach links',LA,'f2'],['g4','Gelbes Kreuz',YA,'oedge'],['g5','Gelbe Kanten',SU,'ll4'],['g6','Ecken ordnen',NI,null],['g7','Ecken drehen',TWO,null]],
  // Fortschritt aus der ersten Fassung (18 Lektionen) auf die aufgeteilten übertragen
  SPLIT: { b1:['n1'], b2:['n2','n3'], b3:['n5','n6'], b4:['n7','n8','n9'], b5:['n11','n12'], b6:['n14'], b7:['n15'], b8:['n16'], b9:['n17','n18'] } };
})(window);
