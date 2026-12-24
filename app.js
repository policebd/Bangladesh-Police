// OnlyTwo front-end demo. Replace the localStorage layer with a realtime backend for cross-device chat.
const DEMO_PASSWORD = "onlytwo123"; // Change this demo password before testing.
const $ = (id) => document.getElementById(id);
const gate = $("gate"), choose = $("choose"), chat = $("chat");
let currentUser = null, pendingFile = null;
let messages = JSON.parse(localStorage.getItem("onlytwo_messages") || "[]");
const names = {one:"User One", two:"User Two"};
const other = (u) => u === "one" ? "two" : "one";
const cls = (u) => u === "one" ? "user-one" : "user-two";
const avatarCls = (u) => u === "one" ? "avatar-one" : "avatar-two";
function show(section){[gate,choose,chat].forEach(x=>x.classList.add("hidden"));section.classList.remove("hidden")}
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2300)}
$("password-form").addEventListener("submit",e=>{e.preventDefault();if($("password").value===DEMO_PASSWORD){$("password-error").textContent="";show(choose)}else{$("password-error").textContent="That password doesn't match. Try again."}});
$("toggle-password").addEventListener("click",()=>{$("password").type=$("password").type==="password"?"text":"password"});
document.querySelectorAll("[data-user]").forEach(btn=>btn.addEventListener("click",()=>{currentUser=btn.dataset.user;renderIdentity();show(chat);renderMessages()}));
function renderIdentity(){const peer=other(currentUser);$("my-name").textContent=names[currentUser];$("side-name").textContent=names[peer];$("peer-name").textContent=names[peer];[["my-avatar",currentUser],["side-avatar",peer],["peer-avatar",peer]].forEach(([id,u])=>{$(id).textContent=u==="one"?"1":"2";$(id).className="avatar "+avatarCls(u)});$("side-avatar").className="avatar "+avatarCls(peer)}
$("switch-user").addEventListener("click",()=>show(choose));
$("lock").addEventListener("click",()=>{$("password").value="";show(gate)});
$("composer").addEventListener("submit",e=>{e.preventDefault();const text=$("message-input").value.trim();if(!text&&!pendingFile)return;const item={id:Date.now()+Math.random(),user:currentUser,text,time:new Date().toISOString()};if(pendingFile){item.fileName=pendingFile.name;item.fileType=pendingFile.type;item.fileData=pendingFile.data}messages.push(item);try{localStorage.setItem("onlytwo_messages",JSON.stringify(messages))}catch(err){toast("Storage is full. Try a smaller media file.");messages.pop();return}$("message-input").value="";pendingFile=null;$("file-preview").classList.add("hidden");renderMessages()});
$("media-input").addEventListener("change",e=>{const file=e.target.files[0];if(!file)return;if(file.size>8*1024*1024){toast("Demo limit: choose a file under 8 MB.");e.target.value="";return}const reader=new FileReader();reader.onload=()=>{pendingFile={name:file.name,type:file.type,data:reader.result};$("file-preview").textContent="Ready to send: "+file.name;$("file-preview").classList.remove("hidden")};reader.readAsDataURL(file)});
function renderMessages(){const box=$("messages");box.innerHTML="";if(!messages.length){box.innerHTML='<div class="empty-state"><div class="empty-art">✳</div><h3>Your story starts here.</h3><p>Send a message, photo or video to begin.</p></div>';return}messages.forEach(m=>{const row=document.createElement("div");row.className="message-row "+(m.user===currentUser?"mine ":"")+cls(m.user);const bubble=document.createElement("div");bubble.className="bubble";if(m.fileData){if(m.fileType.startsWith("image/")){const img=document.createElement("img");img.src=m.fileData;img.className="message-media";img.alt=m.fileName;bubble.append(img)}else if(m.fileType.startsWith("video/")){const video=document.createElement("video");video.src=m.fileData;video.controls=true;video.className="message-media";bubble.append(video)}else{bubble.textContent=m.fileName}}if(m.text){const p=document.createElement("div");p.textContent=m.text;bubble.append(p)}row.append(bubble);const meta=document.createElement("div");meta.className="message-meta";meta.textContent=(m.user===currentUser?"You":names[m.user])+" · "+new Date(m.time).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});row.append(meta);box.append(row)});box.scrollTop=box.scrollHeight}
$("message-input").addEventListener("input",e=>{e.target.style.height="auto";e.target.style.height=Math.min(e.target.scrollHeight,110)+"px"});
