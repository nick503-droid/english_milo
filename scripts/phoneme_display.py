"""Dictionary display symbols remain separate from the acoustic model's collapsed phone classes."""
import cmudict,re
dictionary=cmudict.dict()
arpa={'AA':'ɑ','AE':'æ','AH':'ə','AO':'ɔ','AW':'aʊ','AY':'aɪ','B':'b','CH':'ʧ','D':'d','DH':'ð','EH':'ɛ','ER':'ər','EY':'eɪ','F':'f','G':'g','HH':'h','IH':'ɪ','IY':'i','JH':'ʤ','K':'k','L':'l','M':'m','N':'n','NG':'ŋ','OW':'oʊ','OY':'ɔɪ','P':'p','R':'r','S':'s','SH':'ʃ','T':'t','TH':'θ','UH':'ʊ','UW':'u','V':'v','W':'w','Y':'j','Z':'z','ZH':'ʒ'}
display={'r':'ɹ','ʧ':'tʃ','ʤ':'dʒ','i':'iː','u':'uː'}
def decorate(references):
 for ref in references.values():
  for word_index,word in enumerate(ref['words']):
   phones=[p for p in ref['phones'] if p['word']==word_index];symbols=[p['symbol'] for p in phones]
   for p in phones:p['display']=display.get(p['symbol'],p['symbol'])
   for entry in dictionary.get(word.lower(),[]):
    parts=[];visual=[]
    for phone in entry:
     base=re.sub('[0-9]','',phone);mapped=list(arpa[base]);parts.extend(mapped)
     for i,symbol in enumerate(mapped):
      shown=display.get(symbol,symbol)
      if base=='AH' and not phone.endswith('0'):shown='ʌ'
      if base=='ER' and not phone.endswith('0') and i==0:shown='ɜː'
      visual.append(shown)
    if parts==symbols:
     for p,shown in zip(phones,visual):p['display']=shown
     break
