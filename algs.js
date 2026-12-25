/* Fälle und Algorithmen. Gelb oben, Grün vorn. */
(function (root) {
  const OLL = [
    [1,'Punkt',"R U2 R2 F R F' U2 R' F R F'"],[2,'Punkt',"F R U R' U' F' f R U R' U' f'"],[3,'Punkt',"f R U R' U' f' U' F R U R' U' F'"],[4,'Punkt',"f R U R' U' f' U F R U R' U' F'"],
    [5,'Quadrat',"l' U2 L U L' U l"],[6,'Quadrat',"r U2 R' U' R U' r'"],[7,'Blitz klein',"r U R' U R U2 r'"],[8,'Blitz klein',"l' U' L U' L' U2 l"],
    [9,'Fisch',"R U R' U' R' F R2 U R' U' F'"],[10,'Fisch',"R U R' U R' F R F' R U2 R'"],[11,'Blitz klein',"r U R' U R' F R F' R U2 r'"],[12,'Blitz klein',"M' R' U' R U' R' U2 R U' R r'"],
    [13,'Springer',"F U R U' R2 F' R U R U' R'"],[14,'Springer',"R' F R U R' F' R F U' F'"],[15,'Springer',"l' U' l L' U' L U l' U l"],[16,'Springer',"r U r' R U R' U' r U' r'"],
    [17,'Punkt',"F R' F' R2 r' U R U' R' U' M'"],[18,'Punkt',"r U R' U R U2 r2 U' R U' R' U2 r"],[19,'Punkt',"r' R U R U R' U' M' R' F R F'"],[20,'Punkt',"r U R' U' M2 U R U' R' U' M'"],
    [21,'Kreuz: H',"R U2 R' U' R U R' U' R U' R'"],[22,'Kreuz: Pi',"R U2 R2 U' R2 U' R2 U2 R"],[23,'Kreuz: Scheinwerfer',"R2 D' R U2 R' D R U2 R"],[24,'Kreuz: T',"r U R' U' r' F R F'"],[25,'Kreuz: Schleife',"F' r U R' U' r' F R"],[26,'Kreuz: Antisune',"R U2 R' U' R U' R'"],[27,'Kreuz: Sune',"R U R' U R U2 R'"],
    [28,'Ecken fertig',"r U R' U' r' R U R U' R'"],[29,'Sperrig',"R U R' U' R U' R' F' U' F R U R'"],[30,'Sperrig',"F R' F R2 U' R' U' R U R' F2"],[31,'P-Form',"R' U' F U R U' R' F' R"],[32,'P-Form',"L U F' U' L' U L F L'"],[33,'T-Form',"R U R' U' R' F R F'"],[34,'C-Form',"R U R2 U' R' F R U R U' F'"],
    [35,'Fisch',"R U2 R2 F R F' R U2 R'"],[36,'W-Form',"L' U' L U' L' U L U L F' L' F"],[37,'Fisch',"F R' F' R U R U' R'"],[38,'W-Form',"R U R' U R U' R' U' R' F R F'"],[39,'Blitz groß',"L F' L' U' L U F U' L'"],[40,'Blitz groß',"R' F R U R' U' F' U R"],
    [41,'Sperrig',"R U R' U R U2 R' F R U R' U' F'"],[42,'Sperrig',"R' U' R U' R' U2 R F R U R' U' F'"],[43,'P-Form',"F' U' L' U L F"],[44,'P-Form',"F U R U' R' F'"],[45,'T-Form',"F R U R' U' F'"],[46,'C-Form',"R' U' R' F R F' U R"],
    [47,'L-Form',"R' U' R' F R F' R' F R F' U R"],[48,'L-Form',"F R U R' U' R U R' U' F'"],[49,'L-Form',"r U' r2 U r2 U r2 U' r"],[50,'L-Form',"r' U r2 U' r2 U' r2 U r'"],[51,'Linie',"f R U R' U' R U R' U' f'"],[52,'Linie',"R U R' U R U' B U' B' R'"],
    [53,'L-Form',"l' U2 L U L' U' L U L' U l"],[54,'L-Form',"r U2 R' U' R U R' U' R U' r'"],[55,'Linie',"R' F R U R U' R2 F' R2 U' R' U R U R'"],[56,'Linie',"r' U' r U' R' U R U' R' U R r' U r"],[57,'Ecken fertig',"R U R' U' M' U R U' r'"]
  ].map(a => ({ id: 'o' + a[0], name: 'OLL ' + a[0], group: a[1], alg: a[2] }));
  const PLL = [
    ['T','Nachbarecken',"R U R' U' R' F R2 U' R' U' R U R' F'"],['Y','Diagonale Ecken',"F R U' R' U' R U R' F' R U R' U' R' F R F'"],
    ['Ua','Nur Kanten',"M2 U M U2 M' U M2"],['Ub','Nur Kanten',"M2 U' M U2 M' U' M2"],['H','Nur Kanten',"M2 U M2 U2 M2 U M2"],['Z','Nur Kanten',"M' U M2 U M2 U M' U2 M2"],
    ['Aa','Nur Ecken',"x R' U R' D2 R U' R' D2 R2 x'"],['Ab','Nur Ecken',"x R2 D2 R U R' D2 R U' R x'"],['E','Nur Ecken',"x' R U' R' D R U R' D' R U R' D R U' R' D' x"],
    ['Ja','Nachbarecken',"x R2 F R F' R U2 r' U r U2 x'"],['Jb','Nachbarecken',"R U R' F' R U R' U' R' F R2 U' R'"],['F','Nachbarecken',"R' U' F' R U R' U' R' F R2 U' R' U' R U R' U R"],
    ['Ra','Nachbarecken',"R U' R' U' R U R D R' U' R D' R' U2 R'"],['Rb','Nachbarecken',"R2 F R U R U' R' F' R U2 R' U2 R"],['V','Diagonale Ecken',"R' U R' U' R D' R' D R' U D' R2 U' R2 D R2"],
    ['Na','Diagonale Ecken',"R U R' U R U R' F' R U R' U' R' F R2 U' R' U2 R U' R'"],['Nb','Diagonale Ecken',"R' U R U' R' F' U' F R U R' F R' F' R U' R"],
    ['Ga','G-Fälle',"R2 U R' U R' U' R U' R2 U' D R' U R D'"],['Gb','G-Fälle',"R' U' R U D' R2 U R' U R U' R U' R2 D"],['Gc','G-Fälle',"R2 U' R U' R U R' U R2 U D' R U' R' D"],['Gd','G-Fälle',"R U R' U' D R2 U' R U' R' U R' U R2 D'"]
  ].map(a => ({ id: 'p' + a[0], name: a[0] + '-Perm', group: a[1], alg: a[2] }));
  const F2L = [
    "U R U' R'","U' F' U F","F' U' F","R U R'","U' R U R' U2 R U' R'","U F' U' F U2 F' U F","U' R U2 R' U2 R U' R'","U F' U2 F U2 F' U F","U F' U' F U' F' U' F","U' R U R' U R U R'",
    "U' R U2 R' U F' U' F","R U' R' U R U' R' U2 R U' R'","U F' U F U' F' U' F","U' R U' R' U R U R'","R' D' R U' R' D R U R U' R'","R U' R' U2 F' U' F","R U2 R' U' R U R'","F' U2 F U F' U' F","U R U2 R' U R U' R'","U' F' U2 F U' F' U F",
    "R U' R' U2 R U R'","F' U F U2 F' U' F","U R U' R' U' R U' R' U R U' R'","U' F' U F U F' U F U' F' U F","U' R' F R F' R U R'","U R U' R' U' F' U F","R U' R' U R U' R'","F' U F U' F' U F","F' U' F U F' U' F","R U R' U' R U R'",
    "R U' R' U F' U F","R U R' U' R U R' U' R U R'","U' R U' R' U2 R U' R'","U' R U2 R' U R U R'","U' R U R' U F' U' F","U F' U' F U' R U R'",
    "R2 U2 F R2 F' U2 R' U R'","R U' R' U' R U R' U2 R U' R'","R U' R' U R U2 R' U R U' R'","R U' R' F R U R' U' F' R U' R'","R U R' U' R U' R' U2 F' U' F"
  ];
  root.Algs = { OLL, PLL, F2L };
})(typeof window === 'undefined' ? globalThis : window);
