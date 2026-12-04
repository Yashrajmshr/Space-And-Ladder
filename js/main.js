/* ============================================
   Space & Ladder | Site Interactions
   ============================================ */

(function () {
  'use strict';


  /* --- Visible client session status across the website --- */
  (function(){
    var key='sl_client_session_v1';
    var targets=Array.from(document.querySelectorAll('.nav a[href="login.html"],.mobile-menu a[href="login.html"]'));
    if(!targets.length)return;
    var originals=targets.map(function(a){return {a:a,text:a.textContent,style:a.getAttribute('style'),title:a.getAttribute('title'),aria:a.getAttribute('aria-label')};});
    var style=document.createElement('style');
    style.textContent='.nav .sl-client-active{display:inline-flex!important;align-items:center;justify-content:center;gap:6px;white-space:nowrap;min-height:44px}.sl-client-active .sl-client-dot{width:8px;height:8px;flex:0 0 8px;border-radius:50%;background:#279657;outline:2px solid #fff8}.sl-client-active .sl-client-symbol{width:19px;height:19px;flex:0 0 19px;stroke:currentColor;fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}.mobile-menu .sl-client-active{display:flex;align-items:center;gap:8px}.mobile-menu .sl-client-active .sl-client-text{overflow-wrap:anywhere}.nav .sl-client-active .sl-client-text{display:block;max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.nav .sl-client-active .sl-client-symbol{display:none}@media(max-width:768px){.nav .sl-client-active{width:auto;min-width:44px;max-width:88px;padding:0 3px;position:relative;flex:0 1 auto;gap:4px}.nav .sl-client-active .sl-client-text{display:block;max-width:68px;font-size:.73rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.nav .sl-client-active .sl-client-symbol{display:none}.nav .sl-client-active .sl-client-dot{width:7px;height:7px;flex-basis:7px}}';
    document.head.appendChild(style);
    function restore(a,attr,value){if(value===null)a.removeAttribute(attr);else a.setAttribute(attr,value);}
    function refresh(){
      var user=null;try{user=JSON.parse(localStorage.getItem(key)||'null');}catch(e){}
      var logged=!!(user&&typeof user==='object'&&user.refId&&user.contact);
      originals.forEach(function(o){
        var a=o.a; a.classList.toggle('sl-client-active',logged);
        if(!logged){a.textContent=o.text;restore(a,'title',o.title);restore(a,'aria-label',o.aria);return;}
        var name=String(user.name||'Client').trim().slice(0,100)||'Client';
        a.replaceChildren();
        var dot=document.createElement('span');dot.className='sl-client-dot';dot.setAttribute('aria-hidden','true');
        var text=document.createElement('span');text.className='sl-client-text';text.textContent=name;
        var svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('class','sl-client-symbol');svg.setAttribute('aria-hidden','true');
        var circle=document.createElementNS(svg.namespaceURI,'circle');circle.setAttribute('cx','12');circle.setAttribute('cy','8');circle.setAttribute('r','3.5');var path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d','M4 21v-2a8 8 0 0 1 16 0v2');svg.append(circle,path);
        a.append(svg,dot,text);a.title='Logged in as '+name+' — My Account';a.setAttribute('aria-label','Logged in as '+name+', open my account');
      });
    }
    refresh();window.addEventListener('sl-session-change',refresh);window.addEventListener('storage',function(e){if(e.key===key||e.key===null)refresh();});window.addEventListener('pageshow',refresh);
  })();

  /* --- Sticky Nav Shadow --- */
  var nav = document.querySelector('.nav');
  if (nav) {
    window.addEventListener('scroll', function () {
      if (window.scrollY > 12) {
        nav.classList.add('nav--scrolled');
      } else {
        nav.classList.remove('nav--scrolled');
      }
    }, { passive: true });
  }

  /* --- Responsive drawer: delegated links, focus, escape and safe scroll lock --- */
  var menuBtn = document.querySelector('.nav__menu-btn');
  var mobileMenu = document.querySelector('.mobile-menu');
  if (menuBtn && mobileMenu) {
    mobileMenu.id = mobileMenu.id || 'slMobileMenu';
    menuBtn.setAttribute('aria-controls', mobileMenu.id);
    mobileMenu.setAttribute('aria-hidden', 'true');
    var prevOverflow = '';
    var menuOpen = false;
    function setMenuState(open, returnFocus) {
      if (open === menuOpen) return;
      menuOpen = open;
      mobileMenu.classList.toggle('active', open);
      mobileMenu.setAttribute('aria-hidden', String(!open));
      if(nav)nav.classList.toggle('sl-drawer-open',open);
      document.body.classList.toggle('sl-mobile-menu-open',open);
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      var spans = menuBtn.querySelectorAll('span');
      if (spans.length === 3) {
        spans[0].style.transform = open ? 'rotate(45deg) translate(5px, 5px)' : '';
        spans[1].style.opacity = open ? '0' : '';
        spans[2].style.transform = open ? 'rotate(-45deg) translate(5px, -5px)' : '';
      }
      if(open){prevOverflow=document.body.style.overflow;document.body.style.overflow='hidden';mobileMenu.scrollTop=0;var first=mobileMenu.querySelector('a,button');if(first)first.focus({preventScroll:true});}
      else{document.body.style.overflow=prevOverflow;if(returnFocus)menuBtn.focus({preventScroll:true});}
    }
    menuBtn.addEventListener('click', function(){setMenuState(!menuOpen,true);});
    mobileMenu.addEventListener('click',function(e){if(e.target.closest('a'))setMenuState(false,false);});
    document.addEventListener('keydown',function(e){
      if(!menuOpen)return;
      if(e.key==='Escape'){e.preventDefault();setMenuState(false,true);return;}
      if(e.key==='Tab'){
        var focusable=[menuBtn].concat(Array.from(mobileMenu.querySelectorAll('a[href],button:not([disabled])')).filter(function(el){return el.getClientRects().length;}));
        var first=focusable[0],last=focusable[focusable.length-1];
        if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
        else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
        else if(!focusable.includes(document.activeElement)){e.preventDefault();first.focus();}
      }
    });
    window.addEventListener('resize',function(){if(window.innerWidth>1190&&menuOpen)setMenuState(false,false);});
  }

  /* --- Bonito-Inspired Editorial Scroll Reveal --- */
  var revealNodes = document.querySelectorAll('.reveal');
  if (revealNodes.length) {
    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.05, rootMargin: '0px 0px 80px 0px' });

      revealNodes.forEach(function (el) {
        var rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight + 60) {
          el.classList.add('is-visible');
        } else {
          observer.observe(el);
        }
      });
      document.documentElement.classList.add('has-reveal');
    } else {
      revealNodes.forEach(function (el) { el.classList.add('is-visible'); });
    }
  }

  /* --- Bonito-Inspired Lookbook Carousel --- */
  var lookbookTrack = document.getElementById('lookbookTrack');
  if (lookbookTrack) {
    var slides = lookbookTrack.querySelectorAll('.lookbook-slide');
    var prevBtn = document.getElementById('lookbookPrev');
    var nextBtn = document.getElementById('lookbookNext');
    var counterEl = document.getElementById('lookbookCounter');
    var currentIndex = 0;

    function getVisibleCount() {
      if (window.innerWidth <= 768) return 1;
      if (window.innerWidth <= 1060) return 2;
      return 3;
    }

    function updateLookbook() {
      if (!slides.length) return;
      var visible = getVisibleCount();
      var maxIndex = Math.max(0, slides.length - visible);
      if (currentIndex > maxIndex) currentIndex = maxIndex;
      if (currentIndex < 0) currentIndex = 0;

      var slideWidth = slides[0].getBoundingClientRect().width;
      var styles = window.getComputedStyle(lookbookTrack);
      var gap = parseFloat(styles.columnGap || styles.gap) || 20;
      lookbookTrack.style.transform = 'translateX(-' + (currentIndex * (slideWidth + gap)) + 'px)';

      if (counterEl) {
        var shown = String(currentIndex + 1).padStart(2, '0');
        var total = String(maxIndex + 1).padStart(2, '0');
        counterEl.textContent = shown + ' / ' + total;
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        var maxIndex = Math.max(0, slides.length - getVisibleCount());
        currentIndex = currentIndex > 0 ? currentIndex - 1 : maxIndex;
        updateLookbook();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        var maxIndex = Math.max(0, slides.length - getVisibleCount());
        currentIndex = currentIndex < maxIndex ? currentIndex + 1 : 0;
        updateLookbook();
      });
    }

    window.addEventListener('resize', updateLookbook);

    var lookbookViewport = lookbookTrack.parentElement;
    if (lookbookViewport) {
      var touchStartX = 0;
      var touchStartY = 0;
      lookbookViewport.addEventListener('touchstart', function (e) {
        if (e.touches.length === 1) {
          touchStartX = e.touches[0].clientX;
          touchStartY = e.touches[0].clientY;
        }
      }, { passive: true });
      lookbookViewport.addEventListener('touchend', function (e) {
        if (!e.changedTouches.length) return;
        var dx = e.changedTouches[0].clientX - touchStartX;
        var dy = e.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
          var maxIndex = Math.max(0, slides.length - getVisibleCount());
          if (dx < 0) {
            currentIndex = currentIndex < maxIndex ? currentIndex + 1 : 0;
          } else {
            currentIndex = currentIndex > 0 ? currentIndex - 1 : maxIndex;
          }
          updateLookbook();
        }
      }, { passive: true });
    }

    updateLookbook();
  }

  /* --- Interactive Project Specification Configurator --- */
  var configurator = document.getElementById('specConfigurator');
  if (configurator) {
    var CATALOG = {
      kitchen: {
        label: 'Modular Kitchen',
        layouts: [
          { id: 'l-shaped', title: 'L Shaped Kitchen', desc: 'Counters along two walls, ideal for everyday cooking and efficient storage.' },
          { id: 'u-shaped', title: 'U Shaped Kitchen', desc: 'Counters on three sides for extra worktop and storage space.' },
          { id: 'peninsular', title: 'G Shaped Kitchen', desc: 'A U-shaped kitchen with an attached fourth counter for extra worktop or seating.' },
          { id: 'straight', title: 'In-Line Kitchen', desc: 'A compact single-wall arrangement for flats and smaller homes.' },
          { id: 'parallel', title: 'Parallel Kitchen', desc: 'Two facing counters that separate cooking, washing and preparation areas.' },
          { id: 'island', title: 'Island Kitchen', desc: 'An open kitchen with a separate centre counter for preparation or seating.' },
          { id: 'italian', title: 'Italian Kitchen', desc: 'Italian-inspired styling with clean lines, refined finishes and elegant details.' },
          { id: 'german', title: 'German Kitchen', desc: 'German-inspired styling focused on practical storage, clean lines and precise organisation.' }
        ],
        tiers: {
          basic: {
            core: 'HDF-HMR or prelaminated board',
            finish: 'Matte laminate or seamless membrane',
            hardware: 'Standard stainless hinges and channels',
            extras: 'Cutlery tray, bottle pull-out, plain shelves',
            timeline: '25 to 30 working days after design sign-off'
          },
          premium: {
            core: 'BWR-grade calibrated plywood',
            finish: 'Acrylic, membrane, or matte PU',
            hardware: 'Soft-close hinges and tandem box drawers',
            extras: 'Tall pantry, corner carousel, pull-out',
            timeline: '30 to 35 working days after design sign-off'
          },
          luxury: {
            core: 'Marine BWP plywood or imported core',
            finish: 'Fluted veneer, PU lacquer, or fluted glass',
            hardware: 'European soft-close systems (Blum or Hettich)',
            extras: 'Rolling shutter, wicker unit, LED strips',
            timeline: '35 to 45 working days after design sign-off'
          }
        }
      },
      wardrobe: {
        label: 'Custom Wardrobe',
        layouts: [
          { id: 'sliding', title: 'Sliding Door', desc: 'Track doors for tighter bedrooms' },
          { id: 'hinged', title: 'Hinged Door', desc: 'Doors that open outwards' },
          { id: 'walk-in', title: 'Walk-in Wardrobe', desc: 'Open shelves and storage' },
          { id: 'floor-to-ceiling', title: 'With Loft Unit', desc: 'Full-height bedroom storage' }
        ],
        tiers: {
          basic: {
            core: 'Prelaminated engineered board',
            finish: 'Solid or woodgrain laminate shutters',
            hardware: 'Standard hinges or aluminium sliding track',
            extras: 'Double hanging rods, adjustable shelves, 2 drawers',
            timeline: '20 to 25 working days after design sign-off'
          },
          premium: {
            core: 'BWR-grade plywood carcass',
            finish: 'Textured laminate, acrylic, or membrane',
            hardware: 'Soft-close dampers and heavy-duty sliding channels',
            extras: 'Pull-out trouser rack, velvet jewellery tray, mirror',
            timeline: '25 to 30 working days after design sign-off'
          },
          luxury: {
            core: 'Marine plywood or Italian panel system',
            finish: 'Tinted glass shutters, natural veneer, or PU',
            hardware: 'Concealed European soft-close track systems',
            extras: 'Motion-sensor internal LED strips and safe drawer',
            timeline: '30 to 40 working days after design sign-off'
          }
        }
      },
      'tv-panel': {
        label: 'TV Unit',
        layouts: [
          { id: 'wall-mounted', title: 'Wall-Mounted Panel', desc: 'Fluted or marble-clad backdrop' },
          { id: 'console', title: 'Console Unit', desc: 'Low storage cabinet with open bays' },
          { id: 'full-wall', title: 'Full Wall Unit', desc: 'Floor-to-ceiling display and cupboards' },
          { id: 'bedroom-unit', title: 'Compact Bedroom', desc: 'Slim floating unit with wire chase' }
        ],
        tiers: {
          basic: {
            core: 'Prelaminated particle or MDF board',
            finish: 'Matte laminate front panel',
            hardware: 'Standard hinges and concealed cable channel',
            extras: 'Set-top box niche and heavy-duty wall bracket',
            timeline: '15 to 20 working days after design sign-off'
          },
          premium: {
            core: 'BWR-grade plywood frame and shutters',
            finish: 'Fluted charcoal louvres or acrylic laminate',
            hardware: 'Soft-close drop-down flaps and push-to-open drawers',
            extras: 'Warm indirect LED strip behind panel and router bay',
            timeline: '20 to 25 working days after design sign-off'
          },
          luxury: {
            core: 'Marine plywood with stone or metal inlays',
            finish: 'Porcelain slab cladding, natural veneer, or glass',
            hardware: 'European push-latch runners and acoustic grilles',
            extras: 'Display vitrines, dimmable perimeter lighting',
            timeline: '25 to 35 working days after design sign-off'
          }
        }
      },
      vanities: {
        label: 'Bathroom Cabinets',
        layouts: [
          { id: 'wall-hung', title: 'Wall-Hung', desc: 'Floating cabinet for easy floor cleaning' },
          { id: 'freestanding', title: 'Freestanding', desc: 'Floor-standing vanity with deep drawers' },
          { id: 'counter-top', title: 'Counter-Top', desc: 'Quartz slab with vessel basin' },
          { id: 'double-sink', title: 'Double-Sink & Mirror', desc: 'Dual sink counter for master baths' }
        ],
        tiers: {
          basic: {
            core: 'BWP moisture-resistant board',
            finish: 'Waterproof laminate with PVC edge seal',
            hardware: 'Stainless steel rust-resistant hinges',
            extras: 'Cutout for standard under-counter or wall basin',
            timeline: '15 to 18 working days after design sign-off'
          },
          premium: {
            core: 'Marine-grade BWP plywood or HDHMR',
            finish: 'PU coating or high-gloss acrylic shutter',
            hardware: 'SS 304 soft-close channels around trap cutout',
            extras: 'Quartz counter, recessed mirror cabinet with shelf',
            timeline: '18 to 24 working days after design sign-off'
          },
          luxury: {
            core: 'Solid surface or marine plywood construction',
            finish: 'Fluted oak veneer sealed in PU or stone apron',
            hardware: 'Concealed European damp-proof drawer runners',
            extras: 'Anti-fog backlit mirror, dual basin plumbing plan',
            timeline: '24 to 30 working days after design sign-off'
          }
        }
      }
    };

    var state = {
      product: 'kitchen',
      layout: 'l-shaped',
      tier: 'premium'
    };

    var layoutContainer = document.getElementById('configLayouts');
    var productBtns = configurator.querySelectorAll('[data-config-product]');
    var tierBtns = configurator.querySelectorAll('[data-config-tier]');
    var applyBtn = document.getElementById('applyConfigBtn');

    function renderLayouts() {
      var prod = CATALOG[state.product];
      layoutContainer.innerHTML = '';
      prod.layouts.forEach(function (item, idx) {
        if (idx === 0 && !prod.layouts.some(function (l) { return l.id === state.layout; })) {
          state.layout = item.id;
        }
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'option-btn' + (item.id === state.layout ? ' is-active' : '');
        btn.innerHTML = '<strong>' + item.title + '</strong><span>' + item.desc + '</span>';
        btn.addEventListener('click', function () {
          state.layout = item.id;
          renderLayouts();
          renderSummary();
        });
        layoutContainer.appendChild(btn);
      });
    }

    function renderSummary() {
      var prod = CATALOG[state.product];
      var layoutObj = prod.layouts.find(function (l) { return l.id === state.layout; }) || prod.layouts[0];
      var tierTitle = state.tier.charAt(0).toUpperCase() + state.tier.slice(1);

      document.getElementById('summaryEyebrow').textContent = tierTitle;
      document.getElementById('summaryTitle').textContent = prod.label + ' (' + layoutObj.title + ')';
      document.getElementById('specCategory').textContent = prod.label;
      document.getElementById('specLayout').textContent = layoutObj.title;
      document.getElementById('specTier').textContent = tierTitle;
    }

    productBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.product = btn.getAttribute('data-config-product');
        state.layout = CATALOG[state.product].layouts[0].id;
        productBtns.forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        renderLayouts();
        renderSummary();
      });
    });

    tierBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.tier = btn.getAttribute('data-config-tier');
        tierBtns.forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        renderSummary();
      });
    });

    var openFullBtn = document.getElementById('openFullConfigBtn');
    if (openFullBtn) {
      openFullBtn.addEventListener('click', function () {
        var q = '?category=' + encodeURIComponent(state.product) +
          '&layout=' + encodeURIComponent(state.layout) +
          '&tier=' + encodeURIComponent(state.tier);
        window.location.href = 'configurator.html' + q;
      });
    }

    if (applyBtn) {
      applyBtn.addEventListener('click', function () {
        var serviceSelect = document.getElementById('service');
        var tierSelect = document.getElementById('tier');
        var notesField = document.getElementById('notes');
        var prod = CATALOG[state.product];
        var layoutObj = prod.layouts.find(function (l) { return l.id === state.layout; }) || prod.layouts[0];

        if (serviceSelect) serviceSelect.value = state.product;
        if (tierSelect) tierSelect.value = state.tier;
        if (notesField) {
          notesField.value = 'Interested in ' + prod.label + ' (' + layoutObj.title + '), ' + state.tier.toUpperCase() + ' package.';
        }

        var target = document.getElementById('consultation');
        if (target) {
          var top = target.getBoundingClientRect().top + window.scrollY - 90;
          window.scrollTo({ top: top, behavior: 'smooth' });
        }
      });
    }

    renderLayouts();
    renderSummary();
  }

  /* --- FAQ Accordion --- */
  document.querySelectorAll('.faq-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.faq-item');
      var isOpen = item.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(isOpen));
    });
  });

  /* --- WhatsApp-only quotations: local PDF, no email requests --- */
  var WHATSAPP_NUMBER='919599344577', PLAN_STORAGE_KEY='sl_project_plan_v1';
  var QUOTE_RATES={basic:[2000,2450],premium:[2350,2750],luxury:[2650,3050]};
  var QUOTE_CATEGORIES={kitchen:'Modular Kitchen',wardrobe:'Wardrobe','tv-panel':'TV Unit',vanities:'Bathroom Cabinets'};
  function savedRooms(){
    try{var list=JSON.parse(localStorage.getItem(PLAN_STORAGE_KEY)||'[]');return Array.isArray(list)?list.slice(0,4):[];}catch(e){return [];}
  }
  function tidy(v,n){return String(v==null?'':v).replace(/\s+/g,' ').trim().slice(0,n||160);}
  function money(n){return '₹'+Math.round(n).toLocaleString('en-IN');}
  function quoteRooms(){
    var seen={};
    return savedRooms().filter(function(p){return p&&Object.prototype.hasOwnProperty.call(QUOTE_CATEGORIES,p.categoryId)&&Object.prototype.hasOwnProperty.call(QUOTE_RATES,p.tierId)&&!seen[p.categoryId]&&(seen[p.categoryId]=true);}).map(function(p){
      var area=Number(p.estimate&&p.estimate.areaSqFt),rate=QUOTE_RATES[p.tierId],e=null;
      if(Number.isFinite(area)&&area>0&&area<=100000)e={area:area,low:Math.round(area*rate[0]),high:Math.round(area*rate[1]),rate:rate,basis:p.estimate.basis==='room area suggestion'?'Room area suggestion — confirm furniture area':'Customer-entered furniture area'};
      return {name:QUOTE_CATEGORIES[p.categoryId],layout:tidy(p.layoutName,100),size:tidy(p.sizeLabel,140),tier:p.tierId[0].toUpperCase()+p.tierId.slice(1),estimate:e};
    });
  }
  function getSavedPlanText(){
    return quoteRooms().map(function(p,i){var e=p.estimate;return (i+1)+'. '+p.name+' | '+p.layout+' | '+p.size+' | '+p.tier+(e?' | '+e.area.toLocaleString('en-IN',{maximumFractionDigits:4})+' sq. ft. | '+money(e.low)+' – '+money(e.high):' | Measurement pending');}).join('\n');
  }
  function buildWhatsAppUrl(payload){
    var lines=['Hello Space & Ladder, I would like to discuss my estimated quotation.'];
    [['refId','Reference'],['name','Name'],['phone','Mobile'],['city','City'],['category','Category'],['tier','Package'],['notes','Notes']].forEach(function(k){if(payload[k[0]])lines.push(k[1]+': '+tidy(payload[k[0]],180));});
    if(payload.configuredRooms)lines.push('', 'Selected rooms:', payload.configuredRooms);
    return 'https://wa.me/'+WHATSAPP_NUMBER+'?text='+encodeURIComponent(lines.join('\n'));
  }
  // Encode canvas pages as an actual PDF with JPEG image streams. No network or PDF library required.
  function packPdf(pages){
    var chunks=[],offsets=[0],len=0,enc=new TextEncoder();
    function add(x){var b=typeof x==='string'?enc.encode(x):x;chunks.push(b);len+=b.length;}
    function obj(n,body){offsets[n]=len;add(n+' 0 obj\n');add(body);add('\nendobj\n');}
    function stream(n,dict,bytes){offsets[n]=len;add(n+' 0 obj\n<< '+dict+' /Length '+bytes.length+' >>\nstream\n');add(bytes);add('\nendstream\nendobj\n');}
    add('%PDF-1.4\n');
    obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
    obj(2,'<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map(function(_,i){return (3+i*3)+' 0 R';}).join(' ')+'] >>');
    pages.forEach(function(page,i){
      var n=3+i*3;
      obj(n,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im0 '+(n+1)+' 0 R >> >> /Contents '+(n+2)+' 0 R >>');
      stream(n+1,'/Type /XObject /Subtype /Image /Width '+page.w+' /Height '+page.h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode',page.bytes);
      stream(n+2,'',enc.encode('q 595 0 0 842 0 0 cm /Im0 Do Q'));
    });
    var xref=len,count=3+pages.length*3;
    add('xref\n0 '+count+'\n0000000000 65535 f \n');
    for(var i=1;i<count;i++)add(String(offsets[i]).padStart(10,'0')+' 00000 n \n');
    add('trailer\n<< /Size '+count+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
    return new Blob(chunks,{type:'application/pdf'});
  }
  function makeQuotation(payload,rooms){
    var pages=[],canvas,ctx,y,pageNo=0,ref=payload.refId;
    function font(size,bold){ctx.font=(bold?'600 ':'400 ')+size+'px Arial, sans-serif';}
    function line(text,size,bold,color,x,at){font(size,bold);ctx.fillStyle=color;ctx.fillText(text,x,at);}
    function wrap(text,size,bold,max){
      font(size,bold);var out=[],current='';
      tidy(text,500).split(' ').forEach(function(word){
        if(current&&ctx.measureText(current+' '+word).width>max){out.push(current);current='';}
        while(ctx.measureText(word).width>max){var j=1;while(j<word.length&&ctx.measureText(word.slice(0,j+1)).width<=max)j++;out.push(word.slice(0,j));word=word.slice(j);}
        current+=(current?' ':'')+word;
      });if(current)out.push(current);return out;
    }
    function paragraph(text,size,bold,color,x,max,leading){
      wrap(text,size,bold,max).forEach(function(t){line(t,size,bold,color,x,y);y+=leading;});
    }
    function finishPage(){
      line('Space & Ladder  |  WhatsApp +91 95993 44577',10,false,'#6f6255',38,806);
      line('Page '+pageNo,10,false,'#6f6255',515,806);
      var b=atob(canvas.toDataURL('image/jpeg',.91).split(',')[1]),bytes=new Uint8Array(b.length);
      for(var i=0;i<b.length;i++)bytes[i]=b.charCodeAt(i);
      pages.push({w:canvas.width,h:canvas.height,bytes:bytes});
    }
    function newPage(){
      if(canvas)finishPage();canvas=document.createElement('canvas');canvas.width=1190;canvas.height=1684;ctx=canvas.getContext('2d');if(!ctx)throw Error('PDF rendering unavailable');ctx.scale(2,2);ctx.fillStyle='#fff';ctx.fillRect(0,0,595,842);ctx.fillStyle='#292620';ctx.fillRect(0,0,595,99);line('SPACE & LADDER',24,true,'#f7f2e9',38,42);line('ESTIMATED QUOTATION',12,true,'#dfc5a6',38,67);pageNo++;y=125;
    }
    function ensure(h){if(y+h>775)newPage();}
    newPage();
    paragraph(ref+'  |  '+new Date().toLocaleDateString('en-IN'),12,true,'#805b43',38,519,18);
    paragraph('Prepared for: '+tidy(payload.name,100),13,true,'#292620',38,519,18);
    paragraph('Mobile: '+tidy(payload.phone,35)+(payload.city?'  |  City: '+tidy(payload.city,100):''),11,false,'#574e44',38,519,16);
    y+=12;
    var totalLow=0,totalHigh=0,priced=0;
    if(!rooms.length){paragraph('Consultation: '+tidy(payload.category||'Design consultation',100)+' | '+tidy(payload.tier||'Package to be confirmed',40),12,true,'#292620',38,519,17);paragraph('Measurement pending — pricing will be confirmed after furniture area is known.',11,false,'#574e44',38,519,16);y+=12;}
    rooms.forEach(function(p,i){
      var e=p.estimate,info=p.layout+' | '+p.size+' | '+p.tier;
      var details=e?e.area.toLocaleString('en-IN',{maximumFractionDigits:4})+' sq. ft. × '+money(e.rate[0])+' – '+money(e.rate[1])+' per sq. ft.':'Furniture area pending';
      var basis=e?e.basis:'';
      var h=64+wrap(info,11,false,487).length*16+wrap(details,11,false,487).length*16+(basis?wrap(basis,10,false,487).length*14:0);
      ensure(h+12);ctx.fillStyle='#f5f1e9';ctx.fillRect(38,y-15,519,h);
      paragraph(String(i+1).padStart(2,'0')+'  '+p.name,14,true,'#292620',54,487,21);
      paragraph(info,11,false,'#574e44',54,487,16);
      paragraph(details,11,false,'#574e44',54,487,16);
      if(basis)paragraph(basis,10,false,'#805b43',54,487,14);
      paragraph(e?money(e.low)+' – '+money(e.high):'Measurement pending',15,true,'#292620',54,487,22);
      if(e){totalLow+=e.low;totalHigh+=e.high;priced++;}
      y+=22;
    });
    if(priced){ensure(65);paragraph(priced===rooms.length?'Total estimated range':'Subtotal for priced rooms only',12,true,'#805b43',38,519,18);paragraph(money(totalLow)+' – '+money(totalHigh),20,true,'#292620',38,519,28);}
    if(payload.notes){ensure(70);paragraph('Project notes: '+tidy(payload.notes,180),11,false,'#574e44',38,519,16);y+=10;}
    ensure(95);paragraph('This is a preliminary planning estimate, not a binding quotation. Final furniture measurements, materials, fittings, installation charges and applicable taxes will be confirmed by our team.',10,false,'#574e44',38,519,15);
    finishPage();return packPdf(pages);
  }
  function showQuoteResult(container,result){
    if(!container)return;
    container.classList.add('form-feedback');
    container.classList.toggle('is-success',!!result.blob);
    container.classList.toggle('is-error',!result.blob);
    container.hidden=false;
    if(container.dataset.quoteUrl){URL.revokeObjectURL(container.dataset.quoteUrl);delete container.dataset.quoteUrl;}
    container.replaceChildren();
    var msg=document.createElement('p');
    msg.textContent=result.blob?'Your quotation PDF is ready. Download it and open our WhatsApp chat, then attach the PDF using the paperclip and press Send.':'Could not create the PDF on this device. You can still open WhatsApp to discuss your plan.';
    container.appendChild(msg);
    var chat=document.createElement('a');chat.href=result.waUrl||'https://wa.me/919599344577';chat.target='_blank';chat.rel='noopener noreferrer';chat.className='btn btn--accent btn--sm';chat.textContent='Open WhatsApp chat';chat.style.margin='8px 8px 8px 0';container.appendChild(chat);
    if(!result.blob)return;
    var fileName=String(result.reference||'Space-Ladder-Quotation').replace(/[^a-zA-Z0-9-]/g,'')+'.pdf',file=null;
    var link=document.createElement('a');link.className='btn btn--outline btn--sm';link.style.margin='8px 8px 8px 0';link.textContent='Download PDF separately';link.href=URL.createObjectURL(result.blob);container.dataset.quoteUrl=link.href;link.download=fileName;container.appendChild(link);
    // Primary action uses a real click-to-chat link, not the OS share sheet.
    // Download in the same trusted click; the link's default action opens the business chat.
    // Separate download and chat controls remain available if the browser blocks either action.
    chat.textContent='Download PDF & open WhatsApp';
    chat.addEventListener('click',function(){
      try{link.click();msg.textContent='PDF download requested. In the Space & Ladder WhatsApp chat (+91 95993 44577), attach '+fileName+' using the paperclip, then press Send. If the download did not start, use Download PDF separately.';}
      catch(e){msg.textContent='Use Download PDF separately, then attach it in the Space & Ladder WhatsApp chat.';}
    });
    var plainChat=document.createElement('a');plainChat.href=chat.href;plainChat.target='_blank';plainChat.rel='noopener noreferrer';plainChat.className='btn btn--outline btn--sm';plainChat.style.margin='8px 8px 8px 0';plainChat.textContent='Open chat only';container.appendChild(plainChat);
    try{file=new File([result.blob],fileName,{type:'application/pdf'});}catch(e){}
    if(file&&typeof navigator.share==='function'&&typeof navigator.canShare==='function'){
      var shareData={files:[file]};
      var canShareFile=false;try{canShareFile=navigator.canShare(shareData);}catch(e){}
      if(canShareFile){
        var share=document.createElement('button');share.type='button';share.className='btn btn--outline btn--sm';share.style.margin='8px 8px 8px 0';share.textContent='Share PDF using device';
        share.addEventListener('click',function(){
          function fallback(){msg.textContent='Device sharing is unavailable. Use Download PDF & open WhatsApp, then attach the downloaded PDF.';}
          try{Promise.resolve(navigator.share(shareData)).then(function(){msg.textContent='File handed to device sharing. Choose WhatsApp and the Space & Ladder chat, then confirm Send. If WhatsApp was not available, use Download PDF & open WhatsApp.';},function(e){if(!e||e.name!=='AbortError')fallback();});}catch(e){fallback();}
        });
        container.appendChild(share);
        var help=document.createElement('p');help.textContent='Device sharing is optional: choose WhatsApp and +91 95993 44577 if it appears in your share menu.';help.style.fontSize='.8rem';container.appendChild(help);
      }
    }
  }
  window.SpaceLadderLead={
    getSavedPlanText:getSavedPlanText,buildWhatsAppUrl:buildWhatsAppUrl,showQuoteResult:showQuoteResult,
    dispatch:function(payload){
      var p=Object.assign({},payload),rooms=quoteRooms();
      p.refId='SL-'+Date.now().toString(36).toUpperCase()+'-'+Math.random().toString(36).slice(2,6).toUpperCase();
      p.configuredRooms=getSavedPlanText();
      var result={waUrl:buildWhatsAppUrl(p),reference:p.refId,blob:null};
      try{result.blob=makeQuotation(p,rooms);}catch(e){}
      return result;
    }
  };
  document.querySelectorAll('.lead-form form').forEach(function(form){
    var feedback=form.querySelector('.form-feedback');
    form.addEventListener('submit',function(e){
      e.preventDefault();
      var name=form.querySelector('[name="name"]'),phone=form.querySelector('[name="phone"]');
      function value(k){var field=form.querySelector('[name="'+k+'"]');return field?field.value.trim():'';}
      if(value('name').length<2||value('phone').replace(/\D/g,'').length<10){
        if(feedback){feedback.className='form-feedback is-error';feedback.textContent='Enter your full name and valid mobile number.';}
        (value('name').length<2?name:phone).focus();return;
      }
      var result=window.SpaceLadderLead.dispatch({name:value('name'),phone:value('phone'),city:value('city'),category:value('service').replace(/-/g,' '),tier:value('tier'),notes:value('notes')});
      if(feedback){feedback.className='form-feedback is-success';showQuoteResult(feedback,result);}
    });
  });

  /* --- Smooth Scroll for Anchor Links --- */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;
      var target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        var top = target.getBoundingClientRect().top + window.scrollY - 88;
        window.scrollTo({ top: top, behavior: 'smooth' });
      }
    });
  });
})();
