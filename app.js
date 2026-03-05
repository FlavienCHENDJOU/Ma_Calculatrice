const touches = [...document.querySelectorAll('.button')];
const listkeycode = touches.map(touche => touche.dataset.key);
const ecran = document.querySelector('.ecranentrer');
const ecranSortie = document.querySelector('.ecransortie');
let estAllumee = false;
let historique = [];
let indexHistorique = -1;

const calculer = (valeur) => {
    if (valeur == "27") {
        estAllumee = !estAllumee;
        ecran.value = estAllumee ? "0" : "";
        ecranSortie.textContent = estAllumee ? "0" : "";
        if(estAllumee) ecran.focus();
        return;
    }

    if (!estAllumee) return;
    ecran.focus();
 ecranSortie.classList.remove('error');

    if (listkeycode.includes(valeur)) {
         let start = ecran.selectionStart;
         let end = ecran.selectionEnd;
         let texteActuel = ecran.value;

        switch (valeur) {
            case '32': 
                ecran.value = "0";
                ecranSortie.textContent = "0";
                break;

            case '8': 
                if (start ===end) {
                    ecran.value = texteActuel.slice(0, start - 1) + texteActuel.slice(start);
                    ecran.setSelectionRange(start - 1, start - 1);
                } else {
                    ecran.value = texteActuel.slice(0, start) + texteActuel.slice(end);
                    ecran.setSelectionRange(start, start);
                }
                calculerResultat();
                break;
             case '37': 
               let nouvellePosG = Math.max(0, start - 1);
               ecran.setSelectionRange(nouvellePosG, nouvellePosG);
               break;
            
            case '38': 
               if (historique.length > 0) {
                  if (indexHistorique === -1) indexHistorique = historique.length - 1;
                  else if (indexHistorique > 0) indexHistorique--;
                  
                  ecran.value = historique[indexHistorique];
                  calculerResultat();
               }
               break;

            case '39': 
               let nouvellePosD = Math.min(ecran.value.length, start + 1);
               ecran.setSelectionRange(nouvellePosD, nouvellePosD);
               break;
 
               case '40': 
                if (indexHistorique !== -1) {
                    if (indexHistorique < historique.length - 1) {
                        indexHistorique++;
                        ecran.value = historique[indexHistorique];
                    } else {
                        indexHistorique = -1;
                        ecran.value = "0";
                    }
                    calculerResultat();
                }
                break;


            case '13': 
                if (ecran.value !== "" && ecran.value !== "0") {
                historique.push(ecran.value);
                 if (historique.length > 10) historique.shift();
                indexHistorique = -1;
                }
                calculerResultat(true); 
                break;
               

            default:
                indexHistorique = -1;
                const indexkeycode = listkeycode.indexOf(valeur);
                const touche = touches[indexkeycode];
                const texteAAjouter = touche.textContent;
                 if (ecran.value == "0"&& estAllumee ==false ) { ecran.value = ""}
                 if (ecran.value == "0") {
                    ecran.value = texteAAjouter;
                } else {
                    ecran.value = texteActuel.slice(0, start) + texteAAjouter + texteActuel.slice(end);
                    let nouvellePos = start + texteAAjouter.length;
                    setTimeout(() => ecran.setSelectionRange(nouvellePos, nouvellePos), 0);
                }
                
                calculerResultat();
        }
    }
}        

const calculerResultat = (isFinal = false) => {
    try {
        let texte = ecran.value; 
         if (!texte) return;
         let expression = texte.replace(/π/g, Math.PI);
         expression = expression.replace(/((?:\((?:[^()]+|(?:\([^()]*\)))*\)|[\w√!π\.]+))!/g, 'factorielle($1)')

         const Racine = /√(\((?:[^()]+|(?:\([^()]*\)))*\)|[a-zα-ω√!π\d\.]+)/g;
         while (expression.includes('√')) {
               let avant = expression;
               expression = expression.replace(Racine, 'Math.sqrt($1)');
               if (avant == expression) break; 
         }
         
         expression = expression.replace(/(sin|cos|tan|ln|exp)\s*(\((?:[^()]+|(?:\([^()]*\)))*\)|[\w√!π\.]+)/g, (m, nom, contenu) => {
               if (nom === 'ln') return `Math.log(${contenu})`;
               return `Math.${nom.toLowerCase()}(${contenu})`;
            });

         const Puissance = /((?:\((?:[^()]+|(?:\([^()]*\)))*\)|[\w√!π\.]+))\s*\^\s*((?:\((?:[^()]+|(?:\([^()]*\)))*\)|[\w√!π\.]+))/g;
         while (Puissance.test(expression)) {
            expression = expression.replace(Puissance, "Math.pow($1, $2)");
         }
         if (expression.includes("**") || expression.includes("//")) throw new Error();
         ecranSortie.textContent= eval(expression);    
     } catch (e) {
         ecranSortie.textContent = isFinal ? "ERROR" : "";
      }
 }

function factorielle(n) {
if (n < 0) return NaN;
    if (n == 0 || n == 1) return 1;
    let res = 1;
    for (let i = 2; i <= n; i++) res *= i;
    return res;
}

document.addEventListener('click', (e) => {
    const valeur = e.target.dataset.key;
    if (valeur) calculer(valeur);
});

window.addEventListener('error', () => {
    ecranSortie.textContent = "ERROR";
});


 
   