import unittest,tempfile
import desk as d
from collect import extract

class Desk(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        for field in ['path','review']:
            self.addCleanup(setattr,d,field,getattr(d,field))
            setattr(d,field,d.Path(self.tmp.name)/field)
        self.rows={k:dict(key=k,topic='films',items=[dict(url=k+a,label=a,known=True) for a in d.sources['films']]+[dict(url=k+'z',label='Nice thread',known=False)]) for k in ['1','2']}
        d.save(d.path,self.rows)
    def test_extract(self):
        self.assertEqual(extract('Playing Goldeneye 64','films'),'GoldenEye 007')
        self.assertEqual(extract('ZX Spectrum +2A','first'),'ZX Spectrum +2A')
        self.assertNotEqual(extract('Winampish is fun','retired'),'Winamp')
    def test_gate(self):
        t=d.get()[0]
        self.assertEqual((t['repeat'],t['matched'],t['share']),(2,4,50))
        d.change({**t,'action':'approve'})
        self.assertTrue(d.get()[0]['approved'])
        with self.assertRaises(ValueError):
            d.change({**t,'action':'proof','name':'GoldenEye 007','verdict':['Supported','https://www.reddit.com/test','test']})
        d.change({**t,'action':'label','url':'1GoldenEye 007','label':''})
        self.assertFalse(d.get()[0]['approved'])
        with self.assertRaises(ValueError):d.change({**t,'action':'approve'})
        with self.assertRaises(ValueError):d.change({**d.get()[0],'action':'approve'})
    def test_one_thread(self):
        self.assertTrue(d.assemble({'1':self.rows['1']},{})[0]['blockers'])

if __name__ == "__main__":
    unittest.main()
