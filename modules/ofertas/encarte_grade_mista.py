"""Associação por oferta para páginas densas com grades e destaques independentes."""
import re
import pymupdf


def extrair_grade(page,doc,selos,objetos,imagens,spans,caracteres,precos_selo,numero):
    from .encarte import _foto,_unidade,avisos,_complemento,_tokens_preco
    from .encarte_selos import _foto_sem_transparencia
    from .tags import separar as separar_tags
    centro=lambda r:(r.tl+r.br)/2
    alturas=sorted(s[0].height for s in selos)
    altura=alturas[len(alturas)//2]
    # títulos pequenos em painéis de destaque (3,76 pt no "Bem+ Proteína", selo de 38 pt): mínimo de 9% do selo
    candidatos=[s for s in spans if max(3.5,altura*.09)<s[2]<altura*.42
                and re.search('[A-Za-zÀ-ú]',s[1]) and '$' not in s[1]
                and not re.fullmatch(r'cada|kg|un|100g|CLUBE DE DESCONTO',s[1],re.I)
                and not any(r[0].contains(centro(s[0])) for r in selos)]
    grupos=[]
    for s in sorted(candidatos,key=lambda s:(s[0].y0,s[0].x0)):
        op=[g for g in grupos if abs(g['size']-s[2])<.5
            and -s[2]*.4<s[0].y0-g['last'].y1<s[2]*.8   # linhas com entrelinha apertada se sobrepõem um pouco
            and min(g['rect'].x1,s[0].x1)-max(g['rect'].x0,s[0].x0)>min(g['rect'].width,s[0].width)*.3]
        if op:
            g=min(op,key=lambda g:abs(centro(g['rect']).x-centro(s[0]).x))
            g['rect']|=s[0];g['last']=s[0];g['text']+=' '+s[1]
        else:grupos.append(dict(rect=pymupdf.Rect(s[0]),last=s[0],size=s[2],text=s[1]))
    def distancia_titulo(g,r):
        t=g['rect']
        lateral=t.x1<=r.x0+5 and -5<=r.x0-t.x1<r.width and abs(centro(t).y-centro(r).y)<r.height   # título encostado à esquerda do selo
        if t.y0>r.y0 and not lateral:return float('inf')
        dx=abs(centro(t).x-(centro(r).x-r.width*.3))/r.width
        dy=max(0,r.y0-t.y1)/r.height
        return dx*dx*5+dy*.35
    pares=sorted((distancia_titulo(g,s[0]),i,j) for i,s in enumerate(selos) for j,g in enumerate(grupos))
    usados=set();titulos={}
    for distancia,i,j in pares:
        if i not in titulos and j not in usados and distancia<8:
            titulos[i]=grupos[j];usados.add(j)
    fotos={i:[] for i in range(len(selos))}
    ids_selos={s[1] for s in selos}
    # Uma foto situada abaixo dos selos dentro de uma arte composta não pertence
    # ao produto da linha seguinte. Essa região será recortada da própria arte.
    fundos_compostos=[]
    for im in imagens:
        if im[1] in ids_selos or im[0].get_area()>=page.rect.get_area()*.25 or im[0].width<altura*3 or im[0].height<altura*2:continue
        contidos=[s[0] for s in selos if im[0].contains(centro(s[0]))]
        if 0<len(contidos)<=2 and im[0].y1>max(r.y1 for r in contidos)+altura*.5:
            fundos_compostos.append((im[0],max(r.y1 for r in contidos)))
    # selos sem nenhuma imagem encostando por cima: a foto deles, se houver, fica embaixo
    sem_acima=[s for s in selos if not any(o[0].y0<s[0].y0 and o[0].y1>s[0].y0-s[0].height*.6
                                          and o[0].x0<s[0].x1 and s[0].x0-s[0].width<o[0].x1 for o in objetos)]
    for im in objetos:
        if any(f.contains(im[0]) and centro(im[0]).y>fim for f,fim in fundos_compostos):continue  # inteira dentro: o painel da Yoki tem margem transparente sobre o molho
        # painel sem transparência com várias ofertas (carvão e acendedor): cada uma recorta o seu lado mais adiante
        if not im[2] and sum(im[0].contains(centro(s[0])) for s in selos)>=2:continue
        # Foto colada embaixo de um selo, sem nome entre os dois (bebidas do encarte de Ano Novo Uniforça 2026),
        # é desse selo, não do da fileira de baixo: fica para a faixa "foto embaixo do selo" mais adiante.
        if any(-s[0].height*.25<=im[0].y0-s[0].y1<s[0].height and abs(centro(im[0]).x-centro(s[0]).x)<s[0].width*.75 and im[0].width<s[0].width*2
               and not any(s[0].y1-2<=g['rect'].y0 and g['rect'].y1<=im[0].y0+2 and g['rect'].x0<im[0].x1 and im[0].x0<g['rect'].x1 for g in grupos)
               for s in sem_acima):continue
        op=[]
        for i,selo in enumerate(selos):
            r=selo[0]
            if im[0].y0>=r.y1 or im[0].y1>r.y1+r.height*.8:continue
            if r.y0-im[0].y1>r.height*2:continue
            titulo=titulos.get(i)
            if titulo and titulo['rect'].y1<r.y0-r.height*.5 and im[0].y1<titulo['rect'].y0-r.height*.4:continue
            alvo=centro(r).x-r.width*.4
            dx=max(im[0].x0-alvo,0,alvo-im[0].x1)/r.width
            dy=max(0,r.y0-im[0].y1)/r.height
            dc=abs(centro(im[0]).x-alvo)/r.width
            op.append((dx*dx*5+dy*dy+dc*.1,i))
        if op:
            distancia,i=min(op)
            if distancia<4:fotos[i].append(im)
    # Cópias encostadas da mesma imagem (4 garrafas de whisky em fila) são um produto só: as mais
    # distantes do selo ficavam de fora. Só entram cópias que não foram para outra oferta.
    soltas=[im for im in objetos if not any(im in p for p in fotos.values())
            and not any(f.contains(im[0]) and centro(im[0]).y>fim for f,fim in fundos_compostos)]
    mudou=True
    while mudou:
        mudou=False
        for im in soltas[:]:
            for i,p in fotos.items():
                if any(im[1]==o[1] and abs(im[0].y0-o[0].y0)<min(im[0].height,o[0].height)*.25
                       and max(im[0].x0,o[0].x0)-min(im[0].x1,o[0].x1)<max(im[0].width,o[0].width)*.6 for o in p):
                    p.append(im);soltas.remove(im);mudou=True;break
    # Faixa com a foto embaixo do selo, centrada nele (vinhos no rodapé do encarte de Natal Uniforça 2026):
    # só para ofertas sem foto acima, e só com imagens que nenhuma outra oferta pegou.
    # Cópias encostadas da mesma imagem vão juntas para o selo mais próximo do centro do grupo: uma
    # cópia do Red Label escondida atrás da Ypióca era do whisky, não da cachaça.
    sem_foto=[i for i in range(len(selos)) if not fotos[i]]
    grupos_abaixo=[]
    for im in soltas:
        g=next((g for g in grupos_abaixo if any(im[1]==o[1] and abs(im[0].y0-o[0].y0)<min(im[0].height,o[0].height)*.25
                and max(im[0].x0,o[0].x0)-min(im[0].x1,o[0].x1)<max(im[0].width,o[0].width)*.6 for o in g)),None)
        if g:g.append(im)
        else:grupos_abaixo.append([im])
    for g in grupos_abaixo:
        caixa=pymupdf.Rect(g[0][0])
        for im in g[1:]:caixa|=im[0]
        op=[(abs(centro(caixa).x-centro(selos[i][0]).x),i) for i in sem_foto
            if selos[i][0].y1-selos[i][0].height*.25<=caixa.y0<selos[i][0].y1+selos[i][0].height*1.5
            and abs(centro(caixa).x-centro(selos[i][0]).x)<selos[i][0].width]
        if op:
            fotos[min(op)[1]].extend(g)
            for im in g:soltas.remove(im)
    # Imagem pequena solta dentro de um painel de uma oferta só (o +18 no canto do destaque do whisky):
    # é dessa oferta e vira tag. Só junta a quem já tem foto, para a tag nunca virar a foto do produto.
    for im in soltas:
        for painel in imagens:
            if painel[2] or painel[1] in ids_selos or not painel[0].contains(im[0]) or im[0].get_area()>painel[0].get_area()*.1:continue
            dentro=[i for i,s in enumerate(selos) if painel[0].contains(centro(s[0]))]
            if len(dentro)==1 and fotos[dentro[0]]:
                fotos[dentro[0]].append(im);break
    ids_selos={s[1] for s in selos}
    resultado=[]
    for i,selo in enumerate(selos):
        r=selo[0];titulo=titulos.get(i);partes=fotos[i]
        # sem título: a oferta entra com o nome vazio (aviso "Nome não identificado") em vez de derrubar o encarte
        nome=titulo['text'] if titulo else '';principal=precos_selo[id(selo)]
        extra,caixa_extra=_complemento(spans,principal[0])
        faixa=pymupdf.Rect(r.x0-r.width*.9,r.y0-r.height*.8,r.x1,r.y1+r.height*.7)
        normais=[c for c in caracteres if faixa.contains(centro(c[0]))
                 and not any(s[0].contains(centro(c[0])) for s in selos)
                 and (not caixa_extra or not caixa_extra.contains(centro(c[0])))]
        tokens=[t for t in _tokens_preco(spans) if faixa.contains(centro(t[0]))
                and not any(s[0].contains(centro(t[0])) for s in selos)
                and not (t[0].y0>r.y1 and t[0].x0>=r.x0)
                and (not caixa_extra or not caixa_extra.intersects(t[0]))]
        normal=min(tokens,key=lambda t:(max(r.x0-t[0].x1,0)+abs(t[0].y0-r.y0)*.5)/max(1,t[2])**2) if tokens else numero(normais)
        unidades=[s for s in spans if r.contains(centro(s[0])) and re.fullmatch(r'KG|CADA|UN|100g',s[1],re.I)]
        unidade=_unidade(unidades,principal[0]).upper()
        if unidade=='100G':unidade='100g'
        por,de=principal[1],normal[1] if normal else ''
        notas=avisos(nome,por,de,unidade)
        area=pymupdf.Rect(r)|titulo['rect'] if titulo else pymupdf.Rect(r)
        partes,tags=separar_tags(doc,partes,nome,page)  # +18, logo da marca: tags, não a foto
        com_fundo=not partes or not any(im[2] for im in partes)  # foto sai com o fundo da arte: tirar na importação
        if partes:
            # painel sem transparência com título e preços dentro (ex.: bandeja sobre fogo): só o lado da foto
            png=_foto_sem_transparencia(page,partes,[(titulo['rect'],nome,0)] if titulo else [],r,normal) if not any(im[2] for im in partes) else None
            if png:notas.append('Foto com o fundo do encarte: o PDF não traz o produto recortado')
            else:png=_foto(doc,partes)
            for im in partes:area|=im[0]
        else:
            # Algumas artes trazem produto e fundo unidos em uma única imagem.
            # Recorta só a região da foto abaixo do preço, sem incluir o selo.
            fundos=[im for im in imagens if im[1] not in ids_selos and im[0].contains(centro(r))
                    and im[0].get_area()<page.rect.get_area()*.25]
            abaixo=[im for im in fundos if im[0].y1>r.y1+r.height*.5]
            if not fundos:raise ValueError(f'Não foi possível isolar a foto de {nome}. Marque essa oferta na página.')
            fundo=min(abaixo or fundos,key=lambda im:im[0].get_area())[0]
            vizinhos=sorted([s[0] for s in selos if fundo.contains(centro(s[0])) and abs(s[0].y0-r.y0)<r.height],key=lambda s:s.x0)
            pos=vizinhos.index(r)
            if abaixo:
                esquerda=fundo.x0+2 if pos==0 else (vizinhos[pos-1].x1+r.x0)/2
                direita=fundo.x1-2 if pos==len(vizinhos)-1 else (r.x1+vizinhos[pos+1].x0)/2
                recorte=pymupdf.Rect(esquerda,max(s.y1 for s in vizinhos)+3,direita,fundo.y1-2)
            else:
                # painel com vários produtos lado a lado e o texto à direita de cada foto (carvão e acendedor
                # do encarte de Ano Novo Uniforça 2026): do texto da oferta anterior até o texto desta
                textos=[r]+([titulo['rect']] if titulo else [])+([normal[0]] if normal else [])
                esquerda=fundo.x0+2 if pos==0 else vizinhos[pos-1].x1+2
                recorte=pymupdf.Rect(esquerda,fundo.y0+2,min(t.x0 for t in textos)-2,fundo.y1-2)
            if recorte.is_empty or recorte.height<15:raise ValueError(f'Confira o recorte de {nome} na página.')
            png=page.get_pixmap(matrix=pymupdf.Matrix(3,3),clip=recorte,alpha=False).tobytes('png')
            area|=recorte
            notas.append('Foto unida ao fundo na arte: confira o recorte e troque a imagem se necessário')
        extra,caixa_extra=_complemento(spans,principal[0])
        if caixa_extra:area|=caixa_extra
        resultado.append({'nome':nome,'por':por,'de':de,'unidade':unidade,**extra,
                          'avisos':notas,'pagina':page.number+1,'area':[round(v,1) for v in area],'png':png,'tags':tags,
                          **({'removerfundo':True} if com_fundo else {})})
    return sorted(resultado,key=lambda it:(round(it['area'][1]/70),it['area'][0]))
