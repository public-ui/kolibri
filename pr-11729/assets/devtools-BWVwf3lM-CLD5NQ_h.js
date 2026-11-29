import{C as e,D as t,T as n,f as r,w as i,x as a}from"./index-BVU8_GDu-fcvX51rc.js";import{a as o,c as s,i as c,n as l,o as u,r as d,u as f}from"./index-CTesSNRz.js";import{a as p,r as m}from"./dev.utils-YA6Nh8wd-C4lmcq8P.js";import"./index-D4jq4q15-CXue6eBz.js";var h=()=>{let e=n().KoliBri;return e===void 0&&(e={},Object.defineProperty(n(),"KoliBri",{value:e,writable:!1})),e};function g(e,t){try{Object.defineProperty(h(),e,{get:function(){return t}})}catch{r.debug(`KoliBri property ${e} is already bind.`)}}var _=(e,t)=>r.debug(`${e} ${t?``:`not `}activated`),v=()=>{if(m(),t()&&(p(),g(`a11yColorContrast`,d),g(`querySelector`,c),g(`querySelectorAll`,o),g(`querySelectorColors`,u),g(`utils`,function(){return l}),g(`parseJson`,s),g(`stringifyJson`,f),_(`Development mode`,t()),_(`Experimental mode`,i()),_(`Color contrast analysis`,a()),setTimeout(()=>{try{let t=e(),n=t?.body;if(t&&n&&typeof t.createElement==`function`){let e=t.createElement(`svg`);e.setAttribute(`aria-label`,`KoliBri-DevTools`),e.setAttribute(`xmlns`,`http://www.w3.org/2000/svg`),e.setAttribute(`role`,`toolbar`),e.setAttribute(`style`,`position: fixed;color: black;font-size: 200%;bottom: 0.25rem;right: 0.25rem;`),e.innerHTML=`<svg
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
</svg>`,n.appendChild(e)}}catch(e){r.debug([`Could not initialize DevTools UI (likely in SSR/test environment):`,e])}},100),a())){let t=setTimeout(()=>{clearTimeout(t);try{let t=e(),n=t?.body;t&&n&&typeof t.createElement==`function`&&setInterval(()=>{l.queryHtmlElementColors(t.createElement(`div`),d(n),!1,!1)},1e4)}catch(e){r.debug([`Could not initialize color contrast analysis:`,e])}},2500)}};export{v as initialize};