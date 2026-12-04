/* ============================================
   Space & Ladder | Interactive Room Configurator & Client Login
   ============================================ */

(function () {
  'use strict';

  var STORAGE_KEY = 'sl_project_plan_v1';
  var USER_KEY = 'sl_client_session_v1';
  // User-supplied budget rates in INR per square foot, shared across categories.
  var ESTIMATE_RATES = {basic:[2000,2450],premium:[2350,2750],luxury:[2650,3050]};
  function money(n){return '₹'+Math.round(n).toLocaleString('en-IN');}
  function estimateRange(e){return e && Number.isFinite(e.low) && Number.isFinite(e.high) ? money(e.low)+' – '+money(e.high) : 'Enter furniture area';}
  var CUSTOM_SIZE = { id: 'custom', label: 'Custom', desc: 'Enter room length and width' };

  var FINISHES = [
    { id: 'warm-ivory', name: 'Warm Ivory Matte', hex: '#EFECE6' },
    { id: 'natural-oak', name: 'Natural Fluted Oak', hex: '#C7A27A' },
    { id: 'walnut-veneer', name: 'Dark Walnut', hex: '#63432D' },
    { id: 'charcoal-slate', name: 'Charcoal Slate', hex: '#343638' },
    { id: 'stone-look', name: 'Stone-inspired tone', hex: '#d9d1c4' },
    { id: 'glass-look', name: 'Smoked glass-inspired tone', hex: '#828780' }
  ];

  var CATEGORY_DATA = {
    kitchen: {
      id: 'kitchen',
      name: 'Modular Kitchen',
      short: 'Kitchen',
      page: 'kitchen.html',
      heroDesc: 'Pick your kitchen layout, wall size, and Basic, Premium, or Luxury finish package to create your kitchen plan.',
      layouts: [
        {
          id: 'l-shaped',
          name: 'L Shaped Kitchen',
          tag: '2 Walls',
          img: 'images/kitchen-lshape.jpg',
          desc: 'Counters along two walls, ideal for everyday cooking and efficient storage.'
        },
        {
          id: 'u-shaped',
          name: 'U Shaped Kitchen',
          tag: '3 Walls',
          img: 'images/kitchen-ushape.jpg',
          desc: 'Counters on three sides for extra worktop and storage space.'
        },
        {
          id: 'peninsular',
          name: 'G Shaped Kitchen',
          tag: 'Attached Counter',
          img: 'images/kitchen-gshape.svg',
          desc: 'A U-shaped kitchen with an attached fourth counter for extra worktop or seating.'
        },
        {
          id: 'straight',
          name: 'In-Line Kitchen',
          tag: 'Single Wall',
          img: 'images/kitchen-straight.jpg',
          desc: 'A compact single-wall arrangement for flats and smaller homes.'
        },
        {
          id: 'parallel',
          name: 'Parallel Kitchen',
          tag: 'Two Counters',
          img: 'images/kitchen-parallel.jpg',
          desc: 'Two facing counters that separate cooking, washing and preparation areas.'
        },
        {
          id: 'island',
          name: 'Island Kitchen',
          tag: 'Centre Island',
          img: 'images/kitchen-island.jpg',
          desc: 'An open kitchen with a separate centre counter for preparation or seating.'
        },
        {
          id: 'italian',
          name: 'Italian Kitchen',
          tag: 'Design Style',
          img: 'images/kitchen-card.jpg',
          desc: 'Italian-inspired styling with clean lines, refined finishes and elegant details.'
        },
        {
          id: 'german',
          name: 'German Kitchen',
          tag: 'Design Style',
          img: 'images/kitchen-straight.jpg',
          desc: 'German-inspired styling focused on practical storage, clean lines and precise organisation.'
        }
      ],
      sizes: [
        { id: 'compact', label: 'Compact (Up to 8 x 6 ft)', desc: 'Ideal for 1BHK / 2BHK flats' },
        { id: 'standard', label: 'Standard (10 x 8 ft)', desc: 'Typical 3BHK apartment kitchen' },
        { id: 'spacious', label: 'Large (12 x 10 ft+)', desc: 'Full pantry or island layout' }
      ],
      tiers: {
        basic: {
          title: 'Basic Kitchen',
          badge: 'Value',
          desc: 'HDF-HMR or prelaminated engineered board with matte laminate or membrane shutters.',
          core: 'HDF-HMR or prelaminated board',
          shutter: 'Matte laminate or seamless membrane',
          hardware: 'Standard SS hinges and telescopic channels',
          edge: '1mm PVC edge banding',
          lead: '25 to 30 working days'
        },
        premium: {
          title: 'Premium Kitchen',
          badge: 'Popular',
          desc: 'Calibrated BWR plywood core with soft-close tandem drawers and acrylic, membrane, or matte PU shutters.',
          core: 'Calibrated BWR plywood (BWP at sink)',
          shutter: 'Acrylic, membrane, or matte PU',
          hardware: 'Soft-close hinges and tandem boxes',
          edge: '2mm PUR moisture-sealed banding',
          lead: '30 to 35 working days'
        },
        luxury: {
          title: 'Luxury Kitchen',
          badge: 'Flagship',
          desc: 'Marine BWP plywood paired with veneer, fluted glass, quartz/stone inlays, and European hardware.',
          core: 'Marine BWP plywood or imported core',
          shutter: 'Natural veneer, PU lacquer, fluted glass',
          hardware: 'European soft-close (Blum / Hettich)',
          edge: 'Zero-joint laser edge banding',
          lead: '35 to 45 working days'
        }
      },
      addons: [
        { id: 'tall-pantry', name: 'Tall pull-out grocery cabinet', desc: 'Full-height storage for dry groceries' },
        { id: 'corner-carousel', name: 'Rotating corner storage rack', desc: 'Pull-out racks for hard-to-reach corners' },
        { id: 'rolling-shutter', name: 'Appliance Rolling Shutter', desc: 'Roll-up cabinet for toaster and mixer' },
        { id: 'wicker-basket', name: 'Vegetable baskets & thali rack', desc: 'Breathable vegetable trays and deep plate rack' },
        { id: 'built-in-oven', name: 'Hob, Chimney & Oven Housing', desc: 'Integrated cutout and tall appliance tower' },
        { id: 'under-led', name: 'LED lights below cabinets', desc: 'Warm recessed strip lighting' }
      ]
    },

    wardrobe: {
      id: 'wardrobe',
      name: 'Custom Wardrobe',
      short: 'Wardrobe',
      page: 'wardrobe.html',
      heroDesc: 'Choose sliding, hinged, or walk-in doors, configure bedroom width, and pick Basic, Premium, or Luxury internals.',
      layouts: [
        {
          id: 'sliding',
          name: 'Sliding Door',
          tag: 'Track System',
          img: 'images/wardrobe-sliding.jpg',
          desc: 'Side-gliding floor-to-ceiling doors saving bedside walking clearance.'
        },
        {
          id: 'hinged',
          name: 'Hinged Door',
          tag: 'Swing Shutters',
          img: 'images/wardrobe-hinged.jpg',
          desc: 'Traditional full-access doors with optional overhead loft storage.'
        },
        {
          id: 'walk-in',
          name: 'Walk-in Wardrobe',
          tag: 'Dressing Room',
          img: 'images/wardrobe-walkin.jpg',
          desc: 'Open shelving racks, double hanging bays, and integrated vertical lighting.'
        },
        {
          id: 'glass-loft',
          name: 'Showcase + Loft',
          tag: 'Full Height',
          img: 'images/wardrobe-card.jpg',
          desc: 'Combined closed hanging bays, glass display section, and ceiling loft.'
        }
      ],
      sizes: [
        { id: '2-door', label: 'Compact (5 to 6 ft wide)', desc: 'Single or guest bedroom' },
        { id: '3-door', label: 'Standard (7 to 8 ft wide)', desc: 'Master bedroom wall fit' },
        { id: '4-door', label: 'Full Wall (9 to 12 ft+)', desc: 'Dressing room or walk-in' }
      ],
      tiers: {
        basic: {
          title: 'Basic Wardrobe',
          badge: 'Value',
          desc: 'HDF-HMR or prelaminated engineered board with matte laminate or membrane doors and 2 drawers.',
          core: 'HDF-HMR or engineered board',
          shutter: 'Matte laminate or seamless membrane',
          hardware: 'Standard SS hinges or aluminium track',
          edge: '1mm PVC edge banding',
          lead: '20 to 25 working days'
        },
        premium: {
          title: 'Premium Wardrobe',
          badge: 'Popular',
          desc: 'BWR plywood strength with soft-close hinges, damped sliding channels, membrane or acrylic doors.',
          core: 'Calibrated BWR-grade plywood',
          shutter: 'Acrylic, membrane, or matte PU finish',
          hardware: 'Soft-close hinges and damped tracks',
          edge: '2mm PUR sealed edges',
          lead: '25 to 30 working days'
        },
        luxury: {
          title: 'Luxury Wardrobe',
          badge: 'Flagship',
          desc: 'Tinted glass shutters, natural veneer, sensor-activated vertical LEDs, and European tracks.',
          core: 'Marine plywood or Italian panel system',
          shutter: 'Tinted glass, natural veneer, or lacquer',
          hardware: 'Concealed European soft-close tracks',
          edge: 'Zero-joint laser edge banding',
          lead: '30 to 40 working days'
        }
      },
      addons: [
        { id: 'loft-unit', name: 'Overhead Loft Storage Unit', desc: 'Full-width ceiling loft with matching shutters' },
        { id: 'trouser-rack', name: 'Pull-Out Trouser Rack', desc: 'Cushioned glide frame for formal wear' },
        { id: 'jewellery-tray', name: 'Velvet Organiser Drawer', desc: 'Partitioned tray for watches and jewellery' },
        { id: 'inner-mirror', name: 'Pull-Out Dressing Mirror', desc: 'Hidden slide-out full mirror panel' },
        { id: 'sensor-led', name: 'Sensor Internal LED Strips', desc: 'Auto-on vertical wardrobe illumination' }
      ]
    },

    'tv-panel': {
      id: 'tv-panel',
      name: 'TV Unit',
      short: 'TV Unit',
      page: 'tv-panel.html',
      heroDesc: 'Select a floating panel, console unit, or full entertainment wall, then configure wall width and finish grade.',
      layouts: [
        {
          id: 'wall-mounted',
          name: 'Wall-Mounted Panel',
          tag: 'Floating',
          img: 'images/tv-card.jpg',
          desc: 'Fluted wood and marble-look panel with concealed wiring and floating drawers.'
        },
        {
          id: 'console',
          name: 'Console Unit',
          tag: 'Low Cabinet',
          img: 'images/tv-console.jpg',
          desc: 'Clean floor-standing console for soundbars, routers, and closed storage.'
        },
        {
          id: 'full-wall',
          name: 'Full Wall Unit',
          tag: 'Floor to Ceiling',
          img: 'images/tv-fullwall.jpg',
          desc: 'Tall storage towers with overhead cupboards and recessed screen bay.'
        },
        {
          id: 'display-panel',
          name: 'Backlit Display Panel',
          tag: 'Open Shelves',
          img: 'images/tv-showcase.jpg',
          desc: 'Illuminated display ledges paired with low concealed drawer bays.'
        }
      ],
      sizes: [
        { id: 'compact-tv', label: 'Compact (5 to 6 ft wall)', desc: 'Fits 43 to 55-inch TVs' },
        { id: 'living-tv', label: 'Living Room (7 to 9 ft)', desc: 'Fits 55 to 65-inch TVs' },
        { id: 'feature-tv', label: 'Feature Wall (10 ft+)', desc: 'Fits 75 to 85-inch screens' }
      ],
      tiers: {
        basic: {
          title: 'Basic TV Unit',
          badge: 'Value',
          desc: 'Prelaminated board backdrop with concealed rear wire chase and set-top console.',
          core: 'Prelaminated particle or MDF board',
          shutter: 'Matte laminate front panel',
          hardware: 'Standard hinges and wire routing bay',
          edge: '1mm PVC edge banding',
          lead: '15 to 20 working days'
        },
        premium: {
          title: 'Premium TV Unit',
          badge: 'Popular',
          desc: 'BWR plywood frame with charcoal fluted louvres, soft-close flaps, and backlit LED wash.',
          core: 'BWR-grade plywood frame and shutters',
          shutter: 'Fluted louvres or acrylic laminate',
          hardware: 'Soft-close flaps and push-to-open drawers',
          edge: '2mm PUR sealed edges',
          lead: '20 to 25 working days'
        },
        luxury: {
          title: 'Luxury TV Unit',
          badge: 'Flagship',
          desc: 'Porcelain marble slab cladding, natural veneer, glass display vitrines, and dimmable LEDs.',
          core: 'Marine plywood with stone/brass inlays',
          shutter: 'Porcelain slab, veneer, or PU lacquer',
          hardware: 'European push-latch runners and acoustic grilles',
          edge: 'Zero-joint laser edge banding',
          lead: '25 to 35 working days'
        }
      },
      addons: [
        { id: 'backlit-led', name: 'Warm Indirect Backlight', desc: 'Concealed LED driver behind TV unit' },
        { id: 'fluted-slats', name: 'Grooved wooden panels', desc: 'Vertical decorative wooden strips' },
        { id: 'router-vent', name: 'Ventilated TV equipment cabinet', desc: 'Perforated hatch for router and console' },
        { id: 'glass-vitrine', name: 'Side glass display cabinet', desc: 'Fluted glass cabinet with shelf spots' }
      ]
    },

    vanities: {
      id: 'vanities',
      name: 'Bathroom Cabinets',
      short: 'Bathroom Cabinets',
      page: 'vanities.html',
      heroDesc: 'Configure wall-hung, freestanding, counter-top, or double-sink bathroom vanities built exclusively with water-resistant boards.',
      layouts: [
        {
          id: 'wall-hung',
          name: 'Wall-mounted bathroom cabinet',
          tag: 'Floating',
          img: 'images/vanity-card.jpg',
          desc: 'Mounted clear of the floor on heavy brackets so washrooms stay dry underneath.'
        },
        {
          id: 'freestanding',
          name: 'Floor-standing bathroom cabinet',
          tag: 'Floor Standing',
          img: 'images/vanity-freestanding.jpg',
          desc: 'Furniture-style vanity on tapered legs with deep drawers for heavier storage.'
        },
        {
          id: 'counter-top',
          name: 'Countertop bathroom cabinet',
          tag: 'Vessel Basin',
          img: 'images/vanity-countertop.jpg',
          desc: 'Quartz counter surface supporting an above-counter basin and deep drawers.'
        },
        {
          id: 'double-sink',
          name: 'Double-Sink & Mirror',
          tag: 'His & Hers',
          img: 'images/vanity-fullunit.jpg',
          desc: 'Wide dual-basin master bathroom counter paired with framed mirror storage.'
        }
      ],
      sizes: [
        { id: 'powder', label: 'Small bathroom (24 to 30 in)', desc: 'Single compact basin unit' },
        { id: 'single-bath', label: 'Standard Bath (36 to 42 in)', desc: 'Daily washroom with drawers' },
        { id: 'master-double', label: 'Large bathroom (48 to 60 in+)', desc: 'Wide or double-basin counter' }
      ],
      tiers: {
        basic: {
          title: 'Basic Bathroom Cabinet',
          badge: 'Value',
          desc: 'HDF-HMR / BWP moisture-resistant board with waterproof laminate or membrane shutters.',
          core: 'HDF-HMR or BWP moisture-resistant board',
          shutter: 'Waterproof laminate or sealed membrane',
          hardware: 'Stainless steel rust-resistant hinges',
          edge: 'Sealed moisture-barrier edges',
          lead: '15 to 18 working days'
        },
        premium: {
          title: 'Premium Bathroom Cabinet',
          badge: 'Popular',
          desc: 'Marine BWP plywood core, quartz top, U-cut bottle trap drawer, and mirror cabinet.',
          core: 'Marine-grade BWP plywood or HDHMR',
          shutter: 'Waterproof PU or high-gloss acrylic',
          hardware: 'SS 304 soft-close drawer channels',
          edge: '2mm PUR waterproof edge seal',
          lead: '18 to 24 working days'
        },
        luxury: {
          title: 'Luxury Bathroom Cabinet',
          badge: 'Flagship',
          desc: 'Solid surface or PU-sealed fluted oak with anti-fog backlit mirror and European runners.',
          core: 'Solid surface or marine BWP plywood',
          shutter: 'PU-sealed fluted oak or stone apron',
          hardware: 'European damp-proof concealed runners',
          edge: 'Silicone-sealed zero-joint finish',
          lead: '24 to 30 working days'
        }
      },
      addons: [
        { id: 'quartz-counter', name: 'Quartz Stone Countertop', desc: 'Stain-resistant engineered stone slab' },
        { id: 'mirror-cabinet', name: 'Recessed Mirror Cabinet', desc: 'Hidden shelf behind bathroom mirror' },
        { id: 'backlit-mirror', name: 'Anti-Fog Backlit Mirror', desc: 'LED perimeter mirror with touch switch' },
        { id: 'u-cut-drawer', name: 'Drawer with space for drain pipe', desc: 'Drawer shaped to fit around the basin pipe' }
      ]
    }
  };

  function loadPlan() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function savePlan(plan) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(plan));
    } catch (e) {}
  }

  function loadSession() {
    try {
      var raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function saveSession(user) {
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
      window.dispatchEvent(new Event('sl-session-change'));
    } catch (e) {}
  }

  /* ============================================
     1. INTERACTIVE CONFIGURATOR APP
     ============================================ */
  var app = document.getElementById('roomConfiguratorApp');
  if (app) {
    var params = new URLSearchParams(window.location.search);
    var defaultCat = app.getAttribute('data-default-category') || 'kitchen';
    var activeCat = CATEGORY_DATA[params.get('category')] ? params.get('category') : defaultCat;

    var cat = CATEGORY_DATA[activeCat];
    var state = {
      category: activeCat,
      layout: (params.get('layout') && cat.layouts.some(function (l) { return l.id === params.get('layout'); }))
        ? params.get('layout')
        : cat.layouts[0].id,
      size: cat.sizes[1] ? cat.sizes[1].id : cat.sizes[0].id,
      dimensions: {},
      estimateArea: null,
      tier: (params.get('tier') && cat.tiers[params.get('tier')]) ? params.get('tier') : 'premium',
      finish: FINISHES.some(function(f){return f.id===params.get('finish');}) ? params.get('finish') : FINISHES[0].id,
      addons: []
    };

    function getCustomDimensions() {
      var lengths = ['length', 'width'].map(function (axis) {
        var feet = state.dimensions[axis + '-ft'] || '';
        var inches = state.dimensions[axis + '-in'] || '';
        if (!/^\d*$/.test(feet) || !/^\d*$/.test(inches) || Number(inches) > 11) return 0;
        var total = Number(feet) * 12 + Number(inches);
        return Number.isSafeInteger(total) ? total : 0;
      });
      if (!lengths[0] || !lengths[1]) return null;
      return {
        lengthInches: lengths[0],
        widthInches: lengths[1],
        areaSqFt: lengths[0] * lengths[1] / 144
      };
    }

    function customSizeLabel(dimensions) {
      if (!dimensions) return 'Custom (enter dimensions)';
      function formatLength(inches) {
        return Math.floor(inches / 12) + ' ft ' + (inches % 12) + ' in';
      }
      var area = dimensions.areaSqFt.toLocaleString('en-IN', { maximumFractionDigits: 2 });
      return 'Custom (' + formatLength(dimensions.lengthInches) + ' × ' +
        formatLength(dimensions.widthInches) + ' · ' + area + ' sq ft)';
    }

    function renderDimensionFields() {
      return '<p id="customDimensionHelp">Enter whole feet and 0–11 inches. Each dimension must be greater than zero.</p>' +
        '<div class="form-row">' + ['Length', 'Width'].map(function (axis) {
          return '<fieldset class="custom-size__axis"><legend>' + axis + '</legend><div class="form-row">' +
            ['ft', 'in'].map(function (unit) {
              var key = axis.toLowerCase() + '-' + unit;
              var value = state.dimensions[key] || '';
              return '<div class="form-group"><label for="custom-' + key + '">' +
                (unit === 'ft' ? 'Feet' : 'Inches') + '</label>' +
                '<input type="number" id="custom-' + key + '" data-dimension="' + key +
                '" min="0" step="1" inputmode="numeric" aria-describedby="customDimensionHelp customDimensionError"' +
                (unit === 'in' ? ' max="11"' : '') + ' value="' +
                (value && Number.isFinite(Number(value)) ? value : '') + '"></div>';
            }).join('') + '</div></fieldset>';
        }).join('') + '</div><p id="customDimensionError" class="custom-size__error" role="alert"></p>';
    }

    // Room floor area is only a suggested planning figure, never a verified furniture measurement.
    function suggestedArea() {
      if(state.size===CUSTOM_SIZE.id){var d=getCustomDimensions();return d?d.areaSqFt:null;}
      if(state.category==='kitchen')return {compact:48,standard:80,spacious:120}[state.size]||null;
      return null;
    }
    function getEstimate() {
      var raw=state.estimateArea===null?suggestedArea():state.estimateArea;
      var area=raw===null||String(raw).trim()===''?null:Number(raw);
      if(!Number.isFinite(area)||area<=0||area>100000)return null;
      var rate=ESTIMATE_RATES[state.tier];
      return {areaSqFt:area,rateLow:rate[0],rateHigh:rate[1],low:Math.round(area*rate[0]),high:Math.round(area*rate[1]),basis:state.estimateArea===null?'room area suggestion':'customer-entered furniture area',currency:'INR'};
    }
    function estimateAreaValue(){
      var a=state.estimateArea===null?suggestedArea():state.estimateArea;
      return a!==null&&a!==''&&Number.isFinite(Number(a))?String(Math.round(Number(a)*10000)/10000):'';
    }
    function updateEstimate(){
      var e=getEstimate(),rate=ESTIMATE_RATES[state.tier];
      app.querySelector('#estimateRate').textContent=money(rate[0])+' – '+money(rate[1])+' / sq. ft.';
      app.querySelector('#estimateTotal').textContent=estimateRange(e);
      app.querySelector('#estimateSide').textContent=e?estimateRange(e):'Area needed';
      app.querySelector('#estimateAreaUsed').textContent=e?e.areaSqFt.toLocaleString('en-IN',{maximumFractionDigits:4})+' sq. ft. × selected package rate':'Enter a positive furniture area to calculate your budget.';
      app.querySelector('#estimateBasis').textContent=state.estimateArea===null&&suggestedArea()!==null?'Pre-filled from your room size for planning only. Edit to enter the actual furniture area.':'Enter the total furniture area to be charged, not the full room floor area.';
    }
    function getSelectionRecord() {
      var c = CATEGORY_DATA[state.category];
      var l = c.layouts.find(function (x) { return x.id === state.layout; }) || c.layouts[0];
      var s = c.sizes.find(function (x) { return x.id === state.size; }) || c.sizes[0];
      var dimensions = state.size === CUSTOM_SIZE.id ? getCustomDimensions() : null;
      var f = FINISHES.find(function (x) { return x.id === state.finish; }) || FINISHES[0];
      var addonNames = c.addons.filter(function (a) {
        return state.addons.indexOf(a.id) !== -1;
      }).map(function (a) { return a.name; });

      var record = {
        uid: state.category + '-' + Date.now(),
        categoryId: c.id,
        categoryName: c.name,
        layoutName: l.name,
        sizeLabel: state.size === CUSTOM_SIZE.id ? customSizeLabel(dimensions) : s.label,
        tierId: state.tier,
        tierLabel: state.tier.charAt(0).toUpperCase() + state.tier.slice(1),
        finishName: f.name,
        addons: addonNames
      };
      if (dimensions) record.customDimensions = dimensions;
      record.finishName = 'To be finalised';
      record.addons = [];
      var estimate=getEstimate(); if(estimate) record.estimate=estimate;
      return record;
    }

    function saveCurrentSelection() {
      if (state.size === CUSTOM_SIZE.id && !getCustomDimensions()) {
        app.querySelector('#customDimensionError').textContent =
          'Enter a valid length and width before saving.';
        var inputs = app.querySelectorAll('[data-dimension]');
        var invalidInput = Array.from(inputs).find(function (input) { return !input.validity.valid; });
        (invalidInput || inputs[0]).focus();
        return false;
      }
      savePlan(upsertActiveCategory(loadPlan(), getSelectionRecord()));
      return true;
    }

    function upsertActiveCategory(plan, record) {
      var idx = plan.findIndex(function (item) { return item.categoryId === record.categoryId; });
      if (idx !== -1) {
        plan[idx] = record;
      } else {
        plan.push(record);
      }
      return plan;
    }

    function renderConfigurator() {
      var c = CATEGORY_DATA[state.category];
      var plan = loadPlan();
      var configuredIds = plan.map(function (p) { return p.categoryId; });

      var tabsHtml = ['kitchen', 'wardrobe', 'tv-panel', 'vanities'].map(function (cid, index) {
        var item = CATEGORY_DATA[cid];
        var isActive = cid === state.category;
        var isDone = configuredIds.indexOf(cid) !== -1;
        return '<button type="button" class="config-tab' + (isActive ? ' is-active' : '') + (isDone ? ' is-configured' : '') + '" data-switch-cat="' + cid + '">' +
          '<div><span class="config-tab__step">0' + (index + 1) + '</span><strong>' + item.short + '</strong><span>' + (isDone ? 'Configured' : 'Configure') + '</span></div>' +
          (isDone ? '<span class="config-tab__check">Added</span>' : '') +
        '</button>';
      }).join('') +
      '<a href="login.html" class="config-tab" id="tabToLogin">' +
        '<div><span class="config-tab__step">05</span><strong>Client Login</strong><span>Save &amp; Submit (' + plan.length + ')</span></div>' +
      '</a>';

      var layoutsHtml = c.layouts.map(function (l) {
        var sel = l.id === state.layout;
        return '<button type="button" class="layout-choice' + (sel ? ' is-selected' : '') + '" data-pick-layout="' + l.id + '">' +
          '<div class="layout-choice__img"><img src="' + l.img + '" alt="' + l.name + '"></div>' +
          '<div class="layout-choice__body">' +
            '<div class="layout-choice__top"><strong>' + l.name + '</strong><span class="layout-choice__tag">' + l.tag + '</span></div>' +
            '<p>' + l.desc + '</p>' +
          '</div>' +
        '</button>';
      }).join('');

      var sizesHtml = c.sizes.concat(CUSTOM_SIZE).map(function (sz) {
        var sel = sz.id === state.size;
        return '<button type="button" class="option-btn' + (sel ? ' is-active' : '') + '" data-pick-size="' + sz.id +
          '" aria-pressed="' + sel + '">' +
          '<strong>' + sz.label + '</strong><span>' + sz.desc + '</span>' +
        '</button>';
      }).join('');

      var tiersHtml = ['basic', 'premium', 'luxury'].map(function (tk) {
        var sel = tk === state.tier;
        var label = tk.charAt(0).toUpperCase() + tk.slice(1);
        return '<button type="button" class="tier-choice tier-choice--heading-only' + (sel ? ' is-selected' : '') + '" data-pick-tier="' + tk + '">' +
          '<h3>' + label + '</h3>' +
        '</button>';
      }).join('');

      var rec = getSelectionRecord();
      var savedListHtml = plan.length ? plan.map(function (p, i) {
        return '<div class="saved-item">' +
          '<div><strong>' + p.categoryName + ': ' + p.layoutName + '</strong><span>' + p.tierLabel + (p.estimate?' | '+estimateRange(p.estimate):'') + '</span>' +
          (p.customDimensions ? '<span>' + customSizeLabel(p.customDimensions) + '</span>' : '') + '</div>' +
          '<button type="button" class="saved-item__remove" data-remove-idx="' + i + '">Remove</button>' +
        '</div>';
      }).join('') : '<p style="font-size:0.82rem;">No rooms saved yet. Click "Save Room to Plan" or proceed directly to Client Login with this selection.</p>';

      var order = ['kitchen', 'wardrobe', 'tv-panel', 'vanities'];
      var nextIdx = (order.indexOf(state.category) + 1) % order.length;
      var nextCat = CATEGORY_DATA[order[nextIdx]];

      app.innerHTML =
        '<div class="container">' +
          '<div class="config-header">' +
            '<div>' +
              '<span class="section-eyebrow">Interactive Interior Configurator</span>' +
              '<h1>Design your ' + c.name + '</h1>' +
              '<p>' + c.heroDesc + '</p>' +
            '</div>' +
            '<div>' +
              '<a href="login.html" class="btn btn--outline btn--sm">Client Login (' + plan.length + ' Saved)</a>' +
            '</div>' +
          '</div>' +

          '<div class="config-tabs">' + tabsHtml + '</div>' +

          '<div class="config-workspace">' +
            '<div>' +
              '<section class="config-panel">' +
                '<div class="config-panel__head"><h2>Step 1: Choose ' + c.short + ' Type &amp; Layout</h2><span class="config-panel__hint">Click a layout card</span></div>' +
                '<div class="layout-picker">' + layoutsHtml + '</div>' +
              '</section>' +

              '<section class="config-panel">' +
                '<div class="config-panel__head"><h2>Step 2: Select Room Size</h2><span class="config-panel__hint">Approximate room or wall size</span></div>' +
                '<div class="option-grid option-grid--3">' + sizesHtml + '</div>' +
                (state.size === CUSTOM_SIZE.id ? '<div class="custom-size">' + renderDimensionFields() + '</div>' : '') +
              '</section>' +

              '<section class="config-panel config-panel-enter">' +
                '<div class="config-panel__head"><h2>Step 3: Select Finish Package</h2><span class="config-panel__hint">Choose a package</span></div>' +
                '<div class="tier-picker">' + tiersHtml + '</div>' +
              '</section>' +

              '<section class="config-panel config-panel-enter estimate-panel">' +
                '<div class="config-panel__head"><h2>Step 4: Your Budget Estimate</h2><span class="config-panel__hint">Approximate pricing</span></div>' +
                '<div class="estimate-rate"><span>Selected package · ' + rec.tierLabel + '</span><strong id="estimateRate"></strong></div>' +
                '<div class="form-group estimate-area"><label for="estimateArea">Estimated furniture area (sq. ft.)</label>' +
                '<input type="number" id="estimateArea" min="0.01" max="100000" step="any" inputmode="decimal" placeholder="Enter area in sq. ft." value="' + estimateAreaValue() + '" aria-describedby="estimateBasis">' +
                '<p class="sl-caption" id="estimateBasis"></p></div>' +
                '<div class="estimate-result" role="status" aria-live="polite"><span>Estimated price range</span><strong id="estimateTotal"></strong><p id="estimateAreaUsed"></p></div>' +
                '<p class="estimate-note">Planning estimate only, not a final quotation. Actual furniture measurements, layout, materials, fittings, installation charges and applicable taxes will be confirmed by our team.</p>' +
              '</section>' +
            '</div>' +

            '<aside class="config-sidebar">' +
              '<h3 class="config-sidebar__title">' + rec.categoryName + '</h3>' +
              '<p class="config-sidebar__sub">' + rec.layoutName + ' | ' + rec.tierLabel + '</p>' +
              '<ul class="spec-list">' +
                '<li><span class="spec-list__key">Layout Type</span><span class="spec-list__val">' + rec.layoutName + '</span></li>' +
                '<li><span class="spec-list__key">' + (state.size === CUSTOM_SIZE.id ? 'Room Size' : 'Size Band') +
                '</span><span class="spec-list__val" id="activeSizeLabel">' + rec.sizeLabel + '</span></li>' +
                '<li><span class="spec-list__key">Finish Package</span><span class="spec-list__val">' + rec.tierLabel + '</span></li>' +
                '<li><span class="spec-list__key">Budget Estimate</span><span class="spec-list__val" id="estimateSide"></span></li>' +
              '</ul>' +
              '<div class="config-sidebar__actions">' +
                '<button type="button" class="btn btn--primary btn--full" id="saveRoomBtn">Save ' + c.short + ' &amp; Configure ' + nextCat.short + '</button>' +
                '<button type="button" class="btn btn--accent btn--full btn--lg" id="finishToLoginBtn">Finish All &amp; Go to Login</button>' +
              '</div>' +
              '<div class="inline-status" id="configSaveMsg"></div>' +
              '<div class="saved-plan-box">' +
                '<h4>Saved Rooms <span>' + plan.length + ' selected</span></h4>' +
                savedListHtml +
              '</div>' +
            '</aside>' +
          '</div>' +
        '</div>';

      updateEstimate();
      bindConfiguratorEvents();
      if (window.SpaceLadderExperience) window.SpaceLadderExperience.mount(app, function(){
        return {record:getSelectionRecord(),layout:state.layout,size:state.size,hex:(FINISHES.find(function(f){return f.id===state.finish;})||FINISHES[0]).hex,valid:state.size!==CUSTOM_SIZE.id||!!getCustomDimensions()};
      },loadPlan,{hidePreview:true});
    }

    function bindConfiguratorEvents() {
      app.querySelectorAll('[data-switch-cat]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var next = btn.getAttribute('data-switch-cat');
          state.category = next;
          var nc = CATEGORY_DATA[next];
          state.layout = nc.layouts[0].id;
          state.size = nc.sizes[1] ? nc.sizes[1].id : nc.sizes[0].id;
          state.dimensions = {};
          state.estimateArea = null;
          state.addons = [];
          renderConfigurator();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      });

      app.querySelectorAll('[data-pick-layout]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.layout = btn.getAttribute('data-pick-layout');
          renderConfigurator();
        });
      });

      app.querySelectorAll('[data-pick-size]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.size = btn.getAttribute('data-pick-size');
          state.estimateArea = null;
          renderConfigurator();
          app.querySelector('[data-pick-size="' + state.size + '"]').focus();
        });
      });

      app.querySelectorAll('[data-dimension]').forEach(function (input) {
        input.addEventListener('input', function () {
          state.dimensions[input.getAttribute('data-dimension')] = input.validity.badInput ? 'invalid' : input.value;
          app.querySelector('#activeSizeLabel').textContent = customSizeLabel(getCustomDimensions());
          app.querySelector('#customDimensionError').textContent = '';
          if(state.estimateArea===null)app.querySelector('#estimateArea').value=estimateAreaValue();
          updateEstimate();
        });
      });

      app.querySelectorAll('[data-pick-tier]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.tier = btn.getAttribute('data-pick-tier');
          renderConfigurator();
        });
      });

      app.querySelector('#estimateArea').addEventListener('input',function(){
        state.estimateArea=this.validity.badInput?'':this.value;
        updateEstimate();
      });

      app.querySelectorAll('[data-remove-idx]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var idx = parseInt(btn.getAttribute('data-remove-idx'), 10);
          var plan = loadPlan();
          plan.splice(idx, 1);
          savePlan(plan);
          renderConfigurator();
        });
      });

      var saveRoomBtn = document.getElementById('saveRoomBtn');
      if (saveRoomBtn) {
        saveRoomBtn.addEventListener('click', function () {
          if (!saveCurrentSelection()) return;
          var order = ['kitchen', 'wardrobe', 'tv-panel', 'vanities'];
          var nextIdx = (order.indexOf(state.category) + 1) % order.length;
          state.category = order[nextIdx];
          var nc = CATEGORY_DATA[state.category];
          state.layout = nc.layouts[0].id;
          state.size = nc.sizes[1] ? nc.sizes[1].id : nc.sizes[0].id;
          state.dimensions = {};
          state.estimateArea = null;
          state.addons = [];
          renderConfigurator();
          var msg = document.getElementById('configSaveMsg');
          if (msg) {
            msg.className = 'inline-status is-visible';
            msg.textContent = 'Room saved to your project plan. Now configuring ' + nc.name + '.';
          }
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      }

      var finishBtn = document.getElementById('finishToLoginBtn');
      if (finishBtn) {
        finishBtn.addEventListener('click', function () {
          if (!saveCurrentSelection()) return;
          window.location.href = 'login.html';
        });
      }
    }

    renderConfigurator();
  }

  /* ============================================
     2. CLIENT LOGIN & SAVED CONFIGURATION PAGE
     ============================================ */
  var loginRoot = document.getElementById('clientLoginPortal');
  if (loginRoot) {
    var planContainer = document.getElementById('loginPlanList');
    var authCard = document.getElementById('authCardContainer');

    function renderSavedReview() {
      if (!planContainer) return;
      var plan = loadPlan();
      if (!plan.length) {
        planContainer.innerHTML =
          '<div class="plan-review-item">' +
            '<strong>No rooms configured yet</strong>' +
            '<p style="margin-top:6px;">Start with Kitchen, Wardrobe, TV Unit, or Bathroom Cabinets in the interactive configurator to attach your layout and finish package to your account.</p>' +
            '<div style="margin-top:14px;"><a href="configurator.html" class="btn btn--primary btn--sm">Start Room Planner</a></div>' +
          '</div>';
        return;
      }

      planContainer.innerHTML = plan.map(function (p, i) {
        return '<div class="plan-review-item">' +
          '<div class="plan-review-item__top">' +
            '<strong>' + p.categoryName + ' (' + p.layoutName + ')</strong>' +
            '<span class="plan-review-item__tier">' + p.tierLabel + '</span>' +
          '</div>' +
          '<p>Size: ' + p.sizeLabel + '</p>' +
          (p.estimate ? '<p>Planning estimate: ' + estimateRange(p.estimate) + ' (' + Number(p.estimate.areaSqFt).toLocaleString('en-IN') + ' sq. ft.)</p>' : '') +
          (p.addons && p.addons.length ? '<p>Add-ons: ' + p.addons.join(', ') + '</p>' : '') +
          '<div style="margin-top:8px;display:flex;gap:14px;">' +
            '<a href="' + (CATEGORY_DATA[p.categoryId] ? CATEGORY_DATA[p.categoryId].page : 'configurator.html') + '" style="font-size:0.78rem;font-weight:700;color:var(--accent);">Edit Design</a>' +
            '<button type="button" class="saved-item__remove" data-login-remove="' + i + '">Remove</button>' +
          '</div>' +
        '</div>';
      }).join('');

      planContainer.querySelectorAll('[data-login-remove]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var idx = parseInt(btn.getAttribute('data-login-remove'), 10);
          var updated = loadPlan();
          updated.splice(idx, 1);
          savePlan(updated);
          renderSavedReview();
        });
      });
    }

    function safeHtml(value){return String(value==null?'':value).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
    function renderAuthState() {
      if (!authCard) return;
      var user = loadSession();
      var plan = loadPlan();

      if (user) {
        var waDirectUrl = window.SpaceLadderLead
          ? window.SpaceLadderLead.buildWhatsAppUrl({
              refId: user.refId,
              name: user.name,
              phone: user.phone || user.contact,
              email: user.email || '',
              city: user.city || '',
              configuredRooms: window.SpaceLadderLead.getSavedPlanText()
            })
          : 'https://wa.me/919599344577';

        authCard.innerHTML =
          '<div class="portal-welcome">' +
            '<h3>Welcome, ' + safeHtml(user.name) + '</h3>' +
            '<p>Reference ID: ' + safeHtml(user.refId) + ' | ' + plan.length + ' configured unit(s) linked to ' + safeHtml(user.contact) + '.</p>' +
          '</div>' +
          '<p style="font-size:0.9rem;margin-bottom:18px;">Your saved room plan is ready. Generate your estimated quotation PDF and share it with Space &amp; Ladder on WhatsApp.</p>' +
          '<div class="direct-contact-strip" style="margin-top:0;margin-bottom:20px;">' +
            '<div class="direct-contact-strip__title">Direct Consultation Desk</div>' +
            '<div class="direct-contact-strip__links">' +
              '<a href="tel:+919599344577">+91 95993 44577</a>' +
              '<a href="tel:+919599344588">+91 95993 44588</a>' +
              '<a href="mailto:Spaceandladder@gmail.com">Spaceandladder@gmail.com</a>' +
            '</div>' +
          '</div>' +
          '<div style="display:flex;gap:10px;flex-wrap:wrap;">' +
            '<button type="button" class="btn btn--accent btn--sm" id="generateQuoteBtn">Generate WhatsApp Quotation</button>' +
            '<a href="configurator.html" class="btn btn--primary btn--sm">Edit Room Designs</a>' +
            '<button type="button" class="btn btn--outline btn--sm" id="logoutClientBtn">Sign Out</button>' +
          '</div><div id="portalQuoteStatus" role="status" class="form-feedback"></div>';

        var generateBtn=document.getElementById('generateQuoteBtn');
        if(generateBtn)generateBtn.addEventListener('click',function(){
          var status=document.getElementById('portalQuoteStatus');
          if(!status)return;
          status.className='form-feedback is-success';
          status.textContent='Preparing your quotation PDF…';
          try{
            if(!window.SpaceLadderLead||typeof window.SpaceLadderLead.dispatch!=='function'||typeof window.SpaceLadderLead.showQuoteResult!=='function')throw Error('Quotation tools not loaded');
            var result=window.SpaceLadderLead.dispatch({name:user.name,phone:user.phone||user.contact,city:user.city||''});
            window.SpaceLadderLead.showQuoteResult(status,result);
          }catch(e){
            status.className='form-feedback is-error';
            status.textContent='Quotation could not be generated. Please reload the page and try again, or contact us on WhatsApp.';
            var fallback=document.createElement('a');fallback.href=waDirectUrl;fallback.target='_blank';fallback.rel='noopener noreferrer';fallback.textContent='Open WhatsApp';fallback.className='btn btn--outline btn--sm';fallback.style.marginTop='8px';status.appendChild(fallback);
          }
          status.scrollIntoView({block:'nearest',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
        });
        var logoutBtn = document.getElementById('logoutClientBtn');
        if (logoutBtn) {
          logoutBtn.addEventListener('click', function () {
            localStorage.removeItem(USER_KEY);
            window.dispatchEvent(new Event('sl-session-change'));
            renderAuthState();
          });
        }
        return;
      }

      authCard.innerHTML =
        '<div class="auth-tabs">' +
          '<button type="button" class="auth-tab is-active" data-auth-tab="signin">Client Sign In</button>' +
          '<button type="button" class="auth-tab" data-auth-tab="register">Create Account</button>' +
        '</div>' +

        '<form id="signInForm" class="auth-pane is-active" novalidate>' +
          '<div class="form-group"><label for="login-name">Full Name</label><input type="text" id="login-name" name="name" autocomplete="name" placeholder="Enter your full name" maxlength="100" required></div>' +
          '<div class="form-group">' +
            '<label for="login-identifier">Mobile Number or Email</label>' +
            '<input type="text" id="login-identifier" name="identifier" placeholder="Mobile number or email address" required>' +
          '</div>' +
          '<div class="form-group"><label for="login-phone">Mobile number (if using email)</label><input type="tel" id="login-phone" placeholder="10-digit mobile number"></div>' +
          '<div class="form-group">' +
            '<label for="login-password">Password</label>' +
            '<input type="password" id="login-password" name="password" placeholder="Enter your password" required>' +
          '</div>' +
          '<button type="submit" class="btn btn--accent btn--full btn--lg">Sign In &amp; Save Plan</button>' +
          '<div class="form-feedback" role="status" aria-live="polite"></div>' +
          '<p class="form-note">New client? Switch to "Create Account" above to register your project plan.</p>' +
        '</form>' +

        '<form id="registerForm" class="auth-pane" novalidate>' +
          '<div class="form-group">' +
            '<label for="reg-name">Full Name</label>' +
            '<input type="text" id="reg-name" name="name" placeholder="Enter your full name" required>' +
          '</div>' +
          '<div class="form-row">' +
            '<div class="form-group">' +
              '<label for="reg-phone">Mobile Number</label>' +
              '<input type="tel" id="reg-phone" name="phone" placeholder="10-digit number" required>' +
            '</div>' +
          '</div>' +
          '<div class="form-group signup-location">' +
            '<label for="reg-city">City / Service Location <span aria-hidden="true">*</span></label>' +
            '<select id="reg-city" name="city" required aria-describedby="reg-city-help" autocomplete="address-level2"><option value="" disabled selected>Select your city</option><option value="Delhi">Delhi</option><option value="Faridabad">Faridabad</option><option value="Noida">Noida</option><option value="Greater Noida">Greater Noida</option><option value="Ghaziabad">Ghaziabad</option><option value="Gurugram">Gurugram</option><option value="Jaipur">Jaipur</option><option value="Dehradun">Dehradun</option></select>' +
            '<p id="reg-city-help" class="form-note">Choose one of our eight service locations.</p>' +
          '</div>' +
          '<div class="form-group">' +
            '<label for="reg-email">Email Address (Optional)</label>' +
            '<input type="email" id="reg-email" name="email" placeholder="you@email.com">' +
          '</div>' +
          '<div class="form-group">' +
            '<label for="reg-password">Create Password</label>' +
            '<input type="password" id="reg-password" name="password" placeholder="Minimum 6 characters" required>' +
          '</div>' +
          '<button type="submit" class="btn btn--accent btn--full btn--lg">Create Account &amp; Save Plan</button>' +
          '<div class="form-feedback" role="status" aria-live="polite"></div>' +
          '<p class="form-note">By continuing, you agree to our <a href="privacy-policy.html" style="text-decoration:underline;">Privacy Policy</a> and <a href="terms-conditions.html" style="text-decoration:underline;">Terms</a>.</p>' +
        '</form>';

      authCard.querySelectorAll('[data-auth-tab]').forEach(function (tab) {
        tab.addEventListener('click', function () {
          var target = tab.getAttribute('data-auth-tab');
          authCard.querySelectorAll('[data-auth-tab]').forEach(function (t) { t.classList.remove('is-active'); });
          tab.classList.add('is-active');
          document.getElementById('signInForm').classList.toggle('is-active', target === 'signin');
          document.getElementById('registerForm').classList.toggle('is-active', target === 'register');
        });
      });

      if(new URLSearchParams(window.location.search).get('signup')==='1'){
        var registerTab=authCard.querySelector('[data-auth-tab="register"]');
        if(registerTab)registerTab.click();
      }

      var signInForm = document.getElementById('signInForm');
      if (signInForm) {
        signInForm.addEventListener('submit', function (e) {
          e.preventDefault();
          var idVal = document.getElementById('login-identifier').value.trim();
          var signName=document.getElementById('login-name').value.trim();
          var pwVal = document.getElementById('login-password').value;
          var fb = signInForm.querySelector('.form-feedback');

          if(signName.length<2){fb.className='form-feedback is-error';fb.textContent='Please enter your full name.';document.getElementById('login-name').focus();return;}
          if (idVal.length < 5 || pwVal.length < 4) {
            fb.className = 'form-feedback is-error';
            fb.textContent = 'Please enter a valid mobile number or email and password (at least 4 characters).';
            return;
          }

          var signEmail=idVal.indexOf('@')!==-1?idVal:'';
          var signPhone=idVal.indexOf('@')===-1?idVal:document.getElementById('login-phone').value.trim();
          if(signPhone.replace(/\D/g,'').length<10){fb.className='form-feedback is-error';fb.textContent='Enter a valid mobile number for your WhatsApp quotation.';return;}
          var sessionUser = {
            name: signName,
            phone: signPhone,
            email: signEmail,
            contact: idVal,
            refId: 'SL-' + String(Date.now()).slice(-6)
          };
          saveSession(sessionUser);
          if (window.SpaceLadderLead) {
            var delivery = window.SpaceLadderLead.dispatch({
              subject: 'Space & Ladder Client Plan (' + sessionUser.refId + ')',
              refId: sessionUser.refId,
              name: sessionUser.name,
              phone: sessionUser.phone || sessionUser.contact,
              email: sessionUser.email
            }, true);
          }
          renderAuthState();
          if(delivery){var quoteStatus=document.getElementById('portalQuoteStatus');if(quoteStatus){quoteStatus.classList.add('is-success');window.SpaceLadderLead.showQuoteResult(quoteStatus,delivery);}}
        });
      }

      var regForm = document.getElementById('registerForm');
      if (regForm) {
        regForm.addEventListener('submit', function (e) {
          e.preventDefault();
          var nameVal = document.getElementById('reg-name').value.trim();
          var phoneRaw = document.getElementById('reg-phone').value.trim();
          var phoneVal = phoneRaw.replace(/\D/g, '');
          var cityVal = document.getElementById('reg-city').value.trim();
          var emailVal = document.getElementById('reg-email').value.trim();
          var pwVal = document.getElementById('reg-password').value;
          var fb = regForm.querySelector('.form-feedback');

          if (nameVal.length < 2) {
            fb.className = 'form-feedback is-error';
            fb.textContent = 'Please enter your full name.';
            return;
          }
          if (phoneVal.length < 10) {
            fb.className = 'form-feedback is-error';
            fb.textContent = 'Please enter a valid 10-digit mobile number.';
            return;
          }
          if (["Delhi","Faridabad","Noida","Greater Noida","Ghaziabad","Gurugram","Jaipur","Dehradun"].indexOf(cityVal) === -1) {
            fb.className = 'form-feedback is-error';
            fb.textContent = 'Please select your city from our service locations.';
            document.getElementById('reg-city').focus();
            return;
          }
          if ((emailVal && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) || pwVal.length < 6) {
            fb.className = 'form-feedback is-error';
            fb.textContent = 'Enter a password of at least 6 characters and a valid email only if provided.';
            return;
          }

          var newUser = {
            name: nameVal,
            phone: phoneRaw,
            email: emailVal,
            city: cityVal,
            contact: phoneRaw + (emailVal ? ' / ' + emailVal : ''),
            refId: 'SL-' + String(Date.now()).slice(-6)
          };
          saveSession(newUser);
          if (window.SpaceLadderLead) {
            var delivery = window.SpaceLadderLead.dispatch({
              subject: 'New Space & Ladder Client Account & Plan (' + newUser.refId + ')',
              refId: newUser.refId,
              name: nameVal,
              phone: phoneRaw,
              email: emailVal,
              city: cityVal
            }, true);
          }
          renderAuthState();
          if(delivery){var quoteStatus=document.getElementById('portalQuoteStatus');if(quoteStatus){quoteStatus.classList.add('is-success');window.SpaceLadderLead.showQuoteResult(quoteStatus,delivery);}}
        });
      }
    }

    renderSavedReview();
    renderAuthState();
  }
})();
