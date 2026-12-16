// Categorías del buscador, en el mismo orden que products[i][3], con las palabras que usa la gente al buscar.
const searchCategories=[
 {name:'Warzywa i owoce',keywords:['owoce','warzywa','owoc','warzywo','zielenina']},
 {name:'Nabiał, jaja, sery',keywords:['nabiał','mleczne','jaja','lodówka']},
 {name:'Spiżarnia',keywords:['spiżarnia','sypkie','konserwy','makarony','śniadanie']},
 {name:'Napoje',keywords:['napoje','napój','picie','woda','soki']},
 {name:'Domowe porządki',keywords:['chemia','środki czystości','sprzątanie','higiena','dom']}
]
// Consultas que se ofrecen cuando el campo está vacío y no hay historial.
const searchPopular=['mleko','jaja','ziemniaki','masło','woda niegazowana']
if(typeof module!=='undefined')module.exports={CATEGORIES:searchCategories,POPULAR:searchPopular}
