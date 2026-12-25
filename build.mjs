import {logo} from './brand.js'
import fs from 'node:fs'
import {build} from 'esbuild'
const read=f=>fs.readFileSync(f,'utf8')
let css=read('style.css')
let licenses=read('node_modules/three/LICENSE')
for(const [token,dir,face] of [['Title','@fontsource/bangers','bangers-latin-400-normal'],['Arcade','@fontsource/press-start-2p','press-start-2p-latin-400-normal'],['Body','@fontsource-variable/archivo','archivo-latin-wght-normal']]){
 const base='node_modules/'+dir+'/'
 licenses+='\n'+read(base+'LICENSE')
 css+='@font-face{font-family:'+token+';src:url(data:font/woff2;base64,'+fs.readFileSync(base+'files/'+face+'.woff2','base64')+')}'
}
const sounds=Object.fromEntries(['whistle','boot','rush','roar','gold','aww'].map(key=>key+'.mp3').map(f=>[f.slice(0,-4),fs.readFileSync('audio/'+f).toString('base64')]))
const result=await build({define:{SOUND_FILES:JSON.stringify(sounds)},entryPoints:['launch.js'],bundle:true,write:false,minify:true,target:'es2020'})
fs.writeFileSync('Kickillion.html',read('template.html').replaceAll('<!--LOGO-->',logo()).replace('/*STYLE*/',()=>css).replace('/*SCRIPT*/',()=>result.outputFiles[0].text).replace('LICENSES',()=>licenses))

// GitHub Pages serves the docs directory on main.
fs.mkdirSync("docs",{recursive:true})
fs.copyFileSync("Kickillion.html","docs/index.html")
