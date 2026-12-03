"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { LogoMark } from "@/components/layout/Logo";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useScroll, useTransform } from "motion/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { ChevronDown, Menu, X, ShoppingBag, Plus, Focus, Gem, Fingerprint } from "lucide-react";
import { GlassesSVG } from "@/components/GlassesSVG";
import { StageParticles } from "@/components/home/StageParticles";
import { PRODUCTS } from "@/lib/products";
import { useShop, useHydrated, cartCount } from "@/lib/store";
import { SITE, toman } from "@/lib/format";
import { PARTS, currentPart } from "./journey";
import styles from "./AtelierExperience.module.css";

const Scene = dynamic(()=>import("./AtelierScene"),{ssr:false});
const COLLECTION = PRODUCTS.filter(product=>product.look && product.category==="sunglasses").slice(0,3);

export function AtelierExperience(){
  const root=useRef<HTMLDivElement>(null);
  const pin=useRef<HTMLElement>(null);
  const stage=useRef<HTMLDivElement>(null);
  const study=useRef<HTMLElement>(null);
  const {scrollYProgress:studyProgress}=useScroll({target:study,offset:["start end","end start"]});
  const studyAngle=useTransform(studyProgress,[0,1],[-4,3]);
  const line=useRef<SVGPathElement>(null);
  const dot=useRef<SVGCircleElement>(null);
  const card=useRef<HTMLDivElement>(null);
  const trigger=useRef<ScrollTrigger|null>(null);
  const lenisRef=useRef<Lenis|null>(null);
  const progress=useMotionValue(0);
  const [part,setPart]=useState(-1);
  const [menu,setMenu]=useState(false);
  const [ready,setReady]=useState(false);
  const [fallback,setFallback]=useState(false);
  const reduced=useReducedMotion() ?? false;
  const hydrated=useHydrated();
  const cart=useShop(s=>s.cart);
  const cartOpen=useShop(s=>s.cartOpen);
  const setCartOpen=useShop(s=>s.setCartOpen);
  const add=useShop(s=>s.add);
  const rockOpacity=useTransform(progress,[0,.06,.22],[1,1,0]);
  const heroOpacity=useTransform(progress,[0,.04,.19],[1,1,0]);
  const heroVisibility=useTransform(heroOpacity,value=>value>.02?"visible":"hidden");
  const heroY=useTransform(progress,[0,.22],[0,-60]);
  const glowOpacity=useTransform(progress,[0,.20,.30,.78,.92],[0,0,.65,.65,.12]);
  const progressScale=useTransform(progress,[0,1],[.01,1]);
  const introOpacity=useTransform(progress,[0,.16,.22,.27],[0,0,1,0]);
  const closingOpacity=useTransform(progress,[0,.79,.87,1],[0,0,1,1]);
  const markReady=useCallback(()=>setReady(true),[]);
  const markFallback=useCallback(()=>setFallback(true),[]);
  const anchor=useCallback((x:number,y:number)=>{
    if(!card.current || !line.current || !dot.current || !pin.current || !stage.current)return;
    const c=card.current.getBoundingClientRect();
    const bounds=pin.current.getBoundingClientRect();
    const scene=stage.current.getBoundingClientRect();
    x+=scene.left-bounds.left; y+=scene.top-bounds.top;
    const mobile=bounds.width<820;
    const endX=mobile?c.left+c.width/2:c.left;
    const endY=mobile?c.bottom-bounds.top:c.top-bounds.top+c.height*.5;
    const bend=mobile?endY+24:endX-45;
    line.current.setAttribute("d",mobile?`M ${x} ${y} L ${x} ${bend} L ${endX} ${bend} L ${endX} ${endY}`:`M ${x} ${y} L ${endX-80} ${y} L ${bend} ${endY} L ${endX} ${endY}`);
    dot.current.setAttribute("cx",String(x));dot.current.setAttribute("cy",String(y));
  },[]);

  useEffect(()=>{
    if(!root.current || !pin.current)return;
    gsap.registerPlugin(ScrollTrigger);
    const previousBehavior=document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior="auto";
    const lenis=reduced?null:new Lenis({duration:1.2,smoothWheel:true,anchors:true,allowNestedScroll:true});
    lenisRef.current=lenis;
    const tick=(time:number)=>lenis?.raf(time*1000);
    lenis?.on("scroll",ScrollTrigger.update);
    if(lenis)gsap.ticker.add(tick);
    const context=gsap.context(()=>{
      const state={value:0};
      const timeline=gsap.timeline({scrollTrigger:{trigger:pin.current,start:"top top",end:()=>`+=${window.innerHeight*(reduced?2:4.5)}`,pin:true,scrub:reduced?true:.65,anticipatePin:1,invalidateOnRefresh:true}});
      timeline.to(state,{value:1,ease:"none",duration:1,onUpdate:()=>{progress.set(state.value);setPart(currentPart(state.value));}});
      trigger.current=timeline.scrollTrigger ?? null;
      gsap.utils.toArray<HTMLElement>("[data-atelier-reveal]").forEach(element=>{
        gsap.fromTo(element,{opacity:reduced?1:0,y:reduced?0:35},{opacity:1,y:0,duration:.9,ease:"power3.out",scrollTrigger:{trigger:element,start:"top 90%",once:true}});
      });
    },root);
    const refresh=()=>ScrollTrigger.refresh();
    document.fonts.ready.then(refresh);
    const timer=window.setTimeout(refresh,350);
    return ()=>{window.clearTimeout(timer);context.revert();if(lenis)gsap.ticker.remove(tick);lenis?.destroy();lenisRef.current=null;document.documentElement.style.scrollBehavior=previousBehavior;};
  },[progress,reduced]);

  useEffect(()=>{if(menu||cartOpen)lenisRef.current?.stop();else lenisRef.current?.start();},[menu,cartOpen]);
  useEffect(()=>{
    if(!menu)return;
    const previous=document.body.style.overflow;document.body.style.overflow="hidden";
    const close=(event:KeyboardEvent)=>{if(event.key==="Escape")setMenu(false);};
    window.addEventListener("keydown",close);
    return ()=>{document.body.style.overflow=previous;window.removeEventListener("keydown",close);};
  },[menu]);

  const jumpPart=(index:number)=>{
    const sceneTrigger=trigger.current;if(!sceneTrigger)return;
    const target=sceneTrigger.start+(sceneTrigger.end-sceneTrigger.start)*PARTS[index].progress;
    if(lenisRef.current)lenisRef.current.scrollTo(target,{duration:1.1});else window.scrollTo({top:target,behavior:reduced?"instant":"smooth"});
  };

  return <div className={styles.atelier} ref={root} data-atelier-root>
    <a className={styles.skip} href="#atelier-collection">رفتن به کالکشن</a>
    <header className={styles.header}>
      <Link href="/home-2" className={styles.logo} aria-label="خانه ۲ — عینک ساهور"><LogoMark /></Link>
      <nav className={styles.desktopNav} aria-label="منوی خانه ۲"><Link href="/">خانه</Link><Link href="/home-2" aria-current="page">خانه ۲</Link><a href="#atelier-collection">کالکشن</a><a href="#atelier-story">فلسفهٔ ما</a><Link href="/contact">تماس</Link></nav>
      <div className={styles.headerActions}><button aria-label="سبد خرید" onClick={()=>setCartOpen(true)}><ShoppingBag size={19}/><span>{hydrated?cartCount(cart):0}</span></button><Link href="/booking" className={styles.headerBooking}>رزرو یک نگاه تازه</Link><button aria-label={menu?"بستن منو":"باز کردن منو"} aria-expanded={menu} aria-controls="atelier-menu" className={styles.menuButton} onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button></div>
    </header>
    {menu&&<nav id="atelier-menu" className={styles.mobileMenu} aria-label="منوی موبایل"><Link onClick={()=>setMenu(false)} href="/">خانه</Link><a onClick={()=>setMenu(false)} href="#atelier-collection">کالکشن</a><a onClick={()=>setMenu(false)} href="#atelier-story">فلسفهٔ ما</a><Link href="/booking">رزرو معاینه</Link></nav>}

    <div className={styles.storyTrack}>
      <section ref={pin} className={styles.pinned} aria-labelledby="atelier-title" data-atelier-pin>
        <div ref={stage} className={styles.stage} aria-hidden="true">
          <motion.div className={styles.sceneGlow} style={{opacity:glowOpacity}}/>
          {!ready&&<div className={styles.loadingFrame}><Image fill loading="eager" sizes="(max-width: 819px) 54vw, 36vw" src="/images/home-2/atelier-assembled.webp" alt=""/></div>}
          <Scene progress={progress} reducedMotion={reduced} onReady={markReady} onFallback={markFallback} onAnchor={anchor}/>
        </div>
        <div className={styles.stageAtmosphere} aria-hidden="true">
          <div className={styles.stageOrbit} />
          <StageParticles />
        </div>
        <motion.div className={styles.contactShadow} style={{opacity:rockOpacity}} aria-hidden="true"/>
        <motion.div className={styles.heroContent} style={{opacity:heroOpacity,y:heroY,visibility:heroVisibility}}>
          <p className={styles.kicker}><span/> مجموعهٔ کربن · آتلیهٔ ساهور</p>
          <h1 id="atelier-title">از دلِ تاریکی،<br/><em>نگاهی متمایز.</em></h1>
          <p className={styles.heroDescription}>فرم پنتو، استات لاک‌پشتی و عدسی سبز.<br/>این فریم را از نزدیک و قطعه‌به‌قطعه ببینید.</p>
          <button type="button" className={styles.primary} onClick={()=>jumpPart(0)}>کشف اجزای عینک<Plus size={18}/></button>

        </motion.div>
        <motion.div className={styles.heroFoot} style={{opacity:heroOpacity,visibility:heroVisibility}}><p dir="ltr">Carbon <i>Series</i></p><button onClick={()=>jumpPart(0)}>برای کشف جزئیات اسکرول کنید<ChevronDown size={17}/></button></motion.div>
        <motion.div className={styles.interlude} style={{opacity:introOpacity}}><p className={styles.kicker}>ورای آنچه می‌بینید</p><h2>یک فریم.<br/><em>جهانی از جزئیات.</em></h2></motion.div>

        <div className={styles.calloutLayer} data-active={part>=0} aria-hidden={part<0}>
          <div className={styles.explodedTitle}><span className={styles.kicker}>آناتومی یک نگاه</span><p dir="ltr">ANATOMY OF A FRAME</p></div>
          <svg className={styles.leader} aria-hidden="true"><path ref={line}/><circle ref={dot} r="4"/></svg>
          <div ref={card} className={styles.callout} aria-live="polite">
            {PARTS.map((item,index)=><article key={item.id} data-visible={part===index} aria-hidden={part!==index}>
              <div className={styles.partLabel}><span>{item.name}</span><span dir="ltr">0{index+1} / 05</span></div><h2>{item.title}</h2><p>{item.description}</p><div className={styles.partDetail}><span/>{item.detail}</div><small dir="ltr">{item.en}</small>
            </article>)}
          </div>
          <nav className={styles.partNav} aria-label="اجزای عینک">{PARTS.map((item,index)=><button key={item.id} tabIndex={part>=0?0:-1} aria-pressed={part===index} onClick={()=>jumpPart(index)}><span/>{item.name}</button>)}</nav>
          <p className={styles.conceptNote}>{fallback?"نمای سبک؛ نمایش سه‌بعدی در این مرورگر در دسترس نیست.":"مطالعهٔ طراحی؛ مشخصات هر محصول را در صفحهٔ همان محصول ببینید."}</p>
        </div>
        <motion.div className={styles.reassemble} style={{opacity:closingOpacity}}><p className={styles.kicker}>هماهنگی، در تمام اجزا</p><h2>جزئیات کنار هم،<br/><em>امضای شما می‌شوند.</em></h2></motion.div>
        <div className={styles.progressRail} aria-hidden="true"><motion.span style={{scaleX:progressScale}}/></div>
        <a className={styles.skipStory} href="#atelier-collection">مستقیم به کالکشن</a>
      </section>

      <div className={styles.tail}>
        <section id="atelier-collection" className={styles.collection}>
          <div className={styles.collectionHeading} data-atelier-reveal><div><p className={styles.kicker}>منتخب آتلیه</p><h2>کالکشن <em>آفتابی.</em></h2></div><p>سه شخصیت، سه زاویهٔ دید.<br/>فریمی که با شما حرف می‌زند را پیدا کنید.</p><Link href="/shop" className={styles.textLink}>تمام کالکشن</Link></div>
          <div className={styles.productGrid}>{COLLECTION.map((product,index)=><article className={styles.product} key={product.slug} data-atelier-reveal>
            <div className={styles.productTop}><span dir="ltr">{product.brand}</span><span>{index===0?"منتخب آتلیه":"کالکشن آفتابی"}</span></div>
            <Link href={`/shop/${product.slug}`} className={styles.productVisual} aria-label={product.name}><GlassesSVG config={product.look!}/></Link>
            <Link href={`/shop/${product.slug}`} className={styles.productName}>{product.name}</Link><div className={styles.productBottom}><span>{toman(product.price)}</span><button disabled={!product.inStock} aria-label={`افزودن ${product.name} به سبد`} onClick={()=>add({key:product.slug,slug:product.slug,name:product.name,price:product.price})}><Plus size={19}/></button></div>
          </article>)}</div>
        </section>
        <section ref={study} id="atelier-story" className={styles.philosophy}>
          <figure className={styles.specimen}>
            <motion.div style={{rotate:hydrated&&reduced?0:studyAngle}}><Image fill sizes="(max-width:819px) 54vw, 27vw" src="/images/home-2/atelier-assembled.webp" alt="فریم پنتو با بافت لاک‌پشتی و عدسی سبز"/></motion.div>
            <figcaption><span>استات لاک‌پشتی · عدسی سبز</span><i aria-hidden="true"/></figcaption>
          </figure>
          <div className={styles.philosophyCopy} data-atelier-reveal><p className={styles.kicker}>فلسفهٔ ساهور</p><h2>لوکس بودن،<br/>در بیشتر بودن نیست.<br/><em>در درست بودن است.</em></h2><p>فریم مناسب فقط روی صورت نمی‌نشیند؛ با سبک زندگی، شخصیت و نگاه شما همراه می‌شود. ما از همین نقطه شروع می‌کنیم: شناخت شما.</p><Link href="/about" className={styles.textLink}>از نزدیک‌تر بشناسید</Link></div>
        </section>
        <section className={styles.values}>
          <div className={styles.valuesCopy} data-atelier-reveal><p className={styles.kicker}>از انتخاب تا تجربه</p><h2>یک انتخاب شخصی.<br/><em>یک همراهی دقیق.</em></h2><div className={styles.valueItem}><Focus/><div><h3>اول، نگاه شما</h3><p>معاینه و مشاورهٔ بینایی، پیش از انتخاب فریم.</p></div></div><div className={styles.valueItem}><Gem/><div><h3>جزئیات، بی‌مذاکره</h3><p>بررسی فرم، جنس و تناسب هر فریم با نیاز شما.</p></div></div><div className={styles.valueItem}><Fingerprint/><div><h3>شبیه خودتان</h3><p>انتخاب رنگ و فرم در استودیوی سه‌بعدی عینک.</p></div></div><Link href="/configurator" className={styles.textLink}>ورود به استودیوی طراحی</Link></div>
        </section>
        <section className={styles.finale}>
          <div data-atelier-reveal><p className={styles.kicker}>فصل بعدی، از نگاه شما</p><h2>جهان، منتظرِ<br/><em>نگاه شماست.</em></h2><div className={styles.finaleButtons}><Link href="/shop" className={styles.primary}>فریم خود را پیدا کنید<Plus size={17}/></Link><Link href="/booking" className={styles.outline}>رزرو معاینهٔ چشم</Link></div></div>
        </section>
      </div>
    </div>
    <footer className={styles.footer}><div><Link href="/home-2" aria-label="ساهور، خانه ۲"><LogoMark /></Link><p>از زاویهٔ خودتان ببینید.</p></div><div><span>در ارتباط باشیم</span><a href={SITE.phoneHref} dir="ltr">{SITE.phone}</a><a href={SITE.mobileHref} dir="ltr">{SITE.mobile}</a></div><div><span>آتلیهٔ نگاه</span><p>{SITE.address}</p><Link href="/contact" className={styles.textLink}>مسیر رسیدن به ما</Link></div><div><Link href="/">خانه</Link><Link href="/shop">فروشگاه</Link><Link href="/booking">رزرو نوبت</Link></div><div className={styles.copyright}><span>© ۱۴۰۵ عینک ساهور</span><span dir="ltr">CRAFTED FOR A DIFFERENT PERSPECTIVE.</span></div></footer>
    

  </div>;
}
