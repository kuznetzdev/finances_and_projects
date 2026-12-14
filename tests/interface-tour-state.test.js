import test from 'node:test';
import assert from 'node:assert/strict';
import {createInterfaceTour} from '../site/features/interface-tour.js';

// Minimal DOM boundary: exercise the real tour lifecycle, not an imitation of it.
function fixture(t, initiallyOpen) {
 const originalDocument=globalThis.document, originalWindow=globalThis.window;
 const disclosure={open:initiallyOpen,isConnected:true};
 const controls=new Map();
 const node=()=>({style:{},isConnected:true,offsetWidth:280,offsetHeight:180,
  setAttribute(){},remove(){this.isConnected=false;},addEventListener(){},
  focus(){globalThis.document.activeElement=this;},
  querySelector(selector){if(!controls.has(selector))controls.set(selector,node());return controls.get(selector);}
 });
 const trigger=node();
 globalThis.window={innerWidth:360,innerHeight:780,scrollX:0,scrollY:42,
  requestAnimationFrame:fn=>fn(),addEventListener(){},removeEventListener(){},
  scrollTo({top,left}){this.scrollY=top;this.scrollX=left;}
 };
 const target={closest:selector=>selector==='details'?disclosure:null,
  getBoundingClientRect:()=>({top:80,left:20,right:300,bottom:124}),
  scrollIntoView(){globalThis.window.scrollY=400;}
 };
 globalThis.document={activeElement:trigger,querySelector:()=>target,createElement:node,
  addEventListener(){},removeEventListener(){},body:{append(){},classList:{add(){},remove(){}}}
 };
 t.after(()=>{globalThis.document=originalDocument;globalThis.window=originalWindow;});
 return {disclosure,trigger,tour:createInterfaceTour({trigger,steps:[{desktop:'#target',title:'Settings',text:'Choose a topic'}]})};
}

test('closing a tour restores automatically opened settings, focus and scroll',t=>{
 const {disclosure,trigger,tour}=fixture(t,false);
 tour.start();
 assert.equal(disclosure.open,true,'tour must reveal its target');
 tour.close();
 assert.equal(disclosure.open,false,'tour must restore collapsed settings');
 assert.equal(globalThis.document.activeElement,trigger);
 assert.equal(globalThis.window.scrollY,42);
 assert.equal(tour.active(),false);
 // A second run must not retain disclosure state from the first.
 tour.start();tour.close();
 assert.equal(disclosure.open,false);
});

test('a tour does not collapse settings the user had already opened',t=>{
 const {disclosure,tour}=fixture(t,true);
 tour.start();tour.close();
 assert.equal(disclosure.open,true);
});
