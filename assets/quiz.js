(function(){
  var el=document.getElementById('quiz-data');
  if(!el) return;
  var qs=JSON.parse(el.textContent);
  var box=document.getElementById('quiz-box');
  var letters=['A','B','C','D'];
  qs.forEach(function(q,i){
    var d=document.createElement('div');
    d.className='ph-q';
    var p=document.createElement('p');
    p.textContent=(i+1)+'. '+q.q;
    d.appendChild(p);
    q.a.forEach(function(opt,j){
      var l=document.createElement('label');
      var inp=document.createElement('input');
      inp.type='radio'; inp.name='q'+i; inp.value=j;
      l.appendChild(inp);
      l.appendChild(document.createTextNode(letters[j]+'. '+opt));
      d.appendChild(l);
    });
    var fb=document.createElement('div');
    fb.className='fb'; fb.id='fb'+i;
    d.appendChild(fb);
    box.appendChild(d);
  });
  function check(){
    var score=0;
    qs.forEach(function(q,i){
      var sel=document.querySelector('input[name=q'+i+']:checked');
      var fb=document.getElementById('fb'+i);
      if(!sel){fb.className='fb no';fb.textContent='Choose an answer.';return;}
      if(parseInt(sel.value,10)===q.c){
        score++; fb.className='fb ok'; fb.textContent='Correct. '+(q.why||'');
      } else {
        fb.className='fb no';
        fb.textContent='Not yet. The answer is '+letters[q.c]+'. '+(q.why||'');
      }
    });
    var out=document.getElementById('quiz-score');
    out.textContent='Score: '+score+' / '+qs.length;
  }
  function reset(){
    document.querySelectorAll('#quiz-box input').forEach(function(i){i.checked=false;});
    document.querySelectorAll('#quiz-box .fb').forEach(function(f){f.textContent='';f.className='fb';});
    document.getElementById('quiz-score').textContent='';
  }
  document.getElementById('quiz-check').addEventListener('click',check);
  document.getElementById('quiz-reset').addEventListener('click',reset);
})();
