"""Retenção no servidor: INDOOR_RETENCAO_DIAS apaga o que ficou parado esse tempo. Sem a variável (app local), nada é apagado.

Apaga:
- edições de Imagens/Vídeos sem alteração há N dias (jobs.updated): a edição, suas mídias e logos, com os arquivos.
  O Histórico (events) fica, como registro do que foi feito.
- vídeos gerados nas Ofertas terminados há N dias (pasta renders/<id> e a linha em ofertas_renders).
- prévias de cartelas das Ofertas (ofertas/cartelas) sem uso há N dias: são cache e o app as gera de novo.
Nunca toca na biblioteca de imagens das Ofertas (imagens/miniaturas), templates, modelos, pedidos, encartes nem lotes.
"""
import os
import shutil
import threading
import time
from contextlib import nullcontext
from datetime import datetime, timedelta, timezone

from storage import DATA, connect

DIAS = int(os.environ.get('INDOOR_RETENCAO_DIAS') or 0)
INTERVALO = 6 * 3600  # segundos entre limpezas
FIM_RENDER = ('pronto', 'cancelado', 'falhou', 'interrompido')  # nunca apaga o que está na fila ou gerando


def limpar(dias=DIAS, lock=None):
    """-> resumo do que foi apagado. As linhas saem do banco sob o lock; os arquivos são apagados depois, fora dele."""
    if dias <= 0: return {}
    corte = (datetime.now(timezone.utc) - timedelta(days=dias)).isoformat()
    arquivos, pastas = [], []
    with lock or nullcontext(), connect() as db:
        jobs = [r[0] for r in db.execute('SELECT id FROM jobs WHERE updated < ?', (corte,))]
        for job in jobs:
            media = [r[0] for r in db.execute('SELECT id FROM media WHERE job=?', (job,))]
            logos = [r[0] for r in db.execute('SELECT id FROM logos WHERE job=?', (job,))]
            arquivos += [DATA / 'midias' / (m + ext) for m in media for ext in ('.source', '.mp4', '.m4a', '.png')]
            arquivos += [DATA / 'logos' / (l + '.png') for l in logos]
            db.executemany('DELETE FROM exports WHERE media=?', [(m,) for m in media])
            for tabela in ('media', 'logos', 'plans'): db.execute(f'DELETE FROM {tabela} WHERE job=?', (job,))
            db.execute('DELETE FROM jobs WHERE id=?', (job,))
        renders = []
        if db.execute("SELECT 1 FROM sqlite_master WHERE type='table' AND name='ofertas_renders'").fetchone():
            renders = [r[0] for r in db.execute(
                f"SELECT id FROM ofertas_renders WHERE status IN ({','.join('?' * len(FIM_RENDER))}) AND COALESCE(terminado, criado) < ?",
                (*FIM_RENDER, corte))]
            db.executemany('DELETE FROM ofertas_renders WHERE id=?', [(r,) for r in renders])
            pastas += [DATA / 'ofertas' / 'renders' / r for r in renders]
    for f in arquivos: f.unlink(missing_ok=True)
    for p in pastas: shutil.rmtree(p, ignore_errors=True)
    limite = time.time() - dias * 86400
    cartelas = 0
    for pedido in (DATA / 'ofertas' / 'cartelas').glob('*'):
        if not pedido.is_dir(): continue
        for f in pedido.iterdir():
            if f.is_file() and f.stat().st_mtime < limite: f.unlink(missing_ok=True); cartelas += 1
        if not any(pedido.iterdir()): pedido.rmdir()
    return {'edicoes': len(jobs), 'arquivos': len(arquivos), 'videosOfertas': len(renders), 'previasCartelas': cartelas}


def iniciar(lock=None):
    """Thread que limpa ao subir e a cada INTERVALO. Não faz nada sem INDOOR_RETENCAO_DIAS."""
    if DIAS <= 0: return
    def laco():
        while True:
            try: print(f'[retenção {DIAS} dias]', limpar(DIAS, lock), flush=True)
            except Exception as exc: print('[retenção] falhou:', exc, flush=True)
            time.sleep(INTERVALO)
    threading.Thread(target=laco, daemon=True, name='retencao').start()
