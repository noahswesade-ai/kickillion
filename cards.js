function card(kind,label,prompt,note,...rows){
 return {kind,label,prompt,note,groups:rows.map(row=>row.split('|'))}
}
export const cards=globalThis.kickSheet?.cards??[
card('Player','Three Lions','Who made England’s 2018 or 2022 World Cup squad?','Men’s final squads · Unused subs count',
'Harry Kane|Jude Bellingham|Bukayo Saka|Phil Foden|Harry Maguire|Jordan Pickford|Marcus Rashford|Kyle Walker|Raheem Sterling|John Stones|Trent Alexander-Arnold|Jack Grealish|Jordan Henderson|Kieran Trippier|Luke Shaw|Declan Rice',
'Dele Alli|Eric Dier|Jamie Vardy|Jesse Lingard|Mason Mount|James Maddison|Nick Pope|Aaron Ramsdale|Ben White|Callum Wilson',
'Gary Cahill|Danny Rose|Ashley Young|Kalvin Phillips|Conor Gallagher|Phil Jones',
'Conor Coady|Danny Welbeck|Fabian Delph|Ruben Loftus-Cheek',
'Jack Butland'),
card('Club','Top flight','Name a club that played in the Premier League in 2023/24.','All 20 clubs count, including relegated sides',
'Manchester City|Arsenal|Liverpool|Manchester United|Chelsea|Tottenham Hotspur|Newcastle United|Aston Villa',
'Everton|Brighton & Hove Albion|West Ham United|Luton Town|Wolverhampton Wanderers|Crystal Palace',
'Nottingham Forest|Fulham|Sheffield United',
'Bournemouth|Brentford',
'Burnley'),
card('Player','World champions','Who won the men’s World Cup in 2014, 2018 or 2022?','Anyone in a winning squad, even without minutes',
'Lionel Messi|Kylian Mbappé|Manuel Neuer|Mario Götze|Thomas Müller|Toni Kroos|Antoine Griezmann|Paul Pogba|N’Golo Kanté|Ángel Di María|Emiliano Martínez|Julián Álvarez|Miroslav Klose|Philipp Lahm|Bastian Schweinsteiger|Olivier Giroud|Hugo Lloris|Raphaël Varane|Ousmane Dembélé|Mesut Özil|Paulo Dybala|Enzo Fernández|Lautaro Martínez|Alexis Mac Allister|Mats Hummels|Jérôme Boateng|Lucas Hernández|Benjamin Pavard|Samuel Umtiti|Rodrigo De Paul|Cristian Romero',
'André Schürrle|Sami Khedira|Per Mertesacker|Lukas Podolski|Julian Draxler|Blaise Matuidi|Steven Nzonzi|Nabil Fekir|Corentin Tolisso|Presnel Kimpembe|Steve Mandanda|Lisandro Martínez|Nicolás Otamendi|Leandro Paredes|Gonzalo Montiel|Marcos Acuña|Nahuel Molina|Nicolás Tagliafico|Ángel Correa',
'Benedikt Höwedes|Christoph Kramer|Roman Weidenfeller|Kevin Großkreutz|Shkodran Mustafi|Alphonse Areola|Djibril Sidibé|Benjamin Mendy|Adil Rami|Thomas Lemar|Alejandro Gómez|Exequiel Palacios|Thiago Almada|Gerónimo Rulli',
'Matthias Ginter|Ron-Robert Zieler|Florian Thauvin|Juan Foyth|Guido Rodríguez|Germán Pezzella|Franco Armani',
'Erik Durm'),
card('Country','Home crowd','Which country hosted a men’s EURO finals match from 1960 to 2024?','Co-hosts count · Use the host’s name at the time',
'Germany|France|England|Italy|Spain|Portugal|Netherlands|Belgium|Poland',
'Switzerland|Ukraine|Sweden|Russia|Scotland|Denmark',
'Austria|Hungary|West Germany',
'Romania|Yugoslavia',
'Azerbaijan'),
card('Player','Golden ball','Who won the men’s Ballon d’Or from 1990 to 2024?','One win is enough',
'Lionel Messi|Cristiano Ronaldo|Luka Modrić|Rodri|Karim Benzema|Ronaldinho|Kaká|Ronaldo Nazário|Zinedine Zidane|Rivaldo',
'Luís Figo|Fabio Cannavaro|Andriy Shevchenko|Michael Owen|George Weah',
'Pavel Nedvěd|Roberto Baggio|Marco van Basten',
'Jean-Pierre Papin|Lothar Matthäus|Matthias Sammer',
'Hristo Stoichkov'),
card('Club','European nights','Name a club in the 2023/24 Champions League group stage.','Men’s competition · Qualifying rounds excluded',
'Real Madrid|Manchester City|Barcelona|Arsenal|Bayern Munich|Manchester United|Paris Saint-Germain|Borussia Dortmund|Inter Milan|AC Milan|Atlético Madrid|Napoli|Newcastle United|Porto',
'Benfica|RB Leipzig|Sevilla|Celtic|Galatasaray|Lazio|PSV Eindhoven|Real Sociedad|Feyenoord',
'Shakhtar Donetsk|Red Bull Salzburg|Union Berlin|Copenhagen|Lens',
'Braga|Young Boys|Royal Antwerp',
'Red Star Belgrade'),
card('Player','The fifth star','Who was in Brazil’s 2002 World Cup winning squad?','All 23 players count, including unused subs',
'Ronaldo Nazário|Rivaldo|Ronaldinho|Cafu|Roberto Carlos|Kaká|Lúcio|Dida|Gilberto Silva|Marcos',
'Denílson|Juninho Paulista|Kléberson|Edmílson|Roque Júnior|Vampeta',
'Edílson|Belletti|Anderson Polga|Luizão',
'Ricardinho|Rogério Ceni',
'Júnior')
]
export function questionHTML({prompt,kind}){
 const noun=({Player:'player',Country:'country',Club:'club'})[kind] || 'answer'
 const word='<span class="answerKind">'+noun+'</span>'
 const safe=prompt.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  .replace(/\b(?:19|20)\d{2}(?:\/\d{2})?\b/g,'<span class="year">$&</span>')
 if(/^Who\b/i.test(safe))return safe.replace(/^Who\b/i,'Which '+word)
 if(/^Name a men’s Copa Libertadores winner/.test(safe)&&kind==='Club')
  return safe.replace('Name a men’s Copa Libertadores winner','Name a '+word+' that won the men’s Copa Libertadores')
 const opening=new RegExp('^(Name a |Which |What )('+noun+'|team)\\b','i')
 if(opening.test(safe))return safe.replace(opening,'$1'+word)
 return 'Name a '+word+' — '+safe
}
