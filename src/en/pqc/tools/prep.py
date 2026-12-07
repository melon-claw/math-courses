import re,sys,glob
for p in sorted(glob.glob('/tmp/build-en/'+(sys.argv[1] if len(sys.argv)>1 else 'src')+'/*.md')):
    out=[];code=False
    for line in open(p):
        if line.startswith('```'): code=not code
        if not code and not line.startswith('---') :
            line=re.sub(r'"([^"\n]+?)"',r'“\1”',line)
        out.append(line)
    open('/tmp/build-en/prep_'+(sys.argv[1] if len(sys.argv)>1 else 'src')+'/'+p.split('/')[-1],'w').write(''.join(out))
