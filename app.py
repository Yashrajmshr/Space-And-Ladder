"""Space & Ladder quotation API. All prices are recalculated server-side."""
import os, re, io, base64, time, threading, math
from collections import defaultdict, deque
from datetime import datetime, timezone
from uuid import uuid4
from xml.sax.saxutils import escape
from flask import Flask, request, jsonify, send_from_directory
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
import requests

app = Flask(__name__, static_folder=None)
app.config['MAX_CONTENT_LENGTH'] = 24 * 1024
RATES = {'basic': (2000,2450), 'premium': (2350,2750), 'luxury': (2650,3050)}
CATEGORIES = {'kitchen':'Modular Kitchen','wardrobe':'Wardrobe','tv-panel':'TV Unit','vanities':'Bathroom Cabinets'}
OWNER = os.getenv('QUOTE_OWNER_EMAIL','Spaceandladder@gmail.com')
EMAIL_RE = re.compile(r'^[^\s@<>]{1,64}@[^\s@<>]+\.[^\s@<>]+$')
ORIGINS = set(x.strip().rstrip('/') for x in os.getenv('QUOTE_ALLOWED_ORIGINS','https://space-and-ladder.onrender.com,https://spaceandladder.com,https://www.spaceandladder.com').split(',') if x.strip())
WINDOW = 3600
events = defaultdict(deque)
lock = threading.Lock()

def clean(value, limit=180):
    return ' '.join(str(value or '').split())[:limit]

def valid_email(value):
    return len(value)<=254 and bool(EMAIL_RE.fullmatch(value))

def indian(n):
    s=str(int(n)); tail=s[-3:]; head=s[:-3]; groups=[]
    while head: groups.insert(0,head[-2:]); head=head[:-2]
    return ','.join(groups+[tail])

def price_range(low, high):
    return 'INR '+indian(low)+' - '+indian(high)

def normalize(data):
    if not isinstance(data,dict): raise ValueError('Invalid request.')
    email=clean(data.get('email'),254)
    if not valid_email(email): raise ValueError('Enter a valid customer email address.')
    name=clean(data.get('name'),100)
    phone=clean(data.get('phone'),35)
    if not name or len(re.sub(r'\D','',phone))<10: raise ValueError('Enter your name and mobile number.')
    incoming=data.get('rooms',[])
    if not isinstance(incoming,list) or len(incoming)>4: raise ValueError('Invalid room selections.')
    rooms=[]; seen=set()
    for p in incoming:
        if not isinstance(p,dict): raise ValueError('Invalid room selection.')
        cat=p.get('categoryId'); tier=p.get('tierId')
        if cat not in CATEGORIES or tier not in RATES or cat in seen: raise ValueError('Invalid room or package.')
        seen.add(cat)
        room={'category':CATEGORIES[cat],'layout':clean(p.get('layoutName'),100),'size':clean(p.get('sizeLabel'),140),'tier':tier.title(),'estimate':None}
        raw=p.get('estimate')
        if isinstance(raw,dict):
            try: area=float(raw.get('areaSqFt'))
            except (TypeError,ValueError): area=0
            if math.isfinite(area) and 0<area<=100000:
                low,high=RATES[tier]
                room['estimate']={'area':area,'rateLow':low,'rateHigh':high,'low':int(area*low+0.5),'high':int(area*high+0.5),'basis': 'Room area suggestion (confirm furniture area)' if raw.get('basis')=='room area suggestion' else 'Customer-entered furniture area'}
        rooms.append(room)
    return {'email':email,'name':name,'phone':phone,'city':clean(data.get('city'),100),'category':clean(data.get('category'),100),'tier':clean(data.get('tier'),40),'rooms':rooms,'ref':'SL-'+uuid4().hex[:10].upper()}

def make_pdf(q):
    output=io.BytesIO()
    doc=SimpleDocTemplate(output,pagesize=A4,rightMargin=42,leftMargin=42,topMargin=42,bottomMargin=48,title='Space & Ladder | Estimated quotation')
    styles=getSampleStyleSheet()
    styles.add(ParagraphStyle(name='Brand',fontName='Helvetica-Bold',fontSize=22,leading=27,textColor=colors.HexColor('#292620')))
    styles.add(ParagraphStyle(name='QuoteTitle',fontName='Helvetica',fontSize=17,leading=22,textColor=colors.HexColor('#805b43'),spaceAfter=10))
    styles.add(ParagraphStyle(name='SmallQuote',fontSize=9,leading=13,textColor=colors.HexColor('#574e44')))
    styles['BodyText'].fontSize=10; styles['BodyText'].leading=15
    def p(value,style='BodyText'): return Paragraph(escape(str(value)),styles[style])
    story=[p('SPACE & LADDER','Brand'),p('Estimated quotation','QuoteTitle'),p(q['ref']+'  |  '+datetime.now(timezone.utc).strftime('%d %b %Y'),'SmallQuote'),Spacer(1,12),p('Prepared for: '+q['name']),p('Email: '+q['email']),p('Mobile: '+q['phone']),p('City: '+(q['city'] or 'Not specified')),Spacer(1,16)]
    rows=[[p('Room / selection'),p('Area & package'),p('Estimated range')]]
    for room in q['rooms']:
        e=room['estimate']
        info=room['category']+' | '+room['layout']+' | '+room['size']
        detail=room['tier']
        if e: detail+= ' | '+format(e['area'],'.4f').rstrip('0').rstrip('.')+' sq. ft. | '+price_range(e['rateLow'],e['rateHigh'])+'/sq. ft. | '+e['basis']
        rows.append([p(info),p(detail,'SmallQuote'),p(price_range(e['low'],e['high']) if e else 'Measurement pending')])
    if not q['rooms']:
        rows.append([p(q['category'] or 'Design consultation'),p(q['tier'] or 'Package to be confirmed'),p('Measurement pending')])
    table=Table(rows,colWidths=[186,178,147],repeatRows=1,hAlign='LEFT')
    table.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),colors.HexColor('#e8dfd2')),('VALIGN',(0,0),(-1,-1),'TOP'),('ROWBACKGROUNDS',(0,1),(-1,-1),[colors.HexColor('#faf8f4'),colors.white]),('LINEBELOW',(0,0),(-1,0),1,colors.HexColor('#b49b82')),('BOTTOMPADDING',(0,0),(-1,-1),10),('TOPPADDING',(0,0),(-1,-1),10),('LEFTPADDING',(0,0),(-1,-1),8),('RIGHTPADDING',(0,0),(-1,-1),8)]))
    story.extend([table,Spacer(1,16)])
    estimates=[r['estimate'] for r in q['rooms'] if r['estimate']]
    if estimates:
        label='Total estimated range' if len(estimates)==len(q['rooms']) else 'Subtotal for measured selections only'
        story.append(p(label+': '+price_range(sum(e['low'] for e in estimates),sum(e['high'] for e in estimates)),'QuoteTitle'))
    story.extend([p('This is a preliminary planning estimate, not a binding quotation. Final furniture measurements, materials, fittings, installation charges and applicable taxes will be confirmed by our team.','SmallQuote'),Spacer(1,16),p('Contact: +91 95993 44577 | Spaceandladder@gmail.com','SmallQuote')])
    doc.build(story)
    return output.getvalue()

def rate_ok(email):
    now=time.monotonic()
    # Single-process guard; use a shared store / CAPTCHA before scaling publicly.
    keys=['ip:'+request.remote_addr,'email:'+email.lower(),'global']
    with lock:
        for k in list(events):
            while events[k] and now-events[k][0]>WINDOW: events[k].popleft()
            if not events[k]: del events[k]
        if any(len(events[k])>=limit for k,limit in zip(keys,(8,3,80))): return False
        for k in keys: events[k].append(now)
        return True

def send_pdf(q, pdf):
    key=os.getenv('BREVO_API_KEY'); sender=os.getenv('QUOTE_SENDER_EMAIL')
    if not key or not sender: return False
    body={'sender':{'name':'Space & Ladder','email':sender},'to':[{'email':q['email']}],'subject':'Your Space & Ladder estimated quotation | '+q['ref'],'textContent':'Thank you for your interest in Space & Ladder. Your estimated quotation is attached. This is a planning estimate; final pricing will be confirmed after measurement. Contact us at +91 95993 44577.','attachment':[{'name':q['ref']+'.pdf','content':base64.b64encode(pdf).decode('ascii')}]}
    if valid_email(OWNER) and OWNER.lower()!=q['email'].lower(): body['bcc']=[{'email':OWNER}]
    try:
        response=requests.post('https://api.brevo.com/v3/smtp/email',headers={'api-key':key,'accept':'application/json','content-type':'application/json'},json=body,timeout=15)
        return 200<=response.status_code<300
    except requests.RequestException: return False

@app.after_request
def headers(response):
    origin=request.headers.get('Origin','').rstrip('/')
    if origin in ORIGINS:
        response.headers['Access-Control-Allow-Origin']=origin
        response.headers['Vary']='Origin'
        response.headers['Access-Control-Allow-Headers']='Content-Type'
        response.headers['Access-Control-Allow-Methods']='POST, OPTIONS'
    if request.path.startswith('/api/'): response.headers['Cache-Control']='no-store'
    return response

@app.get('/health')
def health(): return jsonify(ok=True)

@app.route('/api/quotation',methods=['POST','OPTIONS'])
def quotation():
    origin=request.headers.get('Origin','').rstrip('/')
    if origin and origin not in ORIGINS and origin!=request.host_url.rstrip('/'): return jsonify(error='Origin not allowed'),403
    if request.method=='OPTIONS': return '',204
    try: q=normalize(request.get_json(silent=True))
    except (ValueError,TypeError): return jsonify(error='Check your contact details and room selections.'),400
    if not rate_ok(q['email']): return jsonify(error='Too many requests. Please try again later.'),429
    pdf=make_pdf(q)
    sent=send_pdf(q,pdf)
    return jsonify(emailAccepted=sent,reference=q['ref'],pdf=base64.b64encode(pdf).decode('ascii'))

@app.get('/')
def home(): return send_from_directory('.', 'index.html')

@app.get('/<path:path>')
def static_pages(path):
    # Never expose backend source, secrets or repository metadata.
    if path in {'index.html','about.html','projects.html','configurator.html','login.html','studio.html','discovery.html','kitchen.html','wardrobe.html','tv-panel.html','vanities.html','kitchen-gallery.html','wardrobe-gallery.html','tv-panel-gallery.html','vanities-gallery.html','media-credits.html','privacy-policy.html','terms-conditions.html'} or (path.split('/')[0] in {'css','js','images','Assets'} and not any(part.startswith('.') for part in path.split('/'))):
        return send_from_directory('.',path)
    return '',404
