/* DesignPhoto AI - interactions */

(function(){
  const $ = (sel, root=document) => root.querySelector(sel);
  const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));

  // Hide loader on ready
  window.addEventListener('DOMContentLoaded', () => {
    const loader = $('#page-loader');
    if(loader){
      setTimeout(() => { loader.style.opacity = '0'; loader.style.transition = 'opacity .35s ease'; }, 650);
      setTimeout(() => { loader.remove(); }, 1050);
    }

    // Reveal on scroll
    const io = new IntersectionObserver((entries) => {
      for(const e of entries){
        if(e.isIntersecting) e.target.classList.add('show');
      }
    }, {threshold: .12});
    $$('.reveal').forEach(el => io.observe(el));

    initTheme();
    initNavbar();
    initTyping();
    initTestimonials();
    initFAQ();
    initCompareSlider();
    initDropzone();
    initStats();
    initMultilingual();
    initCustomCursor();
    initFabs();

    // mark active nav
    markActiveNav();
  });

  function markActiveNav(){
    const path = location.pathname.split('/').pop();
    const map = {
      'index.html':'home',
      'ai-generator.html':'generator',
      'photo-editor.html':'editor',
      'pricing.html':'pricing',
      'about.html':'about',
      'contact.html':'contact',
      'dashboard.html':'dashboard'
    };
    const key = map[path] || 'home';
    const link = document.querySelector(`[data-nav="${key}"]`);
    if(link){
      link.style.color = 'var(--text)';
      link.style.background = 'rgba(255,255,255,.06)';
      link.style.boxShadow = '0 0 0 1px rgba(255,255,255,.12)';
    }
  }

  function initTheme(){
    const root = document.documentElement;
    const saved = localStorage.getItem('dpa_theme');
    const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
    const theme = saved || (prefersLight ? 'light' : 'dark');
    root.setAttribute('data-theme', theme);

    const btn = $('#theme-toggle');
    if(btn){
      btn.setAttribute('aria-label', 'Toggle dark/light mode');
      btn.addEventListener('click', () => {
        const cur = root.getAttribute('data-theme') || 'dark';
        const next = cur === 'dark' ? 'light' : 'dark';
        root.setAttribute('data-theme', next);
        localStorage.setItem('dpa_theme', next);
      });
    }
  }

  function initNavbar(){
    const burger = $('#hamburger');
    const drawer = $('#mobile-drawer');
    if(!burger || !drawer) return;
    burger.addEventListener('click', () => drawer.classList.toggle('open'));
    $$('#mobile-drawer a').forEach(a => a.addEventListener('click', () => drawer.classList.remove('open')));
    window.addEventListener('resize', () => { if(window.innerWidth>860) drawer.classList.remove('open'); });
  }

  function initTyping(){
    const target = $('#typing-target');
    if(!target) return;
    const words = ['Design', 'Generate', 'Enhance', 'Edit', 'Remix'];
    let i=0, c=0, del=false;
    const speed = 70, back=44;

    function tick(){
      const w = words[i % words.length];
      if(!del){
        target.textContent = w.slice(0, c++);
        if(c> w.length){ del = true; setTimeout(tick, 520); return; }
      }else{
        target.textContent = w.slice(0, --c);
        if(c<=0){ del=false; i++; setTimeout(tick, 200); return; }
      }
      setTimeout(tick, del ? back : speed);
    }
    tick();
  }

  function initTestimonials(){
    const items = $$('.testimonial');
    if(items.length<2) return;
    let idx=0;
    const prev = $('#test-prev');
    const next = $('#test-next');

    function show(i){
      items.forEach((el, k)=>{ el.style.display = k===i ? 'flex' : 'none'; });
    }

    items.forEach((el,k)=>{ el.style.display = k===0 ? 'flex' : 'none'; });

    if(prev) prev.addEventListener('click', ()=>{ idx=(idx-1+items.length)%items.length; show(idx); });
    if(next) next.addEventListener('click', ()=>{ idx=(idx+1)%items.length; show(idx); });

    let timer = setInterval(()=>{ idx=(idx+1)%items.length; show(idx); }, 5200);
    $$('.slider-controls button, .slider-controls .pill').forEach(b=>{
      b.addEventListener('click', ()=>{ clearInterval(timer); timer=setInterval(()=>{ idx=(idx+1)%items.length; show(idx); }, 5200); });
    });
  }

  function initFAQ(){
    const items = $$('.faq-item');
    if(!items.length) return;
    items.forEach(it => {
      const btn = $('.faq-q', it);
      const open = it.classList.contains('open');
      if(!open) it.querySelector('.faq-a').style.maxHeight = '0px';

      btn.addEventListener('click', ()=>{
        const curOpen = it.classList.contains('open');
        items.forEach(x => x.classList.remove('open'));
        if(!curOpen) it.classList.add('open');
      });
    });
  }

  function initCompareSlider(){
    const wrap = $('#compare');
    if(!wrap) return;
    const top = wrap.querySelector('.top');
    const handle = wrap.querySelector('.handle');
    const input = $('#compare-range');

    const setPos = (pct)=>{
      const p = Math.max(0, Math.min(100, pct));
      top.style.clipPath = `inset(0 ${100-p}% 0 0)`;
      if(handle) handle.style.left = `${p}%`;
    };

    if(input){
      setPos(input.value);
      input.addEventListener('input', e => setPos(e.target.value));
    }

    let dragging=false;
    const onMove = (clientX)=>{
      const r = wrap.getBoundingClientRect();
      const p = ((clientX - r.left) / r.width) * 100;
      setPos(p);
      if(input) input.value = Math.round(p);
    };

    const down = (e)=>{ dragging=true; onMove(e.clientX); };
    const up = ()=>{ dragging=false; };
    wrap.addEventListener('pointerdown', (e)=>{ wrap.setPointerCapture(e.pointerId); down(e); });
    wrap.addEventListener('pointermove', (e)=>{ if(dragging) onMove(e.clientX); });
    window.addEventListener('pointerup', up);
  }

  function initDropzone(){
    const dz = $('#image-dropzone');
    if(!dz) return;

    const fileInput = $('#image-input');
    dz.addEventListener('dragover', (e)=>{ e.preventDefault(); dz.classList.add('drag'); });
    dz.addEventListener('dragleave', ()=> dz.classList.remove('drag'));
    dz.addEventListener('drop', (e)=>{
      e.preventDefault();
      dz.classList.remove('drag');
      const f = e.dataTransfer.files && e.dataTransfer.files[0];
      if(!f) return;
      if(fileInput) fileInput.files = e.dataTransfer.files;
      dz.dataset.filename = f.name;
      // preview in compare if present
      const before = $('#before-img');
      const after = $('#after-img');
      const url = URL.createObjectURL(f);
      if(before) before.src = url;
      if(after) after.src = url;
    });

    if(fileInput){
      fileInput.addEventListener('change', ()=>{
        const f = fileInput.files && fileInput.files[0];
        if(!f) return;
        dz.dataset.filename = f.name;
        const before = $('#before-img');
        const after = $('#after-img');
        const url = URL.createObjectURL(f);
        if(before) before.src = url;
        if(after) after.src = url;
      });
    }
  }

  function initStats(){
    $$('.stat-count').forEach(el=>{
      const target = Number(el.getAttribute('data-target') || '0');
      const unit = el.getAttribute('data-unit') || '';
      let started=false;

      const io = new IntersectionObserver(entries => {
        const e = entries[0];
        if(e.isIntersecting && !started){
          started=true;
          const dur = 900 + Math.random()*600;
          const start = performance.now();
          const from = 0;
          const tick = (now)=>{
            const t = Math.min(1, (now-start)/dur);
            const val = Math.round(from + (target-from) * (1 - Math.pow(1-t, 3)));
            el.textContent = val.toString();
            if(t<1) requestAnimationFrame(tick);
            else el.textContent = `${val}${unit}`.replace(unit,'');
          };
          requestAnimationFrame(tick);
        }
      }, {threshold: .25});
      io.observe(el);
    });
  }

  function initMultilingual(){
    const sel = $('#lang-select');
    if(!sel) return;
    const saved = localStorage.getItem('dpa_lang') || 'en';
    sel.value = saved;
    applyLang(saved);

    sel.addEventListener('change', ()=>{
      applyLang(sel.value);
      localStorage.setItem('dpa_lang', sel.value);
    });
  }

  function applyLang(lang){
    const root = document.documentElement;
    const isRTL = lang === 'ar';
    root.setAttribute('lang', lang);
    root.setAttribute('dir', isRTL ? 'rtl' : 'ltr');

    // Texts: simple replacement via data-i18n
    const dict = {
      en: {
        'nav.home':'Home','nav.generator':'AI Generator','nav.editor':'Photo Editor','nav.pricing':'Pricing','nav.about':'About','nav.contact':'Contact','nav.dashboard':'Dashboard',
        'cta.primary':'Generate your next masterpiece','cta.secondary':'Try AI Editor','home.kicker':'Premium AI photo design','home.hero.sub':'Create stunning edits with AI generation, drag-and-drop editing, and futuristic photo enhancements.',
        'pricing.h':'Pricing that scales','faq.h':'Frequently asked questions','footer.note':'© DesignPhoto AI. All rights reserved.'
      },
      ar: {
        'nav.home':'الرئيسية','nav.generator':'مولد الذكاء الاصطناعي','nav.editor':'محرر الصور','nav.pricing':'الأسعار','nav.about':'من نحن','nav.contact':'تواصل','nav.dashboard':'لوحة التحكم',
        'cta.primary':'أنشئ تحفتك القادمة','cta.secondary':'جرّب محرر الذكاء الاصطناعي','home.kicker':'تصميم صور بالذكاء الاصطناعي بشكل فاخر','home.hero.sub':'أنشئ تعديلات مذهلة بالذكاء الاصطناعي: توليد، سحب وإفلات، وتعزيزات احترافية.',
        'pricing.h':'أسعار تناسبك','faq.h':'الأسئلة الشائعة','footer.note':'© DesignPhoto AI. جميع الحقوق محفوظة.'
      },
      ku: {
        'nav.home':'Malە','nav.generator':'Pêşkêşkerê AI','nav.editor':'Edîtorkera Wêne','nav.pricing':'Bihay','nav.about':'Derbarê me','nav.contact':'Têkilî','nav.dashboard':'Dashboard',
        'cta.primary':'Dest pê bike bi AI ya weşan','cta.secondary':'Ceribandinê Edîtora AI','home.kicker':'AI-ê Wêne ya Premium','home.hero.sub':'Edîtên xweş bi AI: çêkirin, drag-and-drop, û pêşkeftinên nû.','pricing.h':'Bihayên ku pêşve diçin','faq.h':'Pirsên Pir Caran','footer.note':'© DesignPhoto AI. Hemî Maf Derbas e.'
      }
    };

    const map = dict[lang] || dict.en;
    $$('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if(map[key]) el.textContent = map[key];
    });

    // Theme toggle label
    const th = $('#theme-toggle');
    if(th) th.title = (lang==='ar') ? 'تبديل الوضع' : (lang==='ku' ? 'Guhertina war' : 'Toggle mode');
  }

  function initCustomCursor(){
    const glow = $('.cursor-glow');
    if(!glow) return;
    let x=0,y=0,tx=0,ty=0;
    const reduce = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    if(reduce) return;

    const onMove = (e)=>{ x=e.clientX; y=e.clientY; glow.style.opacity = '1'; };
    window.addEventListener('mousemove', onMove);

    const raf = ()=>{ tx += (x-tx)*0.18; ty += (y-ty)*0.18; glow.style.left = tx+'px'; glow.style.top = ty+'px'; requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }

  function initFabs(){
    const fab = $('#fab-primary');
    if(fab){
      fab.addEventListener('click', ()=> location.href = 'photo-editor.html');
    }
    const fab2 = $('#fab-generator');
    if(fab2) fab2.addEventListener('click', ()=> location.href = 'ai-generator.html');
  }

})();

