import os
import sys
import tempfile
import time
import unittest
from datetime import datetime, timedelta, timezone
from pathlib import Path

SANDBOX = tempfile.TemporaryDirectory(prefix='indoor-retencao-')
os.environ['INDOOR_DATA'] = str(Path(SANDBOX.name) / 'data')
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from modules import ofertas, retencao  # noqa: E402
from storage import DATA, connect, init  # noqa: E402

init()
ofertas.garantir()


def quando(dias): return (datetime.now(timezone.utc) - timedelta(days=dias)).isoformat()


def arquivo(path, idade_dias=0):
    path.parent.mkdir(parents=True, exist_ok=True); path.write_bytes(b'x')
    t = time.time() - idade_dias * 86400; os.utime(path, (t, t)); return path


class Retencao(unittest.TestCase):
    def setUp(self):
        with connect() as db:
            for tabela in ('jobs', 'media', 'logos', 'plans', 'exports', 'events', 'ofertas_renders'): db.execute(f'DELETE FROM {tabela}')
            for job, idade in (('velho', 8), ('novo', 1)):
                db.execute('INSERT INTO jobs(id,title,updated,meta) VALUES(?,?,?,?)', (job, job, quando(idade), '{"editorKind":"video"}'))
                db.execute('INSERT INTO media(id,job,name) VALUES(?,?,?)', (f'm-{job}', job, 'a.mp4'))
                db.execute('INSERT INTO logos VALUES(?,?,1,1)', (f'l-{job}', job))
                db.execute('INSERT INTO exports VALUES(?,?,?)', (f'/x/{job}.mp4', 'd', f'm-{job}'))
                db.execute("INSERT INTO events(job,time,action,detail) VALUES(?,?,'Vídeo importado','{}')", (job, quando(idade)))
                for ext in ('.source', '.mp4', '.png'): arquivo(DATA / 'midias' / f'm-{job}{ext}')
                arquivo(DATA / 'logos' / f'l-{job}.png')
            for ident, status, idade in (('r-velho', 'pronto', 8), ('r-novo', 'pronto', 1), ('r-fila', 'na_fila', 30)):
                db.execute('INSERT INTO ofertas_renders(id,status,criado,terminado) VALUES(?,?,?,?)',
                           (ident, status, quando(idade), quando(idade) if status == 'pronto' else None))
                arquivo(DATA / 'ofertas' / 'renders' / ident / 'video.mp4')
        arquivo(DATA / 'ofertas' / 'cartelas' / 'p-velho' / 'a.jpg', 8)
        arquivo(DATA / 'ofertas' / 'cartelas' / 'p-misto' / 'velha.jpg', 8)
        arquivo(DATA / 'ofertas' / 'cartelas' / 'p-misto' / 'nova.jpg', 1)
        for pasta in ('imagens', 'miniaturas', 'templates', 'modelos'): arquivo(DATA / 'ofertas' / pasta / 'antigo.png', 90)

    def test_sem_dias_nao_apaga_nada(self):
        self.assertEqual(retencao.limpar(0), {})
        with connect() as db: self.assertEqual(db.execute('SELECT COUNT(*) FROM jobs').fetchone()[0], 2)

    def test_apaga_so_o_que_passou_do_prazo(self):
        resumo = retencao.limpar(7)
        self.assertEqual(resumo, {'edicoes': 1, 'arquivos': 5, 'videosOfertas': 1, 'previasCartelas': 2})
        with connect() as db:
            self.assertEqual([r[0] for r in db.execute('SELECT id FROM jobs')], ['novo'])
            self.assertEqual([r[0] for r in db.execute('SELECT id FROM media')], ['m-novo'])
            self.assertEqual([r[0] for r in db.execute('SELECT id FROM logos')], ['l-novo'])
            self.assertEqual([r[0] for r in db.execute('SELECT media FROM exports')], ['m-novo'])
            self.assertEqual(db.execute('SELECT COUNT(*) FROM events').fetchone()[0], 2)  # o Histórico fica
            self.assertEqual(sorted(r[0] for r in db.execute('SELECT id FROM ofertas_renders')), ['r-fila', 'r-novo'])
        self.assertEqual(sorted(p.name for p in (DATA / 'midias').glob('m-*')), ['m-novo.mp4', 'm-novo.png', 'm-novo.source'])
        self.assertFalse((DATA / 'logos' / 'l-velho.png').exists())
        self.assertEqual(sorted(p.name for p in (DATA / 'ofertas' / 'renders').glob('r-*')), ['r-fila', 'r-novo'])
        self.assertFalse((DATA / 'ofertas' / 'cartelas' / 'p-velho').exists())
        self.assertEqual([p.name for p in (DATA / 'ofertas' / 'cartelas' / 'p-misto').iterdir()], ['nova.jpg'])
        for pasta in ('imagens', 'miniaturas', 'templates', 'modelos'):  # nunca limpos
            self.assertTrue((DATA / 'ofertas' / pasta / 'antigo.png').exists(), pasta)


if __name__ == '__main__':
    unittest.main()
