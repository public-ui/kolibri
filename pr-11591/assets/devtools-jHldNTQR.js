import{_ as e,a as t,c as n,d as r,f as i,g as a,h as o,i as s,l as c,m as l,n as u,o as d,p as f,r as p,s as m,t as h,u as g,v as _}from"./index-DATdT6ej.js";function v(e,n){try{Object.defineProperty((()=>{let e=t().KoliBri;return e===void 0&&(e={},Object.defineProperty(t(),"KoliBri",{value:e,writable:!1})),e})(),e,{get:function(){return n}})}catch{d.debug(`KoliBri property ${e} is already bind.`)}}var y=(e,t)=>d.debug(`${e} ${t?``:`not `}activated`),b=()=>{if(p(e.kolibriVersion),h(),i()&&(u(),v(`a11yColorContrast`,n),v(`querySelector`,g),v(`querySelectorAll`,a),v(`querySelectorColors`,f),v(`utils`,(function(){return c})),v(`parseJson`,l),v(`stringifyJson`,r),y(`Development mode`,i()),y(`Experimental mode`,o()),y(`Color contrast analysis`,m()),setTimeout((()=>{try{let e=s(),t=e?.body;if(e&&t&&typeof e.createElement==`function`){let n=e.createElement(_(`svg`));n.setAttribute(`aria-label`,`KoliBri-DevTools`),n.setAttribute(`xmlns`,`http://www.w3.org/2000/svg`),n.setAttribute(`role`,`toolbar`),n.setAttribute(`style`,`position: fixed;color: black;font-size: 200%;bottom: 0.25rem;right: 0.25rem;`),n.innerHTML=`<svg
  xmlns="http://www.w3.org/2000/svg"
  width="50"
  height="50"
  viewBox="0 0 600 600"
>
  <path d="M353 322L213 304V434L353 322Z" fill="#047" />
  <path d="M209 564V304L149 434L209 564Z" fill="#047" />
  <path d="M357 316L417 250L361 210L275 244L357 316Z" fill="#047" />
  <path d="M353 318L35 36L213 300L353 318Z" fill="#047" />
  <path d="M329 218L237 92L250 222L272 241L329 218Z" fill="#047" />
  <path d="M391 286L565 272L421 252L391 286Z" fill="#047" />
</svg>`,t.appendChild(n)}}catch(e){d.debug([`Could not initialize DevTools UI (likely in SSR/test environment):`,e])}}),100),m())){let e=setTimeout((()=>{clearTimeout(e);try{let e=s(),t=e?.body;e&&t&&typeof e.createElement==`function`&&setInterval((()=>{c.queryHtmlElementColors(e.createElement(_(`div`)),n(t),!1,!1)}),1e4)}catch(e){d.debug([`Could not initialize color contrast analysis:`,e])}}),2500)}};export{b as initialize};