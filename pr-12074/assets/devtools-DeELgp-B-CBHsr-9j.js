import{A as e,D as t,H as n,P as r,U as i,V as a,W as o,g as s,j as c,k as l,m as u,q as d,tt as f}from"./index-BsFJiLXg-CpevccGm.js";import{a as p,r as m}from"./dev.utils-BRR6a36H-DIhmJUFk.js";var h=()=>{let e=c().KoliBri;return e===void 0&&(e={},Object.defineProperty(c(),"KoliBri",{value:e,writable:!1})),e};function g(e,t){try{Object.defineProperty(h(),e,{get:function(){return t}})}catch{s.debug(`KoliBri property ${e} is already bind.`)}}var _=(e,t)=>s.debug(`${e} ${t?``:`not `}activated`),v=()=>{if(m(),r()&&(p(),g(`a11yColorContrast`,a),g(`querySelector`,n),g(`querySelectorAll`,i),g(`querySelectorColors`,o),g(`utils`,function(){return u}),g(`parseJson`,d),g(`stringifyJson`,f),_(`Development mode`,r()),_(`Experimental mode`,e()),_(`Color contrast analysis`,t()),setTimeout(()=>{try{let e=l(),t=e?.body;if(e&&t&&typeof e.createElement==`function`){let n=e.createElement(`svg`);n.setAttribute(`aria-label`,`KoliBri-DevTools`),n.setAttribute(`xmlns`,`http://www.w3.org/2000/svg`),n.setAttribute(`role`,`toolbar`),n.setAttribute(`style`,`position: fixed;color: black;font-size: 200%;bottom: 0.25rem;right: 0.25rem;`),n.innerHTML=`<svg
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
</svg>`,t.appendChild(n)}}catch(e){s.debug([`Could not initialize DevTools UI (likely in SSR/test environment):`,e])}},100),t())){let e=setTimeout(()=>{clearTimeout(e);try{let e=l(),t=e?.body;e&&t&&typeof e.createElement==`function`&&setInterval(()=>{u.queryHtmlElementColors(e.createElement(`div`),a(t),!1,!1)},1e4)}catch(e){s.debug([`Could not initialize color contrast analysis:`,e])}},2500)}};export{v as initialize};