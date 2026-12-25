import gzip,re,collections,math,sys,difflib
# Mends the machine-read text of Hammershaimb's Færøsk Anthologi (25 December 2026, after the National Library of the Faroe
# Islands said that many of its letters were wrong). It was run once; the result is texts/bundled-gzip/pg935503.txt.gz.
# Usage: python3 scripts/mend-faroese.py <text.gz as first bundled> <folder of the Archive's other readings, <identifier>.txt> <out.txt>
# What it does: takes out the line numbers, running heads and Danish footnotes; puts back the letters the machine did not know
# (đ for d and ð, ð for ö, U for ll, D for n, f and t for í); and settles each doubtful word by three witnesses: the words that
# recur in the book itself, the glossary printed in its second volume, and a second scan read word by word beside the first.
S=sys.argv[2]+'/'
src=gzip.open(sys.argv[1],'rt',encoding='utf-8').read()
start=src.index('***\n',src.index('*** START'))+4; end=src.index('*** END')
body=src[start:end]
V='aáeéiíoóuúyýæøöAÁEIÍOÓUÚYÝÆØÖ'
W=re.compile(r"[^\W\d_]+")
# --- structure: line numbers, running heads, Danish notes, stray marks
DAN=set('af efter optegnelser optegnelse hvor blev ikke det han hun var til fra med som også kun eller men disse denne samme rettet rettelse sml jvfr vers verset visen navn findes haves benyttet islandske norske danske færøiske ord ordet lydt side udg uden trykt dette siger anden første alle man være er på jeg sig nr hos if følg mangler både synges omkvæd hentze den kommer dens for forskellige hentzes oversættelse'.split())
FAR=set('hann hon teir tey ikki eg tú mær tær sær við tað ið fyri uppá um hesum sum og í á av til úr eftir var vóru nú tá so ella hvat kom tók segði sigur mín tín hans hennara'.split())
def danish(p):
    ws=[w.lower() for w in W.findall(p)]
    d=sum(w in DAN-FAR for w in ws);f=sum(w in FAR-DAN-{'og'} or ('ð' in w or 'đ' in w) for w in ws)
    if re.match(r"\s*[\*\^•'»<I1-9—]+\s",p) and d>=1 and d>=f: return True
    return d>=2 and d>f*1.2
def head(l):
    t=l.strip();L=W.findall(t)
    if not t or not L: return bool(t)            # only digits and marks: a verse or line number
    letters=''.join(L);up=sum(c.isupper() for c in letters)
    return len(letters)>3 and up/len(letters)>.62 and len(t)<70 and bool(re.search(r'\d',t))
stats=collections.Counter()
paras=re.split(r'\n\s*\n',body);kept=[]
for p in paras:
    lines=[]
    for l in p.split('\n'):
        l=l.rstrip()
        if head(l): stats['head/number lines']+=1;continue
        l=re.sub(r'(?<=\S)\s+\d{1,2}\.?$','',l) if re.search(r'[\wáíóú,.;:!?»«*]\s+(5|10|15|20|25|30|35|40)$',l) else l
        l=re.sub(r'^\s*(5|10|15|20|25|30|35|40|h|2h|b)\s+(?=\S)','',l)
        lines.append(l)
    q='\n'.join(lines).strip()
    if not q: continue
    if danish(q): stats['Danish notes']+=1;stats['Danish words']+=len(W.findall(q));continue
    kept.append(q)
text='\n\n'.join(kept)
# --- marks
def quotes(p):
    out=[];o=False
    for i,c in enumerate(p):
        if c=='«':
            nxt=p[i+1:i+2];prv=p[i-1:i]
            if o and (not nxt or nxt.isspace() or nxt in ',.;:-') : out.append('»');o=False;continue
            o=True
        elif c=='»':
            nxt=p[i+1:i+2];prv=p[i-1:i]
            if not o and nxt.isalpha() and (not prv or prv.isspace()): out.append('«');o=True;continue
            o=False
        elif c in '*•':
            nxt=p[i+1:i+2];prv=p[i-1:i]
            if o and prv and (prv.isalpha() or prv in '.!?,'): out.append('»');o=False;continue
            if nxt.isalpha() and (not prv or prv.isspace()) and '»' in p[i:]+'*' and re.search(r'[»«*]',p[i+1:]): out.append('«');o=True;continue
            continue
        out.append(c)
    return ''.join(out)
text='\n\n'.join(quotes(p) for p in text.split('\n\n'))
text=re.sub(r'[\^♦■▼¥§<>]+','',text)
text=re.sub(r'(?m)\s+(lo|io|2h|2b|1h|ih)$','',text)                         # line numbers read as letters
text=re.sub(r'(?m)(^|\s)w(?=[a-zæøáíóú]{3})',r'\1«',text)
text=re.sub(r'([a-zæøáíóúýðđö])[-¬]\n([a-zæøáíóúýðđö]+[,.;:!?»]*) ?',r'\1\2\n',text)   # words broken at the line's end
text=re.sub(r'(?m)^(?=[^.]*[ZvniUm])[XVIZUvnixmlÆÍ]{2,8}\.? +(?=[A-ZÁÍÓÚÝØÆ])','',text)        # the tales' numerals, misread
# --- words
text=re.sub(r'\bQ(?=[aáeiíoóuúyýæøöðd])','fj',text);text=re.sub(r'(?<=[a-zæøðáíóúý])Q','fj',text)
text=text.replace('{','í').replace('}','í')
def vowelslot(w):
    # ð that can only be a vowel is the ö the machine did not know: first in a word before a consonant or ð, or between two consonants
    r=list(w);n=len(r);L=w.lower()
    v=lambda c:c in V.lower()
    for i,c in enumerate(L):
        if c!='ð' :continue
        prev=''.join(r[:i]).lower()[-1:] ; nxt=L[i+1:i+2]
        if (not prev or not v(prev)) and nxt and not v(nxt): r[i]='Ö' if r[i]=='Ð' else 'ö'
    return ''.join(r)
B0=open(S+'faerskanthologi01denmgoog.txt').read().index('var  (um)')-10
text=W.sub(lambda m:vowelslot(m[0]),text)
def inner(m):
    w=m[0]
    if len(w)<2 or w.isupper(): return w
    h,t=w[0],w[1:]
    if h=='I' and t[0] in 'jýeaoáóuúæøöyiéí': h='l'
    if h=='I' and t[0]=='ð' and len(t)>2: h='l'
    if h=='H' and t[0] in 'ðvgk' : h='lí'
    for a,b in (('ÍD','in'),('DD','nn'),('D','n'),('U','ll'),('O','ö'),('I','l'),('Í','i'),('Ð','ð'),('Ó','ó'),('S','ð'),('Q','fj'),('H','li')): t=t.replace(a,b)
    return h+t.lower()
text=W.sub(inner,text)
text=W.sub(lambda m:vowelslot(m[0]),text)
toks=[w for w in W.findall(text)]
low=collections.Counter(w.lower() for w in toks)
gl=[collections.Counter(w.lower() for w in W.findall(open(S+f+'.txt').read())) for f in ['bub_gb_OzEPAAAAIAAJ','frskanthologi00denmgoog']]
gloss={w:min(gl[0][w],gl[1][w]) for w in gl[0] if gl[1][w] and len(w)>2}
B=collections.Counter(w.lower() for w in W.findall(open(S+'faerskanthologi01denmgoog.txt').read()))
def lex(w): return low[w]+.5*min(gloss.get(w,0),20)
SUB=[('đ','ð',.1),('đ','d',.4),('đ','ó',2.5),('d','ó',1.2),('đ','ó',1.6),('ð','ö',1.0),('ð','ó',1.1),('ö','ó',1.0),('ó','ö',2.2),('f','í',1.0),('i','í',.9),('í','i',1.2),('ii','u',1),('ii','ú',.9),('u','ú',1.0),('ú','u',1.4),('o','ó',1.1),('ó','o',1.5),('a','á',1.3),('á','a',1.6),('y','ý',1),('ý','y',1.3),
 ('i','l',1.4),('l','i',1.7),('u','ll',1.1),('n','u',1.6),('u','n',1.6),('rn','m',1.6),('m','rn',2),('t','l',1.6),('h','b',2),('b','h',2),('j','i',2),('i','j',2),('e','o',2.2),('o','e',2.2),('c','e',1.6),('e','c',3),('s','í',2.6),('fi','ø',2.4),('t','f',2.4),('f','t',2.4),('ð','d',2.2),('d','ð',2.0),('sfc','sk',1.6),('fc','k',1.6),('d','ð',2),('t','í',1.7),('q','fj',.6),('ö','ø',1.6),('ø','ö',1.8),('v','y',2.2),('n','ii',3),('lí','h',2.4),('li','h',2),('k','h',2.6),('w','vv',2),('lll','lli',.2),('ll','li',.9),('ií','ll',2),('íy','fy',.4),('í','f',2),('p','f',2.6),('br','hr',1.5)]
def cands(w,depth=3):
    seen={w:0};front={w:0}
    for _ in range(depth):
        new={}
        for x,c in front.items():
            for a,b,k in SUB:
                i=x.find(a)
                while i>=0:
                    y=x[:i]+b+x[i+len(a):];t=c+k
                    if t<=4.2 and t<seen.get(y,99): seen[y]=t;new[y]=t
                    i=x.find(a,i+1)
        front=new
        if len(seen)>4000:break
    return seen
def plain(w):
    # a crossed d is a plain d, except after a vowel, where Faroese writes ð
    return re.sub('(?<=[%s])đ(?!d)'%V.lower(),'ð',w).replace('đ','d')
# --- the second scan, a word at a time beside the first
def bmap(w):
    w=re.sub('[S58]','ð',w[:1])+re.sub('[S58]','ð',w[1:]);return w.lower().replace('å','á').replace('é','ó').replace('0','ö')
sk=str.maketrans('áéíóúýđðöøåæjf','aeiouyddooaeií')
def skel(w): return re.sub('[ilíjft1]','i',w.lower().translate(sk).replace('ii','u').replace('s5','d'))
A=[m for m in W.finditer(text)];Bt=[bmap(w) for w in re.findall(r"[^\W_]+",open(S+'faerskanthologi01denmgoog.txt').read()[B0:])]
witness={}
ska=[skel(m[0]) for m in A];skb=[skel(w) for w in Bt];j=0
where=collections.defaultdict(list)
for q in range(len(skb)-2):
    if sum(map(len,skb[q:q+3]))>8: where[tuple(skb[q:q+3])].append(q)
N=120
for i in range(0,len(ska),N):
    a=ska[i:i+N];votes=collections.Counter()
    for q in range(len(a)-2):
        for x in where.get(tuple(a[q:q+3]),[])[:6]: votes[(x-q)//40]+=1
    if not votes: continue
    k,v=votes.most_common(1)[0]
    if v<2: continue
    lo=max(0,k*40-60);b=skb[lo:lo+N+180]
    for op,i1,i2,j1,j2 in difflib.SequenceMatcher(None,a,b,autojunk=False).get_opcodes():
        if op=='equal' or op=='replace' and i2-i1==j2-j1 and i2-i1<9:
            for k2 in range(i2-i1): witness[i+i1+k2]=Bt[lo+j1+k2]
print('second scan beside %d of %d words'%(len(witness),len(A)))
cache={}
changes=collections.Counter()
ACC=str.maketrans('áíóúý','aiouy')
def fix(w,b=None):
    L=w.lower();key=(L,b)
    if key in cache: return cache[key]
    n=lex(L);best=L
    own=gloss.get(L,0)>0
    bc=cands(b,2) if b and len(b)>2 and abs(len(b)-len(L))<3 and b!=L else {}
    has=('đ' in L)
    if len(L)==1:
        best={'f':'í','i':'í','l':'í','t':'í'}.get(L,L) if L in 'fit' else L
    else:
        base=math.log(n+.3)-(3 if has else 0);bs=base
        for y,c in cands(L,3 if len(L)<14 else 2).items():
            if y==L: continue
            if own and y not in bc: continue
            if y.translate(ACC)==L.translate(ACC) and sum(a!=b2 for a,b2 in zip(y,L))==1 and not (b and y==b) and (n>=2 or own): continue
            if y in bc: c=max(0,c*.55+bc[y]*.35-1.1)
            m=lex(y)
            if 'đ' in y: continue
            if m<2: 
                continue
            if not has and (n>=6 or m<4*n+2): continue
            # short words are easily turned into others
            s=math.log(m+.3)-c*(1.55 if len(L)<=3 else 1.15)-(1.6 if len(L)<=2 else 0)
            if s>bs+(.0 if has else .55): bs=s;best=y
    if best==L and n<2.5 and not own and b and len(b)>3 and len(L)>2 and lex(b)>=3 and difflib.SequenceMatcher(None,L,b).ratio()>=.6: best=b
    m2=re.match('(.*[%s].*[^%s])í(n|r|num|na|nar|ni|ð)?$'%(V,V),best)      # no í in an unstressed ending
    if m2 and lex(m2[1]+'i'+(m2[2] or ''))>=max(1,lex(best)): best=m2[1]+'i'+(m2[2] or '')
    best=plain(best)
    cache[key]=best;return best
def case(w,y):
    if w.isupper() and len(w)>1: return y.upper()
    if w[0].isupper() : return y[0].upper()+y[1:]
    return y
idx=iter(range(10**9))
def rep(m):
    w=m[0];x=w;b=witness.get(next(idx))
    # a capital inside a small word: I for l, U for ll
    if False:
        x=w[0]+w[1:].replace('U','ll').replace('I','l').replace('Í','í').replace('Ð','ð').replace('Ó','ó')
        if w[0]=='I' and len(w)>1 and (w[1] in 'jýeaoáóuúæøöy' ): x='l'+x[1:]
        x=x[0]+x[1:].lower() if any(c.isupper() for c in x[1:]) and sum(c.isupper() for c in x)<=2 else x
    y=case(x,fix(x,b))
    if y!=w: changes[(w,y)]+=1
    return y
assert len(A)==len(W.findall(text))
out=W.sub(rep,text)
out=re.sub(r'(?<=[a-záíóúýæøöð,] )Í(?=\s)','í',out)
# A few places put right by hand from the two scans together.
for a,b in [('Tað Tar (um)','Tað var (um)'),('á skógrin burt','á skógvin burt'),('Skrímslið koin úr jöröfni upp»','Skrímslið kom úr jörðini upp,'),('skrfmslið','skrímslið'),('Ifktust','líktust'),('orötakið','orðtakið'),('Mikladall ','Mikladali '),('köpagentan','kópagentan'),('Zópakonan','Kópakonan'),('rættullga','rættuliga')]:
    if a not in out: print('not found:',a)
    out=out.replace(a,b)
low0=collections.Counter(w.lower() for w in W.findall(body));now=collections.Counter(w.lower() for w in W.findall(out))
share=lambda c,t:sum(1 for w in W.findall(t) if c[w.lower()]>=3 or w.lower() in gloss)/len(W.findall(t))
print(dict(stats),'words',len(W.findall(out)),'changed',sum(changes.values()),'recurring or in the glossary: %.3f before, %.3f after'%(share(low0,body),share(now,out)))
open(sys.argv[3],'w').write(out)
