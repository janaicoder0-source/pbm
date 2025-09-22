/* main.js - version locale simple et fiable
   - localStorage pour users/posts
   - signup/login with photo (base64)
   - posts with media (image/video)
   - likes, comments, notifications (local)
*/

const STORAGE_USERS = 'app_users_v1';
const STORAGE_CURRENT = 'app_current_user_v1';
const STORAGE_POSTS = 'app_posts_v1';
const STORAGE_NOTIFS = 'app_notifs_v1';

function load(key){ try { const r = localStorage.getItem(key); return r ? JSON.parse(r) : null } catch(e){return null} }
function save(key,v){ localStorage.setItem(key, JSON.stringify(v)) }

function getUsers(){ return load(STORAGE_USERS) || [] }
function saveUsers(u){ save(STORAGE_USERS,u) }
function getCurrent(){ return load(STORAGE_CURRENT) || null }
function setCurrent(u){ save(STORAGE_CURRENT,u) }
function clearCurrent(){ localStorage.removeItem(STORAGE_CURRENT) }
function getPosts(){ return load(STORAGE_POSTS) || [] }
function savePosts(p){ save(STORAGE_POSTS,p) }
function getNotifs(){ return load(STORAGE_NOTIFS) || [] }
function saveNotifs(n){ save(STORAGE_NOTIFS,n) }

/* DOM */
const authModal = document.getElementById('auth-modal');
const appSection = document.getElementById('app');
const tabLogin = document.getElementById('tab-login');
const tabSignup = document.getElementById('tab-signup');
const loginForm = document.getElementById('login-form');
const signupForm = document.getElementById('signup-form');
const signupPhoto = document.getElementById('signup-photo');
const createPostForm = document.getElementById('create-post-form');
const postsList = document.getElementById('posts-list');
const btnMenu = document.getElementById('btn-menu');
const btnCloser = document.getElementById('btn-closer');
const nav = document.querySelector('header nav');
const overlay = document.getElementById('nav-overlay');
const postBox = document.getElementById('post-box');
const postTextarea = document.getElementById('post-text');
const postFile = document.getElementById('post-file');
const navPosterLink = document.getElementById('nav-poster-link');

const navProfile = document.getElementById('nav-profile');
const navProfilePic = document.getElementById('nav-profile-pic');
const navProfileName = document.getElementById('nav-profile-name');
const changePhotoBtn = document.getElementById('change-photo-btn');
const changePhotoInput = document.getElementById('change-photo-input');

const notifBtn = document.getElementById('notif-btn');
const notifPanel = document.getElementById('notif-panel');
const notifList = document.getElementById('notif-list');
const notifBadge = document.getElementById('notif-badge');
const notifEmpty = document.getElementById('notif-empty');
const notifClear = document.getElementById('notif-clear');

const aproposLink = document.getElementById('apropos-link');
const aproposPanel = document.getElementById('apropos-panel');
const aproposClose = document.getElementById('apropos-close');

/* helpers */
function readFileAsDataURL(file){
  return new Promise((res,rej)=>{
    const fr = new FileReader();
    fr.onload = ()=>res(fr.result);
    fr.onerror = e=>rej(e);
    fr.readAsDataURL(file);
  });
}
function escapeHtml(s){ return String(s||'').replace(/[&<>"']/g,ch=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[ch])) }

/* init */
document.addEventListener('DOMContentLoaded', ()=>{
  attachAuthTabs();
  attachAuthHandlers();
  attachMenuHandlers();
  attachPostHandlers();
  attachNavPoster();
  attachChangePhoto();
  attachNotifHandlers();
  attachApropos();
  renderAppForCurrentUser();
  renderPosts();
  renderNotifBadge();
});

/* AUTH TABS */
function attachAuthTabs(){
  if(!tabLogin || !tabSignup || !loginForm || !signupForm) return;
  tabLogin.addEventListener('click', e=>{ e.preventDefault(); showLogin() });
  tabSignup.addEventListener('click', e=>{ e.preventDefault(); showSignup() });
  // initial: show login
  if(!signupForm.classList.contains('hidden')) showSignup(); else showLogin();
}
function showLogin(){ loginForm.classList.remove('hidden'); signupForm.classList.add('hidden'); tabLogin.classList.add('active'); tabSignup.classList.remove('active') }
function showSignup(){ signupForm.classList.remove('hidden'); loginForm.classList.add('hidden'); tabSignup.classList.add('active'); tabLogin.classList.remove('active') }

/* AUTH Handlers */
function attachAuthHandlers(){
  if(signupForm){
    signupForm.addEventListener('submit', async e=>{
      e.preventDefault();
      const name = document.getElementById('signup-name').value.trim();
      const email = document.getElementById('signup-email').value.trim().toLowerCase();
      const pass = document.getElementById('signup-password').value;
      if(!name||!email||!pass){ alert('Remplis tous les champs'); return; }
      const users = getUsers();
      if(users.some(u=>u.email===email)){ alert('Compte déjà existant'); return; }
      let photoData = '';
      if(signupPhoto && signupPhoto.files && signupPhoto.files[0]){ 
        try{ photoData = await readFileAsDataURL(signupPhoto.files[0]); }catch(e){ console.warn(e) }
      }
      const u = { id: Date.now(), name, email, password: pass, photoData };
      users.push(u); saveUsers(users);
      setCurrent({ id:u.id, name:u.name, email:u.email, photoData:u.photoData });
      signupForm.reset();
      renderAppForCurrentUser();
      renderPosts();
      addNotification({ type:'post', text: `${u.name} a rejoint la communauté.` });
      alert('Inscription réussie');
    });
  }

  if(loginForm){
    loginForm.addEventListener('submit', e=>{
      e.preventDefault();
      const email = document.getElementById('login-email').value.trim().toLowerCase();
      const pass = document.getElementById('login-password').value;
      const users = getUsers();
      const found = users.find(u=>u.email===email && u.password===pass);
      if(!found){ alert('Email ou mot de passe incorrect'); return; }
      setCurrent({ id: found.id, name: found.name, email: found.email, photoData: found.photoData });
      loginForm.reset();
      renderAppForCurrentUser();
      renderPosts();
    });
  }
}

function setCurrent(u){ setCurrentLocal(u) }
function setCurrentLocal(u){ save(STORAGE_CURRENT,u) }
function getCurrentUser(){ return getCurrent() }
function getCurrent(){ return load(STORAGE_CURRENT) || null }

/* MENU handlers */
function attachMenuHandlers(){
  if(btnMenu) btnMenu.addEventListener('click', ()=>{ nav.classList.toggle('open'); if(overlay) overlay.classList.toggle('show') });
  if(btnCloser) btnCloser.addEventListener('click', ()=>{ nav.classList.remove('open'); if(overlay) overlay.classList.remove('show') });
  if(overlay) overlay.addEventListener('click', ()=>{ nav.classList.remove('open'); overlay.classList.remove('show') });
  document.addEventListener('keydown', e=>{ if(e.key==='Escape'){ nav.classList.remove('open'); if(overlay) overlay.classList.remove('show') }});
}

/* POST handlers */
function attachPostHandlers(){
  if(createPostForm) createPostForm.addEventListener('submit', async e=>{
    e.preventDefault();
    const cur = getCurrent();
    if(!cur){ alert('Connecte-toi pour poster'); return; }
    const text = (postTextarea && postTextarea.value) ? postTextarea.value.trim() : '';
    let mediaData = null; let mediaType = null;
    if(postFile && postFile.files && postFile.files[0]){
      const f = postFile.files[0];
      const sizeMB = f.size / (1024*1024);
      if(sizeMB > 40){ alert('Fichier trop gros (max 40MB pour test)'); return; }
      try{ mediaData = await readFileAsDataURL(f); mediaType = f.type.startsWith('video') ? 'video' : 'image' }catch(e){ console.warn(e) }
    }
    const posts = getPosts();
    const post = { id:'p_'+Date.now(), authorEmail:cur.email, authorName:cur.name, authorPhoto:cur.photoData||'', text, mediaData, mediaType, likes:[], comments:[], ts: Date.now() };
    posts.unshift(post);
    savePosts(posts);
    createPostForm.reset();
    hidePostBox();
    renderPosts();
    addNotification({ type:'post', text:`${cur.name} a publié : ${text ? text.slice(0,60) : '(média)'}`, actor:cur });
  })
}

function showPostBox(){ if(postBox){ postBox.classList.remove('hidden'); postBox.classList.add('visible'); postBox.scrollIntoView({behavior:'smooth'}) } }
function hidePostBox(){ if(postBox){ postBox.classList.add('hidden'); postBox.classList.remove('visible') } }
function togglePostBox(){ if(postBox){ postBox.classList.toggle('hidden'); postBox.classList.toggle('visible') } }

function attachNavPoster(){
  if(navPosterLink) navPosterLink.addEventListener('click', e=>{
    e.preventDefault();
    // close nav if mobile
    nav.classList.remove('open'); if(overlay) overlay.classList.remove('show');
    togglePostBox();
  });
}

/* Change profile photo */
function attachChangePhoto(){
  if(!changePhotoBtn || !changePhotoInput) return;
  changePhotoBtn.addEventListener('click', ()=> changePhotoInput.click());
  changePhotoInput.addEventListener('change', async ()=>{
    if(!changePhotoInput.files || !changePhotoInput.files[0]) return;
    const f = changePhotoInput.files[0];
    if(f.size / (1024*1024) > 6){ alert('Image trop grosse (max 6MB)'); changePhotoInput.value=''; return }
    try{
      const data = await readFileAsDataURL(f);
      const cur = getCurrent();
      if(!cur){ alert('Connecte-toi'); changePhotoInput.value=''; return }
      // update user record
      const users = getUsers();
      const idx = users.findIndex(u=>u.email===cur.email);
      if(idx>=0){ users[idx].photoData = data; saveUsers(users) }
      cur.photoData = data; setCurrent(cur);
      if(navProfilePic) navProfilePic.src = data;
      renderPosts();
      alert('Photo de profil mise à jour.');
      changePhotoInput.value='';
      addNotification({ type:'profile', text:`${cur.name} a changé sa photo`, actor:cur });
    }catch(e){ console.error(e); alert('Impossible de lire l\'image') }
  })
}

/* Render app state (auth vs app) */
function renderAppForCurrentUser(){
  const cur = getCurrent();
  if(!cur){
    if(authModal) authModal.style.display = 'flex';
    if(appSection) appSection.classList.add('hidden');
    if(navProfile) navProfile.style.display = 'none';
  } else {
    if(authModal) authModal.style.display = 'none';
    if(appSection) appSection.classList.remove('hidden');
    if(navProfile){ navProfile.style.display = 'flex'; navProfilePic.src = cur.photoData || './images/avatar-placeholder.png'; navProfileName.textContent = cur.name || cur.email }
  }
}

/* Render posts (local) */
function renderPosts(){
  const posts = getPosts();
  if(!postsList) return;
  postsList.innerHTML = '';
  if(posts.length===0){ postsList.innerHTML = '<p style="text-align:center;color:#008080" >Aucune publication pour l\'instant veillez postez une pour être la première et notre Equipe de Yotame Service sera ravis de votre premier pas.</p>'; return; }
  posts.forEach(post=>{
    const card = document.createElement('article'); card.className='post-card'; card.dataset.id = post.id;
    const header = document.createElement('div'); header.className='post-header';
    const img = document.createElement('img'); img.src = post.authorPhoto || './images/avatar-placeholder.png';
    const meta = document.createElement('div'); meta.className='post-meta'; const name = document.createElement('strong'); name.textContent = post.authorName; const time = document.createElement('small'); time.textContent = new Date(post.ts).toLocaleString();
    meta.appendChild(name); meta.appendChild(time); header.appendChild(img); header.appendChild(meta);

    // delete if owner
    const cur = getCurrent();
    if(cur && cur.email === post.authorEmail){
      const del = document.createElement('button'); del.className='action-btn'; del.textContent='Supprimer';
      del.addEventListener('click', ()=>{ if(confirm('Supprimer ce post ?')){ let ps=getPosts(); ps=ps.filter(p=>p.id!==post.id); savePosts(ps); renderPosts(); }});
      header.appendChild(del);
    }

    const content = document.createElement('div'); content.className='post-content';
    if(post.text){ const p = document.createElement('p'); p.textContent = post.text; content.appendChild(p) }
    if(post.mediaData){
      if(post.mediaType==='video'){
         const v=document.createElement('video'); v.className='post-media'; v.controls=true; v.src=post.mediaData; content.appendChild(v);
        }
       else { const im=document.createElement('img'); im.className='post-media'; im.src=post.mediaData; content.appendChild(im);
        
       }
    }

    const actions = document.createElement('div'); actions.className='post-actions';
    const likeBtn = document.createElement('button'); likeBtn.className='action-btn';
    const liked = cur && post.likes && post.likes.includes(cur.email);
    likeBtn.innerHTML = liked ? `❤️ ${post.likes.length}` : `🤍 ${post.likes.length}`;
    likeBtn.addEventListener('click', ()=>{
      const c = getCurrent();
      if(!c){ alert('Connecte-toi'); return }
      const ps = getPosts(); const p = ps.find(x=>x.id===post.id); if(!p) return;
      const idx = p.likes.indexOf(c.email); if(idx>=0) p.likes.splice(idx,1); else p.likes.push(c.email); savePosts(ps); renderPosts();
      addNotification({ type:'like', text: `${c.name} a aimé une publication de ${post.authorName}`, actor:c });
    });
    const commentBtn = document.createElement('button'); commentBtn.className='action-btn'; commentBtn.textContent = `💬 ${post.comments.length || 0}`;
    commentBtn.addEventListener('click', ()=>{ const cs = card.querySelector('.comment-section'); if(cs) cs.classList.toggle('hidden') });
    actions.appendChild(likeBtn); actions.appendChild(commentBtn);

    const small = document.createElement('div'); small.className='small-list';
    if(post.likes && post.likes.length>0){
      const users = getUsers(); small.textContent = 'A aimé: ' + post.likes.map(em=>{ const u = users.find(x=>x.email===em); return u?u.name:em }).join(', ');
    }

    const commentSection = document.createElement('div'); commentSection.className='comment-section hidden';
    const commentList = document.createElement('div'); commentList.className='comment-list';
    (post.comments||[]).forEach(c=>{
      const it = document.createElement('div'); it.className='comment-item';
      const ci = document.createElement('img'); ci.src = c.photo || './images/avatar-placeholder.png';
      const cb = document.createElement('div'); cb.innerHTML = `<strong>${escapeHtml(c.name)}</strong><div>${escapeHtml(c.text)}</div><small>${new Date(c.ts).toLocaleString()}</small>`;
      it.appendChild(ci); it.appendChild(cb); commentList.appendChild(it);
    });
    const cform = document.createElement('form'); cform.className='comment-form';
    const cinput = document.createElement('input'); cinput.type='text'; cinput.placeholder='Écris un commentaire...'; cinput.required=true;
    const csubmit = document.createElement('button'); csubmit.type='submit'; csubmit.textContent='Envoyer';
    cform.appendChild(cinput); cform.appendChild(csubmit);
    cform.addEventListener('submit', e=>{
      e.preventDefault();
      const curu = getCurrent();
      if(!curu){ alert('Connecte-toi pour commenter'); return }
      const text = cinput.value.trim(); if(!text) return;
      const ps = getPosts(); const p = ps.find(x=>x.id===post.id); if(!p) return;
      p.comments.push({ email: curu.email, name: curu.name, photo: curu.photoData||'', text, ts: Date.now() }); savePosts(ps); renderPosts();
      addNotification({ type:'comment', text:`${curu.name} a commenté une publication de ${post.authorName}`, actor:curu });
    });

    commentSection.appendChild(commentList); commentSection.appendChild(cform);

    card.appendChild(header); card.appendChild(content); card.appendChild(actions); card.appendChild(small); card.appendChild(commentSection);
    postsList.appendChild(card);
  })
}

/* Notifications */
function addNotification({ type, text, actor }){
  const nots = getNotifs();
  const n = { id:'n_'+Date.now(), type, text, actor:actor||null, ts: Date.now(), read:false };
  nots.unshift(n); saveNotifs(nots); renderNotifBadge();
}
function renderNotifBadge(){
  const nots = getNotifs();
  const unread = nots.filter(n=>!n.read).length;
  if(!notifBadge) return;
  if(unread>0){ notifBadge.textContent = unread; notifBadge.classList.remove('hidden') } else { notifBadge.classList.add('hidden') }
}
function attachNotifHandlers(){
  if(!notifBtn || !notifPanel) return;
  notifBtn.addEventListener('click', ()=>{
    // toggle panel
    notifPanel.classList.toggle('hidden');
    // render list
    const nots = getNotifs();
    notifList.innerHTML = '';
    if(nots.length===0){ notifEmpty.style.display = 'block' } else { notifEmpty.style.display='none'; nots.forEach(n=>{ const li=document.createElement('li'); li.className='notif-item'; const av=document.createElement('img'); av.src = (n.actor && n.actor.photoData) ? n.actor.photoData : './images/avatar-placeholder.png'; const body=document.createElement('div'); body.className='notif-body'; body.innerHTML = `<div>${escapeHtml(n.text)}</div><small>${new Date(n.ts).toLocaleString()}</small>`; li.appendChild(av); li.appendChild(body); notifList.appendChild(li) }) }
    // mark all as read and clear badge
    const cleared = nots.map(x=>({ ...x, read:true })); saveNotifs(cleared); renderNotifBadge();
  });
  if(notifClear) notifClear.addEventListener('click', ()=>{ const n = []; saveNotifs(n); notifList.innerHTML=''; renderNotifBadge(); })
}

/* Apropos toggle */
function attachApropos(){
  if(!aproposLink || !aproposPanel) return;
  aproposLink.addEventListener('click', e=>{ e.preventDefault(); // close nav mobile
    nav.classList.remove('open'); if(overlay) overlay.classList.remove('show'); aproposPanel.classList.toggle('hidden'); if(!aproposPanel.classList.contains('hidden')) aproposPanel.scrollIntoView({behavior:'smooth'}) });
  if(aproposClose) aproposClose.addEventListener('click', ()=> aproposPanel.classList.add('hidden'))
}

/* render notif initial */
function renderNotifBadge(){ const n = getNotifs(); const unread = n.filter(x=>!x.read).length; if(notifBadge){ if(unread>0){ notifBadge.textContent = unread; notifBadge.classList.remove('hidden') } else { notifBadge.classList.add('hidden') } } }

/* utility load */
function renderPostsOnStart(){ renderPosts(); renderNotifBadge(); renderAppForCurrentUser(); }