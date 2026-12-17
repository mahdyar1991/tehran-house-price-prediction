(function(){
  'use strict';

  /* ── ابزار اعداد فارسی ── */
  var FA='۰۱۲۳۴۵۶۷۸۹';
  function toFa(s){return String(s).replace(/\d/g,function(d){return FA[d];});}
  function fmt(n){return toFa(Math.round(n).toLocaleString('en-US'));}

  /* ── سوییچ‌ها ── */
  document.querySelectorAll('.sw').forEach(function(sw){
    sw.addEventListener('click',function(){sw.classList.toggle('on');});
  });

  /* ── دراپ‌داون ── */
  var dd=document.getElementById('districtDD'),
      btn=document.getElementById('ddBtn'),
      list=document.getElementById('ddList'),
      search=document.getElementById('ddSearch'),
      text=document.getElementById('ddText'),
      hidden=document.getElementById('address'),
      opts=Array.prototype.slice.call(list.querySelectorAll('.dd-opt'));

  function openDD(){dd.classList.add('open');search.value='';filter('');setTimeout(function(){search.focus();},80);}
  function closeDD(){dd.classList.remove('open');}
  btn.addEventListener('click',function(e){e.stopPropagation();dd.classList.contains('open')?closeDD():openDD();});
  document.addEventListener('click',function(e){if(!dd.contains(e.target))closeDD();});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')closeDD();});

  function filter(q){
    q=q.trim().toLowerCase();var visible=0;
    opts.forEach(function(o){
      var hit=!q||o.textContent.toLowerCase().indexOf(q)>-1||o.dataset.val.toLowerCase().indexOf(q)>-1;
      o.style.display=hit?'':'none';if(hit)visible++;
    });
    var empty=list.querySelector('.dd-empty');
    if(!visible&&!empty){
      var d=document.createElement('div');d.className='dd-empty';d.textContent='محله‌ای یافت نشد';
      list.appendChild(d);
    }else if(visible&&empty){empty.remove();}
  }
  search.addEventListener('input',function(){filter(this.value);});

  opts.forEach(function(o){
    o.addEventListener('click',function(){
      opts.forEach(function(x){x.classList.remove('sel');});
      o.classList.add('sel');
      text.textContent=o.textContent.trim();
      text.classList.remove('ph');
      hidden.value=o.dataset.val;
      closeDD();
    });
  });

  /* ── ارسال و نتیجه ── */
  var submit=document.getElementById('btn'),
      result=document.getElementById('result');

  function readNum(id){
    var v=String(document.getElementById(id).value).replace(/[۰-۹]/g,function(d){return FA.indexOf(d);});
    return parseFloat(v);
  }

  submit.addEventListener('click',function(){
    var area=readNum('area'),room=readNum('room'),addr=hidden.value;
    if(!area||area<20||area>2000){alert('متراژ را به‌درستی وارد کنید (۲۰ تا ۲۰۰۰ متر).');return;}
    if(isNaN(room)||room<0||room>10){alert('تعداد اتاق خواب معتبر نیست.');return;}
    if(!addr){openDD();return;}

    submit.disabled=true;
    submit.innerHTML='<span class="spin"></span> در حال محاسبه…';

    fetch('/predict',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({
        area:area,room:room,address:addr,
        parking:document.querySelector('[data-key=parking]').classList.contains('on'),
        warehouse:document.querySelector('[data-key=warehouse]').classList.contains('on'),
        elevator:document.querySelector('[data-key=elevator]').classList.contains('on')
      })
    })
    .then(function(r){return r.json();})
    .then(function(data){
      if(!data.ok)throw new Error(data.error||'خطای سرور');
      var p=data.price;
      document.getElementById('priceMain').textContent=fmt(p);
      document.getElementById('priceMin').textContent=fmt(p*0.93);
      document.getElementById('priceMax').textContent=fmt(p*1.07);
      document.getElementById('priceUsd').textContent=fmt(data.price_usd)+' $';
      document.getElementById('mArea').textContent=toFa(area)+' متر';
      document.getElementById('mRoom').textContent=toFa(room);
      document.getElementById('mAddr').textContent=text.textContent;
      var now=new Date();
      document.getElementById('resDate').textContent='تاریخ برآورد: '+toFa(now.toLocaleDateString('fa-IR'));
      result.classList.remove('shown');void result.offsetWidth;
      result.classList.add('shown');
      result.scrollIntoView({behavior:'smooth',block:'nearest'});
    })
    .catch(function(e){alert('خطا: '+e.message);})
    .finally(function(){
      submit.disabled=false;
      submit.textContent='محاسبه قیمت ملک';
    });
  });
})();
