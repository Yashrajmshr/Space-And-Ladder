/* ============================================
   Space & Ladder | Site Interactions
   ============================================ */

(function () {
  'use strict';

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

  /* --- Shared Lead Delivery Helper (Email + WhatsApp) --- */
  var LEAD_EMAIL_ENDPOINT = 'https://formsubmit.co/ajax/Spaceandladder@gmail.com';
  var WHATSAPP_NUMBER = '919599344577';
  var PLAN_STORAGE_KEY = 'sl_project_plan_v1';

  function getSavedPlanText() {
    try {
      var raw = localStorage.getItem(PLAN_STORAGE_KEY);
      var plan = raw ? JSON.parse(raw) : [];
      if (!plan || !plan.length) return '';
      return plan.map(function (p, i) {
        var addons = p.addons && p.addons.length ? ' | Add-ons: ' + p.addons.join(', ') : '';
        var e=p.estimate,estimate=e&&Number.isFinite(e.low)&&Number.isFinite(e.high)?' | Planning estimate: ₹'+e.low.toLocaleString('en-IN')+' – ₹'+e.high.toLocaleString('en-IN')+' ('+e.areaSqFt+' sq. ft.)':'';
        return (i + 1) + '. ' + p.categoryName + ' (' + p.layoutName + ', ' + p.sizeLabel + ', ' + p.tierLabel + ', ' + p.finishName + addons + estimate + ')';
      }).join('\n');
    } catch (e) {
      return '';
    }
  }

  function buildWhatsAppUrl(payload) {
    var lines = ['Hello Space & Ladder, new project inquiry:'];
    if (payload.refId) lines.push('Ref ID: ' + payload.refId);
    if (payload.name) lines.push('Name: ' + payload.name);
    if (payload.phone) lines.push('Phone: ' + payload.phone);
    if (payload.email) lines.push('Email: ' + payload.email);
    if (payload.city) lines.push('City: ' + payload.city);
    if (payload.category) lines.push('Category: ' + payload.category);
    if (payload.tier) lines.push('Finish Package: ' + payload.tier);
    if (payload.notes) lines.push('Notes: ' + payload.notes);
    if (payload.configuredRooms) {
      lines.push('');
      lines.push('Configured Rooms:');
      lines.push(payload.configuredRooms);
    }
    return 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(lines.join('\n'));
  }

  function sendLeadEmail(payload) {
    if (window.location.protocol === 'file:' || typeof fetch !== 'function') {
      return Promise.resolve({ skippedLocal: true });
    }
    var body = {
      _subject: payload.subject || 'New Space & Ladder Consultation Request',
      _template: 'table',
      name: payload.name || '-',
      phone: payload.phone || '-',
      email: payload.email || '-',
      city: payload.city || '-',
      category: payload.category || '-',
      finish_tier: payload.tier || '-',
      notes: payload.notes || '-',
      reference_id: payload.refId || '-',
      configured_rooms: payload.configuredRooms || 'None'
    };
    return fetch(LEAD_EMAIL_ENDPOINT, {
      method: 'POST',
      keepalive: true,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(body)
    }).then(function (res) {
      return res.json().catch(function () { return { ok: res.ok }; });
    }).catch(function () {
      return { ok: false };
    });
  }

  function savedRooms() {
    try { var list=JSON.parse(localStorage.getItem(PLAN_STORAGE_KEY)||'[]');return Array.isArray(list)?list.slice(0,4):[]; } catch(e){return [];}
  }
  function requestQuotation(payload) {
    var meta=document.querySelector('meta[name="quotation-api"]');
    var endpoint=meta&&meta.content?meta.content:'/api/quotation';
    if(window.location.protocol==='file:')return Promise.resolve({emailAccepted:false});
    var body={name:payload.name,phone:payload.phone,email:payload.email,city:payload.city,category:payload.category,tier:payload.tier,rooms:savedRooms()};
    return fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(body)})
      .then(function(res){if(!res.ok)throw Error('Quotation unavailable');return res.json();})
      .then(function(q){return q&&typeof q.pdf==='string'&&typeof q.reference==='string'?q:{emailAccepted:false};})
      .catch(function(){return {emailAccepted:false};});
  }
  function showQuoteResult(container,result) {
    if(!container)return;
    container.textContent='';
    var msg=document.createElement('p');
    msg.textContent=result.emailAccepted?'Quotation accepted for email delivery. Please check your inbox and spam folder.':result.pdf?'Email delivery is unavailable. You can download your quotation below.':'Automatic quotation email is currently unavailable. Please contact our team on WhatsApp.';
    container.appendChild(msg);
    if(result.pdf){
      var link=document.createElement('a');
      link.className='btn btn--outline btn--sm';link.style.marginTop='10px';link.textContent='Download quotation PDF';
      try{var bytes=Uint8Array.from(atob(result.pdf),function(c){return c.charCodeAt(0);});link.href=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));link.download=result.reference.replace(/[^a-zA-Z0-9-]/g,'')+'.pdf';container.appendChild(link);}catch(e){}
    }
  }
  window.SpaceLadderLead = {
    showQuoteResult:showQuoteResult,
    getSavedPlanText: getSavedPlanText,
    buildWhatsAppUrl: buildWhatsAppUrl,
    dispatch: function (payload, openWhatsAppTab) {
      var fullPayload = Object.assign({}, payload);
      if (!fullPayload.configuredRooms) {
        fullPayload.configuredRooms = getSavedPlanText();
      }
      var waUrl = buildWhatsAppUrl(fullPayload);
      var emailPromise = fullPayload.email ? requestQuotation(fullPayload).then(function(q){
        // Preserve the existing business enquiry if the quotation service or mail provider is unavailable.
        if(!q.emailAccepted)return sendLeadEmail(fullPayload).then(function(){return q;});
        return q;
      }) : sendLeadEmail(fullPayload).then(function(){return {emailAccepted:false};});
      if (openWhatsAppTab) {
        try {
          window.open(waUrl, '_blank', 'noopener,noreferrer');
        } catch (err) {}
      }
      return { waUrl: waUrl, emailPromise: emailPromise };
    }
  };

  /* --- Lead Form Validation & Dual Delivery (Email + WhatsApp) --- */
  document.querySelectorAll('.lead-form form').forEach(function (form) {
    var feedback = form.querySelector('.form-feedback');

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var nameInput = form.querySelector('[name="name"]');
      var phoneInput = form.querySelector('[name="phone"]');
      var emailInput = form.querySelector('[name="email"]');
      var cityInput = form.querySelector('[name="city"]');
      var serviceInput = form.querySelector('[name="service"]');
      var tierInput = form.querySelector('[name="tier"]');
      var notesInput = form.querySelector('[name="notes"]');

      var name = nameInput ? nameInput.value.trim() : '';
      var rawPhone = phoneInput ? phoneInput.value.replace(/\D/g, '') : '';
      var email=emailInput?emailInput.value.trim():'';
      var city = cityInput ? cityInput.value.trim() : '';
      var service = serviceInput ? serviceInput.value : '';
      var tier = tierInput ? tierInput.value : '';
      var notes = notesInput ? notesInput.value.trim() : '';

      if (feedback) {
        feedback.className = 'form-feedback';
        feedback.textContent = '';
      }

      if (name.length < 2) {
        if (feedback) {
          feedback.className = 'form-feedback is-error';
          feedback.textContent = 'Please enter your full name so our team knows who to ask for.';
        }
        if (nameInput) nameInput.focus();
        return;
      }

      if (rawPhone.length < 10) {
        if (feedback) {
          feedback.className = 'form-feedback is-error';
          feedback.textContent = 'Please enter a valid 10-digit mobile number.';
        }
        if (phoneInput) phoneInput.focus();
        return;
      }

      if(emailInput&&(!email||!emailInput.validity.valid)){
        if(feedback){feedback.className='form-feedback is-error';feedback.textContent='Enter a valid email address to receive your quotation.';}
        emailInput.focus();return;
      }
      var submitBtn = form.querySelector('button[type="submit"]');
      var originalBtnText = submitBtn ? submitBtn.textContent : 'Submit';
      if (submitBtn) {
        submitBtn.textContent = 'Sending Request...';
        submitBtn.disabled = true;
      }

      var result = window.SpaceLadderLead.dispatch({
        subject: 'Space & Ladder Inquiry from ' + name,
        name: name,
        phone: phoneInput.value.trim(),
        email: email,
        city: city,
        category: service ? service.replace('-', ' ') : '',
        tier: tier,
        notes: notes
      }, true);

      var summaryParts = [];
      if (service) summaryParts.push(service.replace('-', ' '));
      if (tier) summaryParts.push(tier + ' tier');
      if (city) summaryParts.push(city);

      if (feedback) {
        feedback.className = 'form-feedback is-success';
        feedback.innerHTML = '';
        var msgSpan = document.createElement('span');
        msgSpan.textContent = 'Thank you, ' + name + '. Your consultation details' +
          (summaryParts.length ? ' (' + summaryParts.join(', ') + ')' : '') +
          ' are ready. Open WhatsApp to send your enquiry; preparing your email quotation. ';
        feedback.appendChild(msgSpan);

        var waLink = document.createElement('a');
        waLink.href = result.waUrl;
        waLink.target = '_blank';
        waLink.rel = 'noopener noreferrer';
        waLink.textContent = 'Send on WhatsApp (+91 95993 44577)';
        waLink.style.cssText = 'display:inline-block;margin-top:6px;font-weight:700;text-decoration:underline;color:#1F472B;';
        feedback.appendChild(waLink);
      }

      var quoteStatus=document.createElement('div');quoteStatus.setAttribute('role','status');
      if(feedback)feedback.appendChild(quoteStatus);
      result.emailPromise.then(function(q){showQuoteResult(quoteStatus,q||{});if(q&&q.emailAccepted)form.reset();}).finally(function(){if(submitBtn){submitBtn.textContent=originalBtnText;submitBtn.disabled=false;}});
      /* Leave the form filled when delivery fails so the customer can retry. */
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
