(() => {
 const items=[
 ['Florida Department of Health in Polk County: HIV/AIDS','health','Information about Polk County’s HIV program, care and prevention resources.','HIV testing PrEP clinic prevention AIDS healthcare','https://polk.floridahealth.gov/programs-and-services/infectious-disease-services/hiv-aids/'],
 ['Florida Department of Health in Polk County: STI services','health','Information about local sexually transmitted infection testing and services.','STD testing sexual health clinic healthcare','https://polk.floridahealth.gov/programs-and-services/infectious-disease-services/sexually-transmitted-diseases/'],
 ['United Way of Central Florida: 211','stability','Local referral information for food, shelter, housing, utility assistance and other essential needs.','food pantry homeless rent housing utility benefits community aid','https://uwcf.org/211'],
 ['Florida Law Help: Florida Rural Legal Services','legal','Civil legal assistance information for eligible residents of Polk and other Florida counties.','eviction housing discrimination benefits family law legal aid immigration','https://www.floridalawhelp.org/florida-rural-legal-services'],
 ['Florida Law Help: Heart of Florida Legal Aid Society','legal','Legal aid referral information for Polk, Hardee and Highlands counties.','family law domestic violence immigration legal aid','https://www.floridalawhelp.org/heart-florida-legal-aid-society'],
 ['CareerSource Polk','employment','Career assistance, job search and training resources for Polk County residents.','jobs employment resume interview workforce training','https://www.careersourcepolk.com/career-seekers/'],
 ['SAMHSA National Helpline','mental','Mental health and substance use treatment referral information.','counseling addiction recovery therapy treatment','https://www.samhsa.gov/find-help/helplines/national-helpline'],
 ['The Trevor Project','mental','Crisis support for LGBTQ+ young people.','youth teen LGBTQ crisis support mental health','https://www.thetrevorproject.org/get-help/'],
 ['Trans Lifeline','mental','Peer support resources for trans and questioning people. Check current operating hours.','transgender gender identity peer support','https://translifeline.org/HOTLINE/'],
 ['National Domestic Violence Hotline','safety','Confidential support and safety resources for people experiencing relationship abuse.','domestic violence abuse shelter safety planning','https://www.thehotline.org/get-help/'],
 ['RAINN','safety','Sexual assault support and connections to services.','sexual assault abuse violence survivor','https://rainn.org/help-and-healing/hotline/'],
 ['988 Lifeline','safety','Crisis support and resources for emotional distress.','mental health suicide crisis urgent','https://988lifeline.org/get-help/']
 ];
 const labels={health:'Health & prevention',mental:'Mental health',stability:'Housing & essentials',employment:'Employment',legal:'Legal assistance',safety:'Safety & crisis'};
 const search=document.querySelector('#resource-search'),category=document.querySelector('#resource-category'),list=document.querySelector('#public-resources'),count=document.querySelector('#resource-count'),empty=document.querySelector('#resource-empty');
 if(!search||!category||!list)return;
 const initial=new URLSearchParams(location.search).get('category');if(initial in labels)category.value=initial;
 function render(){
  const words=search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches=items.filter(x=>(category.value==='all'||category.value===x[1])&&words.every(w=>[x[0],x[2],x[3],labels[x[1]]].join(' ').toLowerCase().includes(w)));
  list.replaceChildren(...matches.map(x=>{
   const card=document.createElement('article');card.className='page-card public-referral';
   const tag=document.createElement('span');tag.className='tag';tag.textContent=labels[x[1]];
   const title=document.createElement('h3');title.textContent=x[0];
   const p=document.createElement('p');p.textContent=x[2];
   const a=document.createElement('a');a.className='resource-link';a.href=x[4];a.target='_blank';a.rel='noopener noreferrer';a.textContent='Visit official website ↗';
   card.append(tag,title,p,a);return card;
  }));
  count.textContent=matches.length+' public referral'+(matches.length===1?'':'s')+' found';empty.hidden=matches.length!==0;
 }
 search.addEventListener('input',render);category.addEventListener('change',render);
 document.querySelector('#resource-reset').addEventListener('click',()=>{search.value='';category.value='all';render();search.focus()});
 render();
})();
