(() => {
'use strict';
const PROJECTS_KEY='aivideo_projects', DORA_KEY='viralmate_dora_memory';
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const styles=['2D Cartoon','3D Cartoon','Anime','Realistic Cinematic','Motion Graphics','Stop Motion','2.5D Animation','Whiteboard','Pixel Art'];

const studios=[
 ['video','Video Studio','Text-to-video and image-to-video','▶'],
 ['animation','Animation Studio','2D, 3D, anime and scene planning','✦'],
 ['image','Image Studio','Artwork and image concepts','▧'],
 ['character','Avatar Studio','Avatars and fictional characters','♙'],
 ['model','Digital Model Studio','Fashion and commercial models','◇'],
 ['product','Product Ad Creator','Product showcases and campaigns','▣'],
 ['song','Song-to-Video Studio','Music videos and lyric videos','♫'],
 ['podcast','Podcast-to-Clips Studio','Short clips from podcasts','◉'],
 ['voice','Voice & Dubbing Studio','Narration and multilingual voices','◖'],
 ['editor','Editing Studio','Scenes, captions and transitions','▤']
];

const images={
video:'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=900&q=80',
animation:'https://images.unsplash.com/photo-1535223289827-42f1e9919769?auto=format&fit=crop&w=900&q=80',
image:'https://images.unsplash.com/photo-1547891654-e66ed7ebb968?auto=format&fit=crop&w=900&q=80',
character:'avatar-presenter.webp',
model:'model-editorial.webp',
product:'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=80',
song:'https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=900&q=80',
podcast:'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=900&q=80',
voice:'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=900&q=80',
editor:'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=900&q=80'
};

const collections={
avatar:[
['Realistic','Realistic avatars','avatar-presenter.webp'],
['2D Cartoon','Cartoon avatars','avatar-business-host.webp'],
['3D Cartoon','3D avatars','avatar-podcast-host.webp'],
['Anime','Anime avatars','avatar-presenter.webp'],
['Fantasy','Fantasy avatars','avatar-podcast-host.webp'],
['Presenter','Presenter avatars','avatar-presenter.webp'],
['Podcast','Podcast hosts','avatar-podcast-host.webp'],
['Business','Business hosts','avatar-business-host.webp']
],
model:[
['Fashion','Fashion models','model-editorial.webp'],
['Commercial','Commercial models','model-commercial.webp'],
['Editorial','Editorial models','model-editorial.webp'],
['Lifestyle','Lifestyle models','model-lifestyle.webp'],
['Luxury','Luxury models','model-editorial.webp'],
['Fitness','Fitness models','model-lifestyle.webp'],
['Beauty','Beauty models','model-commercial.webp'],
['Influencer','Influencer models','model-lifestyle.webp'],
['Product','Product models','model-commercial.webp']
],
character:[
['2D Cartoon','2D characters','avatar-business-host.webp'],
['3D','3D characters','avatar-podcast-host.webp'],
['Anime','Anime characters','avatar-presenter.webp'],
['Fantasy','Fantasy characters','avatar-podcast-host.webp'],
['Kids','Kids story characters','avatar-business-host.webp'],
['Animals','Animal characters','avatar-presenter.webp'],
['Robots','Robot characters','avatar-podcast-host.webp']
]
};

let projects=[],activeStudio='video',selectedCategory='';

function read(key,fallback){
try{return JSON.parse(localStorage.getItem(key)||'null')??fallback}
catch{return fallback}
}

function save(){
try{localStorage.setItem(PROJECTS_KEY,JSON.stringify(projects))}
catch{notify('Storage is full. Export a backup.')}
}

function notify(msg){
const t=$('toast');
if(t){
t.textContent=msg;
t.classList.add('show');
setTimeout(()=>t.classList.remove('show'),2500)
}else alert(msg)
}

function navigate(page){
const target=$('page-'+page);
if(!target){notify('Page not found.');return}
document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p===target));
document.querySelectorAll('.nav-item[data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===page));
const titles={
home:'Home',dora:'DORA Intelligence',studios:'Creative Studios',
marketplace:'Marketplace',projects:'My Projects',library:'Asset Library',
showcase:'Style Showcase',subscription:'Plans & Credits',settings:'Settings'
};
if($('pageTitle'))$('pageTitle').textContent=titles[page]||'Home';
$('sidebar')?.classList.remove('open');
window.scrollTo({top:0,behavior:'smooth'})
}

window.viralNavigate=navigate;

function normalise(p){
return {
...p,
id:p.id||uid(),
topic:p.topic||p.title||'Untitled project',
format:p.format||'YouTube Shorts',
duration:p.duration||'30 seconds',
style:p.style||'2D Cartoon',
status:p.status||'Local planning draft',
scenes:Array.isArray(p.scenes)?p.scenes:[],
script:p.script||'',
studio:p.studio||'video'
}
}

function projectCard(p){
return `<article class="project-card">
<h3>${esc(p.topic)}</h3>
<p>${esc(p.format)} · ${esc(p.duration)}</p>
<div class="project-meta">${esc(p.style)} · ${esc(p.status)}</div>
<div class="project-actions">
<button class="small-btn primary-small" data-open-project="${esc(p.id)}">Open</button>
<button class="small-btn" data-export-project="${esc(p.id)}">Export</button>
<button class="small-btn" data-delete-project="${esc(p.id)}">Delete</button>
</div></article>`
}

function renderProjects(){
const empty='<div class="empty-state"><h3>Your creative journey starts here.</h3><p>Create your first project with DORA.</p><button class="btn primary" data-page="dora">Create project</button></div>';
if($('recentProjects'))$('recentProjects').innerHTML=projects.length?projects.slice(-3).reverse().map(projectCard).join(''):empty;
if($('allProjects'))$('allProjects').innerHTML=projects.length?projects.slice().reverse().map(projectCard).join(''):empty;
if($('projectCount'))$('projectCount').textContent=projects.length+' saved projects';
if($('assetLibrary'))$('assetLibrary').innerHTML=projects.length?projects.slice().reverse().map(p=>`<article class="asset-card"><b>${esc(p.topic)}</b><p>${esc(p.style)}</p><button class="small-btn primary-small" data-open-project="${esc(p.id)}">Open project</button></article>`).join(''):'<div class="empty-state"><h3>Your library is ready.</h3><p>Saved projects will appear here.</p></div>'
}

function renderStudios(){
const card=s=>`<button class="studio-card" type="button" data-studio="${s[0]}">
<div class="studio-thumb"><img src="${images[s[0]]}" alt="${esc(s[1])}" loading="lazy" onerror="this.style.display='none'"><span>${s[3]}</span></div>
<div class="studio-card-copy"><h3>${esc(s[1])}</h3><p>${esc(s[2])}</p><span class="card-foot">EXPLORE & OPEN →</span></div>
</button>`;
if($('homeStudios'))$('homeStudios').innerHTML=studios.slice(0,6).map(card).join('');
if($('allStudios'))$('allStudios').innerHTML=studios.map(card).join('')
}
   /* MARKETPLACE */

function renderMarketplace(){
if(!$('marketplaceGrid'))return;
const items=[
['avatar','Avatar Collections'],
['model','Digital Model Collections'],
['character','Character Collections'],
['animation','Animation Styles'],
['voice','Voices & Audio'],
['template','Production Templates']
];
$('marketplaceGrid').innerHTML=items.map(x=>`
<button class="market-card" type="button" data-market-group="${x[0]}">
<div class="market-visual">✧</div>
<h3>${x[1]}</h3>
<p>Browse categories and visual references.</p>
<span class="card-foot">EXPLORE COLLECTION →</span>
</button>`).join('');
}

function galleryHTML(key){
const items=collections[key]||[];
const title=key==='avatar'?'Avatar Collections':key==='model'?'Digital Model Collections':'Character Collections';
return `<section class="sample-gallery">
<div class="gallery-heading">
<div><span class="eyebrow">BROWSE BY CATEGORY</span>
<h3>${title}</h3>
<p>Select a category to explore available references.</p></div>
<span class="gallery-count">${items.length} categories</span>
</div>
<div class="sample-grid">
${items.map((x,i)=>`
<button class="sample-card" type="button" data-gallery="${key}" data-index="${i}">
<img src="${x[2]}" alt="${esc(x[1])}" loading="lazy" onerror="this.style.display='none'">
<div><b>${esc(x[0])}</b><span>${esc(x[1])}</span></div>
</button>`).join('')}
</div>
<div id="categoryPreview"></div>
</section>`;
}

function showCategory(key,index){
const item=(collections[key]||[])[Number(index)];
if(!item)return;
selectedCategory=item[0];
const target=$('categoryPreview');
if(!target)return;
target.innerHTML=`<div class="category-preview">
<div class="gallery-heading">
<div><span class="eyebrow">SELECTED COLLECTION</span>
<h3>${esc(item[0])}</h3><p>${esc(item[1])}</p></div>
</div>
<div class="sample-card featured-sample">
<img src="${item[2]}" alt="${esc(item[1])}" onerror="this.style.display='none'">
<div><b>${esc(item[0])} reference</b><p>This is a visual placeholder. More selectable assets will be added to this collection.</p>
<button class="btn primary" type="button" data-use-category="${esc(item[0])}">Use this category</button>
</div></div>
</div>`;
}

function studioFields(key){
const common=`<div class="field full"><label>Creative direction / notes</label><textarea name="notes" rows="4" placeholder="Describe the mood, details and creative direction..."></textarea></div>`;
if(key==='animation'){
return `<div class="field"><label>Animation style</label><select name="animationStyle">${styles.map(s=>`<option>${s}</option>`).join('')}</select></div>
<div class="field"><label>Character count</label><select name="characters"><option>1</option><option>2</option><option>3</option><option>4</option><option>5+</option></select></div>
<div class="field"><label>Scene count</label><select name="sceneCount"><option>3</option><option selected>5</option><option>8</option><option>10</option><option>15</option></select></div>
<div class="field full"><label>Scene descriptions</label><textarea name="scenes" rows="4" placeholder="Describe what happens in each scene..."></textarea></div>
<div class="field full"><label>Reference image</label><input type="file" accept="image/*"></div>${common}`;
}
if(key==='character'||key==='model'){
return `<div class="field full"><label>Reference image</label><input type="file" accept="image/*"><small>Use fictional identities by default. Real-person likenesses require permission.</small></div>
<div class="field"><label>Identity type</label><select name="identity"><option>Fictional AI character or model</option><option>My own likeness — I authorize use</option><option>Another person — permission obtained</option></select></div>
<div class="field"><label>Character consistency</label><select name="consistency"><option>High — same identity across scenes</option><option>Standard</option><option>Experimental</option></select></div>${common}`;
}
if(key==='song'){
return `<div class="field full"><label>Licensed music file</label><input type="file" accept="audio/*"><small>Only use music you own or are licensed to use.</small></div>
<div class="field"><label>Output type</label><select name="output"><option>Cinematic music video</option><option>Lyric video</option><option>Audio-reactive visualizer</option><option>Short promotional clips</option></select></div>${common}`;
}
if(key==='product'){
return `<div class="field full"><label>Product reference image</label><input type="file" accept="image/*"></div>
<div class="field"><label>Product setting</label><select name="setting"><option>Clean luxury studio</option><option>Home and lifestyle</option><option>Restaurant or cafe</option><option>Outdoor setting</option></select></div>${common}`;
}
if(key==='podcast'){
return `<div class="field"><label>Podcast format</label><select name="podcastFormat"><option>Solo host</option><option>Two-person interview</option><option>Panel discussion</option><option>Podcast clips for Shorts</option></select></div>
<div class="field full"><label>Audio or video source</label><input type="file" accept="audio/*,video/*"></div>${common}`;
}
if(key==='voice'){
return `<div class="field full"><label>Narration or dialogue</label><textarea name="voiceSample" rows="4" placeholder="Enter the words to be spoken..."></textarea></div>
<div class="field"><label>Voice delivery</label><select name="delivery"><option>Natural</option><option>Excited</option><option>Calm</option><option>Sad</option><option>Professional</option><option>Funny</option><option>Dramatic</option></select></div>
<div class="field"><label>Language</label><select name="language"><option>English</option><option>Hindi</option><option>Nepali</option><option>Bengali</option></select></div>${common}`;
}
if(key==='image'){
return `<div class="field"><label>Image direction</label><select name="imageDirection"><option>Photorealistic</option><option>Illustration</option><option>Product image</option><option>Poster or thumbnail</option><option>Concept art</option></select></div>
<div class="field full"><label>Reference image</label><input type="file" accept="image/*"></div>${common}`;
}
if(key==='editor'){
return `<div class="field"><label>Editing format</label><select name="editingFormat"><option>Vertical 9:16</option><option>Landscape 16:9</option><option>Square 1:1</option></select></div>
<div class="field"><label>Captions</label><select name="captions"><option>Auto captions planned</option><option>No captions</option><option>Burn-in captions planned</option></select></div>${common}`;
}
return `<div class="field"><label>Production type</label><select name="productionType"><option>Text-to-video</option><option>Image-to-video</option><option>Social media video</option><option>Story video</option></select></div>
<div class="field"><label>Duration</label><select id="duration" name="duration"><option>15 seconds</option><option selected>30 seconds</option><option>60 seconds</option><option>90 seconds</option></select></div>${common}`;
}


function viralStudioStep(direction) {
  const form = $('studioForm');
  if (!form) return;

  let current = Number(form.dataset.step || 0);
  const pages = [...form.querySelectorAll('[data-studio-step]')];
  const next = Math.max(0, Math.min(pages.length - 1, current + direction));

  if (direction > 0) {
    const fields = pages[current].querySelectorAll('input,select,textarea');

    for (const field of fields) {
      if (!field.checkValidity()) {
        field.reportValidity();
        return;
      }
    }
  }

  pages.forEach((page, index) => {
    page.hidden = index !== next;
  });

  form.dataset.step = next;

  const progress = form.querySelector('[data-step-label]');
  if (progress) {
    progress.textContent = `STEP ${next + 1} OF ${pages.length}`;
  }

  const review = $('studioReview');
  if (review && next === 2) {
    const data = new FormData(form);
    const details = [
      ['Project', data.get('topic')],
      ['Format', data.get('format')],
      ['Visual style', data.get('style') || data.get('animationStyle')],
      ['Duration', data.get('duration')]
    ];

    review.innerHTML = details
      .filter(item => item[1])
      .map(item => `<p><b>${esc(item[0])}:</b> ${esc(String(item[1]))}</p>`)
      .join('');
  }
}

window.viralStudioStep = viralStudioStep;

function openStudio(key) {
  const studio = studios.find(s => s[0] === key);
  if (!studio) return;

  activeStudio = key;
  navigate('studios');

  const box = $('studioWorkspace');
  if (!box) return;

  const galleryKey =
    key === 'character' ? 'avatar' :
    key === 'model' ? 'model' : null;

  box.innerHTML = `
  <section class="studio-workspace settings-card">

    <div class="gallery-heading">
      <div>
        <span class="eyebrow">STUDIO WORKSPACE</span>
        <h2>${esc(studio[1])}</h2>
        <p>${esc(studio[2])}</p>
      </div>
      <button class="btn secondary" type="button"
        data-back-studios>← All studios</button>
    </div>

    ${galleryKey ? galleryHTML(galleryKey) : ''}

    <form id="studioForm" class="studio-form"
      data-step="0" novalidate>

      <div class="notice">
        <b data-step-label>STEP 1 OF 3</b>
        <span>Follow the steps to prepare your creation.</span>
      </div>

      <!-- STEP 1: PROJECT BRIEF -->
      <div data-studio-step="0">

        <h3>1. Project Brief</h3>

        <div class="field full">
          <label>Project title or idea</label>
          <input id="studioTopic" name="topic" required
            placeholder="What would you like to create?">
        </div>

        <div class="field">
          <label>Format</label>
          <select id="studioFormat" name="format">
            <option>YouTube Shorts</option>
            <option>YouTube Long-form</option>
            <option>Instagram Reel</option>
            <option>TikTok</option>
            <option>Advertisement</option>
            <option>Story / short film</option>
          </select>
        </div>

        <div class="field">
          <label>Visual style</label>
          <select id="studioStyle" name="style">
            ${styles.map(s => `<option>${esc(s)}</option>`).join('')}
          </select>
        </div>

        <button class="btn primary" type="button"
          onclick="window.viralStudioStep(1)">
          Next: Creative Settings →
        </button>

      </div>

      <!-- STEP 2: STUDIO SETTINGS -->
      <div data-studio-step="1" hidden>

        <h3>2. Creative Settings</h3>

        ${studioFields(key)}

        <div class="field full">
          <div class="notice">
            <b>Studio-specific settings</b>
            <span>Choose the creative details required for this project.</span>
          </div>
        </div>

        <button class="btn secondary" type="button"
          onclick="window.viralStudioStep(-1)">
          ← Back
        </button>

        <button class="btn primary" type="button"
          onclick="window.viralStudioStep(1)">
          Next: Review →
        </button>

      </div>

      <!-- STEP 3: REVIEW -->
      <div data-studio-step="2" hidden>

        <h3>3. Review Your Project</h3>

        <p>Check your project details before saving your production brief.</p>

        <div class="settings-card" id="studioReview">
          Your project details will appear here.
        </div>

        <div class="field full">
          <div class="notice">
            <b>Preview mode</b>
            <span>Production briefs are saved locally. AI generation and server uploads are not connected yet.</span>
          </div>
        </div>

        <button class="btn secondary" type="button"
          onclick="window.viralStudioStep(-1)">
          ← Back
        </button>

        <button class="btn primary" type="submit">
          Save Production Brief →
        </button>

      </div>

    </form>
  </section>`;
}

window.openStudio = openStudio;


function createProject(topic,options={}){
const p=normalise({
id:uid(),topic,format:options.format||'YouTube Shorts',
duration:options.duration||'30 seconds',
style:options.style||'2D Cartoon',
status:'Local planning draft',
script:options.script||'',
studio:options.studio||activeStudio,
scenes:options.scenes||[],
createdAt:new Date().toISOString()
});
projects.push(p);
save();
renderProjects();
notify('Your production brief has been saved.');
return p;
}
   /* DORA PLANNING */

function doraPlan(message){
const text=message.trim();
const lower=text.toLowerCase();
let format='YouTube Shorts',duration='30 seconds',style='2D Cartoon',studio='video';

if(lower.includes('podcast'))studio='podcast';
else if(lower.includes('music')||lower.includes('song'))studio='song';
else if(lower.includes('product')||lower.includes('advert'))studio='product';
else if(lower.includes('avatar')||lower.includes('presenter'))studio='character';
else if(lower.includes('fashion')||lower.includes('model'))studio='model';
else if(lower.includes('animation')||lower.includes('cartoon'))studio='animation';
else if(lower.includes('voice')||lower.includes('dub'))studio='voice';
else if(lower.includes('image')||lower.includes('poster'))studio='image';

if(lower.includes('long video')||lower.includes('long-form'))format='YouTube Long-form';
if(lower.includes('reel'))format='Instagram Reel';
if(lower.includes('tiktok'))format='TikTok';
if(lower.includes('ad'))format='Advertisement';
if(lower.includes('60 second'))duration='60 seconds';
if(lower.includes('15 second'))duration='15 seconds';
if(lower.includes('90 second'))duration='90 seconds';
if(lower.includes('anime'))style='Anime';
if(lower.includes('3d'))style='3D Cartoon';
if(lower.includes('realistic'))style='Realistic Cinematic';

const scenes=[
'Opening: introduce the main idea and visual hook.',
'Development: show the main action or message.',
'Highlight: present the most engaging moment.',
'Ending: finish with a memorable closing scene.'
];

const p=createProject(text,{
format,duration,style,studio,scenes,
script:'Production concept: '+text+'\n\nScene plan:\n'+scenes.join('\n')
});

return {project:p,studio,format,duration,style,scenes};
}

function addChatMessage(type,content){
const box=$('doraConversation');
if(!box)return;
const div=document.createElement('div');
div.className='chat-message '+type;
const b=document.createElement('b');
b.textContent=type==='dora'?'DORA':'You';
const p=document.createElement('p');
p.textContent=content;
div.append(b,p);
box.appendChild(div);
box.scrollTop=box.scrollHeight;
}

function handleDora(message){
addChatMessage('user',message);
const result=doraPlan(message);
const response=`I've organised your idea into a production draft!\n\nProject: ${result.project.topic}\nStudio: ${studios.find(s=>s[0]===result.studio)?.[1]||'Video Studio'}\nFormat: ${result.format}\nDuration: ${result.duration}\nStyle: ${result.style}\n\nScene plan:\n${result.scenes.map((s,i)=>(i+1)+'. '+s).join('\n')}\n\nYour draft is saved in My Projects. You can open it and edit the details. This is local planning mode; video generation is not connected yet.`;
addChatMessage('dora',response);
saveDora({lastIdea:message,lastProjectId:result.project.id,updatedAt:new Date().toISOString()});
}

/* PROJECT EDITING */

function openProject(id){
const p=projects.find(x=>x.id===id);
if(!p)return;
activeStudio=p.studio||'video';
navigate('studios');
const box=$('studioWorkspace');
if(!box)return;
box.innerHTML=`<section class="studio-workspace settings-card">
<div class="gallery-heading">
<div><span class="eyebrow">EDIT SAVED PROJECT</span>
<h2>${esc(p.topic)}</h2><p>Update your local production brief.</p></div>
<button class="btn secondary" type="button" data-back-studios>← All studios</button>
</div>
<form id="editProjectForm" data-project-id="${esc(p.id)}" class="studio-form">
<div class="field full"><label>Project title</label><input name="topic" required value="${esc(p.topic)}"></div>
<div class="field"><label>Format</label><select name="format">
${['YouTube Shorts','YouTube Long-form','Instagram Reel','TikTok','Advertisement','Story / short film'].map(x=>`<option ${p.format===x?'selected':''}>${x}</option>`).join('')}
</select></div>
<div class="field"><label>Duration</label><select name="duration">
${['15 seconds','30 seconds','60 seconds','90 seconds','3 minutes','5 minutes'].map(x=>`<option ${p.duration===x?'selected':''}>${x}</option>`).join('')}
</select></div>
<div class="field"><label>Visual style</label><select name="style">
${styles.map(x=>`<option ${p.style===x?'selected':''}>${x}</option>`).join('')}
</select></div>
<div class="field full"><label>Script / production notes</label><textarea name="script" rows="10">${esc(p.script)}</textarea></div>
<div class="field full"><button class="btn primary" type="submit">Save changes →</button></div>
</form></section>`;
}

/* EXPORT */

function downloadJSON(data,filename){
const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
const url=URL.createObjectURL(blob);
const a=document.createElement('a');
a.href=url;
a.download=filename;
document.body.appendChild(a);
a.click();
a.remove();
URL.revokeObjectURL(url);
}

function exportProject(id){
const p=projects.find(x=>x.id===id);
if(p)downloadJSON(p,'viralmate-project-'+id+'.json');
}

function exportBackup(){
downloadJSON({
product:'VIRALMATE AI',
exportedAt:new Date().toISOString(),
projects,
doraMemory:read(DORA_KEY,{})
},'viralmate-backup.json');
notify('Backup export started.');
}

/* SHOWCASE AND PLANS */

function renderShowcase(){
  const styleImages = {
    '2D Cartoon': 'avatar-business-host.webp',
    '3D Cartoon': 'avatar-podcast-host.webp',
    'Anime': 'avatar-presenter.webp',
    'Realistic Cinematic': images.video,
    'Motion Graphics': images.animation,
    'Stop Motion': images.image,
    '2.5D Animation': images.animation,
    'Whiteboard': images.image,
    'Pixel Art': images.animation
  };

  const makeCards = () => styles.map((s,i)=>`
    <button class="style-card visual-style-card"
      type="button" data-style="${esc(s)}">
      <div class="style-image">
        <img src="${styleImages[s]}"
          alt="${esc(s)} visual reference"
          loading="lazy">
        <span class="style-number">0${i+1}</span>
        <span class="style-image-label">${esc(s)}</span>
      </div>
      <div class="style-card-copy">
        <h3>${esc(s)}</h3>
        <p>Explore this visual direction in your creative studio.</p>
        <span class="card-foot">CHOOSE STYLE →</span>
      </div>
    </button>
  `).join('');

  if($('styleGrid')) $('styleGrid').innerHTML=makeCards();
  if($('homeStyleGrid')) $('homeStyleGrid').innerHTML=makeCards();
}


function renderPlans(){
if(!$('planGrid'))return;
const plans=[
['Free Preview','$0','Explore studios and save local drafts.'],
['Creator','$19','Planned monthly creator subscription.'],
['Pro Creator','$39','Planned advanced creator subscription.'],
['Studio','$79','Planned high-volume production subscription.']
];
$('planGrid').innerHTML=plans.map(p=>`
<article class="plan-card">
<h3>${p[0]}</h3><h2>${p[1]}</h2>
<p>${p[2]}</p>
<span class="notice">Preview only — checkout is not connected.</span>
</article>`).join('');
}

/* EVENT HANDLERS */

document.addEventListener('click',event=>{
const page=event.target.closest('[data-page]');
if(page){event.preventDefault();navigate(page.dataset.page);return;}

const studio=event.target.closest('[data-studio]');
if(studio){openStudio(studio.dataset.studio);return;}

const gallery=event.target.closest('[data-gallery]');
if(gallery){showCategory(gallery.dataset.gallery,gallery.dataset.index);return;}

const use=event.target.closest('[data-use-category]');
if(use){
const topic=$('studioTopic');
if(topic)topic.value=selectedCategory+' creative project';
notify(selectedCategory+' selected.');
return;
}

const back=event.target.closest('[data-back-studios]');
if(back){
if($('studioWorkspace'))$('studioWorkspace').innerHTML='';
return;
}

const market=event.target.closest('[data-market-group]');
if(market){
const key=market.dataset.marketGroup;
const results=$('marketplaceResults');
if(results){
if(collections[key]){
results.innerHTML=galleryHTML(key);
}else{
results.innerHTML=`<div class="settings-card"><h3>${esc(key)} collection</h3><p>More marketplace references are planned for this category.</p></div>`;
}
}
return;
}

const open=event.target.closest('[data-open-project]');
if(open){openProject(open.dataset.openProject);return;}

const exp=event.target.closest('[data-export-project]');
if(exp){exportProject(exp.dataset.exportProject);return;}

const del=event.target.closest('[data-delete-project]');
if(del){
if(confirm('Delete this saved project?')){
projects=projects.filter(p=>p.id!==del.dataset.deleteProject);
save();renderProjects();notify('Project deleted.');
}
return;
}

const style=event.target.closest('[data-style]');
if(style){
openStudio('animation');
const select=$('studioStyle');
if(select)select.value=style.dataset.style;
return;
}

const billing=event.target.closest('[data-billing]');
if(billing){
document.querySelectorAll('[data-billing]').forEach(b=>b.classList.toggle('active',b===billing));
notify('Billing preview changed. No payment is collected.');
return;
}

const chip=event.target.closest('.prompt-button');
if(chip&&$('doraInput')){
$('doraInput').value=chip.textContent;
$('doraInput').focus();
}
});

/* FORM SUBMISSIONS */

document.addEventListener('submit',event=>{
if(event.target.id==='doraForm'){
event.preventDefault();
const input=$('doraInput');
if(!input||!input.value.trim())return;
const message=input.value.trim();
input.value='';
handleDora(message);
return;
}

if(event.target.id==='studioForm'){
event.preventDefault();
const form=event.target;
const data=new FormData(form);
const topic=String(data.get('topic')||'').trim();
if(!topic)return;
const scenes=String(data.get('scenes')||'').split('\n').filter(Boolean);
createProject(topic,{
format:data.get('format'),
duration:data.get('duration')||'30 seconds',
style:data.get('style')||data.get('animationStyle')||'2D Cartoon',
studio:activeStudio,
scenes,
script:String(data.get('notes')||'')
});
form.reset();
return;
}

if(event.target.id==='editProjectForm'){
event.preventDefault();
const form=event.target;
const id=form.dataset.projectId;
const p=projects.find(x=>x.id===id);
if(!p)return;
const data=new FormData(form);
p.topic=String(data.get('topic')||p.topic);
p.format=String(data.get('format')||p.format);
p.duration=String(data.get('duration')||p.duration);
p.style=String(data.get('style')||p.style);
p.script=String(data.get('script')||'');
save();renderProjects();notify('Project updated.');
}
});

/* MOBILE MENU */

$('menuButton')?.addEventListener('click',()=>{
$('sidebar')?.classList.toggle('open');
});

$('exportBackup')?.addEventListener('click',exportBackup);

/* STARTUP */

function init(){
const stored=read(PROJECTS_KEY,[]);
projects=Array.isArray(stored)?stored.map(normalise):[];
renderStudios();
renderMarketplace();
renderProjects();
renderShowcase();
renderPlans();
if($('creditBalance'))$('creditBalance').textContent='Free Preview';
const memory=read(DORA_KEY,{});
if(memory.lastIdea&&$('doraConversation')){
addChatMessage('dora','Welcome back! Your previous idea was: '+memory.lastIdea);
}
}

if(document.readyState==='loading'){
document.addEventListener('DOMContentLoaded',init);
}else{
init();
}

})();
