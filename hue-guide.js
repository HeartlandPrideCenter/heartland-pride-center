(() => {
  'use strict';
  const campaign='https://givebutter.com/building-heartland-pride-center-aavkix';
  const topic = {
    resources: {label:'Find resources', answer:'HPC’s resource directory is a place to start when you need affirming services, health resources, housing assistance or community support. Explore the available referrals by category.', links:[['Resource directory','resources.html#resource-finder'],['Contact HPC','contact.html']]},
    health: {label:'Health & prevention', answer:'HPC is building HIV prevention education, peer support and wellness initiatives. Our programs page explains the work underway, and the resource directory can help you find existing providers and referrals. Contact HPC for the latest availability.', links:[['Programs & services','programs.html'],['Find health resources','resources.html#resource-finder']]},
    business: {label:'Affirming businesses', answer:'The Land of Hearts is the HPC Affirming Business Network. Explore the directory or learn how a local business can apply to be reviewed for inclusion.', links:[['Explore the network','business-network.html'],['Apply to join','business-network.html#join-network']]},
    volunteer: {label:'Volunteer', answer:'HPC is developing local outreach, events, resource navigation and community programs. You can express interest in volunteering or get in touch with questions about helping.', links:[['Volunteer opportunities','volunteer.html'],['Contact HPC','contact.html']]},
    donate: {label:'Donate', answer:'Your support helps HPC acquire outreach supplies, educational materials, technology and the resources needed to build its programs. Givebutter is HPC’s existing fundraising platform.', links:[['Donate through Givebutter',campaign],['Ways to support HPC','support.html']]},
    partner: {label:'Partner with HPC', answer:'HPC welcomes clinics, nonprofits, businesses, agencies, civic groups and community allies interested in collaborating, mentoring, sponsorship or in-kind support.', links:[['Partnership opportunities','partners.html'],['Ways to support HPC','support.html']]},
    crisis: {label:'Immediate support', answer:'If you or someone else is in immediate danger, call 911. If you are in emotional distress, you can call or text 988 in the United States. I’m a website guide, not a crisis counselor. HPC’s immediate support page has additional crisis and emergency resources.', links:[['Immediate support','crisis.html']]},
    contact: {label:'Contact HPC', answer:'You can reach Heartland Pride Center at info@heartlandpridecenter.org or use the contact page.', links:[['Contact page','contact.html'],['Email HPC','mailto:info@heartlandpridecenter.org']]},
    about: {label:'About HPC', answer:'Heartland Pride Center is a grassroots Florida nonprofit founded in Lake Wales. HPC is developing an LGBTQ+ community resource hub for Polk County and Florida’s Heartland. LGBTQ+ people, families, allies and neighbors are welcome.', links:[['About HPC','about.html'],['Our programs','programs.html']]},
    hue: {label:'About Hue', answer:'I’m Hue, the Living Rainbow. I’m made of fluid rainbow metal with no fixed form. I can shapeshift and express myself through color. Heartland Pride Center is my home, and I’m here to help you find your way around.', links:[['About Hue','hue.html']]},
    events: {label:'Events', answer:'For current outreach opportunities and community updates, connect with HPC on its social channels or contact the organization. There is no live event calendar on this website.', links:[['Contact HPC','contact.html'],['HPC on Facebook','https://www.facebook.com/people/Heartland-Pride-Center/61577565114125/']]},
    privacy: {label:'Privacy', answer:'I use prepared HPC information. Your questions are processed on this page; they are not transmitted to an AI service or stored. Please avoid entering private medical or personal details.', links:[['Privacy information','privacy.html']]}
  };
  const rules=[
    ['crisis', /\b(suicid\w*|self.harm|kill myself|end my life|911|988|emergency|crisis|immediate danger)\b/],
    ['privacy', /\b(privacy|confidential|anonymous|store|data|private|safe to share)\b/],
    ['donate', /\b(donat\w*|givebutter|giving|fundrais\w*|contribut\w*|financial support|money|fund\w*)\b/],
    ['partner', /\b(partner\w*|sponsor\w*|collaborat\w*|mentor\w*|in.kind)\b/],
    ['business', /\b(business\w*|land of hearts|shop\w*|restaurant\w*|merchant\w*)\b/],
    ['volunteer', /\b(volunteer\w*|get involved|help out|join hpc)\b/],
    ['health', /\b(hiv|sti|std|prep|pep|test\w*|prevent\w*|wellness|health|peer support|program\w*)\b/],
    ['resources', /\b(resource\w*|referral\w*|housing|food|shelter|provider\w*|support group|counsel\w*|mental health|help|directory)\b/],
    ['gallery', /\b(gallery|photos?|pictures?|images?)\b/],
    ['events', /\b(event\w*|calendar|meetup\w*|gathering\w*|social media)\b/],
    ['contact', /\b(contact|email|phone|reach|address|hours|opening|location|where are|talk to someone)\b/],
    ['hue', /\b(hue|rainbow|shapeshift\w*|mascot|ambassador|who are you|your name)\b/],
    ['about', /\b(hpc|heartland pride|who|mission|founder|about|purpose|lake wales|polk|lgbtq\w*)\b/]
  ];
  topic.gallery = {answer:'Explore HPC’s Community Gallery for illustrative scenes of community connection, service and celebrations. The current images are AI-generated and do not document actual HPC events.',links:[['Community Gallery','gallery.html']]};
  function resolve(question) {
    const q=question.toLowerCase().replace(/’/g,"'");
    const match=rules.find(([,re])=>re.test(q));
    return match?topic[match[0]]:{answer:'I don’t have a verified answer to that question in my prepared information. You can explore HPC’s resources or contact the organization directly. Try asking me about programs, volunteering, donations, local resources or partnerships.',links:[['Explore HPC','index.html'],['Contact HPC','contact.html']]};
  }
  const button=document.createElement('button');
  button.className='hue-launcher'; button.type='button'; button.setAttribute('aria-haspopup','dialog'); button.setAttribute('aria-controls','hue-dialog'); button.setAttribute('aria-expanded','false'); button.setAttribute('aria-label','Open Hue’s World, your HPC guide');
  button.innerHTML='<span class="hue-liquid-orb" aria-hidden="true"></span><span class="hue-launcher-label">Ask Hue</span>';
  const dialog=document.createElement('dialog'); dialog.id='hue-dialog'; dialog.className='hue-dialog'; dialog.setAttribute('aria-labelledby','hue-dialog-title');
  dialog.innerHTML=`<div class="hue-dialog-head"><span class="hue-liquid-orb hue-dialog-orb" aria-hidden="true"></span><div><h2 id="hue-dialog-title">Hue’s World</h2><p>HPC’s community guide</p></div><button class="hue-close" type="button" aria-label="Close Hue’s World">×</button></div>
    <div class="hue-dialog-inner"><div class="hue-conversation" role="log" aria-label="Conversation" aria-live="polite" aria-relevant="additions"><div class="hue-message hue-assistant"><span class="hue-speaker">Hue</span><p>Welcome. I’m Hue, the Living Rainbow. Ask me a question or choose a place to explore Heartland Pride Center.</p></div></div>
    <div class="hue-suggestions" aria-label="Common topics"></div>
    <form id="hue-question" class="hue-question-form"><label for="hue-question-input" class="hue-visually-hidden">Ask Hue a question</label><input id="hue-question-input" name="question" type="text" placeholder="Ask me a question…" maxlength="300" autocomplete="off" required><button type="submit" class="hue-send">Ask</button></form>
    <div class="hue-dialog-foot"><span>Prepared HPC answers · no messages stored</span><a href="hue.html">About Hue</a></div></div>`;
  document.body.append(button,dialog);
  const log=dialog.querySelector('.hue-conversation'), input=dialog.querySelector('#hue-question-input'), closeButton=dialog.querySelector('.hue-close');
  let previousFocus=null;
  const show = () => {
    if(dialog.open) return;
    previousFocus=document.activeElement;
    dialog.showModal();
    button.setAttribute('aria-expanded','true');
    document.body.classList.add('hue-dialog-open');
    closeButton.focus();
  };
  const close = () => {if(dialog.open) dialog.close();};
  button.addEventListener('click',show);
  closeButton.addEventListener('click',close);
  dialog.addEventListener('click',event=>{if(event.target===dialog)close();});
  dialog.addEventListener('close',()=>{
    button.setAttribute('aria-expanded','false');
    document.body.classList.remove('hue-dialog-open');
    (previousFocus instanceof HTMLElement?previousFocus:button).focus({preventScroll:true});
  });
  function addMessage(role,text,links=[]) {
    const message=document.createElement('div');
    message.className='hue-message '+(role==='You'?'hue-visitor':'hue-assistant');
    const speaker=document.createElement('span');speaker.className='hue-speaker';speaker.textContent=role;
    const p=document.createElement('p');p.textContent=text;message.append(speaker,p);
    if(links.length) {
      const actions=document.createElement('div');actions.className='hue-answer-links';
      for(const [label,href] of links){
        const a=document.createElement('a');a.textContent=label;a.href=href;
        if(href.startsWith('https://')) {a.target='_blank';a.rel='noopener';}
        else if(!href.startsWith('mailto:')) a.addEventListener('click',close);
        actions.append(a);
      }
      message.append(actions);
    }
    log.append(message);
    while(log.children.length>13)log.firstElementChild.remove();
    log.scrollTop=log.scrollHeight;
  }
  function answer(question,response) {addMessage('You',question);addMessage('Hue',response.answer,response.links);}
  for(const key of ['resources','health','volunteer','donate','contact','crisis']){
    const b=document.createElement('button');b.type='button';b.textContent=topic[key].label;
    b.addEventListener('click',()=>answer(topic[key].label,topic[key]));
    dialog.querySelector('.hue-suggestions').append(b);
  }
  dialog.querySelector('form').addEventListener('submit',event=>{
    event.preventDefault();
    const q=input.value.trim();if(!q)return;
    input.value='';answer(q,resolve(q));input.focus();
  });
  document.querySelectorAll('[data-open-hue]').forEach(el=>el.addEventListener('click',event=>{event.preventDefault();show();}));
  if(location.hash==='#ask-hue' && document.body.classList.contains('page-hue'))show();
})();
