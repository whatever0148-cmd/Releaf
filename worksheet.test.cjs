const test = require('node:test')
const assert = require('node:assert/strict')
const html = require('node:fs').readFileSync(__dirname+'/index.html','utf8')
const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)]
const {manifest,plan,quote,impose} = Function(scripts[0][1]+';return {manifest,plan,quote,impose}')()
new Function(scripts[1][1]) // Check UI script syntax offline.
const old = manifest('1, 2 3 4 5 6 7 8 9 10 11 12')
const revision = old.with(4,'5b')
const sources = pages => plan(old,pages).map(r=>r.source)
test('revision, center insert, append, outer wrap',()=>{
  assert.deepEqual(sources(revision),[1,2,null])
  assert.deepEqual(sources(old.toSpliced(6,0,...'ABCD')),[1,2,3,null])
  assert.deepEqual(sources(old.concat([...'ABCD'])),[null,null,null,null])
  assert.deepEqual(sources(['a','b',...old,'c','d']),[null,1,2,3])
  assert.deepEqual(impose(revision)[2],['8','5b','6','7'])
})
test('duplicates consume stock once and face order matters',()=>{
  assert.deepEqual(plan(Array(8).fill('x'),Array(12).fill('x')).map(r=>r.source),[1,2,null])
  assert.equal(plan([...'abcd'],[...'acbd'])[0].source,null)
})
test('fold sweep through 128 pages with every single revision and padding',()=>{
  for(let n=1;n<=128;n++){
    const before=Array.from({length:n},(_,i)=>String(i%7))
    for(let i=0;i<n;i++){
      const after=before.with(i,'new')
      const stock=impose(before)
      const rows=plan(before,after)
      assert.equal(rows.filter(r=>!r.source).length,1)
      let book=[]
      for(const {ids,source} of rows.reverse()){
        const [last,first,second,penultimate]=source?stock[source-1]:ids
        if(source) stock[source-1]=null
        book=[first,second,...book,penultimate,last]
      }
      assert.deepEqual(book,after.concat(Array((4-n%4)%4).fill(null)))
    }
  }
})
test('cost in cents for 100 copies, break-even and reversal',()=>{
  const rows=plan(old,revision)
  assert.deepEqual(quote(rows,'12','8.00'),{fresh:100,full:3600,reuse:2000,difference:1600})
  assert.equal(quote(rows,'12','24').difference,0)
  assert.equal(quote(rows,'12','24.01').difference,-1)
})
test('no matches show only full price regardless of handling',()=>{
  const rows=plan(old,old.concat([...'ABCD']))
  for(const handling of ['8','0','']) {
    assert.deepEqual(quote(rows,'12',handling),{fresh:400,full:4800})
  }
})
test('invalid manifests and prices',()=>{
  for(const text of ['', ' ', ',a','x, ,y','a,']) assert.throws(()=>manifest(text))
  for(const value of ['','-1','1e2','NaN','1.234','99999999999999999999']){
    assert.throws(()=>quote(plan(old,old),value,'5'))
    assert.throws(()=>quote(plan(old,old),'5',value))
  }
})
