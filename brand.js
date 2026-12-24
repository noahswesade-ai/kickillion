// Pixel artwork is self-contained so a shared ticket never depends on a font server.
const glyphs={
 K:['110011','110110','111100','111000','111100','110110','110011'],
 I:['1111','0110','0110','0110','0110','0110','1111'],
 C:['011110','110011','110000','110000','110000','110011','011110'],
 L:['11000','11000','11000','11000','11000','11000','11111'],
 O:['011110','110011','110011','110011','110011','110011','011110'],
 N:['110011','111011','111011','111111','110111','110111','110011'],
 '.':['00','00','00','00','00','11','11'],
 i:['11','00','11','11','11','11','11'],
 o:['000000','000000','011110','110011','110011','110011','011110']
}
function pixels(rows,x=0){
 let d=''
 rows.forEach((row,y)=>{for(const m of row.matchAll(/1+/g))d+='M'+(x+m.index)+' '+y+'h'+m[0].length+'v1h-'+m[0].length+'Z'})
 return d
}
const ink='#091531'
export function football(x,y,size){
 const art=['0000111110000','0011000001100','0111000001110','0110001000110','1000011100001','1000111110001','1100111110011','1110011100111','1100000000011','0100000000010','0110011100110','0011111111100','0000111110000']
 return '<g transform="translate('+x+' '+y+') scale('+size/13+') translate(-6.5 -6.5)"><path fill="#fffbed" d="M4 0h5v1h2v1h1v2h1v5h-1v2h-1v1H9v1H4v-1H2v-1H1V9H0V4h1V2h1V1h2z"/><path fill="'+ink+'" d="'+pixels(art)+'"/></g>'
}
let start=0
const paths=['KICKILLION','.io'].map(str=>Array.from(str,ch=>{
 const path=pixels(glyphs[ch],start);start+=glyphs[ch][0].length+1;return path
}).join(''))
export function logo(){
 const lettering=paths.map((d,i)=>'<path fill="'+(i?'#ff8b16':'#fff4d8')+'" d="'+d+'"/>').join('')
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 86 25" role="img" aria-label="kickillion.io" shape-rendering="crispEdges">
 <g transform="translate(5 1) skewX(-12) scale(1.05 1.48)">
 <path d="${paths.join('')}" fill="${ink}" stroke="${ink}" stroke-width="1.45" transform="translate(0 .55)"/>${lettering}</g>
 <g transform="translate(0 1)">
 <path fill="${ink}" d="M4 20h15v-2h10v-2h-6v-2h28v-2h17v11H45v-1H24v-1H4z"/>
 <path fill="#fa3621" d="M6 20h15v-2h14v-2h-7v-1h19v-1h19v8H49v-1H35v-1h11v-1H32v1z"/>
 <path fill="#ff8511" d="M26 18h14v-1h15v-2h9v6H50v-1h5v-2z"/>
 <path fill="#ffe947" d="M42 18h13v-1h10v3h-7v-1H42z"/>
 ${football(67,17.5,13)}</g></svg>`
}
