(() => {
 const lang=document.documentElement.lang.toLowerCase().startsWith('ru')?'ru':'en';
 const ru=lang==='ru', prefix=ru?'/ru':'';
 if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion:reduce)').matches){
   const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('revealed');io.unobserve(e.target)}}),{threshold:.18});
   document.querySelectorAll('[data-r4-reveal]').forEach(e=>io.observe(e));
 }
 // One visual index, all six routes remain ordinary links below it.
 document.querySelectorAll('[data-r4-atlas]').forEach(atlas=>{
   const choices=[...atlas.querySelectorAll('[data-r4-atlas-choice]')];
   const optical=atlas.querySelector('.r4-scene-optic'),art=atlas.querySelector('[data-r4-art]');
   choices.forEach(b=>{
     b.hidden=false;
     b.addEventListener('click',()=>{
       const id=b.dataset.r4AtlasChoice;
       choices.forEach(q=>q.setAttribute('aria-pressed',String(q===b)));
       optical.dataset.active=id;
       if(art&&b.dataset.image){
         art.alt=b.dataset.title;
         art.src=b.dataset.image;
         if(!matchMedia('(prefers-reduced-motion:reduce)').matches && typeof art.animate==='function')
           art.animate([{opacity:.5,transform:'translateY(6px) scale(.98)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.18,.68,.22,1)'});
       }
       atlas.querySelector('[data-r4-number]').textContent=String(Number(id)+1).padStart(2,'0')+' / 06';
       atlas.querySelector('[data-r4-title]').textContent=b.dataset.title;
       atlas.querySelector('[data-r4-description]').textContent=b.dataset.description;
       atlas.querySelector('[data-r4-link]').href=b.dataset.href;
     });
   });
 });
 // A local, non-diagnostic decision aid; values never leave the page.
 const suggestions={
   qb:['quickbooks-bookkeeping',ru?'Бухгалтерия в QuickBooks':'QuickBooks bookkeeping'],
   tax:['tax-returns',ru?'Подготовка налоговой декларации':'Tax return preparation'],
   consult:['financial-consulting',ru?'Финансовый разбор':'Financial consulting'],
   payroll:['payroll-li-quarterly',ru?'Payroll и квартальная отчётность':'Payroll and quarterly reporting'],
   sales:['sales-tax-dor-reporting',ru?'Sales Tax и отчётность DOR':'Sales Tax / DOR reporting'],
   formation:['company-formation',ru?'Регистрация бизнеса':'Business formation'],
 };
 document.querySelectorAll('[data-r4-orient]').forEach(orient=>{
   const [situation,deadline,readiness]=[1,2,3].map(i=>orient.querySelector('[data-r4-q="'+i+'"]'));
   const title=orient.querySelector('[data-r4-recommend]'),guide=orient.querySelector('[data-r4-guidance]'),link=orient.querySelector('[data-r4-route]');
   const visited=new Set();
   const note=orient.querySelector('[data-r4-orient-note]');
   const updateProgress=()=>{
     const pending=[1,2,3].find(n=>!visited.has(n));
     orient.querySelectorAll('[data-r4-progress]').forEach(el=>{
       const n=Number(el.dataset.r4Progress);
       el.dataset.status=visited.has(n)?'done':pending===n?'current':'waiting';
     });
     if(note)note.textContent=visited.size===3?(ru?'Ваш ориентир готов — проверьте следующий шаг.':'Your orientation is ready — see the next step.'):(ru?'Уточнено '+visited.size+' из 3 вопросов. Можно написать нам в любой момент.':visited.size+' of 3 questions clarified. You can contact us at any point.');
   };
   const update=()=>{
     const chosen=suggestions[situation.value];
     title.textContent=chosen?chosen[1]:(ru?'Начните с короткого вопроса':'Start with a short question');
     link.href=chosen?prefix+'/services/'+chosen[0]+'.html':prefix+'/contact/#contact-form';
     link.textContent=chosen?(ru?'Посмотреть услугу':'View the service'):(ru?'Задать короткий вопрос':'Ask a short question');
     const parts=[];
     if(deadline.value==='yes')parts.push(ru?'Укажите дату срока в первом обращении.':'Include the deadline date in your first inquiry.');
     else if(deadline.value==='unknown')parts.push(ru?'Если точная дата неизвестна, так и напишите.':'If you do not know the exact date, just say so.');
     else parts.push(ru?'Можно спокойно начать с описания вопроса.':'You can start by describing the question.');
     if(readiness.value==='period')parts.push(ru?'Укажите период и вид вопроса.':'Tell us the period and type of question.');
     if(readiness.value==='records')parts.push(ru?'Перечислите типы документов, не прикладывая их.':'List the types of records without attaching them.');
     parts.push(ru?'Не отправляйте номера EIN, SSN/ITIN, банковские данные, пароли или документы.':'Do not send EIN, SSN/ITIN, bank details, passwords or documents.');
     guide.textContent=parts.join(' ');
   };
   [situation,deadline,readiness].forEach((el,i)=>el.addEventListener('change',()=>{
     if(el.value)visited.add(i+1);else visited.delete(i+1);
     updateProgress();update();
   }));
 });
 // Preserve the original field names, consent, method, recipient endpoint, and reply-to behavior.
 document.querySelectorAll('[data-fs-r4-contact-form]').forEach(form=>{
   const status=form.querySelector('[data-form-status]'), method=form.querySelector('#contact-method'), phone=form.querySelector('#contact-phone');
   const submit=form.querySelector('[type=submit]');
   const fields=[...form.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not(.hp-field),select,textarea')];
   const messages=ru?{
    required:'Заполните поле.',email:'Укажите корректный email.',phone:'Укажите телефон, если выбрали связь по телефону.',phoneFormat:'Проверьте номер телефона.',short:'Добавьте сообщение минимум из 12 символов.',
    invalid:'Проверьте выделенные поля.',success:'Спасибо. Сообщение отправлено. Мы рассмотрим вопрос и свяжемся с вами.',error:'Не удалось отправить сообщение. Попробуйте ещё раз или свяжитесь с нами по email.'
   }:{
    required:'Please complete this field.',email:'Please enter a valid email address.',phone:'Enter a phone number if you prefer a phone call.',phoneFormat:'Please check your phone number.',short:'Please enter at least 12 characters.',
    invalid:'Please check the highlighted fields.',success:'Thank you. Your message was sent. We will review your question and follow up.',error:'Your message could not be sent. Please try again or contact us by email.'
   };
   const initialDescriptions=new Map(fields.map(f=>[f,(f.getAttribute('aria-describedby')||'').split(/\s+/).filter(Boolean)]));
   const phoneRequired=()=>/^(Phone|Телефон)$/i.test(method.value.trim());
   const updatePhone=()=>{phone.required=phoneRequired();phone.setAttribute('aria-required',String(phone.required))};
   const setError=(field,message)=>{
     const wrap=field.closest('.contact-field'),error=wrap?.querySelector('.field-error');
     wrap?.classList.toggle('has-error',Boolean(message));
     field.setAttribute('aria-invalid',String(Boolean(message)));
     const ids=new Set(initialDescriptions.get(field));
     if(error){error.textContent=message||'';if(message&&error.id)ids.add(error.id)}
     if(ids.size)field.setAttribute('aria-describedby',[...ids].join(' '));else field.removeAttribute('aria-describedby');
     return !message;
   };
   const validate=(field)=>{
     const value=field.value.trim();
     let message='';
     if(field===phone){
       if(phoneRequired()&&!value) message=messages.phone;
       else if(value&&(!/^[+\d().\-\s]+$/.test(value)||value.replace(/\D/g,'').length<7||value.replace(/\D/g,'').length>15))message=messages.phoneFormat;
     }else if(field.required&&!value)message=field.dataset.error||messages.required;
     else if(field.type==='email'&&value&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))message=messages.email;
     else if(field.name==='message'&&value.length<12)message=messages.short;
     return setError(field,message);
   };
   const showStatus=(message,error)=>{status.textContent=message;status.classList.toggle('is-visible',Boolean(message));status.classList.toggle('is-error',Boolean(error))};
   updatePhone();
   fields.forEach(field=>{
     field.addEventListener('blur',()=>validate(field));
     field.addEventListener('input',()=>{if(field.getAttribute('aria-invalid')==='true')validate(field)});
   });
   method.addEventListener('change',()=>{updatePhone();if(phone.required||phone.getAttribute('aria-invalid')==='true')validate(phone)});
   let sending=false;
   form.addEventListener('submit',async e=>{
     e.preventDefault();if(sending)return;
     showStatus('',false); if(form.querySelector('.hp-field').value)return;
     updatePhone();
     const invalid=fields.filter(field=>!validate(field));
     if(invalid.length){showStatus(messages.invalid,true);invalid[0].focus();return}
     const endpoint=form.dataset.formEndpoint;
     if(!endpoint){showStatus(messages.error,true);return}
     const data=new FormData(form);data.set('_replyto',form.querySelector('#contact-email').value.trim());
     sending=true;submit.disabled=true;
     try {
       const response=await fetch(endpoint,{method:'POST',headers:{Accept:'application/json','Content-Type':'application/x-www-form-urlencoded;charset=UTF-8'},body:new URLSearchParams(data).toString()});
       if(!response.ok)throw new Error('request failed');
       form.reset();updatePhone();fields.forEach(f=>setError(f,''));showStatus(messages.success,false);
     }catch(err){showStatus(messages.error,true)}finally{sending=false;submit.disabled=false}
   });
 });
})();
